// examples/gfx/demos/ballpark-page.ts: the ballpark in a page (WP117 S5), from
// the camera's first place. Its first three frames are the one ballpark.ts
// draws natively with `--time 0 --frames 1`. The ball is then hit and comes
// down, and every later frame is the one `--time 0 --frame-ms 100 --play 1,0
// --frames 24` draws last, with one home run on the scoreboard. A page runs it through
// nish/page/gfx at 320 by 180 and reads `drawn` once its frames are drawn;
// tests/gfx/checks/ballpark.js compares its pixels with the native frames'.
// smoke: skip a page for wasm32 with no main; tests/gfx/checks/ballpark.js builds and draws it in Chromium
import { App, GFX_PRESENT_FIFO, runApp } from "nish/gfx"
import {
  ballparkGameDraw,
  ballparkGameHeld,
  ballparkGameSetup,
  ballparkGameStep,
  ballparkHit,
} from "./ballpark-game.ts"
import { ballparkFrames } from "./ballpark-scene.ts"

const WIDTH: i32 = 320
const HEIGHT: i32 = 180
/** The frames drawn before the ball is hit. */
const BEFORE: f64 = 3.0
/** The steps taken then, a tenth of a second each: it is down after 20, and lies there until the 29th. */
const STEPS: i32 = 24

/** Makes the scene, with the ball on the tee, before the first frame. */
export const setup = (): void => {
  ballparkGameSetup()
}

/**
 * The frame's sprites: none, the scene is the whole frame.
 *
 * @param alpha how far the clock is into the next step
 */
export const draw = (alpha: f64): void => {
  // The scene draws the whole frame; there are no sprites over it.
}

/**
 * The scene, from the camera's first place, before the hit and after it.
 *
 * @param alpha how far the clock is into the next step
 */
export const scene = (alpha: f64): void => {
  if (ballparkFrames() === BEFORE) {
    ballparkHit()
    for (let i: i32 = 0; i < STEPS; i = i + 1) {
      ballparkGameStep(0.1)
    }
  }
  ballparkGameDraw(0.0, toF64(WIDTH), toF64(HEIGHT))
}

/**
 * Starts the app: in a page, which draws the frames itself.
 *
 * @returns what `runApp` answers
 */
export const start = (): i32 => {
  const app = new App(draw)
  app.offscreen = true
  app.width = WIDTH
  app.height = HEIGHT
  app.presentMode = GFX_PRESENT_FIFO
  app.setup = setup
  app.scene = scene
  return runApp(app)
}

/**
 * What a page reads once its frames are drawn.
 *
 * @returns the game's fields and the scenes drawn, as one line of JSON, as
 * ballpark.ts's `--held` has them
 */
export const drawn = (): string => `{${ballparkGameHeld()},"scenes":${ballparkFrames()}}`
