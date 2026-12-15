// WP101 S1's native-size rendering offscreen, read back and printed for
// tests/gfx/checks/native-size.js to compare. A game pinned at a scale of 1
// through dynamicResolution keeps it under 120 frames far over budget. One
// rectangle is then drawn at a divisor of 1 and of 2, and its edge lands on
// different window pixels: at 1 it fills window pixels 1 and 2, at 2 it fills
// scene pixel 1, which the nearest upscale stretches to window pixels 2 and 3
// with black neighbours (a linear one would blend them grey). A divisor the
// renderer ignored would print the first row twice. Each game's setup prints
// the size gfxReadInput reports before its first frame. It answers 77 when no
// GPU adapter answers, which the check reads as a skip.
import { App, runApp } from "nish/gfx"
import { gfxReadInput } from "nish/gfx/input"
import { setRenderDivisor } from "nish/gfx/scale"
import { Camera2D, SpriteBatch } from "nish/gfx/sprite"

const SIDE: i32 = 64
const SIDE_F: f64 = 64.0
const NONE: f64 = 0.0
const FULL: f64 = 1.0
// A frame time far over any budget.
const SLOW_MS: f64 = 250.0
const FRAMES: i32 = 120
// The white rectangle's corner and side in world units. At a divisor of 1 a
// world unit is a pixel, so 1.4 to 3.4 covers the centres of pixels 1 and 2;
// at 2 it is half a scene pixel, so 0.7 to 1.7 covers scene pixel 1 alone.
const DOT_AT: f64 = 1.4
const DOT: f64 = 2.0

/** `"r,g,b,a"` of the pixel at `x`, `y` of an RGBA frame `SIDE` pixels wide. */
const pixelAt = (pixels: u8[], x: i32, y: i32): string => {
  const at: i32 = (y * SIDE + x) * 4
  if (at < 0 || at + 3 >= toI32(pixels.length)) {
    return "none"
  }
  return `${pixels[at]},${pixels[at + 1]},${pixels[at + 2]},${pixels[at + 3]}`
}

/** Draws one white rectangle on black. */
const draw = (alpha: f64): void => {
  const batch = new SpriteBatch(new Camera2D(SIDE_F, SIDE_F))
  batch.clear(NONE, NONE, NONE)
  batch.rect(DOT_AT, DOT_AT, DOT, DOT, FULL, FULL, FULL, FULL)
  batch.end()
}

/** Prints the size gfxReadInput reports in setup, before the first frame. */
const first = (): void => {
  const input = gfxReadInput()
  console.log(`first ${input.width} ${input.height}`)
};

/** An offscreen game of `SIDE` pixels that runs `frames` frames. */
const game = (frames: i32): App => {
  const app = new App(draw)
  app.offscreen = true
  app.width = SIDE
  app.height = SIDE
  app.frames = frames
  app.fakeFrameMs = SLOW_MS
  app.setup = first
  return app
}

export const main = (): i32 => {
  const pin = game(FRAMES)
  pin.dynamicResolution = true
  pin.minScale = FULL
  pin.maxScale = FULL
  const ran = runApp(pin)
  if (ran !== 0) {
    return ran
  }
  console.log(`pin scale ${pin.scale} resizes ${pin.sceneResizes}`)

  const full = game(3)
  const drawn = runApp(full)
  if (drawn !== 0) {
    return drawn
  }
  const f = full.pixels
  console.log(`full row ${pixelAt(f, 1, 2)} ${pixelAt(f, 2, 2)} ${pixelAt(f, 3, 2)} ${pixelAt(f, 4, 2)}`)

  setRenderDivisor(2)
  const halved = game(3)
  const status = runApp(halved)
  if (status !== 0) {
    return status
  }
  const p = halved.pixels
  console.log(`halved row ${pixelAt(p, 1, 2)} ${pixelAt(p, 2, 2)} ${pixelAt(p, 3, 2)} ${pixelAt(p, 4, 2)}`)
  console.log(`halved column ${pixelAt(p, 2, 1)} ${pixelAt(p, 2, 2)} ${pixelAt(p, 2, 3)} ${pixelAt(p, 2, 4)}`)
  return 0
}
