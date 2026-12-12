// examples/gfx/demos/nave.ts in a page (WP101 S6): the gothic nave, with
// the HUD hidden until F1, for the gallery (examples/gfx/demos/build.mjs).
// The native entry reads its flags through cli.ts, whose argv and printing
// do not link for --profile wasm-host, so this entry wires nave-run.ts to
// the hooks nish/page/gfx calls by name. It drops the flags: the quality
// starts at NAVE_QUALITY and falls on slow frames, the scale stays 1, and a
// drag, the wheel and a pinch still move the camera.
import { App, runApp } from "nish/gfx"
import { demoHeight, demoPageSize, demoReset, demoStart, demoWidth } from "../harness.ts"
import { hudSetup } from "../hud.ts"
import { naveRunFrame, naveRunScene, naveRunSetup, naveRunUpdate } from "../nave-run.ts"

const WIDTH: i32 = 960
const HEIGHT: i32 = 540

/** Makes the nave's shader and puts the camera at its first pose, before the first frame. */
export const setup = (): void => {
  naveRunSetup()
}

/**
 * Draws the nave into the scene target at the camera's pose.
 *
 * @param alpha how far the clock is into the next step
 */
export const scene = (alpha: f64): void => {
  naveRunScene(alpha)
}

/**
 * A frame's update: the input, the eased camera and the quality.
 *
 * @param seconds the frame's time since the last one
 */
export const update = (seconds: f64): void => {
  naveRunUpdate(seconds)
}

/**
 * A frame: the HUD over the nave.
 *
 * @param alpha how far the clock is into the next step
 */
export const draw = (alpha: f64): void => {
  naveRunFrame(alpha)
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
  const app = new App(draw)
  app.update = update
  app.setup = setup
  app.scene = scene
  app.title = "nave"
  // The scale stays 1: a slow frame lowers the quality, never the pixels.
  app.dynamicResolution = true
  app.minScale = 1.0
  app.maxScale = 1.0
  demoStart(WIDTH, HEIGHT)
  app.width = toI32(demoWidth())
  app.height = toI32(demoHeight())
  return runApp(app)
}
