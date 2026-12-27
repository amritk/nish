// The game tests/gfx/input-x11.c plays in a window under Xvfb: it asks for the
// pointer and prints what its steps read, a line for each change, so the
// driver can wait for the line an input should give.
import { App, runApp } from "nish/gfx"
import { gfxLockPointer, gfxPointerLockChange, gfxPushWindowEvent, gfxReadInput, GFX_KEY_W } from "nish/gfx/input"
import { Camera2D, SpriteBatch } from "nish/gfx/sprite"
import { ACTION_PRESS, EVENT_MOUSE, MOUSE_LEFT } from "nish/term"

/** [0] 1 while the window has the pointer, as the last step read it. */
const LOCKED = new Int32Array(1)

/** Prints the look, the lock, a press or wheel notch under the lock with where the mouse is, and the W key, when a step finds them changed. */
const step = (): void => {
  const input = gfxReadInput()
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
  gfxPushWindowEvent([5, 0, 0, 0, 4, 4, 0, 0, 0, 0])
  console.log(`closed ${gfxReadInput().locked} ${gfxPointerLockChange()}`)
  return status
}
