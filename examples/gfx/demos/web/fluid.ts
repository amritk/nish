// examples/gfx/demos/fluid.ts in a page (WP101 S5): the smoke, with the HUD
// hidden until F1, for the gallery (examples/gfx/demos/build.mjs). The
// native entry reads its flags through cli.ts, whose argv and printing do
// not link for --profile wasm-host, so this entry wires fluid-run.ts to the
// hooks nish/page/gfx calls by name. It drops the flags: the grid takes the
// backing's shape, at most FLUID_PAGE_CELLS cells (fluidRunFit),
// so a phone held upright gets a portrait grid, and the pointer, every
// finger and the idle stir still push the smoke.
import { App, runApp } from "nish/gfx"
import { demoHeight, demoPageSize, demoReset, demoStart, demoWidth } from "../harness.ts"
import { hudSetup } from "../hud.ts"
import {
  FLUID_STEPS_PER_SECOND,
  fluidRunFit,
  fluidRunFrame,
  fluidRunGridLines,
  fluidRunScene,
  fluidRunSetup,
  fluidRunTick,
} from "../fluid-run.ts"

const WIDTH: i32 = 960
const HEIGHT: i32 = 540

/** Makes the fluid's storages, computes and draw before the first frame. */
export const setup = (): void => {
  fluidRunSetup()
}

/**
 * Steps the fluid and draws the smoke into the scene target.
 *
 * @param alpha how far the clock is into the next step
 */
export const scene = (alpha: f64): void => {
  fluidRunScene(alpha)
}

/** A step: the input the harness, the HUD and the stirs read. */
export const step = (): void => {
  fluidRunTick()
}

/**
 * A frame: the HUD over the smoke.
 *
 * @param alpha how far the clock is into the next step
 */
export const draw = (alpha: f64): void => {
  fluidRunFrame(alpha)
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
 * The figures the gallery's info display shows for this demo, which
 * nish/page/gfx asks for only while the display shows.
 *
 * @returns the velocity and dye grids, as "label: value" lines
 */
export const pageInfo = (): string => fluidRunGridLines()

/**
 * Starts the demo in the page, which draws the frames itself.
 *
 * @returns what `runApp` answers
 */
export const start = (): i32 => {
  demoReset()
  hudSetup(false)
  const app = new App(draw)
  app.step = step
  app.stepsPerSecond = FLUID_STEPS_PER_SECOND
  app.setup = setup
  app.scene = scene
  app.title = "fluid"
  demoStart(WIDTH, HEIGHT)
  app.width = toI32(demoWidth())
  app.height = toI32(demoHeight())
  // runApp calls setup, which makes the storages at the grid's size, so the
  // grid is set first.
  fluidRunFit(demoWidth(), demoHeight())
  return runApp(app)
}
