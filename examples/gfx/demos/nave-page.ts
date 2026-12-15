// examples/gfx/demos/nave-scene.ts in a page (WP101 S6): the nave's shader
// made in `setup` and drawn by the `scene` hook from the camera's first
// pose, on quality NAVE_QUALITY, with the clock at one fixed step: the frame
// examples/gfx/demos/nave.ts draws natively with `--time 0 --frames 1`,
// whose one update leaves the camera at rest. A page runs it through
// nish/page/gfx at 320 by 180 and reads `drawn` once its frames are drawn;
// tests/gfx/checks/nave.js compares its pixels with the native frame's.
// smoke: skip a page for wasm32 with no main; tests/gfx/checks/nave.js builds and draws it in Chromium
import { App, GFX_PRESENT_FIFO, runApp } from "nish/gfx"
import { naveCameraEye, naveCameraReset } from "./nave-camera.ts"
import { NAVE_DT_FIXED, NAVE_LENS, NAVE_QUALITY } from "./nave-run.ts"
import { naveDraw, naveSetup, naveUniforms } from "./nave-scene.ts"

const WIDTH: i32 = 320
const HEIGHT: i32 = 180

// [0] the shader id naveSetup answered; [1] the scenes drawn.
const STATE = new Float64Array(2)
const EYE = new Float64Array(3)
const AT = new Float64Array(3)

/** Makes the nave's shader and puts the camera at its first pose, before the first frame. */
export const setup = (): void => {
  STATE[0] = toF64(naveSetup())
  naveCameraReset()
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
 * The scene: the camera's eye at its first pose, then the one draw.
 *
 * @param alpha how far the clock is into the next step
 */
export const scene = (alpha: f64): void => {
  naveCameraEye(EYE, AT)
  naveUniforms(EYE, AT, NAVE_DT_FIXED, NAVE_LENS, NAVE_QUALITY)
  naveDraw()
  STATE[1] = STATE[1] + 1.0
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
  app.setup = setup
  app.scene = scene
  return runApp(app)
}

/**
 * What a page reads once its frames are drawn.
 *
 * @returns `shader S scenes N`: the id naveSetup answered and the scenes drawn
 */
export const drawn = (): string => `shader ${STATE[0]} scenes ${STATE[1]}`
