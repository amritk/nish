// nish/gfx in a window under Xvfb (WP89 S9): tests/gfx/resize-x11.c resizes
// the window named below, reads three of its pixels and then closes it, and
// this prints the present mode the shim chose, how many times runApp remade
// the dynamic-resolution scene and the refresh rate it budgets against, for
// tests/gfx/checks/perf.js. Its first argument is `vsync` or `novsync`, its
// second `dynamic` or `direct` (without dynamic resolution). It draws a white
// tile and a mid-grey rectangle on black, at scale 1 either way, and asks
// for a frame after each until it sees the window at the helper's width, so
// the resize is drained while a frame is due and the frame that sees it is
// the last: drawn into the scene target at its old size, it would show the
// tile stretched past its edge.
import { App, runApp } from "nish/gfx"
import { GFX_RUN_WAIT_EVENTS, requestRedraw } from "nish/gfx/clock"
import { gfxReadInput } from "nish/gfx/input"
import { Camera2D, SpriteBatch } from "nish/gfx/sprite"
import { argv } from "nish:process"

const SIDE: i32 = 64
const SIDE_F: f64 = 64.0
const NONE: f64 = 0.0
const GREY: f64 = 0.5
const FULL: f64 = 1.0
const TILE: f64 = 16.0
const HALF: f64 = 32.0
// The width tests/gfx/checks/perf.js has tests/gfx/resize-x11.c resize to.
const RESIZED: i32 = 96

/** A white tile and a grey rectangle on black, again until the window resizes. */
const draw = (alpha: f64): void => {
  const batch = new SpriteBatch(new Camera2D(SIDE_F, SIDE_F))
  batch.clear(NONE, NONE, NONE)
  batch.rect(NONE, NONE, TILE, TILE, FULL, FULL, FULL, FULL)
  batch.rect(NONE, HALF, SIDE_F, HALF, GREY, GREY, GREY, FULL)
  batch.end()
  if (gfxReadInput().width !== RESIZED) {
    requestRedraw()
  }
}

export const main = (): i32 => {
  const app = new App(draw)
  app.title = "nish-scale-window"
  app.width = SIDE
  app.height = SIDE
  app.mode = GFX_RUN_WAIT_EVENTS
  app.minScale = 1.0
  app.maxScale = 1.0
  const args = argv
  app.vsync = true
  app.dynamicResolution = true
  if (toI32(args.length) > 2) {
    app.vsync = args[1] !== "novsync"
    app.dynamicResolution = args[2] !== "direct"
  }
  const status = runApp(app)
  console.log(
    `window status ${status} present ${app.presentMode} resizes ${app.sceneResizes} refresh ${app.refreshHz}`
  )
  return status
}
