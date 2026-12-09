// examples/gfx/demos/particles.ts in a page (WP89 S19): the particles,
// with the HUD hidden until F1 and the automatic count, for the gallery
// (examples/gfx/demos/build.mjs). The native entry reads its flags through
// cli.ts, whose argv and printing do not link for --profile wasm-host, so
// this entry wires particles-run.ts to the hooks nish/page/gfx calls by name.
// It drops the flags: the count is automatic, the mode attract and the draw
// the splat; M, D, `+` and `-` still change them.
import { App, runApp } from "nish/gfx"
import { demoHeight, demoPageSize, demoReset, demoStart, demoWidth } from "../harness.ts"
import { hudSetup } from "../hud.ts"
import {
  AUTO_CAP,
  AUTO_START,
  particlesCount,
  particlesDraw,
  particlesFloor,
  particlesFrame,
  particlesMode,
  particlesScene,
  particlesSetup,
  particlesTick,
} from "../particles-run.ts"

const WIDTH: i32 = 960
const HEIGHT: i32 = 540
// The least count the automatic count lowers to on a slow adapter.
const FLOOR: i32 = 65536

/** Makes the particles' storages, shaders and draws before the first frame. */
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

/** A step: the input the harness, the HUD and the particles read. */
export const step = (): void => {
  particlesTick()
}

/**
 * A frame: the HUD over the particles.
 *
 * @param alpha how far the clock is into the next step
 */
export const draw = (alpha: f64): void => {
  particlesFrame(alpha)
}

/**
 * Takes the backing size the gallery picked for the canvas, its shape and
 * pixel density, before it calls `start`.
 *
 * @param width the backing's width in pixels
 * @param height the backing's height in pixels
 */
export const pageSize = (width: i32, height: i32): void => {
  demoPageSize(width, height)
}

/**
 * Starts the demo in the page, which draws the frames itself.
 *
 * @returns what `runApp` answers
 */
export const start = (): i32 => {
  demoReset()
  hudSetup(false)
  particlesCount(toF64(AUTO_START), toF64(AUTO_CAP), true)
  particlesFloor(toF64(FLOOR))
  particlesMode(true)
  particlesDraw(false)
  const app = new App(draw)
  app.step = step
  app.setup = setup
  app.scene = scene
  app.title = "particles"
  demoStart(WIDTH, HEIGHT)
  app.width = toI32(demoWidth())
  app.height = toI32(demoHeight())
  return runApp(app)
}
