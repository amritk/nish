// What a page does with App.keepAwake, App.landscape and GFX_SAFE_EDGES: a
// stand-in game in the stand-in page, whose navigator, screen and layout this
// script steers. Run by tests/gfx/checks/screen.js in a process of its own,
// over the page-gfx.mjs at argv[2]. Prints one JSON line: each answer by name.
import { pathToFileURL } from "node:url"
import { fakePage, gfxModule, settle } from "./fake-page.mjs"
import { target } from "./input-target.mjs"

const { GFX_RUN_WAIT_EVENTS, startGfx } = await import(pathToFileURL(process.argv[2]).href)
const EDGES_AT = 2048
const LOCK_AT = 2112
/** GFX_APP's words for the run mode, full screen and the two locks. */
const APP_MODE = 3
const APP_FULLSCREEN = 6
const APP_KEEP_AWAKE = 20
const APP_LANDSCAPE = 21
const VIEW = { left: 0, top: 0, right: 800, bottom: 400, width: 800, height: 400 }
const MOUSE = { pointerType: "mouse", pointerId: 1, button: 0, buttons: 0, clientX: 8, clientY: 8 }

/** What the game now running threw, or left refused and uncaught. */
let errors = []
process.on("unhandledRejection", (e) => errors.push(String(e?.message ?? e)))

const refuse = () => Promise.reject(new Error("refused"))
/** A box as getBoundingClientRect answers one. */
const boxed = (left, top, width, height) => ({
  left,
  top,
  width,
  height,
  right: left + width,
  bottom: top + height,
})

/**
 * Starts a game with the words `app` set in its GFX_APP, and gives what a
 * check steers and reads. `log` is each thing the page asked of the browser,
 * in order.
 */
const start = async ({
  app = {},
  insets = [0, 0, 0, 0],
  ratio = 1,
  box = VIEW,
  wake = (lock) => Promise.resolve(lock),
  release = async () => {},
  lock = async () => {},
  unlock = () => {},
  ...page
} = {}) => {
  const { gpu, canvas, runFrame } = fakePage()
  globalThis.devicePixelRatio = ratio
  const log = []
  errors = []
  const threw = errors
  const locks = []
  const state = { insets, box }
  const wakeLock = {
    request: (kind) => {
      log.push(`awake ${kind}`)
      const held = {
        released: false,
        release: () => {
          log.push("sleep")
          held.released = true
          return release()
        },
      }
      locks.push(held)
      return wake(held)
    },
  }
  Object.defineProperty(globalThis, "navigator", {
    configurable: true,
    value: page.noWake ? {} : { wakeLock },
  })
  const orientation = target({
    lock: (kind) => {
      log.push(`lock ${kind}`)
      return lock()
    },
    unlock: () => {
      log.push("unlock")
      unlock()
    },
  })
  globalThis.screen = page.noLock ? {} : { orientation }
  const body = {
    held: [],
    append(e) {
      body.held.push(e)
    },
  }
  const doc = target({
    visibilityState: page.hidden ? "hidden" : "visible",
    fullscreenElement: null,
    body: page.noBody ? undefined : body,
    createElement: (name) => {
      const e = { name, style: {}, getBoundingClientRect: () => VIEW }
      e.remove = () => {
        body.held = body.held.filter((held) => held !== e)
      }
      return e
    },
  })
  globalThis.document = doc
  globalThis.getComputedStyle = (e) => {
    const css = e.style.cssText.replaceAll(" ", "")
    const sides = css.split("padding:")[1]
    // The four sides as `padding` takes them: top, right, bottom, left.
    const asked = ["top", "right", "bottom", "left"].map((s) => `env(safe-area-inset-${s},0px)`).join("")
    const [left, top, right, bottom] = sides === asked ? state.insets : [-1, -1, -1, -1]
    const px = (n) => (typeof n === "number" ? `${n}px` : n)
    return { paddingLeft: px(left), paddingTop: px(top), paddingRight: px(right), paddingBottom: px(bottom) }
  }
  const win = target(globalThis)
  target(canvas)
  canvas.getRootNode = () => doc
  canvas.getBoundingClientRect = () => state.box
  canvas.requestFullscreen = () => {
    log.push("fullscreen")
    return Promise.resolve()
  }
  canvas.requestPointerLock = () => {
    log.push("pointer")
    return Promise.resolve()
  }
  let resized = () => {}
  globalThis.ResizeObserver = class {
    constructor(f) {
      resized = f
    }
    observe() {}
    disconnect() {}
  }
  const module = gfxModule()
  for (const [slot, word] of Object.entries(app)) {
    module.storage.GFX_APP[slot] = word
  }
  const words = new Int32Array(module.memory.buffer, EDGES_AT, 5)
  words.fill(7)
  if (!page.noEdges) {
    module.layout.GFX_SAFE_EDGES = { at: EDGES_AT, length: 4 }
  }
  if (page.looks) {
    module.layout.GFX_POINTER_LOCK = { at: LOCK_AT, length: 1 }
    new Int32Array(module.memory.buffer, LOCK_AT, 1)[0] = 1
  }
  const drawn = { frames: 0 }
  const queueFrame = globalThis.requestAnimationFrame
  globalThis.requestAnimationFrame = (f) => {
    drawn.frames += 1
    return queueFrame(f)
  }
  const game = { start: () => {}, step: () => {}, draw: () => {}, ...module }
  const running = await startGfx(canvas, "http://page.test/main.wasm", {
    loader: { load: async () => game },
    gpu,
    onError: (e) => threw.push(String(e?.message ?? e)),
  }).catch((e) => {
    threw.push(String(e?.message ?? e))
    return { stop: () => {} }
  })
  await settle()
  const fire = async (at, type, e) => {
    at.fire(type, e)
    await settle()
  }
  /** Lets the game draw what it has waiting, and gives the frames it has asked for. */
  const idle = async () => {
    for (let i = 0; i < 4; i++) {
      runFrame()
      await settle()
    }
    return drawn.frames
  }
  /** Takes back every wake lock, as a browser does. */
  const drop = () => {
    for (const held of locks) {
      held.released = true
    }
  }
  /** Shows or hides the page as a browser does, which drops a wake lock as it hides. */
  const show = async (shown) => {
    doc.visibilityState = shown ? "visible" : "hidden"
    if (!shown) {
      drop()
    }
    await fire(doc, "visibilitychange")
  }
  /** Gives the whole screen to `element`, or to nothing. */
  const fill = async (element) => {
    doc.fullscreenElement = element
    await fire(doc, "fullscreenchange")
  }
  const resize = async (width, height) => {
    state.box = boxed(0, 0, width, height)
    resized([{ contentRect: { width, height }, contentBoxSize: [{ inlineSize: width, blockSize: height }] }])
    await settle()
  }
  const stop = async () => {
    try {
      running.stop()
    } catch (e) {
      threw.push(String(e?.message ?? e))
    }
    await settle()
  }
  const read = () => [...words].slice(0, 4)
  return {
    log,
    errors: threw,
    state,
    canvas,
    win,
    doc,
    body,
    orientation,
    words,
    drawn,
    idle,
    drop,
    fire,
    show,
    fill,
    resize,
    stop,
    read,
  }
}

