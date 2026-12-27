// The page half of nish/gfx/input's mouse look, driven without a browser:
// runtime/page-gfx-input.mjs's createGfxLook over createGfxInput's ring, a
// stub canvas and a stub document. tests/gfx/checks/input.js runs lookRun over
// the shipped module and over each LOOK_MUTANTS copy, whose named check must
// then fail. docs/security/gfx.md cites these checks by name.
import { createGfxInput } from "../../runtime/page-gfx.mjs"
import { target } from "./input-target.mjs"

const same = (a, b) => JSON.stringify(a) === JSON.stringify(b)

// Lets every promise the page part started settle.
const settle = () => new Promise((resolve) => setImmediate(resolve))

// The globals a check stands in for, put back by restoreGlobals.
const STUBBED = ["document", "DeviceOrientationEvent", "addEventListener", "removeEventListener", "screen", "orientation"]
const setGlobal = (name, value) => Object.defineProperty(globalThis, name, { value, configurable: true, writable: true })
const restoreGlobals = (kept) => {
  for (const [name, was] of kept) {
    delete globalThis[name]
    if (was !== undefined) {
      Object.defineProperty(globalThis, name, was)
    }
  }
}

// A look from `create`, with everything a check reads or steers. `ask` answers
// requestPointerLock, `permit` is DeviceOrientationEvent.requestPermission, and
// `raw` is whether the canvas has pointerrawupdate.
const lookRig = (create, { ask, permit, orientation = false, raw = true } = {}) => {
  const words = []
  const seen = { room: 64, asks: [], exits: 0, permits: 0, events: 0, lock: new Int32Array([1]) }
  const doc = target({ pointerLockElement: null, exitPointerLock: () => (seen.exits += 1) })
  const win = target()
  const canvas = target({
    getBoundingClientRect: () => ({ left: 0, top: 0, width: 640, height: 360 }),
    getRootNode: () => doc,
    requestPointerLock: (options) => {
      seen.asks.push(options ?? null)
      return ask === undefined ? Promise.resolve() : ask(options)
    },
    ...(raw ? { onpointerrawupdate: null } : {}),
  })
  setGlobal("document", doc)
  setGlobal("addEventListener", win.addEventListener)
  setGlobal("removeEventListener", win.removeEventListener)
  setGlobal("screen", { orientation: { angle: 0 } })
  setGlobal(
    "DeviceOrientationEvent",
    permit && { requestPermission: () => ((seen.permits += 1), permit(seen.permits)) }
  )
  const ring = { free: () => seen.room * 8 - words.length, push: (w) => words.push(w) }
  const input = createGfxInput({ ring, canvas, size: () => [640, 360] })
  const look = create({
    canvas,
    lock: () => seen.lock,
    orientation,
    push: input.push,
    keep: input.keep,
    modifiers: (e) => (e.shiftKey ? 1 : 0),
    onEvent: () => (seen.events += 1),
  })
  look.listen((on, type, f) => on.addEventListener(type, f))
  const records = () => {
    const out = []
    while (words.length > 0) {
      // The eighth word is the time, which tests/gfx/checks/touch-time.js reads.
      out.push(words.splice(0, 8).slice(0, 7))
    }
    return out
  }
  const holdLock = (element) => {
    doc.pointerLockElement = element
    doc.fire("pointerlockchange")
  }
  const poll = () => {
    input.flush()
    look.poll()
    return records()
  }
  const move = (movementX, movementY, pointerType = "mouse") =>
    canvas.fire(raw ? "pointerrawupdate" : "pointermove", { movementX, movementY, pointerType })
  const turn = (alpha, beta, gamma) => win.fire("deviceorientation", { alpha, beta, gamma })
  return { look, canvas, doc, win, seen, records, holdLock, poll, move, turn }
}

// The same, with the pointer locked and the record of it read.
const lockedRig = (create, options) => {
  const r = lookRig(create, options)
  r.holdLock(r.canvas)
  r.records()
  return r
}

