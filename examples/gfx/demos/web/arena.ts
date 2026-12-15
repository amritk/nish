// examples/gfx/demos/arena.ts in a page: the neon arena, its shots lighting
// the floor, for the gallery (examples/gfx/demos/build.mjs). The native entry
// reads its flags through cli.ts, whose argv and printing do not link for
// --profile wasm-host, so this entry wires arena-run.ts's hooks, the ones the
// native entry runs, to the names nish/page/gfx calls. Keys, the mouse, a
// gamepad and the two touch sticks reach the action map as they do natively;
// --grid, --held, --drive, --bot and --steps are flags, so the page has none
// of them, and the bot plays until the visitor does.
import { App, runApp } from "nish/gfx"
import { arenaReset } from "../arena-game.ts"
import {
  arenaRunClock,
  arenaRunFrame,
  arenaRunReset,
  arenaRunScene,
  arenaRunSetup,
  arenaRunTick,
} from "../arena-run.ts"
import { demoHeight, demoPageSize, demoReset, demoStart, demoWidth } from "../harness.ts"
import { hudSetup } from "../hud.ts"

// The size the page draws at, the native entry's: sprites are drawn at the
// backing's own pixels, so the gallery's pick of size and density is the
// whole of its sharpness.
const PAGE_WIDTH: i32 = 960
const PAGE_HEIGHT: i32 = 540

/** Makes the atlas, the sprite batch and the synth sounds before the first frame. */
export const setup = (): void => {
  arenaRunSetup()
}

/**
 * The scene: the camera eased toward the ship, between the last two steps.
 *
 * @param alpha how far the clock is into the next step
 */
export const scene = (alpha: f64): void => {
  arenaRunScene(alpha)
}

/** A step: the input through the action map, the game a step on unless paused, and its sounds. */
export const step = (): void => {
  arenaRunTick()
}

/**
 * A frame: the floor, its lights, the ships and shots, the touch sticks and the HUD.
 *
 * @param alpha how far the clock is into the next step
 */
export const draw = (alpha: f64): void => {
  arenaRunFrame(alpha)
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
  arenaReset(0.0)
  arenaRunReset(0.0)
  hudSetup(false)
  const app = new App(draw)
  app.step = step
  app.setup = setup
  app.scene = scene
  app.title = "arena"
  demoStart(PAGE_WIDTH, PAGE_HEIGHT)
  app.width = toI32(demoWidth())
  app.height = toI32(demoHeight())
  arenaRunClock(app.stepsPerSecond, -1.0)
  return runApp(app)
}
