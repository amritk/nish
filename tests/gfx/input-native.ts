// The game tests/gfx/input-x11.c plays in a window under Xvfb: it asks for the
// pointer and prints what its steps read, a line for each change, so the
// driver can wait for the line an input should give.
import { App, runApp } from "nish/gfx"
import { gfxLockPointer, gfxPointerLockChange, gfxPushWindowEvent, gfxReadInput, GfxInput, GFX_KEY_W } from "nish/gfx/input"
import { Camera2D, SpriteBatch } from "nish/gfx/sprite"
import { ACTION_PRESS, EVENT_MOUSE, MOUSE_LEFT } from "nish/term"

/** [0] 1 while the window has the pointer, as the last step read it. */
const LOCKED = new Int32Array(1)

/** An SDL_TouchFingerEvent, with the 72 bytes that make it the size of the SDL_Event SDL copies. */
declare class FingerEvent {
  kind: u32
  reserved: u32
  timestamp: u64
  touchId: u64
  fingerId: u64
  x: f32
  y: f32
  dx: f32
  dy: f32
  pressure: f32
  windowId: u32
  rest1: u64
  rest2: u64
  rest3: u64
  rest4: u64
  rest5: u64
  rest6: u64
  rest7: u64
  rest8: u64
  rest9: u64
}
declare function SDL_GetTicksNS(): u64
declare function SDL_PushEvent(event: FingerEvent): boolean

const SDL_EVENT_FINGER_DOWN: u32 = 0x700

/** How long ago the first finger landed when SDL is told of it, and the second, in milliseconds. */
const FIRST_AGO: u64 = 300
const SECOND_AGO: u64 = 50

/** [0] 1 once the fingers are pushed, [1] and [2] when the app says each landed. */
const FINGERS = new Float64Array(3)

/** Has SDL queue finger `id`, which landed `ago` milliseconds before `now` on SDL's clock. */
const land = (id: u64, now: u64, ago: u64): void => {
  const event = new FingerEvent()
  event.kind = SDL_EVENT_FINGER_DOWN
  event.timestamp = now - ago * 1000000
  event.fingerId = id
  event.x = toF32(0.5)
  event.y = toF32(0.5)
  SDL_PushEvent(event)
}

/** Pushes two fingers at once, late enough that both landed after the app opened, and keeps when a later step says each did. */
const fingers = (input: GfxInput): void => {
  if (FINGERS[0] === 0.0 && input.at > toF64(FIRST_AGO) + 50.0) {
    FINGERS[0] = 1.0
    const now = SDL_GetTicksNS()
    land(1, now, FIRST_AGO)
    land(2, now, SECOND_AGO)
  }
  for (const t of input.touches) {
    if (t.pressed && t.id === 1) {
      FINGERS[1] = t.downAt
    } else if (t.pressed && t.id === 2) {
      FINGERS[2] = t.downAt
    }
  }
}

/** Prints the look, the lock, a press or wheel notch under the lock with where the mouse is, and the W key, when a step finds them changed. */
const step = (): void => {
  const input = gfxReadInput()
  fingers(input)
  if (input.lookX !== 0.0 || input.lookY !== 0.0) {
    console.log(`look ${input.lookX} ${input.lookY}`)
  }
  for (const e of input.step.events) {
    if (input.locked && LOCKED[0] === 1 && e.type === EVENT_MOUSE && e.action === ACTION_PRESS) {
      console.log(`${e.button === MOUSE_LEFT ? "press" : "wheel"} ${input.mouseX} ${input.mouseY}`)
    }
  }
  const locked: i32 = input.locked ? 1 : 0
  if (locked !== LOCKED[0]) {
    LOCKED[0] = locked
    console.log(`locked ${locked}`)
  }
  if (input.wasKeyPressed(GFX_KEY_W)) {
    console.log("w")
  }
}

/** Clears the window. */
const draw = (alpha: f64): void => {
  const batch = new SpriteBatch(new Camera2D(64.0, 64.0))
  batch.clear(0.5, 0.5, 0.5)
  batch.end()
}

/**
 * Opens the window, asking for the pointer, and prints what is left of the
 * lock once it closed: whether it reads as held, and what a click would ask.
 * The line before it says whether the two pushed fingers read as landing as
 * far apart as they did, though the loop heard of both at one moment. A click
 * cannot show that: SDL times an X11 event when it reads it, not when it
 * happened.
 *
 * @returns runApp's status
 */
export const main = (): i32 => {
  const app = new App(draw)
  app.width = 200
  app.height = 150
  app.title = "nish-gfx-input"
  app.step = step
  gfxLockPointer(true)
  console.log("open")
  const status = runApp(app)
  const apart = FINGERS[2] - FINGERS[1]
  console.log(`fingers apart ${apart > 150.0 && apart < 350.0}`)
  gfxPushWindowEvent([5, 0, 0, 0, 4, 4, 0, 0, 0, 0, 0])
  console.log(`closed ${gfxReadInput().locked} ${gfxPointerLockChange()}`)
  return status
}
