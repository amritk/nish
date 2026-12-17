// WP101 S2's checks: nish/gfx's game input. The native side runs PROGRAM,
// which this file writes and builds, and checks its lines one rule at a
// time: the wheel's pixel sums and clamp, GfxStick, GfxPinch and GfxDrag
// from scripted touches, GfxActionMap's bindings and dead zones,
// gfxPadRumble's range and clamps, and a lost focus releasing what is held.
// The page side drives runtime/page-gfx.mjs's createGfxInput: the wheel by
// deltaMode, a NaN and a huge delta, and rumble reaching a stubbed
// vibrationActuator. Each guard has a mutant that drops it: NATIVE_MUTANTS
// relinks PROGRAM against edited copies of std/gfx/{input,touch,actions}.ts
// through tests/gfx/demo-kit.js and checks the edit loses its line (or, for
// gfxPadRumble's range, no longer links), and PAGE_MUTANTS loads an edited
// page-gfx.mjs and checks the edit fails its page check. docs/security/gfx.md
// cites each check by its exact name.
import fs from "node:fs"
import path from "node:path"
import { spawnSync } from "node:child_process"
import { pathToFileURL } from "node:url"
import { createGfxInput } from "../../../runtime/page-gfx.mjs"
import { demoKit } from "../demo-kit.js"

