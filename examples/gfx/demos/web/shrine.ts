// examples/gfx/demos/shrine.ts in a page: shrine-scene.ts's cliff shrine at
// dusk, with the HUD hidden until F1, for the gallery (examples/gfx/demos/build.mjs). The
// native entry reads its flags through cli.ts, whose argv and printing do not
// link for --profile wasm-host, so this entry wires shrine-run.ts's hooks, the
// ones the native entry runs, to the names nish/page/gfx calls. WASD, Space, a
// click and the cursor reach the scene as they do natively; --view, --scale,
// --grid, --held and --drive are flags, so the page has none of them.
//
// The page scales the scene by frame time as the native entry does
// (dynamicResolution, docs/wp89-gfx.md §6), from the size the gallery picks down to
// PAGE_MIN_SCALE of it; the gallery picks the canvas's own shape and density.
import { App, runApp } from "nish/gfx"
import {
  shrineRunClock,
  shrineRunFrame,
  shrineRunScene,
  shrineRunSetup,
  shrineRunTick,
} from "../shrine-run.ts"
import { shrineReset, shrineSize } from "../shrine-scene.ts"
import { demoHeight, demoPageSize, demoReset, demoStart, demoWidth } from "../harness.ts"
import { hudSetup } from "../hud.ts"

// The size the page draws at a scale of 1, the native entry's, and the
// least scale it drops to. Shrine marches every pixel, so it keeps the 0.25
// the other scenes raised to 0.5: the gallery's backing is already the
// canvas's density, up to 2, so a quarter of it is still half a phone's CSS
// pixel, and CI's software adapter draws its 120 frames in time only there.
const PAGE_WIDTH: i32 = 960
const PAGE_HEIGHT: i32 = 540
const PAGE_MIN_SCALE: f64 = 0.25

/** Makes the scene's shaders, targets, storage and compute before the first frame. */
export const setup = (): void => {
  shrineRunSetup()
}

/**
 * The scene: the camera at the clock, then the ranking, the set, the cards and the grade.
 *
 * @param alpha how far the clock is into the next step
 */
export const scene = (alpha: f64): void => {
  shrineRunScene(alpha)
}

/** A step: the input the harness, the HUD and the scene read, the wanderer a step on, and the clock. */
export const step = (): void => {
  shrineRunTick()
}

/**
 * A frame: the HUD, the only sprites, over the scene.
 *
 * @param alpha how far the clock is into the next step
 */
export const draw = (alpha: f64): void => {
  shrineRunFrame(alpha)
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
  shrineReset()
  hudSetup(false)
  const app = new App(draw)
  app.step = step
  app.setup = setup
  app.scene = scene
  app.title = "shrine"
  app.dynamicResolution = true
  app.minScale = PAGE_MIN_SCALE
  demoStart(PAGE_WIDTH, PAGE_HEIGHT)
  app.width = toI32(demoWidth())
  app.height = toI32(demoHeight())
  shrineRunClock(app.stepsPerSecond, -1.0)
  shrineSize(app.width, app.height)
  return runApp(app)
}
