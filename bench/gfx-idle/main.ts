// bench/gfx-idle: a GFX_RUN_WAIT_EVENTS app with one button, for
// tests/gfx/idle-x11.c to drive under Xvfb. The button is the window's
// middle: grey at rest. A space press (or a left click) turns it red and calls
// requestRedraw(); the frame that redraw asks for turns it green. So the
// helper times an input to its presented frame (grey to red) and a
// requestRedraw() to its presented frame (red to green) by reading the
// window's pixels, and measures this process's CPU time while it sleeps
// between them. On exit it prints the frames it drew, the turns it waited and
// the presses it saw. bench/gfx-idle/run.mjs runs it; tests/gfx/checks/bench.js
// pins its budgets. It answers 77 when no GPU adapter answers.
import { App, runApp } from "nish/gfx"
import { GFX_RUN_WAIT_EVENTS, requestRedraw } from "nish/gfx/clock"
import { gfxReadInput } from "nish/gfx/input"
import { Camera2D, SpriteBatch } from "nish/gfx/sprite"
import { ACTION_PRESS, EVENT_KEY, EVENT_MOUSE, KEY_SPACE, MOUSE_LEFT } from "nish/term"

const WIDTH: i32 = 96
const HEIGHT: i32 = 72
const WIDE: f64 = 96.0
const HIGH: f64 = 72.0
const NONE: f64 = 0.0
const HALF: f64 = 0.5
const DARK: f64 = 0.1
const FULL: f64 = 1.0

// [0] the button's state: 0 grey, 1 red (pressed, a redraw asked), 2 green;
// [1] the presses seen.
const STATE = new Int32Array(2)

/**
 * Draws the button, after reading the frame's input.
 *
 * @param alpha how far the frame lies past the last step, unused
 */
const draw = (alpha: f64): void => {
  const input = gfxReadInput()
  let pressed = false
  for (const e of input.step.events) {
    if (e.action === ACTION_PRESS) {
      if (
        (e.type === EVENT_MOUSE && e.button === MOUSE_LEFT) ||
        (e.type === EVENT_KEY && e.key === KEY_SPACE)
      ) {
        pressed = true
      }
    }
  }
  if (pressed) {
    STATE[0] = 1
    const seen: i32 = STATE[1]
    if (seen >= 0 && seen < 1000000) {
      STATE[1] = seen + 1
    }
    requestRedraw()
  } else if (STATE[0] === 1) {
    STATE[0] = 2
  }
  const batch = new SpriteBatch(new Camera2D(WIDE, HIGH))
  batch.clear(DARK, DARK, DARK)
  const state = STATE[0]
  let r: f64 = HALF
  let g: f64 = HALF
  let b: f64 = HALF
  if (state === 1) {
    r = FULL
    g = NONE
    b = NONE
  } else if (state !== 0) {
    r = NONE
    g = FULL
    b = NONE
  }
  batch.rect(WIDE / 4.0, HIGH / 4.0, WIDE / 2.0, HIGH / 2.0, r, g, b, FULL)
  batch.end()
}

export const main = (): i32 => {
  const app = new App(draw)
  app.title = "nish-gfx-idle"
  app.width = WIDTH
  app.height = HEIGHT
  app.mode = GFX_RUN_WAIT_EVENTS
  const status = runApp(app)
  console.log(`idle status ${status} frames ${app.framesDrawn} waits ${app.waits} presses ${STATE[1]}`)
  return status
}