const PROGRAM = `// tests/gfx/checks/input.js writes and runs this program: nish/gfx's game
// input rules, one line a rule.
import { GfxActionMap } from "nish/gfx/actions"
import {
  GFX_PAD_RUMBLE,
  GfxInput,
  GfxPad,
  gfxPadRumble,
  gfxPushWindowEvent,
  gfxReadInput,
  gfxWheelFixed,
} from "nish/gfx/input"
import { GfxDrag, GfxPinch, GfxStick } from "nish/gfx/touch"
import { ACTION_RELEASE, EVENT_MOUSE, KEY_CHAR, KEY_SPACE } from "nish/term"

/** Sets pad \`p\`'s axis \`i\` to \`v\`, as a page or a native pad read would. */
const setAxis = (p: GfxPad, i: i32, v: f64): void => {
  if (i >= 0 && i < p.axes.length) {
    p.axes[i] = v
  }
}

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
console.log(\`wheel fixed \${gfxWheelFixed(1e30)} \${gfxWheelFixed(-1e30)} \${gfxWheelFixed(1.5)}\`)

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
const tappedAtDown = tap.tapped
tap.update(step(win(10, 0, 4, 52, 50, 0, 0)), 16.0)
const tappedAtLift = tap.tapped
tap.update(gfxReadInput(), 16.0)
console.log(\`drag tap \${tappedAtDown} \${tappedAtLift} \${tap.tapped} \${tap.moved}\`)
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
console.log(\`drag move tap \${move.tapped}\`)
const moveHold = new GfxDrag(10.0, 500.0)
moveHold.update(step(win(9, 0, 8, 50, 50, 0, 0)), 16.0)
moveHold.update(step(win(11, 0, 8, 80, 50, 0, 0)), 16.0)
let moveHoldPresses: i32 = 0
for (let i: i32 = 0; i < 40; i++) {
  moveHold.update(gfxReadInput(), 16.0)
  if (moveHold.longPressed) {
    moveHoldPresses++
  }
}
moveHold.update(step(win(10, 0, 8, 80, 50, 0, 0)), 16.0)
console.log(\`drag move hold \${moveHoldPresses}\`)

// A drag that a second finger joined: the second finger left alone is no
// tap and no long press, and starts no drag until every finger has lifted.
const pinched = new GfxDrag(10.0, 500.0)
let pinchedTapped = false
pinched.update(step(win(9, 0, 40, 50, 50, 0, 0)), 16.0)
pinched.update(step(win(9, 0, 41, 150, 50, 0, 0)), 16.0)
pinched.update(step(win(10, 0, 40, 50, 50, 0, 0)), 16.0)
const pinchedDown = pinched.down
pinchedTapped = pinchedTapped || pinched.tapped
pinched.update(step(win(10, 0, 41, 150, 50, 0, 0)), 16.0)
pinchedTapped = pinchedTapped || pinched.tapped
pinched.update(gfxReadInput(), 16.0)
pinchedTapped = pinchedTapped || pinched.tapped
console.log(\`drag pinch lift tapped \${pinchedTapped}\`)
console.log(\`drag pinch lift down \${pinchedDown}\`)
const rested = new GfxDrag(10.0, 500.0)
let restedPresses: i32 = 0
let restedTapped = false
let restedDown = false
rested.update(step(win(9, 0, 42, 50, 50, 0, 0)), 16.0)
rested.update(step(win(9, 0, 43, 150, 50, 0, 0)), 16.0)
rested.update(step(win(10, 0, 42, 50, 50, 0, 0)), 16.0)
for (let i: i32 = 0; i < 40; i++) {
  rested.update(gfxReadInput(), 16.0)
  if (rested.longPressed) {
    restedPresses++
  }
  restedDown = restedDown || rested.down
}
rested.update(step(win(10, 0, 43, 150, 50, 0, 0)), 16.0)
restedTapped = restedTapped || rested.tapped
rested.update(gfxReadInput(), 16.0)
restedTapped = restedTapped || rested.tapped
console.log(\`drag pinch hold \${restedPresses} \${restedTapped} \${restedDown}\`)
rested.update(step(win(9, 0, 44, 50, 50, 0, 0)), 16.0)
rested.update(step(win(10, 0, 44, 50, 50, 0, 0)), 16.0)
console.log(\`drag after lift \${rested.tapped}\`)
const joined = new GfxDrag(10.0, 500.0)
joined.update(step(win(9, 0, 45, 50, 50, 0, 0)), 16.0)
joined.update(step(win(11, 0, 45, 55, 50, 0, 0)), 16.0)
gfxPushWindowEvent(win(9, 0, 46, 200, 200, 0, 0))
joined.update(step(win(11, 0, 45, 58, 50, 0, 0)), 16.0)
const joinedDx = joined.dx
gfxPushWindowEvent(win(11, 0, 46, 260, 260, 0, 0))
joined.update(step(win(11, 0, 45, 60, 50, 0, 0)), 16.0)
console.log(\`drag joined \${joinedDx} \${joined.dx} \${joined.moved}\`)
joined.update(step(win(11, 0, 45, 90, 50, 0, 0)), 16.0)
console.log(\`drag joined far \${joined.dx} \${joined.x} \${joined.moved}\`)
joined.update(step(win(10, 0, 45, 90, 50, 0, 0)), 16.0)
console.log(\`drag joined lift tap \${joined.tapped}\`)
console.log(\`drag joined rest down \${joined.down}\`)
joined.update(step(win(10, 0, 46, 260, 260, 0, 0)), 16.0)

// A stick whose finger lifts while another rests inside it takes that one,
// anchored where it rests.
const anchor = new GfxStick(0, 0, 200, 200, 50.0, 0.2)
anchor.update(step(win(9, 0, 30, 20, 20, 0, 0)))
anchor.update(step(win(11, 0, 30, 120, 20, 0, 0)))
anchor.update(step(win(9, 0, 31, 80, 80, 0, 0)))
const anchorX = anchor.x
anchor.update(step(win(10, 0, 30, 120, 20, 0, 0)))
console.log(\`stick anchor \${anchorX} \${anchor.x} \${anchor.knobX} \${anchor.held}\`)
anchor.update(step(win(11, 0, 31, 80, 30, 0, 0)))
console.log(\`stick anchor move \${anchor.x} \${anchor.y}\`)
anchor.update(step(win(10, 0, 31, 80, 30, 0, 0)))

// A pinch ignores a third finger, and takes the next two down when one of
// its own lifts.
const three = new GfxPinch()
gfxPushWindowEvent(win(9, 0, 50, 0, 0, 0, 0))
three.update(step(win(9, 0, 51, 100, 0, 0, 0)))
three.update(step(win(9, 0, 52, 300, 300, 0, 0)))
console.log(\`pinch third \${three.scale} \${three.dx} \${three.active}\`)
three.update(step(win(11, 0, 50, -100, 0, 0, 0)))
console.log(\`pinch third spread \${three.scale} \${three.dx} \${three.dy}\`)
three.update(step(win(10, 0, 50, -100, 0, 0, 0)))
console.log(\`pinch third repick \${three.scale} \${three.dx} \${three.dy} \${three.active}\`)
gfxPushWindowEvent(win(10, 0, 51, 100, 0, 0, 0))
three.update(step(win(10, 0, 52, 300, 300, 0, 0)))
const halves = new GfxPinch()
gfxPushWindowEvent(win(9, 0, 53, 0, 0, 0, 0))
halves.update(step(win(9, 0, 54, 100, 0, 0, 0)))
halves.update(step(win(10, 0, 53, 0, 0, 0, 0)))
console.log(\`pinch one up \${halves.active} \${halves.scale} \${halves.dx}\`)
halves.update(step(win(10, 0, 54, 100, 0, 0, 0)))
console.log(\`pinch none \${halves.active} \${halves.scale}\`)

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
// A key and a mouse button pressed and let go within one step: the level
// reads up at the update, so only the step's press events show the tap.
gfxPushWindowEvent(win(2, 32, 0, 4, 4, 0, 0))
map.update(step(win(3, 32, 0, 4, 4, 0, 0)))
console.log(\`action tap \${map.down(jump)} \${map.pressed(jump)} \${map.released(jump)}\`)
map.update(gfxReadInput())
console.log(\`action tap after \${map.down(jump)} \${map.pressed(jump)} \${map.released(jump)}\`)
gfxPushWindowEvent(win(5, 0, 1, 4, 4, 0, 0))
map.update(step(win(6, 0, 1, 4, 4, 0, 0)))
console.log(\`action click \${map.down(fire)} \${map.pressed(fire)} \${map.released(fire)} \${map.lastDevice}\`)
const pads = new GfxInput()
const pad = pads.pad(0)
if (pad !== null && pad.axes.length > 1) {
  pad.connected = true
  setAxis(pad, 0, 0.1)
  map.update(pads)
  const inside = map.x(walk)
  setAxis(pad, 0, 0.6)
  map.update(pads)
  console.log(\`action stick \${inside} \${map.x(walk) > 0.49 && map.x(walk) < 0.51} \${map.lastDevice}\`)
}
// A second map over pads set by hand: one pad or any pad, a round dead
// zone, a trigger, the dead zone's clamp, a pad button, a touch stick, and
// two keys held at once.
const near = (v: f64, want: f64): boolean => {
  return v > want - 0.001 && v < want + 0.001
}
const map2 = new GfxActionMap()
const one = map2.addAxes("one")
const any = map2.addAxes("any")
const trigger = map2.addAxes("trigger")
const wide = map2.addAxes("wide")
const below = map2.addAxes("below")
const both = map2.addAxes("both")
const south = map2.addButton("south")
const bound2 =
  map2.bindPadStick(one, 1, 0, 1, 0.2) &&
  map2.bindPadStick(any, -1, 0, 1, 0.2) &&
  map2.bindPadAxis(trigger, 0, 4, 1, 0.2, 1.0, 0.0) &&
  map2.bindPadAxis(wide, 0, 2, 1, 5.0, 1.0, 0.0) &&
  map2.bindPadAxis(below, 0, 3, -1, -1.0, 0.0, 1.0) &&
  map2.bindPadAxis(both, 0, 5, 1, 0.0, 1.0, 0.0) &&
  map2.bindPadAxis(both, 0, 4, 1, 0.0, 0.0, 1.0) &&
  map2.bindPadButton(south, 1, 0, 0.0, 0.0)
console.log(\`action bound pads \${bound2}\`)
const twoPads = new GfxInput()
const pad0 = twoPads.pad(0)
const pad1 = twoPads.pad(1)
if (pad0 !== null && pad1 !== null && pad0.axes.length > 5 && pad1.axes.length > 1) {
  pad0.connected = true
  pad1.connected = true
  setAxis(pad0, 0, 0.6)
  map2.update(twoPads)
  const onePad0 = map2.x(one)
  const anyPad0 = map2.x(any)
  setAxis(pad0, 0, 0.0)
  setAxis(pad1, 0, 0.6)
  map2.update(twoPads)
  console.log(\`action one pad \${onePad0} \${near(anyPad0, 0.5)} \${near(map2.x(one), 0.5)} \${near(map2.x(any), 0.5)}\`)
  setAxis(pad1, 0, 0.0)
  setAxis(pad0, 0, 0.15)
  setAxis(pad0, 1, 0.15)
  map2.update(twoPads)
  console.log(\`action round \${map2.x(any) > 0.0} \${map2.y(any) > 0.0} \${map2.x(any) < 0.02}\`)
  setAxis(pad0, 0, 0.0)
  setAxis(pad0, 1, 0.0)
  setAxis(pad0, 4, 0.6)
  setAxis(pad0, 2, 0.97)
  setAxis(pad0, 3, -0.5)
  map2.update(twoPads)
  console.log(\`action axis \${near(map2.x(trigger), 0.5)} \${near(map2.x(wide), 0.4)} \${near(map2.y(below), 0.5)}\`)
  setAxis(pad0, 4, 0.0)
  setAxis(pad0, 2, 0.0)
  setAxis(pad0, 3, 0.0)
  setAxis(pad0, 5, 2.0)
  setAxis(pad0, 4, 1.0)
  map2.update(twoPads)
  console.log(\`action capped \${near(map2.x(both), 0.7071)} \${near(map2.y(both), 0.7071)}\`)
  setAxis(pad0, 5, 0.0)
  setAxis(pad0, 4, 0.0)
  pad0.buttons = 1
  map2.update(twoPads)
  const southOn0 = map2.down(south)
  pad0.buttons = 0
  pad1.buttons = 1
  map2.update(twoPads)
  console.log(\`action pad button \${southOn0} \${map2.down(south)} \${map2.lastDevice}\`)
}
const map3 = new GfxActionMap()
const steer = map3.addAxes("steer")
const thumb = new GfxStick(0, 0, 100, 100, 50.0, 0.2)
const bound3 =
  map3.bindStick(steer, thumb) &&
  map3.bindKey(steer, KEY_CHAR, 100, 1.0, 0.0) &&
  map3.bindKey(steer, KEY_CHAR, 115, 0.0, 1.0)
thumb.x = 0.5
map3.update(gfxReadInput())
console.log(\`action touch stick \${bound3} \${map3.x(steer)} \${map3.lastDevice}\`)
thumb.x = 0.0
gfxPushWindowEvent(win(2, 100, 0, 4, 4, 0, 0))
map3.update(step(win(2, 115, 0, 4, 4, 0, 0)))
console.log(\`action diagonal \${near(map3.x(steer), 0.7071)} \${near(map3.y(steer), 0.7071)}\`)
gfxPushWindowEvent(win(3, 100, 0, 4, 4, 0, 0))
map3.update(step(win(3, 115, 0, 4, 4, 0, 0)))
console.log(
  \`action refused \${map.bindMouse(fire, 4, 0.0, 0.0)} \${map.bindMouse(fire, 0, 0.0, 0.0)} \${map.bindPadButton(fire, 4, 0, 0.0, 0.0)} \${map.bindPadButton(fire, -2, 0, 0.0, 0.0)} \${map.bindKey(99, KEY_SPACE, 0, 0.0, 0.0)}\`
)

// Rumble: a pad out of range is refused, and the levels and time clamp.
console.log(\`rumble refused \${gfxPadRumble(4, 1.0, 1.0, 100)} \${gfxPadRumble(-1, 1.0, 1.0, 100)}\`)
const asked = gfxPadRumble(0, 0.5, 2.0, 99999)
console.log(\`rumble \${asked} \${GFX_PAD_RUMBLE[0]} \${GFX_PAD_RUMBLE[1]}\`)
console.log(\`rumble high \${GFX_PAD_RUMBLE[2]}\`)
console.log(\`rumble time \${GFX_PAD_RUMBLE[3]}\`)
gfxPadRumble(3, 0.0 / 0.0, -1.0, -5)
console.log(\`rumble low \${GFX_PAD_RUMBLE[12]} \${GFX_PAD_RUMBLE[15]}\`)
console.log(\`rumble low negative \${GFX_PAD_RUMBLE[14]}\`)
console.log(\`rumble low nan \${GFX_PAD_RUMBLE[13]}\`)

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
  if (e.type === EVENT_MOUSE && e.action === ACTION_RELEASE && releases < 100) {
    releases++
  }
}
console.log(\`focus lost \${lost.isDown(KEY_CHAR, 97)} \${lost.touchCount()} \${releases} \${map.down(fire)} \${lost.focused}\`)
const back = step(win(18, 0, 0, 4, 4, 0, 0))
console.log(\`focus back \${back.focused}\`)

// Last, as a mutant that lets a NaN through may stop the program here.
console.log(\`wheel nan \${gfxWheelFixed(0.0 / 0.0)} \${gfxWheelFixed(1.0 / 0.0)}\`)
`

