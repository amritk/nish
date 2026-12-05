// examples/gfx/demos/particles.ts in a page (WP89 S19): the particles on
// neon, with the HUD on and the automatic count, for the gallery
// (examples/gfx/demos/build.mjs). The native entry reads its flags through
// cli.ts, whose argv and printing do not link for --profile wasm-host, so
// this entry wires particles-run.ts to the hooks nish/page/gfx calls by name.
// It drops the flags: the count is automatic, the mode attract and the draw
// the splat; M, D, `+` and `-` still change them.
import { App, runApp } from "nish/gfx"
import { chainPost } from "../chain.ts"
import { demoDefaultStyle, demoHeight, demoReset, demoStart, demoWidth } from "../harness.ts"
import { hudSetup } from "../hud.ts"
import {
  AUTO_CAP,
  AUTO_START,
  particlesCount,
  particlesDraw,
  particlesFrame,
  particlesMode,
  particlesScene,
  particlesSetup,
  particlesTick,
} from "../particles-run.ts"

const WIDTH: i32 = 960
const HEIGHT: i32 = 540

/** Makes the particles' storages, shaders and draws, then the chain's, before the first frame. */
export const setup = (): void => {
  particlesSetup()
}

/**
 * Steps the particles and draws them into the scene target.
 *
 * @param alpha how far the clock is into the next step
 */
export const scene = (alpha: f64): void => {
  particlesScene(alpha)
}

/**
 * Restyles the scene target with the chain drawn this frame and presents it.
 *
 * @param alpha how far the clock is into the next step
 */
export const post = (alpha: f64): void => {
  chainPost(alpha)
}

/** A step: the input the harness, the HUD and the particles read. */
export const step = (): void => {
  particlesTick()
}

/**
 * A frame: the HUD over the styled particles.
 *
 * @param alpha how far the clock is into the next step
 */
export const draw = (alpha: f64): void => {
  particlesFrame(alpha)
}

/**
 * Starts the demo in the page, which draws the frames itself.
 *
 * @returns what `runApp` answers
 */
export const start = (): i32 => {
  demoReset()
  demoDefaultStyle("neon")
  hudSetup(true)
  particlesCount(toF64(AUTO_START), toF64(AUTO_CAP), true)
  particlesMode(true)
  particlesDraw(false)
  const app = new App(draw)
  app.step = step
  app.setup = setup
  app.scene = scene
  app.post = post
  app.title = "particles"
  demoStart(WIDTH, HEIGHT)
  app.width = toI32(demoWidth())
  app.height = toI32(demoHeight())
  return runApp(app)
}
