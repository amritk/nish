// examples/gfx/demos/courtyard-page.ts: courtyard-scene.ts in a page
// (WP113 S7), at the camera's first pose: the frame courtyard.ts draws
// natively with `--time 0 --frames 1`. A page runs it through nish/page/gfx
// at 320 by 180 and reads `drawn` once its frames are drawn;
// tests/gfx/checks/courtyard.js compares its pixels with the native frame's.
// smoke: skip a page for wasm32 with no main; tests/gfx/checks/courtyard.js builds and draws it in Chromium
import { App, GFX_PRESENT_FIFO, runApp } from "nish/gfx"
import { GFX_RUN_WAIT_EVENTS, requestRedraw } from "nish/gfx/clock"
import { GFX_PICTURE_LOADING } from "nish/gfx/picture"
import { courtyardCameraEye, courtyardCameraReset, courtyardLens } from "./courtyard-camera.ts"
import {
  courtyardDraw,
  courtyardDrawn,
  courtyardFrames,
  courtyardSetup,
  courtyardSign,
  courtyardSignState,
} from "./courtyard-scene.ts"

const WIDTH: i32 = 320
const HEIGHT: i32 = 180

// [0] whether the scene was made.
const READY = new Float64Array(1)
const EYE = new Float64Array(3)
const AT = new Float64Array(3)

/** Makes the scene, hangs its sign and puts the camera at its first pose, before the first frame. */
export const setup = (): void => {
  READY[0] = courtyardSetup() ? 1.0 : 0.0
  courtyardSign("app/courtyard-sign.png")
  courtyardCameraReset()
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
 * The scene, from the camera's first pose.
 *
 * @param alpha how far the clock is into the next step
 */
export const scene = (alpha: f64): void => {
  if (READY[0] !== 0.0) {
    courtyardCameraEye(EYE, AT)
    courtyardDraw(EYE, AT, courtyardLens(toF64(WIDTH), toF64(HEIGHT)))
  }
  if (courtyardSignState() !== GFX_PICTURE_LOADING) {
    requestRedraw()
  }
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
  app.frames = 3
  app.presentMode = GFX_PRESENT_FIFO
  // The page draws one frame, then waits: the sign's picture ending its load
  // draws the next, and `scene` asks for the rest. So the last frame has it.
  app.mode = GFX_RUN_WAIT_EVENTS
  app.setup = setup
  app.scene = scene
  return runApp(app)
}

/**
 * What a page reads once its frames are drawn.
 *
 * @returns `ready R scenes N objects D sign S`: whether the scene was made, the
 * scenes drawn, the objects the last one drew, and how the sign's picture
 * stands: 2 ready, 3 failed
 */
export const drawn = (): string =>
  `ready ${READY[0]} scenes ${courtyardFrames()} objects ${courtyardDrawn()} sign ${courtyardSignState()}`
