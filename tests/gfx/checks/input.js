// WP101 S2's checks: nish/gfx's game input. The native side runs PROGRAM,
// which this file writes and builds, and checks its lines one rule at a
// time: the wheel's pixel sums and clamp, GfxStick, GfxPinch and GfxDrag
// from scripted touches, GfxActionMap's bindings and dead zones,
// gfxPadRumble's range and clamps, and a lost focus releasing what is held.
// The page side drives runtime/page-gfx.mjs's createGfxInput: the wheel by
// deltaMode, a NaN and a huge delta, and rumble reaching a stubbed
// vibrationActuator. docs/security/gfx.md cites each check by its exact name.
import fs from "node:fs"
import path from "node:path"
import { spawnSync } from "node:child_process"
import { createGfxInput } from "../../../runtime/page-gfx.mjs"

const PROGRAM = `// tests/gfx/checks/input.js writes and runs this program: nish/gfx's game
// input rules, one line a rule.
import { GfxActionMap } from "nish/gfx/actions"
import {
  GFX_PAD_RUMBLE,
  GfxInput,
  gfxPadRumble,
  gfxPushWindowEvent,
  gfxReadInput,
  gfxWheelFixed,
} from "nish/gfx/input"
import { GfxDrag, GfxPinch, GfxStick } from "nish/gfx/touch"
import { ACTION_RELEASE, EVENT_MOUSE, KEY_CHAR, KEY_SPACE } from "nish/term"

/** A native window event of \`kind\` at (\`x\`, \`y\`), as nishgfx_event_read writes it. */
const win = (kind: i32, key: i32, button: i32, x: i32, y: i32, dx: i32, dy: i32): i32[] => [
  kind,
  key,
  button,
  0,
  x,
  y,
  dx,
  dy,
  640,
  360,
]

/** Pushes one event and reads the step it makes. */
const step = (event: i32[]): GfxInput => {
  gfxPushWindowEvent(event)
  return gfxReadInput()
}

// The wheel: two notches down and half a notch right sum within the step.
gfxPushWindowEvent(win(7, 0, 0, 4, 4, 128, -256))
const wheel = step(win(7, 0, 0, 4, 4, 0, -256))
console.log(\`wheel \${wheel.wheelX} \${wheel.wheelY}\`)
const after = gfxReadInput()
console.log(\`wheel next \${after.wheelX} \${after.wheelY}\`)
console.log(\`wheel fixed \${gfxWheelFixed(0.0 / 0.0)} \${gfxWheelFixed(1.0 / 0.0)} \${gfxWheelFixed(1e30)} \${gfxWheelFixed(-1e30)} \${gfxWheelFixed(1.5)}\`)

// A stick: pushed past its rim, which holds its knob there, then back inside its dead zone.
const stick = new GfxStick(0, 0, 100, 100, 50.0, 0.2)
stick.update(step(win(9, 0, 1, 20, 20, 0, 0)))
stick.update(step(win(11, 0, 1, 120, 20, 0, 0)))
console.log(\`stick \${stick.x} \${stick.y} \${stick.held} \${stick.knobX}\`)
stick.update(step(win(11, 0, 1, 25, 20, 0, 0)))
console.log(\`stick dead \${stick.x} \${stick.held}\`)
stick.update(step(win(10, 0, 1, 25, 20, 0, 0)))
console.log(\`stick lifted \${stick.x} \${stick.held}\`)
const outside = new GfxStick(200, 0, 100, 100, 50.0, 0.2)
outside.update(step(win(9, 0, 1, 20, 20, 0, 0)))
console.log(\`stick outside \${outside.held}\`)
step(win(10, 0, 1, 20, 20, 0, 0))

// A pinch: two fingers spread to twice their distance.
const pinch = new GfxPinch()
gfxPushWindowEvent(win(9, 0, 2, 0, 0, 0, 0))
pinch.update(step(win(9, 0, 3, 100, 0, 0, 0)))
console.log(\`pinch start \${pinch.scale} \${pinch.active}\`)
pinch.update(step(win(11, 0, 3, 200, 0, 0, 0)))
console.log(\`pinch \${pinch.scale} \${pinch.dx} \${pinch.dy}\`)
gfxPushWindowEvent(win(10, 0, 2, 0, 0, 0, 0))
pinch.update(step(win(10, 0, 3, 200, 0, 0, 0)))
console.log(\`pinch end \${pinch.active}\`)

// A drag: a tap, a long press, and a move past the slop.
const tap = new GfxDrag(10.0, 500.0)
tap.update(step(win(9, 0, 4, 50, 50, 0, 0)), 16.0)
tap.update(step(win(10, 0, 4, 52, 50, 0, 0)), 16.0)
const tappedAtLift = tap.tapped
tap.update(gfxReadInput(), 16.0)
console.log(\`drag tap \${tappedAtLift || tap.tapped} \${tap.moved}\`)
const hold = new GfxDrag(10.0, 500.0)
hold.update(step(win(9, 0, 5, 50, 50, 0, 0)), 16.0)
let presses: i32 = 0
for (let i: i32 = 0; i < 40; i++) {
  hold.update(gfxReadInput(), 16.0)
  if (hold.longPressed) {
    presses++
  }
}
hold.update(step(win(10, 0, 5, 50, 50, 0, 0)), 16.0)
hold.update(gfxReadInput(), 16.0)
console.log(\`drag long \${presses} \${hold.tapped}\`)
const move = new GfxDrag(10.0, 500.0)
move.update(step(win(9, 0, 6, 50, 50, 0, 0)), 16.0)
move.update(step(win(11, 0, 6, 80, 50, 0, 0)), 16.0)
console.log(\`drag move \${move.moved} \${move.dx} \${move.dy}\`)
move.update(step(win(10, 0, 6, 80, 50, 0, 0)), 16.0)
move.update(gfxReadInput(), 16.0)
console.log(\`drag move tap \${move.tapped}\`)

// The action map: a key, a pad stick's dead zone, and the refused bindings.
const map = new GfxActionMap()
const jump = map.addButton("jump")
const walk = map.addAxes("walk")
const fire = map.addButton("fire")
const bound = map.bindKey(jump, KEY_SPACE, 0, 0.0, 0.0) && map.bindPadStick(walk, -1, 0, 1, 0.2)
console.log(\`action bound \${bound} \${map.bindMouse(fire, 1, 0.0, 0.0)} \${map.find("walk") === walk}\`)
map.update(step(win(2, 32, 0, 4, 4, 0, 0)))
console.log(\`action key \${map.down(jump)} \${map.pressed(jump)} \${map.lastDevice}\`)
map.update(gfxReadInput())
console.log(\`action held \${map.down(jump)} \${map.pressed(jump)}\`)
map.update(step(win(3, 32, 0, 4, 4, 0, 0)))
console.log(\`action up \${map.down(jump)} \${map.released(jump)}\`)
const pads = new GfxInput()
const pad = pads.pad(0)
if (pad !== null && pad.axes.length > 1) {
  pad.connected = true
  pad.axes[0] = 0.1
  map.update(pads)
  const inside = map.x(walk)
  pad.axes[0] = 0.6
  map.update(pads)
  console.log(\`action stick \${inside} \${map.x(walk) > 0.49 && map.x(walk) < 0.51} \${map.lastDevice}\`)
}
console.log(
  \`action refused \${map.bindMouse(fire, 4, 0.0, 0.0)} \${map.bindMouse(fire, 0, 0.0, 0.0)} \${map.bindPadButton(fire, 4, 0, 0.0, 0.0)} \${map.bindPadButton(fire, -2, 0, 0.0, 0.0)} \${map.bindKey(99, KEY_SPACE, 0, 0.0, 0.0)}\`
)

// Rumble: a pad out of range is refused, and the levels and time clamp.
console.log(\`rumble refused \${gfxPadRumble(4, 1.0, 1.0, 100)} \${gfxPadRumble(-1, 1.0, 1.0, 100)}\`)
const asked = gfxPadRumble(0, 0.5, 2.0, 99999)
console.log(\`rumble \${asked} \${GFX_PAD_RUMBLE[0]} \${GFX_PAD_RUMBLE[1]} \${GFX_PAD_RUMBLE[2]} \${GFX_PAD_RUMBLE[3]}\`)
gfxPadRumble(3, 0.0 / 0.0, -1.0, -5)
console.log(\`rumble low \${GFX_PAD_RUMBLE[12]} \${GFX_PAD_RUMBLE[13]} \${GFX_PAD_RUMBLE[14]} \${GFX_PAD_RUMBLE[15]}\`)

// A lost focus releases a held key, mouse button and finger.
gfxPushWindowEvent(win(2, 97, 0, 4, 4, 0, 0))
gfxPushWindowEvent(win(5, 0, 1, 4, 4, 0, 0))
const held = step(win(9, 0, 7, 4, 4, 0, 0))
map.update(held)
console.log(\`focus held \${held.isDown(KEY_CHAR, 97)} \${held.touchCount()} \${map.down(fire)} \${held.focused}\`)
const lost = step(win(17, 0, 0, 4, 4, 0, 0))
map.update(lost)
let releases: i32 = 0
for (const e of lost.step.events) {
  if (e.type === EVENT_MOUSE && e.action === ACTION_RELEASE) {
    releases++
  }
}
console.log(\`focus lost \${lost.isDown(KEY_CHAR, 97)} \${lost.touchCount()} \${releases} \${map.down(fire)} \${lost.focused}\`)
const back = step(win(18, 0, 0, 4, 4, 0, 0))
console.log(\`focus back \${back.focused}\`)
`

