// nish/gfx's dynamic resolution offscreen (WP89 S9): the same scene drawn at
// a fixed scale and stretched back over the frame, read back and printed
// for tests/gfx/checks/perf.js to compare. At 0.5 a quarter-size scene
// upscales to the full-scale pixels; at 0.75 a white sprite reaching the
// scene's right and bottom edges stays white to the frame's last column,
// which the upscale's half-texel clamp keeps from blending with what lies
// past the scene. It answers 77 when no GPU adapter answers, which the check
// reads as a skip.
import { App, GFX_PRESENT_FIFO, runApp } from "nish/gfx"
import { Camera2D, SpriteBatch } from "nish/gfx/sprite"

// The frame's side in pixels and world units.
const SIDE: i32 = 64
const SIDE_F: f64 = 64.0
const NONE: f64 = 0.0
const FULL: f64 = 1.0
const TILE: f64 = 16.0
const HALF: f64 = 32.0
const RED_AT: f64 = 32.0
// Which scene `draw` draws: 0 the tiles, 1 the right half white.
const SCENE = new Int32Array(1)

/** `"r,g,b,a"` of the pixel at `x`, `y` of an RGBA frame `SIDE` pixels wide. */
const pixelAt = (pixels: u8[], x: i32, y: i32): string => {
  const at: i32 = (y * SIDE + x) * 4
  if (at < 0 || at + 3 >= toI32(pixels.length)) {
    return "none"
  }
  return `${pixels[at]},${pixels[at + 1]},${pixels[at + 2]},${pixels[at + 3]}`
}

/** Draws scene 0 (a white tile at the origin, a red one at 32, 32 on black) or scene 1 (the right half white). */
const draw = (alpha: f64): void => {
  const batch = new SpriteBatch(new Camera2D(SIDE_F, SIDE_F))
  batch.clear(NONE, NONE, NONE)
  if (SCENE[0] === 0) {
    batch.rect(NONE, NONE, TILE, TILE, FULL, FULL, FULL, FULL)
    batch.rect(RED_AT, RED_AT, TILE, TILE, FULL, NONE, NONE, FULL)
  } else {
    batch.rect(HALF, NONE, HALF, SIDE_F, FULL, FULL, FULL, FULL)
  }
  batch.end()
}

/** An offscreen game of `SIDE` pixels at a fixed `scale`, or without dynamic resolution when `scale` is 0. */
const game = (scale: f64): App => {
  const app = new App(draw)
  app.offscreen = true
  app.width = SIDE
  app.height = SIDE
  app.frames = 3
  app.fakeFrameMs = TILE
  if (scale > NONE) {
    app.dynamicResolution = true
    app.minScale = scale
    app.maxScale = scale
  }
  return app
}

export const main = (): i32 => {
  const plain = game(NONE)
  const status = runApp(plain)
  if (status !== 0) {
    return status
  }
  console.log(`off scale ${plain.scale} resizes ${plain.sceneResizes} present ${plain.presentMode} fifo ${GFX_PRESENT_FIFO}`)
  console.log(`off ${pixelAt(plain.pixels, 8, 8)} ${pixelAt(plain.pixels, 40, 40)} ${pixelAt(plain.pixels, 24, 24)}`)

  const half = game(0.5)
  const halved = runApp(half)
  if (halved !== 0) {
    return halved
  }
  console.log(`half scale ${half.scale} resizes ${half.sceneResizes}`)
  console.log(`half ${pixelAt(half.pixels, 8, 8)} ${pixelAt(half.pixels, 40, 40)} ${pixelAt(half.pixels, 24, 24)}`)

  SCENE[0] = 1
  const edge = game(0.75)
  const edged = runApp(edge)
  if (edged !== 0) {
    return edged
  }
  console.log(`edge scale ${edge.scale}`)
  console.log(`edge ${pixelAt(edge.pixels, 63, 32)} ${pixelAt(edge.pixels, 63, 63)} ${pixelAt(edge.pixels, 8, 32)}`)
  return 0
}