const LOCKED = [23, 0, 0, 0, 0, 1, 0]
const UNLOCKED = [23, 0, 0, 0, 0, 0, 0]
const motion = (x, y) => [21, 0, 0, 0, 0, x, y]
const key = (position, action, modifiers = 0) => [22, position, 0, modifiers, action, 0, 0]
const refusal = (name) => Promise.reject(Object.assign(new Error(name), { name }))
const MOUSE = { pointerType: "mouse" }

// Each check of the page part, by name: a function of the createGfxLook under
// test that gives what it read and what it wanted.
const LOOK_CHECKS = {
  "locked motion is summed in 1/256 pixel and written once a frame": (create) => {
    const r = lockedRig(create)
    r.move(1.5, -2)
    r.move(0.25, 0.5)
    r.move(1 / 512, 0)
    const first = r.poll()
    r.move(1 / 512, 0)
    return [
      [first, r.poll(), r.poll(), r.seen.events],
      [[motion(448, -384)], [motion(1, 0)], [], 4],
    ]
  },
  "motion straight up or down is written": (create) => {
    const r = lockedRig(create)
    r.move(0, 1)
    return [r.poll(), [motion(0, 256)]]
  },
  "a page with no pointerrawupdate reads pointermove": (create) => {
    const r = lockedRig(create, { raw: false })
    r.move(3, 4)
    return [r.poll(), [motion(768, 1024)]]
  },
  "motion before the lock or after it is not read": (create) => {
    const r = lookRig(create)
    const before = r.canvas.heard.has("pointerrawupdate")
    r.holdLock(r.canvas)
    const during = r.canvas.heard.has("pointerrawupdate")
    r.holdLock(null)
    return [
      [before, during, r.canvas.heard.has("pointerrawupdate"), r.look.move(MOUSE)],
      [false, true, false, false],
    ]
  },
  "a finger under the lock stays a touch and turns nothing": (create) => {
    const r = lockedRig(create)
    r.move(5, 5, "touch")
    return [
      [r.poll(), r.look.move({ pointerType: "touch" }), r.look.move(MOUSE)],
      [[], false, true],
    ]
  },
  "motion of NaN or infinity reads as none": (create) => {
    const r = lockedRig(create)
    r.move(Number.NaN, Number.POSITIVE_INFINITY)
    r.move(1, 1)
    return [r.poll(), [motion(256, 256)]]
  },
  "a full ring holds motion and the next frame has the exact sum": (create) => {
    const r = lockedRig(create)
    r.seen.room = 0
    r.move(10, -1)
    r.look.poll()
    r.move(20, -2)
    r.look.poll()
    r.seen.room = 64
    r.move(30, -3)
    return [[r.poll(), r.poll()], [[motion(60 * 256, -6 * 256)], []]]
  },
  "huge motion goes 2^30 parts a record and none of it is lost": (create) => {
    const r = lockedRig(create)
    r.move(2 ** 22, -(2 ** 22))
    r.move(2 ** 22, -1)
    return [
      [r.poll(), r.poll(), r.poll()],
      [[motion(2 ** 30, -(2 ** 30))], [motion(2 ** 30, -256)], []],
    ]
  },
  "one event's motion is held to 2^30": (create) => {
    const r = lockedRig(create)
    r.move(Number.MAX_VALUE, -1e30)
    return [
      [r.poll(), r.poll()],
      [[motion(2 ** 30, -(2 ** 30))], []],
    ]
  },
  "motion made under the lock comes before the record that ends it": (create) => {
    const r = lookRig(create)
    r.holdLock(r.canvas)
    r.move(1, 0)
    r.holdLock(null)
    return [r.poll(), [LOCKED, motion(256, 0), UNLOCKED]]
  },
  "a lock change a full ring refuses is kept until it fits": (create) => {
    const r = lookRig(create)
    r.seen.room = 0
    r.holdLock(r.canvas)
    const none = r.records()
    r.seen.room = 64
    return [[none, r.poll()], [[], [LOCKED]]]
  },
  "a lock another element takes is not the canvas's": (create) => {
    const r = lookRig(create)
    r.holdLock({})
    r.move(1, 1)
    return [r.poll(), []]
  },
  "the lock is asked for only while the program wants it": async (create) => {
    const r = lookRig(create)
    r.seen.lock[0] = 0
    r.look.gesture(MOUSE)
    r.look.poll()
    const before = r.seen.asks.length
    r.seen.lock[0] = 1
    r.look.poll()
    const outside = r.seen.asks.length
    r.look.gesture(MOUSE)
    await settle()
    return [[before, outside, r.seen.asks], [0, 0, [{ unadjustedMovement: true }]]]
  },
  "one gesture's lock is not asked for twice, nor one that is held": async (create) => {
    const r = lookRig(create)
    r.look.gesture(MOUSE)
    r.look.gesture(MOUSE)
    const twice = r.seen.asks.length
    await settle()
    r.holdLock(r.canvas)
    r.look.gesture(MOUSE)
    return [[twice, r.seen.asks.length], [1, 1]]
  },
  "a finger does not ask for the lock": (create) => {
    const r = lookRig(create)
    r.look.gesture({ pointerType: "touch" })
    return [r.seen.asks.length, 0]
  },
  "a system with no raw motion gets a plain lock": async (create) => {
    const r = lookRig(create, { ask: (o) => (o ? refusal("NotSupportedError") : Promise.resolve()) })
    r.look.gesture(MOUSE)
    await settle()
    return [r.seen.asks, [{ unadjustedMovement: true }, null]]
  },
  "a browser that answers the ask by an event is waited for": async (create) => {
    const r = lookRig(create, { ask: () => undefined })
    r.look.gesture(MOUSE)
    await settle()
    r.look.gesture(MOUSE)
    const waiting = r.seen.asks.length
    r.doc.fire("pointerlockerror")
    await settle()
    r.look.gesture(MOUSE)
    return [[waiting, r.seen.asks.length], [1, 2]]
  },
  "a lock an event gives after close is given back": async (create) => {
    const r = lookRig(create, { ask: () => undefined })
    r.look.gesture(MOUSE)
    await settle()
    r.look.close()
    r.holdLock(r.canvas)
    await settle()
    return [r.seen.exits, 1]
  },
  "the release of a click whose lock Escape ended does not ask again, and the next press does": async (create) => {
    const r = lockedRig(create)
    r.look.gesture({ ...MOUSE, type: "pointerdown" })
    const before = r.seen.asks.length
    r.holdLock(null)
    r.look.gesture({ ...MOUSE, type: "pointerup" })
    const released = r.seen.asks.length
    r.look.gesture({ ...MOUSE, type: "pointerdown" })
    return [[before, released, r.seen.asks.length], [0, 0, 1]]
  },
  "a refused lock is asked for again at the next gesture": async (create) => {
    const r = lookRig(create, { ask: () => refusal("NotAllowedError") })
    r.look.gesture(MOUSE)
    await settle()
    const first = r.seen.asks.length
    r.look.gesture(MOUSE)
    await settle()
    return [[first, r.seen.asks.length], [1, 2]]
  },
  "a program that clears its ask gives the pointer back": (create) => {
    const r = lookRig(create)
    r.holdLock(r.canvas)
    r.look.after()
    const held = r.seen.exits
    r.seen.lock[0] = 0
    r.look.after()
    return [[held, r.seen.exits], [0, 1]]
  },
  "a key's position is pressed once, however long it repeats": (create) => {
    const r = lookRig(create)
    r.canvas.fire("keydown", { code: "KeyW", shiftKey: true })
    r.canvas.fire("keydown", { code: "KeyW", repeat: true })
    r.canvas.fire("keydown", { code: "KeyW" })
    r.canvas.fire("keyup", { code: "KeyW", shiftKey: true })
    r.canvas.fire("keyup", { code: "KeyW" })
    return [r.records(), [key(26, 1, 1), key(26, 3, 1)]]
  },
  "a key still held after a blur is not pressed again by its repeats": (create) => {
    const r = lookRig(create)
    r.canvas.fire("keydown", { code: "KeyW" })
    r.canvas.fire("blur")
    r.canvas.fire("keydown", { code: "KeyW", repeat: true })
    return [r.records(), [key(26, 1), key(26, 3)]]
  },
  "a key with no position records nothing": (create) => {
    const r = lookRig(create)
    r.canvas.fire("keydown", { code: "BrowserBack" })
    r.canvas.fire("keydown", {})
    r.canvas.fire("keyup", {})
    return [r.records(), []]
  },
  "a press a full ring refuses has no release": (create) => {
    const r = lookRig(create)
    r.seen.room = 0
    r.canvas.fire("keydown", { code: "KeyA" })
    r.seen.room = 64
    r.canvas.fire("keyup", { code: "KeyA" })
    return [r.poll(), []]
  },
  "a release a full ring refuses is kept until it fits": (create) => {
    const r = lookRig(create)
    r.canvas.fire("keydown", { code: "KeyA" })
    r.records()
    r.seen.room = 0
    r.canvas.fire("keyup", { code: "KeyA" })
    r.seen.room = 64
    return [r.poll(), [key(4, 3)]]
  },
  "losing focus releases every held key": (create) => {
    const r = lookRig(create)
    r.canvas.fire("keydown", { code: "KeyW" })
    r.canvas.fire("keydown", { code: "ShiftLeft" })
    r.records()
    r.canvas.fire("blur")
    return [r.records(), [key(26, 3), key(225, 3)]]
  },
  "a key pressed under Command records nothing, since macOS never releases it": (create) => {
    const r = lookRig(create)
    r.canvas.fire("keydown", { code: "MetaLeft", metaKey: true })
    r.canvas.fire("keydown", { code: "KeyC", metaKey: true })
    return [r.records(), [key(227, 1)]]
  },
  "Command's release releases the keys held with it": (create) => {
    const r = lookRig(create)
    r.canvas.fire("keydown", { code: "KeyW" })
    r.canvas.fire("keydown", { code: "MetaLeft", metaKey: true })
    r.records()
    r.canvas.fire("keyup", { code: "MetaLeft" })
    return [r.records(), [key(227, 3), key(26, 3)]]
  },
  "the orientation is off unless the page allows it": async (create) => {
    const plain = lookRig(create)
    const listens = plain.win.heard.has("deviceorientation")
    const ios = lookRig(create, { permit: () => Promise.resolve("granted") })
    ios.look.gesture(MOUSE)
    await settle()
    return [[listens, ios.seen.permits, ios.win.heard.has("deviceorientation")], [false, 0, false]]
  },
  "the orientation permission is asked for once, inside a gesture": async (create) => {
    const r = lookRig(create, { orientation: true, permit: () => Promise.resolve("granted") })
    r.look.poll()
    const outside = r.seen.permits
    r.look.gesture({ pointerType: "touch" })
    r.look.gesture({ pointerType: "touch" })
    await settle()
    r.look.gesture({ pointerType: "touch" })
    return [[outside, r.seen.permits, r.win.heard.has("deviceorientation")], [0, 1, true]]
  },
  "a person who denies the orientation is not asked again": async (create) => {
    const r = lookRig(create, { orientation: true, permit: () => Promise.resolve("denied") })
    r.look.gesture(MOUSE)
    await settle()
    r.look.gesture(MOUSE)
    return [[r.seen.permits, r.win.heard.has("deviceorientation")], [1, false]]
  },
  "an orientation ask outside a gesture is made again in the next": async (create) => {
    const permit = (n) => (n === 1 ? refusal("NotAllowedError") : Promise.resolve("granted"))
    const r = lookRig(create, { orientation: true, permit })
    r.look.gesture(MOUSE)
    await settle()
    r.look.gesture(MOUSE)
    await settle()
    return [[r.seen.permits, r.win.heard.has("deviceorientation")], [2, true]]
  },
  "a permission that comes after close listens to nothing": async (create) => {
    const r = lookRig(create, { orientation: true, permit: () => Promise.resolve("granted") })
    r.look.gesture(MOUSE)
    r.look.close()
    await settle()
    return [r.win.heard.has("deviceorientation"), false]
  },
  "a frame has the newest angles in 1/256 degree, and only new ones": (create) => {
    const r = lookRig(create, { orientation: true })
    globalThis.screen.orientation.angle = 270
    r.turn(1, 2, 3)
    r.turn(359.5, -90, 45.25)
    const first = r.poll()
    r.turn(359.5, -90, 45.25)
    return [[first, r.poll()], [[[24, 270, 92032, 0, 0, -23040, 11584]], []]]
  },
  "new angles wake a waiting loop, and the same ones do not": (create) => {
    const r = lookRig(create, { orientation: true })
    r.turn(1, 2, 3)
    r.turn(1, 2, 3)
    return [r.seen.events, 1]
  },
  "a browser with no screen.orientation gives the window's angle": (create) => {
    const r = lookRig(create, { orientation: true })
    setGlobal("screen", {})
    setGlobal("orientation", 90)
    r.turn(1, 2, 3)
    return [r.poll(), [[24, 90, 256, 0, 0, 512, 768]]]
  },
  "angles a full ring refuses go with the next frame": (create) => {
    const r = lookRig(create, { orientation: true })
    r.seen.room = 0
    r.turn(1, 2, 3)
    const none = r.poll()
    r.seen.room = 64
    return [[none, r.poll()], [[], [[24, 0, 256, 0, 0, 512, 768]]]]
  },
  "a device with no sensor, whose angles are null, records none": (create) => {
    const r = lookRig(create, { orientation: true })
    r.turn(null, null, null)
    r.turn(1, Number.NaN, 0)
    return [r.poll(), []]
  },
  "an angle past a full turn clamps, and the screen's wraps": (create) => {
    const r = lookRig(create, { orientation: true })
    globalThis.screen.orientation.angle = -90
    r.turn(1e30, -1e30, 0)
    return [r.poll(), [[24, 270, 92160, 0, 0, -92160, 0]]]
  },
  "close gives the pointer back and stops listening": (create) => {
    const r = lookRig(create, { orientation: true })
    r.holdLock(r.canvas)
    r.look.close()
    return [
      [r.seen.exits, r.canvas.heard.has("pointerrawupdate"), r.win.heard.has("deviceorientation")],
      [1, false, false],
    ]
  },
  "close leaves a lock another element holds": (create) => {
    const r = lookRig(create)
    r.holdLock({})
    r.look.close()
    return [r.seen.exits, 0]
  },
  "a lock the browser gives after close is given back": async (create) => {
    const r = lookRig(create)
    r.look.gesture(MOUSE)
    r.look.close()
    r.doc.pointerLockElement = r.canvas
    await settle()
    return [r.seen.exits, 1]
  },
}