// Each rule PROGRAM prints, and the line it must print.
const NATIVE_LINES = [
  ["a native wheel sums its notches as 48 pixels each within the step", "wheel 24 96"],
  ["the wheel starts each step at zero", "wheel next 0 0"],
  [
    "gfxWheelFixed drops a NaN and an infinity and clamps a huge delta",
    "wheel fixed 0 0 16777216 -16777216 384",
  ],
  ["a GfxStick pushed past its rim reads 1 with its knob on the rim", "stick 1 0 true 70"],
  ["a GfxStick inside its dead zone reads 0", "stick dead 0 true"],
  ["a GfxStick lets go when its finger lifts", "stick lifted 0 false"],
  ["a GfxStick ignores a touch outside its region", "stick outside false"],
  ["a GfxPinch starts at scale 1", "pinch start 1 true"],
  ["a GfxPinch reads the spread and the centre's move", "pinch 2 50 0"],
  ["a GfxPinch ends when a finger lifts", "pinch end false"],
  ["a GfxDrag lifted within its slop is a tap", "drag tap true false"],
  ["a GfxDrag held still past its time is one long press and no tap", "drag long 1 false"],
  ["a GfxDrag past its slop moves by the step's motion", "drag move true 30 0"],
  ["a GfxDrag that moved is no tap", "drag move tap false"],
  ["GfxActionMap binds a key, a pad stick and a mouse button", "action bound true true true"],
  ["a key's action is down and pressed on its press, from the keyboard", "action key true true 1"],
  ["a held key's action is down and not pressed again", "action held true false"],
  ["a key's action is released on its release", "action up false true"],
  ["a pad stick's action reads 0 in its dead zone and rescales past it", "action stick 0 true 3"],
  ["GfxActionMap refuses a bad mouse button, pad or action", "action refused false false false false false"],
  ["gfxPadRumble refuses a pad out of range", "rumble refused false false"],
  ["gfxPadRumble clamps its levels and its time", "rumble true 1 32768 65535 10000"],
  ["gfxPadRumble reads a NaN or negative level as 0", "rumble low 1 0 0 0"],
  ["a key, mouse button and finger are held before the focus is lost", "focus held true 1 true true"],
  ["a lost focus releases the held key, mouse button and finger", "focus lost false 0 1 false false"],
  ["a gained focus reads as focused", "focus back true"],
]