const AWAKE = { [APP_KEEP_AWAKE]: 1 }
const TURNED = { [APP_FULLSCREEN]: 1, [APP_LANDSCAPE]: 1 }
const answer = {}

{
  const r = await start({ app: AWAKE })
  await r.fire(r.canvas, "pointerdown", MOUSE)
  answer.awakeHeld = [...r.log]
  await r.show(false)
  answer.awakeHidden = r.log.length
  await r.show(true)
  answer.awakeShown = [...r.log]
  await r.stop()
  await r.show(true)
  answer.awakeClosed = r.log.slice(2)
}

{
  const r = await start()
  await r.fire(r.canvas, "pointerdown", MOUSE)
  await r.fill(r.canvas)
  await r.show(false)
  await r.show(true)
  await r.stop()
  answer.unasked = r.log
}

{
  const r = await start({ app: AWAKE, hidden: true })
  const before = r.log.length
  await r.show(true)
  answer.awakeLate = [before, r.log.length]
  await r.stop()
}

// The browser took the lock back while the page shows, as on a low battery.
{
  const r = await start({ app: AWAKE })
  const asks = []
  for (const type of ["pointerdown", "pointerup", "keydown"]) {
    r.drop()
    await r.fire(r.canvas, type, { ...MOUSE, code: "KeyA", preventDefault: () => {} })
    asks.push(r.log.length)
  }
  answer.awakeGesture = asks
  await r.stop()
}

{
  const r = await start({ app: AWAKE, wake: refuse })
  await r.fire(r.canvas, "pointerup", MOUSE)
  await r.stop()
  answer.awakeRefused = [r.log, r.errors]
}

{
  const answers = []
  const wake = (lock) => new Promise((give) => answers.push(() => give(lock)))
  const r = await start({ app: AWAKE, wake, release: refuse })
  await r.fire(r.canvas, "pointerdown", MOUSE)
  const once = [...r.log]
  await r.stop()
  answers[0]?.()
  await settle()
  answer.awakePending = [once, r.log, r.errors]
}

{
  const r = await start({ app: { ...AWAKE, ...TURNED }, noWake: true, noLock: true })
  await r.fire(r.canvas, "pointerdown", MOUSE)
  await r.fill(r.canvas)
  await r.stop()
  answer.neither = [r.log, r.errors]
}

for (const [field, pointer] of [
  ["fillTouch", { ...MOUSE, pointerType: "touch" }],
  ["fillPen", { ...MOUSE, pointerType: "pen" }],
  ["fillMouse", MOUSE],
]) {
  const r = await start({ app: { [APP_FULLSCREEN]: 1 } })
  const asks = () => r.log.filter((line) => line === "fullscreen").length
  await r.fire(r.canvas, "pointerdown", pointer)
  const pressed = asks()
  await r.fire(r.canvas, "pointerup", pointer)
  const ended = asks()
  await r.fill(r.canvas)
  await r.fire(r.canvas, "pointerdown", pointer)
  await r.fire(r.canvas, "pointerup", pointer)
  answer[field] = [pressed, ended, asks()]
}

