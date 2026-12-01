// nish/gfx in a window under Xvfb (WP89 S9): tests/gfx/resize-x11.c resizes
// the window named below and then closes it, and this prints the present mode
// the shim chose and how many times runApp remade the dynamic-resolution
// scene, for tests/gfx/checks/perf.js. With `novsync` as its argument it asks
// for no vsync.
import { App, runApp } from "nish/gfx"
import { GFX_RUN_WAIT_EVENTS } from "nish/gfx/clock"
import { Camera2D, SpriteBatch } from "nish/gfx/sprite"
import { argv } from "nish:process"

const SIDE: i32 = 64
const SIDE_F: f64 = 64.0
const NONE: f64 = 0.0
const FULL: f64 = 1.0
const TILE: f64 = 16.0

/** A white tile on black. */
const draw = (alpha: f64): void => {
  const batch = new SpriteBatch(new Camera2D(SIDE_F, SIDE_F))
  batch.clear(NONE, NONE, NONE)
  batch.rect(NONE, NONE, TILE, TILE, FULL, FULL, FULL, FULL)
  batch.end()
}

export const main = (): i32 => {
  const app = new App(draw)
  app.title = "nish-scale-window"
  app.width = SIDE
  app.height = SIDE
  app.mode = GFX_RUN_WAIT_EVENTS
  app.dynamicResolution = true
  const args = argv
  app.vsync = true
  if (toI32(args.length) > 1) {
    app.vsync = args[1] !== "novsync"
  }
  const status = runApp(app)
  console.log(`window status ${status} present ${app.presentMode} resizes ${app.sceneResizes}`)
  return status
}