// Each rule PROGRAM prints, and the line it must print.
const NATIVE_LINES = [
  ["a native wheel sums its notches as 48 pixels each within the step", "wheel 24 96"],
  ["the wheel starts each step at zero", "wheel next 0 0"],
  ["gfxWheelFixed clamps a huge delta", "wheel fixed 16777216 -16777216 384"],
  ["gfxWheelFixed drops a NaN and an infinity", "wheel nan 0 0"],
  ["a GfxStick pushed past its rim reads 1 with its knob on the rim", "stick 1 0 true 70"],
  ["a GfxStick inside its dead zone reads 0", "stick dead 0 true"],
  ["a GfxStick lets go when its finger lifts", "stick lifted 0 false"],
  ["a GfxStick ignores a touch outside its region", "stick outside false"],
  ["a GfxPinch starts at scale 1", "pinch start 1 true"],
  ["a GfxPinch reads the spread and the centre's move", "pinch 2 50 0"],
  ["a GfxPinch ends when a finger lifts", "pinch end false"],
  ["a GfxDrag lifted within its slop is a tap, on the step of its lift", "drag tap false true false false"],
  ["a GfxDrag held still past its time is one long press and no tap", "drag long 1 false"],
  ["a GfxDrag past its slop moves by the step's motion", "drag move true 30 0"],
  ["a GfxDrag that moved is no tap", "drag move tap false"],
  ["a GfxDrag held past its time after it moved is no long press", "drag move hold 0"],
  ["a GfxDrag pinched and then lifted is no tap", "drag pinch lift tapped false"],
  ["a GfxDrag starts no drag on the finger left after a pinch", "drag pinch lift down false"],
  ["a GfxDrag held by the finger left after a pinch is no long press", "drag pinch hold 0 false false"],
  ["a GfxDrag starts again once every finger has lifted", "drag after lift true"],
  ["a GfxDrag a second finger joins reports no motion", "drag joined 0 0 false"],
  ["a GfxDrag a second finger joined moves past its slop with no motion", "drag joined far 0 55 false"],
  ["a GfxDrag a second finger joined is no tap on its lift", "drag joined lift tap false"],
  ["a GfxDrag a second finger joined does not start on the finger left", "drag joined rest down false"],
  [
    "a GfxStick whose finger lifts takes one resting inside it, anchored where it rests",
    "stick anchor 1 0 80 true",
  ],
  ["a GfxStick re-anchored reads its push from the new anchor", "stick anchor move 0 -1"],
  ["a GfxPinch keeps its pair when a third finger lands", "pinch third 1 0 true"],
  ["a GfxPinch reads its pair's spread with a third finger down", "pinch third spread 2 -50 0"],
  ["a GfxPinch picks a new pair, at scale 1, when one of its pair lifts", "pinch third repick 1 0 0 true"],
  ["a GfxPinch ends when one finger of two lifts", "pinch one up false 1 0"],
  ["a GfxPinch stays ended when the last finger lifts", "pinch none false 1"],
  ["GfxActionMap binds a key, a pad stick and a mouse button", "action bound true true true"],
  ["a key's action is down and pressed on its press, from the keyboard", "action key true true 1"],
  ["a held key's action is down and not pressed again", "action held true false"],
  ["a key's action is released on its release", "action up false true"],
  ["a key pressed and let go within one step presses and releases its action", "action tap false true true"],
  [
    "a tapped action is neither pressed nor released again on the next step",
    "action tap after false false false",
  ],
  [
    "a mouse button pressed and let go within one step presses and releases its action",
    "action click false true true 2",
  ],
  ["a pad stick's action reads 0 in its dead zone and rescales past it", "action stick 0 true 3"],
  ["GfxActionMap binds a pad axis, a pad stick and a pad button", "action bound pads true"],
  ["a stick bound to one pad reads only that pad", "action one pad 0 true true true"],
  ["a pad stick's dead zone is round, so a diagonal inside it reads 0", "action round true true true"],
  ["a pad axis's dead zone is clamped below 1 and at 0", "action axis true true true"],
  ["a pad axis caps its level at 1 before the action normalises", "action capped true true"],
  ["a pad button bound to one pad is down only from that pad", "action pad button false true 3"],
  ["a GfxStick bound to an action reads through it", "action touch stick true 0.5 4"],
  ["an action's axes longer than 1 are normalised to length 1", "action diagonal true true"],
  ["GfxActionMap refuses a bad mouse button, pad or action", "action refused false false false false false"],
  ["gfxPadRumble refuses a pad out of range", "rumble refused false false"],
  ["gfxPadRumble scales its levels to 0..65535", "rumble true 1 32768"],
  ["gfxPadRumble clamps a level above 1 to 65535", "rumble high 65535"],
  ["gfxPadRumble clamps its time to 10 seconds", "rumble time 10000"],
  ["gfxPadRumble clamps a negative time to 0", "rumble low 1 0"],
  ["gfxPadRumble reads a negative level as 0", "rumble low negative 0"],
  ["gfxPadRumble reads a NaN level as 0", "rumble low nan 0"],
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

// An input from `create` over a ring the test reads back as 7-word records.
const rig = (create, rumble) => {
  const words = []
  const ring = { free: () => 448 - words.length, push: (w) => words.push(w) }
  const canvas = {
    getBoundingClientRect: () => ({ left: 0, top: 0, width: 640, height: 360 }),
    setPointerCapture: () => undefined,
  }
  const input = create({ ring, canvas, size: () => [640, 360], rumble })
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

// The wheel records a scroll of `deltaX`, `deltaY` in `deltaMode` makes, under `create`.
const wheelRecords = (create, deltaMode, deltaX, deltaY) => {
  const { input, records } = rig(create)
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

// The page checks run against `create`, a createGfxInput, each reported to
// `check`: the shipped module's, or a mutant's, whose checks are collected.
const pageRun = (create, check) => {
  const pixel = wheelRecords(create, 0, 0, 3)
  check(
    "gfx input: a page wheel in pixels records its delta as is",
    same(pixel, [[20, 0, 0, 0, 0, 0, 768]]),
    JSON.stringify(pixel)
  )
  const line = wheelRecords(create, 1, 2, -1)
  check(
    "gfx input: a page wheel in lines records 16 pixels a line",
    same(line, [[20, 0, 0, 0, 0, 8192, -4096]]),
    JSON.stringify(line)
  )
  const page = wheelRecords(create, 2, 0, 1)
  check(
    "gfx input: a page wheel in pages records the canvas height a page",
    same(page, [[20, 0, 0, 0, 0, 0, 360 * 256]]),
    JSON.stringify(page)
  )
  const nan = wheelRecords(create, 0, Number.NaN, Number.POSITIVE_INFINITY)
  check("gfx input: a page wheel of NaN or infinity records no scroll", same(nan, []), JSON.stringify(nan))
  const huge = wheelRecords(create, 0, -1e30, 1e30)
  check(
    "gfx input: a page wheel's huge delta clamps to 65536 pixels",
    same(huge, [[20, 0, 0, 0, 0, -65536 * 256, 65536 * 256]]),
    JSON.stringify(huge)
  )

  const words = new Int32Array(16)
  words.set([1, 32768, 65535, 250], 4)
  const played = []
  withPads([null, motorPad(played), motorPad(played), null], () =>
    rig(create, () => words).input.playRumble()
  )
  check(
    "gfx input: a page rumble plays dual-rumble on the asked pad's vibrationActuator",
    same(played, [["dual-rumble", { duration: 250, strongMagnitude: 32768 / 65535, weakMagnitude: 1 }]]),
    JSON.stringify(played)
  )
  check("gfx input: a page rumble clears the ask it played", words[4] === 0, String(words[4]))
  const again = []
  withPads([null, motorPad(again)], () => rig(create, () => words).input.playRumble())
  check("gfx input: a cleared rumble ask plays nothing", again.length === 0, JSON.stringify(again))
  const short = new Int32Array(4).fill(1)
  const shortPlayed = []
  withPads([motorPad(shortPlayed)], () => rig(create, () => short).input.playRumble())
  check(
    "gfx input: a page rumble of fewer words than four pads plays nothing",
    shortPlayed.length === 0 && short[0] === 1,
    JSON.stringify(shortPlayed)
  )
  const lone = new Int32Array(16)
  lone.set([1, 65535, 65535, 100], 8)
  let threw = null
  try {
    withPads([{}, {}, {}], () => rig(create, () => lone).input.playRumble())
  } catch (e) {
    threw = e
  }
  check(
    "gfx input: a page rumble on a pad with no motors is a no-op",
    threw === null && lone[8] === 0,
    String(threw)
  )
}

// The native mutants: each relinks PROGRAM against copies of nish/gfx's input
// modules with one or more guards dropped, and each dropped guard loses a
// line of NATIVE_LINES no other edit of its mutant loses. `refused` marks a
// mutant the compiler's no-panic rule refuses to link at all. A `picked`
// mutant's edits share state (GfxDrag's `moved`, `spent` and `waitLift`), so
// one could hide what another drops: each `to` keeps the guard unless its
// PICKED holds, the binary runs once per edit with NISH_GFX_MUTANT naming
// that edit alone, and once with none, where it must print every line.
const NATIVE_MUTANTS = [
  {
    name: "input",
    target: "input.ts",
    edits: [
      {
        guard: "the native wheel clamp",
        was: "  const v = Math.min(Math.max(px, -max), max)",
        to: "  const v = Math.min(Math.max(px, px - max), px + max)",
        line: "wheel fixed 16777216 -16777216 384",
      },
      {
        guard: "the release a lost focus makes",
        was: "    pushed = gfxNativeReleaseAll()",
        to: "    pushed = false",
        line: "focus lost false 0 1 false false",
      },
      {
        guard: "the native wheel's NaN and infinity guard",
        was: "  if (px - px !== 0.0) {",
        to: "  if (false) {",
        line: "wheel nan 0 0",
      },
      {
        guard: "gfxPadRumble's level clamp at 0",
        was: "  if (!(v > 0.0)) {",
        to: "  if (false) {",
        line: "rumble low negative 0",
      },
      {
        guard: "gfxPadRumble's time clamp",
        was: "Math.min(Math.max(ms, 0), GFX_RUMBLE_MAX_MS)",
        to: "ms",
        line: "rumble time 10000",
      },
    ],
  },
  {
    name: "rumble",
    target: "input.ts",
    refused: "this index is not proven to be in range",
    edits: [
      {
        guard: "gfxPadRumble's pad and slot range",
        was: "  if (pad < 0 || pad >= GFX_PADS) {\n    return false\n  }\n  const base: i32 = 4 * pad\n  if (base < 0 || base + 3 >= toI32(GFX_PAD_RUMBLE.length)) {",
        to: "  const base: i32 = 4 * pad\n  if (false) {",
      },
    ],
  },
  {
    name: "actions",
    target: "actions.ts",
    edits: [
      {
        guard: "the radial dead zone",
        was: "const len = Math.sqrt(ax * ax + ay * ay)",
        to: "const len = Math.max(Math.abs(ax), Math.abs(ay))",
        line: "action round true true true",
      },
      {
        guard: "the normalisation of a pair longer than 1",
        was: "if (len > 1.0) {",
        to: "if (len > 9.0) {",
        line: "action diagonal true true",
      },
      {
        guard: "the dead zone's clamp",
        was: "const gfxDeadZone = (d: f64): f64 => (d >= 0.0 ? Math.min(d, 0.95) : 0.0)",
        to: "const gfxDeadZone = (d: f64): f64 => d",
        line: "action axis true true true",
      },
      {
        guard: "a stick binding's pad filter",
        was: "if (pad.connected && (b.pad === -1 || b.pad === p)) {\n      const ax",
        to: "if (pad.connected) {\n      const ax",
        line: "action one pad 0 true true true",
      },
      {
        guard: "a pad button binding's pad filter",
        was: "if (pad.connected && (b.pad === -1 || b.pad === p)) {\n        let v",
        to: "if (pad.connected) {\n        let v",
        line: "action pad button false true 3",
      },
    ],
  },
  {
    name: "cap",
    target: "actions.ts",
    edits: [
      {
        guard: "a level's cap at 1",
        was: "          v = v < 1.0 ? v : 1.0\n",
        to: "",
        line: "action capped true true",
      },
    ],
  },
  {
    name: "tap",
    target: "actions.ts",
    picked: true,
    edits: [
      {
        guard: "a key's press within the step",
        was: "const tap = !active && gfxBindingPressed(input, b, mousePressed)",
        to: "const tap = !active && (!PICKED || b.kind !== GFX_BIND_KEY) && gfxBindingPressed(input, b, mousePressed)",
        line: "action tap false true true",
      },
      {
        guard: "a mouse button's press within the step",
        was: "          mousePressed = mousePressed | bit\n",
        to: "          mousePressed = PICKED ? 0 : mousePressed | bit\n",
        line: "action click false true true 2",
      },
    ],
  },
  {
    name: "touch",
    target: "touch.ts",
    picked: true,
    edits: [
      {
        guard: "GfxDrag's wait for every finger to lift after a second one",
        was: "if (first === null || this.waitLift) {",
        to: "if (first === null || (!PICKED && this.waitLift)) {",
        line: "drag pinch lift down false",
      },
      {
        guard: "GfxDrag's stop on a second finger",
        was: "    if (this.waitLift) {\n      // A second finger joined",
        to: "    if (!PICKED && this.waitLift) {\n      // A second finger joined",
        line: "drag joined 0 0 false",
      },
      {
        guard: "GfxDrag spending a drag a second finger joins",
        was: "      this.spent = true\n      return\n    }\n    this.dx",
        to: "      this.spent = this.spent || !PICKED\n      return\n    }\n    this.dx",
        line: "drag joined lift tap false",
      },
      {
        guard: "GfxDrag's slop",
        was: "if (ox * ox + oy * oy > this.slop * this.slop) {",
        to: "if (ox * ox + oy * oy > (PICKED ? 1e18 : this.slop * this.slop)) {",
        line: "drag move true 30 0",
      },
      {
        guard: "GfxDrag's no long press after a move",
        was: "if (!this.moved && !this.spent && this.heldMs",
        to: "if ((PICKED || !this.moved) && !this.spent && this.heldMs",
        line: "drag move hold 0",
      },
      {
        guard: "GfxDrag's one long press per drag",
        was: "&& !this.spent && this.heldMs >= this.longPressMs) {",
        to: "&& (PICKED || !this.spent) && this.heldMs >= this.longPressMs) {",
        line: "drag long 1 false",
      },
      {
        guard: "GfxDrag's no tap after a move",
        was: "if (this.down && !this.moved && !this.spent) {",
        to: "if (this.down && (PICKED || !this.moved) && !this.spent) {",
        line: "drag move tap false",
      },
      {
        guard: "GfxStick's dead zone",
        was: "push > this.deadZone ?",
        to: "push > (PICKED ? -1.0 : this.deadZone) ?",
        line: "stick dead 0 true",
      },
      {
        guard: "GfxStick's region test",
        was: "      px >= this.left &&\n",
        to: "      (PICKED || px >= this.left) &&\n",
        line: "stick outside false",
      },
      {
        guard: "GfxStick's re-anchoring",
        was: "        this.ringX = toF64(t.x)\n",
        to: "        this.ringX = PICKED ? this.ringX : toF64(t.x)\n",
        line: "stick anchor move 0 -1",
      },
      {
        guard: "GfxStick's rim",
        was: "const reach = Math.min(len, this.radius)",
        to: "const reach = PICKED ? len : Math.min(len, this.radius)",
        line: "stick 1 0 true 70",
      },
      {
        guard: "GfxPinch's scale 1 for a new pair",
        was: "    if (kept) {",
        to: "    if (PICKED || kept) {",
        line: "pinch third repick 1 0 0 true",
      },
      {
        guard: "GfxPinch's keeping of its pair",
        was: "const kept = a !== null && b !== null",
        to: "const kept = !PICKED && a !== null && b !== null",
        line: "pinch third spread 2 -50 0",
      },
    ],
  },
]

// The `.ts` text with nish/gfx's input imports made local to a mutant's copy.
const localImports = (text) =>
  text
    .replaceAll('"nish/gfx/input"', '"./input"')
    .replaceAll('"nish/gfx/touch"', '"./touch"')
    .replaceAll('"nish/gfx/actions"', '"./actions"')

const nativeMutants = (helpers) => {
  const { has, check, root, buildDir } = helpers
  if (!has("clang")) {
    return
  }
  const from = path.join(buildDir, "gfx-input-mutants")
  fs.rmSync(from, { recursive: true, force: true })
  fs.mkdirSync(from, { recursive: true })
  fs.writeFileSync(path.join(from, "main.ts"), localImports(PROGRAM))
  for (const f of ["input", "touch", "actions"]) {
    const text = fs.readFileSync(path.join(root, "std", "gfx", `${f}.ts`), "utf8")
    fs.writeFileSync(path.join(from, `${f}.ts`), localImports(text))
  }
  const kit = demoKit(helpers, "input.js")
  for (const m of NATIVE_MUTANTS) {
    const edits = m.edits.map((e, i) => [
      e.was,
      m.picked ? e.to.replaceAll("PICKED", `((getenv("NISH_GFX_MUTANT") ?? "") === "${i}")`) : e.to,
    ])
    const { exe, why } = kit.mutant(m.name, { from, program: "main.ts", target: m.target, edits })
    if (m.refused !== undefined) {
      check(
        `gfx input: a mutant that drops ${m.edits[0].guard} does not link`,
        exe === null && why.includes(m.refused),
        why
      )
      continue
    }
    if (m.picked) {
      const pick = (which) =>
        exe === null
          ? null
          : spawnSync(exe, [], {
              encoding: "utf8",
              timeout: 120000,
              env: { ...process.env, NISH_GFX_MUTANT: which },
            })
      const none = (pick("none")?.stdout ?? "").split("\n")
      const missing = NATIVE_LINES.filter(([, line]) => !none.includes(line)).map(([, line]) => line)
      check(
        `gfx input: the ${m.name} mutant with no edit picked prints every line`,
        exe !== null && missing.length === 0,
        exe === null ? why : `missing: ${missing.join(" | ")}`
      )
      m.edits.forEach((e, i) => {
        const lines = (pick(String(i))?.stdout ?? "").split("\n")
        check(
          `gfx input: a mutant that drops ${e.guard} loses "${e.line}"`,
          exe !== null && lines.length > 1 && !lines.includes(e.line),
          exe === null ? why : `got: ${lines.join(" | ")}`
        )
      })
      continue
    }
    const ran = exe === null ? null : kit.run(exe)
    const lines = (ran?.stdout ?? "").split("\n")
    for (const e of m.edits) {
      check(
        `gfx input: a mutant that drops ${e.guard} loses "${e.line}"`,
        ran !== null && lines.length > 1 && !lines.includes(e.line),
        exe === null ? why : `got: ${lines.join(" | ")}`
      )
    }
  }
  kit.done()
}

// The page mutants: runtime/page-gfx.mjs with one guard dropped, loaded as a
// data: module whose import of page.mjs is made absolute, and the page check
// each must fail.
const PAGE_MUTANTS = [
  {
    guard: "the page wheel's clamp",
    was: "Math.max(-WHEEL_MAX_PX, Math.min(WHEEL_MAX_PX, d * unit))",
    to: "d * unit",
    fails: "gfx input: a page wheel's huge delta clamps to 65536 pixels",
  },
  {
    guard: "the page wheel's finite test",
    was: "Number.isFinite(d * unit)\n        ?",
    to: "true\n        ?",
    fails: "gfx input: a page wheel of NaN or infinity records no scroll",
  },
  {
    guard: "the page wheel's deltaMode units",
    was: "e.deltaMode === 1 ? WHEEL_LINE_PX : e.deltaMode === 2 ? Number(size()[1]) || 0 : 1",
    to: "1",
    fails: "gfx input: a page wheel in lines records 16 pixels a line",
  },
  {
    guard: "the page rumble's word count",
    was: "words === null || words.length < PADS * 4",
    to: "words === null",
    fails: "gfx input: a page rumble of fewer words than four pads plays nothing",
  },
  {
    guard: "the page rumble's actuator test",
    was: 'typeof actuator?.playEffect === "function"',
    to: "true",
    fails: "gfx input: a page rumble on a pad with no motors is a no-op",
  },
]

const PAGE_FILE = path.join(import.meta.dirname, "..", "..", "..", "runtime", "page-gfx.mjs")
const PAGE_IMPORT = 'import { ringOver } from "./page.mjs";'
const SOCKET_IMPORT = 'import { attachSocket } from "./page-socket.mjs";'

// Each page mutant's createGfxInput, or why it could not be made.
const pageMutants = await Promise.all(
  PAGE_MUTANTS.map(async (m) => {
    const text = fs.readFileSync(PAGE_FILE, "utf8")
    if (
      text.split(m.was).length !== 2 ||
      text.split(PAGE_IMPORT).length !== 2 ||
      text.split(SOCKET_IMPORT).length !== 2
    ) {
      return { ...m, create: null, why: `${JSON.stringify(m.was)} is not in page-gfx.mjs exactly once` }
    }
    const absolute = pathToFileURL(path.join(path.dirname(PAGE_FILE), "page.mjs")).href
    const mutated = text
      .replace(PAGE_IMPORT, () => `import { ringOver } from ${JSON.stringify(absolute)};`)
      .replace(
        SOCKET_IMPORT,
        () =>
          `import { attachSocket } from ${JSON.stringify(absolute.replace(/page\.mjs$/, "page-socket.mjs"))};`
      )
      .replace(m.was, () => m.to)
    try {
      const mod = await import(`data:text/javascript,${encodeURIComponent(mutated)}`)
      return { ...m, create: mod.createGfxInput, why: "" }
    } catch (e) {
      return { ...m, create: null, why: String(e) }
    }
  })
)

const pageChecks = ({ check }) => {
  pageRun(createGfxInput, check)
  for (const m of pageMutants) {
    const got = new Map()
    if (m.create !== null) {
      try {
        pageRun(m.create, (name, ok) => got.set(name, ok))
      } catch (e) {
        got.set(m.fails, `threw ${e}`)
      }
    }
    check(
      `gfx input: a page mutant that drops ${m.guard} fails "${m.fails.replace("gfx input: ", "")}"`,
      m.create !== null && got.has(m.fails) && got.get(m.fails) !== true,
      m.create === null ? m.why : `that check answered ${got.get(m.fails)}`
    )
  }
}

// biome-ignore lint/style/noDefaultExport: tests/gfx.js calls each checks module's default export.
export default (helpers) => {
  nativeChecks(helpers)
  nativeMutants(helpers)
  pageChecks(helpers)
}