/**
 * Runs each check of the page part over `create`, a createGfxLook: one
 * `[name, ok, what was read]` a check. The checks share stubbed globals, so
 * they run one after another.
 */
export const lookRun = async (create) => {
  const kept = STUBBED.map((name) => [name, Object.getOwnPropertyDescriptor(globalThis, name)])
  const answers = []
  for (const [name, run] of Object.entries(LOOK_CHECKS)) {
    try {
      const [got, want] = await run(create)
      answers.push([name, same(got, want), `got ${JSON.stringify(got)}, want ${JSON.stringify(want)}`])
    } catch (e) {
      answers.push([name, false, `threw ${e}`])
    }
  }
  restoreGlobals(kept)
  return answers
}

/** page-gfx-input.mjs with one guard dropped, and the check each copy must fail. */
export const LOOK_MUTANTS = [
  {
    guard: "the wait for an answer by event",
    was: " ?? answered()",
    to: "",
    fails: "a browser that answers the ask by an event is waited for",
  },
  {
    guard: "the wait for a late lock by event",
    was: " ?? answered()",
    to: "",
    fails: "a lock an event gives after close is given back",
  },
  {
    guard: "the repeat's test",
    was: "e.repeat === true || ",
    to: "",
    fails: "a key still held after a blur is not pressed again by its repeats",
  },
  {
    guard: "the vertical half of the motion test",
    was: "(x !== 0 || y !== 0)",
    to: "x !== 0",
    fails: "motion straight up or down is written",
  },
  {
    guard: "the angles' wake",
    was: "    turned = true;\n    onEvent();",
    to: "    turned = true;",
    fails: "new angles wake a waiting loop, and the same ones do not",
  },
  {
    guard: "the window's angle",
    was: " ?? globalThis.orientation",
    to: "",
    fails: "a browser with no screen.orientation gives the window's angle",
  },
  {
    guard: "a release's modifiers",
    was: "release(key, modifiers(e), stamp(e))",
    to: "release(key, 0)",
    fails: "a key's position is pressed once, however long it repeats",
  },
  {
    guard: "the fraction motion keeps",
    was: "dx -= x;",
    to: "dx = 0;",
    fails: "locked motion is summed in 1/256 pixel and written once a frame",
  },
  {
    guard: "the pointermove fallback",
    was: '"onpointerrawupdate" in canvas ? "pointerrawupdate" : "pointermove"',
    to: '"pointerrawupdate"',
    fails: "a page with no pointerrawupdate reads pointermove",
  },
  {
    guard: "the motion listener's end",
    was: "    } else {\n      canvas.removeEventListener?.(motionEvent, moved);",
    to: "    } else {",
    fails: "motion before the lock or after it is not read",
  },
  {
    guard: "the touch test of motion",
    was: "!locked || isTouch(e)",
    to: "!locked",
    fails: "a finger under the lock stays a touch and turns nothing",
  },
  {
    guard: "the touch test of the pointer's records",
    was: "move: (e) => locked && !isTouch(e)",
    to: "move: () => locked",
    fails: "a finger under the lock stays a touch and turns nothing",
  },
  {
    guard: "the finite test",
    was: "Number.isFinite(n) ? n : 0",
    to: "n",
    fails: "motion of NaN or infinity reads as none",
  },
  {
    guard: "the motion a full ring holds",
    was: "(x !== 0 || y !== 0) && push(EVENT_MOTION, 0, 0, 0, 0, x, y)",
    to: "((x !== 0 || y !== 0) && push(EVENT_MOTION, 0, 0, 0, 0, x, y)) || true",
    fails: "a full ring holds motion and the next frame has the exact sum",
  },
  {
    guard: "a record's motion bound",
    was: "within(dx, MOTION_LIMIT)",
    to: "dx",
    fails: "huge motion goes 2^30 parts a record and none of it is lost",
  },
  {
    guard: "an event's motion bound",
    was: "within(finite(e.movementX) * FIXED, MOTION_LIMIT)",
    to: "finite(e.movementX) * FIXED",
    fails: "one event's motion is held to 2^30",
  },
  {
    guard: "the motion written before a lock's end",
    was: "    motion();\n    locked = now;",
    to: "    locked = now;",
    fails: "motion made under the lock comes before the record that ends it",
  },
  {
    guard: "the kept lock record",
    was: 'keep("lock", [EVENT_LOCK, 0, 0, 0, 0, locked ? 1 : 0, 0])',
    to: "push(EVENT_LOCK, 0, 0, 0, 0, locked ? 1 : 0, 0)",
    fails: "a lock change a full ring refuses is kept until it fits",
  },
  {
    guard: "whose lock it is",
    was: "?.pointerLockElement === canvas",
    to: "?.pointerLockElement != null",
    fails: "a lock another element takes is not the canvas's",
  },
  {
    guard: "the program's ask",
    was: "wanted() && !locked && !asking",
    to: "!locked && !asking",
    fails: "the lock is asked for only while the program wants it",
  },
  {
    guard: "the ask in flight",
    was: "!locked && !asking &&",
    to: "!locked &&",
    fails: "one gesture's lock is not asked for twice, nor one that is held",
  },
  {
    guard: "the touch test of the ask",
    was: "!spent && !isTouch(e)",
    to: "!spent",
    fails: "a finger does not ask for the lock",
  },
  {
    guard: "the ended click's release",
    was: "!asking && !spent &&",
    to: "!asking &&",
    fails: "the release of a click whose lock Escape ended does not ask again, and the next press does",
  },
  {
    guard: "the press that ends a spent click",
    was: "        spent = false;",
    to: "",
    fails: "the release of a click whose lock Escape ended does not ask again, and the next press does",
  },
  {
    guard: "the plain lock",
    was: 'e?.name === "NotSupportedError"',
    to: "false",
    fails: "a system with no raw motion gets a plain lock",
  },
  {
    guard: "the end of a refused ask",
    was: "      asking = false;",
    to: "",
    fails: "a refused lock is asked for again at the next gesture",
  },
  {
    guard: "the cleared ask",
    was: "locked && !wanted()",
    to: "false",
    fails: "a program that clears its ask gives the pointer back",
  },
  {
    guard: "the held key's test",
    was: "down.has(key) || ",
    to: "",
    fails: "a key's position is pressed once, however long it repeats",
  },
  {
    guard: "the known position's test",
    was: "key === undefined || ",
    to: "",
    fails: "a key with no position records nothing",
  },
  {
    guard: "the refused press",
    was: "if (push(EVENT_PHYSICAL_KEY, key, 0, modifiers(e), ACTION_PRESS, 0, 0, stamp(e))) {",
    to: "push(EVENT_PHYSICAL_KEY, key, 0, modifiers(e), ACTION_PRESS, 0, 0, stamp(e)); {",
    fails: "a press a full ring refuses has no release",
  },
  {
    guard: "the kept release",
    was: "keep(`p:${key}`, [EVENT_PHYSICAL_KEY, key, 0, mods, ACTION_RELEASE, 0, 0, at])",
    to: "push(EVENT_PHYSICAL_KEY, key, 0, mods, ACTION_RELEASE, 0, 0, at)",
    fails: "a release a full ring refuses is kept until it fits",
  },
  {
    guard: "the lost focus",
    was: 'on(canvas, "blur", releaseAll);',
    to: "",
    fails: "losing focus releases every held key",
  },
  {
    guard: "the Command test of a press",
    was: " || (e.metaKey === true && !isMeta(key))",
    to: "",
    fails: "a key pressed under Command records nothing, since macOS never releases it",
  },
  {
    guard: "Command's release",
    was: "    if (isMeta(key)) {\n      releaseAll(e);",
    to: "    if (false) {",
    fails: "Command's release releases the keys held with it",
  },
  {
    guard: "the page's say over the orientation",
    was: 'orientation ? "ask" : "off"',
    to: '"ask"',
    fails: "the orientation is off unless the page allows it",
  },
  {
    guard: "the permission in flight",
    was: 'permission = "asking";',
    to: "",
    fails: "the orientation permission is asked for once, inside a gesture",
  },
  {
    guard: "a denial",
    was: "permission = answer;",
    to: 'permission = answer === "granted" ? answer : "ask";',
    fails: "a person who denies the orientation is not asked again",
  },
  {
    guard: "the ask after a rejection",
    was: '.catch(() => "ask")',
    to: '.catch(() => "denied")',
    fails: "an orientation ask outside a gesture is made again in the next",
  },
  {
    guard: "the closed test of a permission",
    was: 'if (permission === "asking") {',
    to: "{",
    fails: "a permission that comes after close listens to nothing",
  },
  {
    guard: "the test for new angles",
    was: "angles?.every((angle, i) => angle === next[i])",
    to: "false",
    fails: "a frame has the newest angles in 1/256 degree, and only new ones",
  },
  {
    guard: "the angles a full ring refuses",
    was: "turned = !push(",
    to: "turned = push(",
    fails: "angles a full ring refuses go with the next frame",
  },
  {
    guard: "the test for null angles",
    was: "![e.alpha, e.beta, e.gamma].every(Number.isFinite)",
    to: "false",
    fails: "a device with no sensor, whose angles are null, records none",
  },
  {
    guard: "the angle's clamp",
    was: "within(angle, FULL_TURN)",
    to: "angle",
    fails: "an angle past a full turn clamps, and the screen's wraps",
  },
  {
    guard: "the orientation listener's end",
    was: 'globalThis.removeEventListener?.("deviceorientation", turn);',
    to: "",
    fails: "close gives the pointer back and stops listening",
  },
  {
    guard: "whose lock close ends",
    was: "    if (holdsLock()) {",
    to: "    {",
    fails: "close leaves a lock another element holds",
  },
  {
    guard: "the closed test of a lock",
    was: "    if (closed) {",
    to: "    if (false) {",
    fails: "a lock the browser gives after close is given back",
  },
]