const nativeChecks = ({ has, check, skip, shown, nish, root, buildDir }) => {
  if (!has("clang")) {
    skip("gfx: clang is not on PATH, so nish/gfx's game input is not checked natively")
    return
  }
  const dir = path.join(buildDir, "gfx-input")
  fs.rmSync(dir, { recursive: true, force: true })
  fs.mkdirSync(dir, { recursive: true })
  const file = path.join(dir, "input.ts")
  fs.writeFileSync(file, PROGRAM)
  const exe = path.join(dir, "input")
  const linked = spawnSync(nish, [file, "--allow-panics", "--link", exe], { cwd: root, encoding: "utf8" })
  const ran = linked.status === 0 ? spawnSync(exe, [], { encoding: "utf8", timeout: 30000 }) : linked
  check("gfx input: the native input program links and runs to 0", ran.status === 0, shown(ran))
  const lines = (ran.stdout ?? "").split("\n")
  for (const [rule, line] of NATIVE_LINES) {
    check(`gfx input: ${rule}`, lines.includes(line), `want ${line}\ngot: ${lines.join(" | ")}`)
  }
}

// An input over a ring the test reads back as 7-word records.
const rig = (rumble) => {
  const words = []
  const ring = { free: () => 448 - words.length, push: (w) => words.push(w) }
  const canvas = {
    getBoundingClientRect: () => ({ left: 0, top: 0, width: 640, height: 360 }),
    setPointerCapture: () => undefined,
  }
  const input = createGfxInput({ ring, canvas, size: () => [640, 360], rumble })
  const records = () => {
    const out = []
    for (let i = 0; i + 7 <= words.length; i += 7) {
      out.push(words.slice(i, i + 7))
    }
    words.length = 0
    return out
  }
  return { input, records }
}

