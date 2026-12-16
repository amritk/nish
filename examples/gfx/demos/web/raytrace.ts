// examples/gfx/demos/raytrace.ts in a page (WP101 S4): the ray tracer, with
// the HUD hidden until F1, for the gallery (examples/gfx/demos/build.mjs).
// The native entry reads its flags through cli.ts, whose argv and printing do
// not link for --profile wasm-host, so this entry wires raytrace-run.ts to the
// hooks nish/page/gfx calls by name. It drops the flags: the camera takes the
// page's input and the bands run on every thread the page started; a page
// that is not cross-origin isolated traces them on its one thread.
import { App, runApp } from "nish/gfx"
import { demoHeight, demoPageSize, demoReset, demoStart, demoWidth } from "../harness.ts"
import { hudSetup } from "../hud.ts"
import { raytraceRunBegin, raytraceRunFrame, raytraceRunUpdate } from "../raytrace-run.ts"

const WIDTH: i32 = 960
const HEIGHT: i32 = 540

/**
 * A frame's input and motion: the camera eased toward where input aims it.
 *
 * @param seconds the frame's measured time
 */
export const update = (seconds: f64): void => {
  raytraceRunUpdate(seconds)
}

/**
 * A frame: a fresh sample while the camera moves, one more refining it while
 * it is still, then the HUD.
 *
 * @param alpha how far the clock is into the next step
 */
export const draw = (alpha: f64): void => {
  raytraceRunFrame(alpha)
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
  raytraceRunBegin()
  hudSetup(false)
  const app = new App(draw)
  app.update = update
  app.title = "raytrace"
  demoStart(WIDTH, HEIGHT)
  app.width = toI32(demoWidth())
  app.height = toI32(demoHeight())
  return runApp(app)
}
