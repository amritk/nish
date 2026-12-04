// examples/gfx/demos/raymarch-scene.ts in a page (WP89 S14): the scene's
// shader made in `setup` and drawn into the scene target by the `scene` hook
// with the camera at 2 seconds, the frame examples/gfx/demos/raymarch.ts
// draws natively with `--time 2`, on preset 3, and presented by the `post`
// hook through the demo's ink chain (examples/gfx/demos/chain.ts), its
// outline read from the depth the scene writes into alpha. A page runs it
// through nish/page/gfx at 320 by 180 and reads `drawn` once its frames are
// drawn; tests/gfx/checks/raymarch.js matches the frame against the native
// ink golden. The chain reads its style from style-state.ts, never
// harness.ts, whose flags and printing do not link for a wasm-host page, so
// the page names ink and the clock itself with styleStateAsk.
import { App, GFX_PRESENT_FIFO, runApp } from "nish/gfx"
import { chainDepthInAlpha, chainPost, chainSetup } from "../../examples/gfx/demos/chain.ts"
import { raymarchCamera, raymarchDraw, raymarchSetup } from "../../examples/gfx/demos/raymarch-scene.ts"
import { styleStateAsk } from "../../examples/gfx/demos/style-state.ts"

const WIDTH: i32 = 320
const HEIGHT: i32 = 180

// The camera's clock, in seconds: the native golden's `--time 2`.
const SECONDS: f64 = 2.0

// The ink chain's index among style-state.ts's DEMO_STYLES.
const INK: f64 = 2.0

// [0] the shader id raymarchSetup answered; [1] the scenes drawn.
const STATE = new Float64Array(2)

/** Makes the scene's shader and the ink chain's targets and shaders before the first frame. */
export const setup = (): void => {
  styleStateAsk(INK, SECONDS)
  STATE[0] = toF64(raymarchSetup())
  chainSetup()
  chainDepthInAlpha(true)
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
 * Restyles the scene target with ink and presents it.
 *
 * @param alpha how far the clock is into the next step
 */
export const post = (alpha: f64): void => {
  chainPost(alpha)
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
