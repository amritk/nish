// examples/gfx/demos/raymarch-scene.ts in a page (WP89 S14): the scene's
// shader made in `setup` and drawn into the scene target by the `scene` hook
// with the camera at 2 seconds, the frame examples/gfx/demos/raymarch.ts
// draws natively with `--time 2`, on preset 3, and presented by the `post`
// hook. A page runs it through nish/page/gfx at 320 by 180 and reads
// `drawn` once its frames are drawn; tests/gfx/checks/raymarch.js matches
// the frame against the native `--style none` golden. The page draws the
// scene unstyled: the style chain (examples/gfx/demos/chain.ts) imports
// harness.ts, whose argument parsing and printing do not link for a
// wasm-host page.
import { App, GFX_PRESENT_FIFO, runApp } from "nish/gfx"
import { GFX_TARGET_SCENE, gfxPassPresent } from "nish/gfx/pass"
import { raymarchCamera, raymarchDraw, raymarchSetup } from "../../examples/gfx/demos/raymarch-scene.ts"

const WIDTH: i32 = 320
const HEIGHT: i32 = 180

// The camera's clock, in seconds: the native golden's `--time 2`.
const SECONDS: f64 = 2.0

// [0] the shader id raymarchSetup answered; [1] the scenes drawn.
const STATE = new Float64Array(2)

/** Makes the scene's shader before the first frame. */
export const setup = (): void => {
  STATE[0] = toF64(raymarchSetup())
}

/**
 * The frame's sprites: none, the scene is the whole frame.
 *
 * @param alpha how far the clock is into the next step
 */
export const draw = (alpha: f64): void => {}

/**
 * The scene: the camera at SECONDS, then the one draw.
 *
 * @param alpha how far the clock is into the next step
 */
export const scene = (alpha: f64): void => {
  raymarchCamera(SECONDS)
  raymarchDraw()
  STATE[1] = STATE[1] + 1.0
}

/**
 * Presents the scene target.
 *
 * @param alpha how far the clock is into the next step
 */
export const post = (alpha: f64): void => {
  gfxPassPresent(GFX_TARGET_SCENE)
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
  app.post = post
  return runApp(app)
}

/**
 * What a page reads once its frames are drawn.
 *
 * @returns `shader S scenes N`: the id raymarchSetup answered and the scenes drawn
 */
export const drawn = (): string => `shader ${STATE[0]} scenes ${STATE[1]}`
