// examples/gfx/demos/terrain.ts in a page (WP89 S19b): the terrain,
// with the HUD hidden until F1 and the automatic scale, for the gallery
// (examples/gfx/demos/build.mjs). The native entry reads its flags through
// cli.ts, whose argv and printing do not link for --profile wasm-host, so
// this entry wires terrain-run.ts to the hooks nish/page/gfx calls by name.
// It drops the flags: the scale is automatic from SCALE_START, and the bands
// run on every thread the page started (docs/wp89-gfx.md §21); a page that
// is not cross-origin isolated renders them on its one thread.
import { App, runApp } from "nish/gfx"
import { demoHeight, demoPageSize, demoReset, demoStart, demoWidth } from "../harness.ts"
import { hudSetup } from "../hud.ts"
import { SCALE_START, terrainBegin, terrainFrame, terrainScale, terrainTick } from "../terrain-run.ts"
import { TERRAIN_SIDE_MAX, terrainInit } from "../terrain-sim.ts"

const WIDTH: i32 = 960
const HEIGHT: i32 = 540

/** A step: the input the harness, the HUD and the camera read. */
export const step = (): void => {
  terrainTick()
}

/**
 * A frame: the terrain at the automatic scale, then the HUD.
 *
 * @param alpha how far the clock is into the next step
 */
export const draw = (alpha: f64): void => {
  terrainFrame(alpha)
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
 * @returns what `runApp` answers, or 1 when the maps were not made
 */
export const start = (): i32 => {
  demoReset()
  terrainScale(SCALE_START, true)
  terrainBegin()
  if (!terrainInit(TERRAIN_SIDE_MAX)) {
    return 1
  }
  hudSetup(false)
  const app = new App(draw)
  app.step = step
  app.title = "terrain"
  demoStart(WIDTH, HEIGHT)
  app.width = toI32(demoWidth())
  app.height = toI32(demoHeight())
  return runApp(app)
}