// The wheel records a scroll of `deltaX`, `deltaY` in `deltaMode` makes.
const wheelRecords = (deltaMode, deltaX, deltaY) => {
  const { input, records } = rig()
  input.wheel({ deltaMode, deltaX, deltaY, clientX: 10, clientY: 10, preventDefault: () => undefined })
  return records().filter((r) => r[0] === 20)
}

const same = (a, b) => JSON.stringify(a) === JSON.stringify(b)

// Runs `f` with navigator.getGamepads answering `list`.
const withPads = (list, f) => {
  const before = Object.getOwnPropertyDescriptor(globalThis, "navigator")
  Object.defineProperty(globalThis, "navigator", { value: { getGamepads: () => list }, configurable: true })
  try {
    f()
  } finally {
    if (before === undefined) {
      delete globalThis.navigator
    } else {
      Object.defineProperty(globalThis, "navigator", before)
    }
  }
}

// A pad whose vibrationActuator records each effect it is asked to play.
const motorPad = (played) => ({
  vibrationActuator: {
    playEffect: (type, params) => {
      played.push([type, params])
      return Promise.resolve("complete")
    },
  },
})

const pageChecks = ({ check }) => {
  const pixel = wheelRecords(0, 0, 3)
  check(
    "gfx input: a page wheel in pixels records its delta as is",
    same(pixel, [[20, 0, 0, 0, 0, 0, 768]]),
    JSON.stringify(pixel)
  )
  const line = wheelRecords(1, 2, -1)
  check(
    "gfx input: a page wheel in lines records 16 pixels a line",
    same(line, [[20, 0, 0, 0, 0, 8192, -4096]]),
    JSON.stringify(line)
  )
  const page = wheelRecords(2, 0, 1)
  check(
    "gfx input: a page wheel in pages records the canvas height a page",
    same(page, [[20, 0, 0, 0, 0, 0, 360 * 256]]),
    JSON.stringify(page)
  )
  const nan = wheelRecords(0, Number.NaN, Number.POSITIVE_INFINITY)
  check("gfx input: a page wheel of NaN or infinity records no scroll", same(nan, []), JSON.stringify(nan))
  const huge = wheelRecords(0, -1e30, 1e30)
  check(
    "gfx input: a page wheel's huge delta clamps to 65536 pixels",
    same(huge, [[20, 0, 0, 0, 0, -65536 * 256, 65536 * 256]]),
    JSON.stringify(huge)
  )

  const words = new Int32Array(16)
  words.set([1, 32768, 65535, 250], 4)
  const played = []
  withPads([null, motorPad(played), motorPad(played), null], () => rig(() => words).input.playRumble())
  check(
    "gfx input: a page rumble plays dual-rumble on the asked pad's vibrationActuator",
    same(played, [["dual-rumble", { duration: 250, strongMagnitude: 32768 / 65535, weakMagnitude: 1 }]]),
    JSON.stringify(played)
  )
  check("gfx input: a page rumble clears the ask it played", words[4] === 0, String(words[4]))
  const again = []
  withPads([null, motorPad(again)], () => rig(() => words).input.playRumble())
  check("gfx input: a cleared rumble ask plays nothing", again.length === 0, JSON.stringify(again))
  const short = new Int32Array(4).fill(1)
  const shortPlayed = []
  withPads([motorPad(shortPlayed)], () => rig(() => short).input.playRumble())
  check(
    "gfx input: a page rumble of fewer words than four pads plays nothing",
    shortPlayed.length === 0 && short[0] === 1,
    JSON.stringify(shortPlayed)
  )
  const lone = new Int32Array(16)
  lone.set([1, 65535, 65535, 100], 8)
  let threw = null
  try {
    withPads([{}, {}, {}], () => rig(() => lone).input.playRumble())
  } catch (e) {
    threw = e
  }
  check(
    "gfx input: a page rumble on a pad with no motors is a no-op",
    threw === null && lone[8] === 0,
    String(threw)
  )
}

// biome-ignore lint/style/noDefaultExport: tests/gfx.js calls each checks module's default export.
export default (helpers) => {
  nativeChecks(helpers)
  pageChecks(helpers)
}