// Filling the screen uses the gesture up, which the pointer lock needs too.
{
  const r = await start({ app: { [APP_FULLSCREEN]: 1 }, looks: true })
  await r.fire(r.canvas, "pointerdown", { ...MOUSE, type: "pointerdown" })
  answer.fillLook = r.log
  await r.stop()
}

{
  const r = await start({ app: TURNED })
  const before = [...r.log]
  await r.fire(r.canvas, "pointerdown", MOUSE)
  await r.fill({})
  answer.turnBefore = [before, [...r.log]]
  r.log.length = 0
  await r.fill(r.canvas)
  await r.fill(r.canvas)
  answer.turnFull = [...r.log]
  await r.fill(null)
  await r.fill(r.canvas)
  answer.turnAgain = [...r.log]
  await r.stop()
  await r.fill(r.canvas)
  answer.turnClosed = r.log.slice(2)
}

{
  const r = await start({ app: { [APP_LANDSCAPE]: 1 } })
  await r.fire(r.canvas, "pointerdown", MOUSE)
  await r.fill(r.canvas)
  await r.stop()
  answer.turnWindowed = r.log
}

{
  const unlock = () => {
    throw new Error("no lock")
  }
  const r = await start({ app: TURNED, lock: refuse, unlock })
  await r.fill(r.canvas)
  await r.stop()
  answer.turnRefused = [r.log, r.errors]
}

{
  let give = () => {}
  const r = await start({ app: TURNED, lock: () => new Promise((resolve) => (give = resolve)) })
  await r.fill(r.canvas)
  await r.stop()
  const closed = r.log.length
  give()
  await settle()
  answer.turnPending = r.log.slice(closed)
}

const INSETS = [47, 10, 0, 21.5]
for (const [name, ratio] of [
  ["edges1", 1],
  ["edges2", 2],
]) {
  const r = await start({ insets: INSETS, ratio })
  answer[name] = [r.canvas.width, r.canvas.height, r.read()]
  await r.stop()
}

// A canvas 100 pixels in from the left, 30 from the top, 20 from the right and 0 from the bottom.
{
  const r = await start({ insets: [140, 20, 47, 21], ratio: 2, box: boxed(100, 30, 680, 370) })
  answer.edgesInside = r.read()
  await r.stop()
}

// A canvas that runs off the top of the view, under one wholly covered from the left.
{
  const r = await start({ insets: [900, 20, 0, 0], ratio: 1, box: boxed(0, -50, 800, 450) })
  answer.edgesPast = r.read()
  await r.stop()
}

{
  const r = await start({ insets: ["", "auto", "Infinitypx", "-4px"] })
  answer.edgesOdd = r.read()
  await r.stop()
}

{
  const r = await start({ insets: INSETS, noBody: true })
  answer.edgesBare = [r.read(), r.errors]
  await r.stop()
}

// A canvas with no box, as one the page does not show.
{
  const r = await start({ insets: INSETS, box: boxed(0, 0, 0, 0), app: { [APP_MODE]: GFX_RUN_WAIT_EVENTS } })
  const before = await r.idle()
  await r.fire(r.win, "resize")
  answer.edgesHidden = [r.read(), r.drawn.frames - before]
  await r.stop()
}

{
  const r = await start({ insets: INSETS, noEdges: true, app: AWAKE })
  answer.edgesNone = [r.read(), r.body.held.length, r.errors]
  await r.stop()
}

{
  const r = await start({ insets: [47, 0, 0, 0], app: { [APP_MODE]: GFX_RUN_WAIT_EVENTS } })
  const seen = []
  for (const [at, type, insets] of [
    [r.win, "resize", [0, 47, 0, 0]],
    [r.win, "orientationchange", [0, 0, 47, 0]],
    [r.orientation, "change", [0, 0, 0, 47]],
    [r.doc, "fullscreenchange", [1, 2, 3, 4]],
    [r.doc, "scroll", [0, 0, 5, 0]],
  ]) {
    const before = await r.idle()
    r.state.insets = insets
    await r.fire(at, type)
    const asked = r.drawn.frames - before
    const settled = await r.idle()
    await r.fire(at, type)
    seen.push([r.read(), asked, r.drawn.frames - settled])
  }
  answer.edgesMoved = seen
  r.state.insets = [40, 0, 0, 0]
  await r.resize(400, 800)
  answer.edgesResized = [r.canvas.width, r.canvas.height, r.read()]
  const held = r.body.held.length
  await r.stop()
  r.state.insets = [9, 9, 9, 9]
  await r.fire(r.win, "resize")
  answer.edgesClosed = [held, r.body.held.length, r.read(), r.words[4]]
}

process.stdout.write(`${JSON.stringify(answer)}\n`, () => process.exit(0))
