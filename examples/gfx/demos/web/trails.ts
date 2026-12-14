// examples/gfx/demos/trails.ts in a page: the neon trails arena through its
// HDR bloom, for the gallery (examples/gfx/demos/build.mjs). The native entry
// reads its flags through cli.ts, whose argv and printing do not link for
// --profile wasm-host, so this entry wires trails-run.ts's hooks, the ones
// the native entry runs, to the names nish/page/gfx calls. Keys, a gamepad
// and taps reach the game as they do natively; the flags are the native
// entry's alone, and the bot rides until the visitor turns. The App caps
// the pixel ratio at 1.5.
import { App, runApp } from "nish/gfx"
import { trailsReset } from "../trails-game.ts"
import {
  trailsRunClock,
  trailsRunFrame,
  trailsRunReset,
  trailsRunScene,
  trailsRunSetup,
  trailsRunTick,
} from "../trails-run.ts"
import { demoHeight, demoPageSize, demoReset, demoStart, demoWidth } from "../harness.ts"
import { hudSetup } from "../hud.ts"

// The size the page draws at, the native entry's.
const PAGE_WIDTH: i32 = 960
const PAGE_HEIGHT: i32 = 540
// The most backing pixels a CSS pixel the page draws at.
const PIXEL_RATIO_MOST: f64 = 1.5

/** Makes the targets, shaders, storage buffers and synth sounds before the first frame. */
export const setup = (): void => {
  trailsRunSetup()
}

/**
 * The scene: the arena into the HDR target, the bloom chain and the final pass.
 *
 * @param alpha how far the clock is into the next step
 */
export const scene = (alpha: f64): void => {
  trailsRunScene(alpha)
}

/** A step: the input through the action map and tap regions, the game a step on unless paused, and its sounds. */
export const step = (): void => {
  trailsRunTick()
}

/**
 * A frame: the HUD over the scene.
 *
 * @param alpha how far the clock is into the next step
 */
export const draw = (alpha: f64): void => {
  trailsRunFrame(alpha)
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
  trailsReset(0.0)
  trailsRunReset(0.0)
  hudSetup(false)
  const app = new App(draw)
  app.step = step
  app.setup = setup
  app.scene = scene
  app.title = "trails"
  // Ten full-screen passes a frame: past 1.5 backing pixels a CSS pixel the
  // bloom costs more than a phone's GPU has, and shows no sharper.
  app.maxPixelRatio = PIXEL_RATIO_MOST
  demoStart(PAGE_WIDTH, PAGE_HEIGHT)
  app.width = toI32(demoWidth())
  app.height = toI32(demoHeight())
  trailsRunClock(app.stepsPerSecond, -1.0)
  return runApp(app)
}
