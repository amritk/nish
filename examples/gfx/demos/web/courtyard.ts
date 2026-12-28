// examples/gfx/demos/courtyard.ts in a page (WP113 S7): the courtyard at
// dusk, with the HUD hidden until F1, for the gallery
// (examples/gfx/demos/build.mjs). The native entry reads its flags through
// cli.ts, whose argv and printing do not link for --profile wasm-host, so
// this entry wires courtyard-run.ts to the hooks nish/page/gfx calls by name
// and drops the flags.
import { App, runApp } from "nish/gfx"
import { demoHeight, demoPageSize, demoReset, demoStart, demoWidth } from "../harness.ts"
import { hudSetup } from "../hud.ts"
import {
  courtyardRunFrame,
  courtyardRunScene,
  courtyardRunSetup,
  courtyardRunUpdate,
} from "../courtyard-run.ts"
import { courtyardSign } from "../courtyard-scene.ts"

const WIDTH: i32 = 960
const HEIGHT: i32 = 540

/** The sign's picture, which the gallery serves beside the page. */
const SIGN: string = "courtyard-sign.png"

/** Makes the courtyard, hangs its sign and puts the camera at its first pose, before the first frame. */
export const setup = (): void => {
  courtyardRunSetup()
  courtyardSign(SIGN)
}

/**
 * Draws the courtyard into the scene target at the camera's pose.
 *
 * @param alpha how far the clock is into the next step
 */
export const scene = (alpha: f64): void => {
  courtyardRunScene(alpha)
}

/**
 * A frame's update: the input, the eased camera and the glows.
 *
 * @param seconds the frame's time since the last one
 */
export const update = (seconds: f64): void => {
  courtyardRunUpdate(seconds)
}

/**
 * A frame: the HUD over the courtyard.
 *
 * @param alpha how far the clock is into the next step
 */
export const draw = (alpha: f64): void => {
  courtyardRunFrame(alpha)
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
  app.title = "courtyard"
  // A device too slow for the whole picture draws up to half as many pixels
  // each way, and the page spreads them over the canvas.
  app.dynamicResolution = true
  app.minScale = 0.5
  app.maxScale = 1.0
  demoStart(WIDTH, HEIGHT)
  app.width = toI32(demoWidth())
  app.height = toI32(demoHeight())
  return runApp(app)
}
