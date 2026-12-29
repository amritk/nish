// A game that asks for the screen and logs what covers its edges, for
// tests/gfx/checks/screen.js. tests/gfx/screen-native.ts plays it in a window
// whose insets it sets, and tests/gfx/screen-chromium.mjs starts it in a
// browser's page.
import { App, runApp } from "nish/gfx"
import { gfxReadInput } from "nish/gfx/input"
import { Camera2D, SpriteBatch } from "nish/gfx/sprite"

/** The left, top, right and bottom edge of each step that read others than the step before. */
export const EDGE_LOG = new Int32Array(32)
/** [0] the rows logged. */
export const EDGES_LOGGED = new Int32Array(1)
const MAX_LOGGED: i32 = 8

/** Logs the step's edges when they changed. */
export const step = (): void => {
  const input = gfxReadInput()
  const n: i32 = EDGES_LOGGED[0]
  if (n < 0 || n >= MAX_LOGGED) {
    return
  }
  const row: i32 = 4 * n
  if (n > 0) {
    const last: i32 = 4 * (n - 1)
    if (
      EDGE_LOG[last] === input.safeLeft &&
      EDGE_LOG[last + 1] === input.safeTop &&
      EDGE_LOG[last + 2] === input.safeRight &&
      EDGE_LOG[last + 3] === input.safeBottom
    ) {
      return
    }
  }
  EDGE_LOG[row] = input.safeLeft
  EDGE_LOG[row + 1] = input.safeTop
  EDGE_LOG[row + 2] = input.safeRight
  EDGE_LOG[row + 3] = input.safeBottom
  EDGES_LOGGED[0] = n + 1
}

/** Clears the window. */
export const draw = (alpha: f64): void => {
  const batch = new SpriteBatch(new Camera2D(64.0, 40.0))
  batch.clear(0.0, 0.0, 0.0)
  batch.end()
}

/**
 * Starts the game in a page.
 *
 * @returns runApp's status
 */
export const start = (): i32 => {
  const app = new App(draw)
  app.step = step
  app.keepAwake = true
  app.landscape = true
  return runApp(app)
}

/**
 * Starts the game in a page it fills in landscape, whose screen may sleep.
 *
 * @returns runApp's status
 */
export const startFull = (): i32 => {
  const app = new App(draw)
  app.step = step
  app.fullscreen = true
  app.landscape = true
  return runApp(app)
}
