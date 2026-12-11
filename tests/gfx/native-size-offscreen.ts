// WP101 S1's native-size rendering offscreen, read back and printed for
// tests/gfx/checks/native-size.js to compare. A game pinned at a scale of 1
// through dynamicResolution keeps it under 120 frames far over budget, and a
// game at a render divisor of 2 draws one scene pixel white, which the
// nearest upscale stretches to an exact 2 by 2 block with black neighbours
// (a linear one would blend them grey). It answers 77 when no GPU adapter
// answers, which the check reads as a skip.
import { App, runApp } from "nish/gfx"
import { setRenderDivisor } from "nish/gfx/scale"
import { Camera2D, SpriteBatch } from "nish/gfx/sprite"

const SIDE: i32 = 64
const SIDE_F: f64 = 64.0
const NONE: f64 = 0.0
const FULL: f64 = 1.0
// A frame time far over any budget.
const SLOW_MS: f64 = 250.0
const FRAMES: i32 = 120
// The white rectangle's corner and side in world units: at a divisor of 2
// a world unit is half a scene pixel, so it fills scene pixel 1, 1 alone.
const DOT_AT: f64 = 2.0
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

/** An offscreen game of `SIDE` pixels that runs `frames` frames. */
const game = (frames: i32): App => {
  const app = new App(draw)
  app.offscreen = true
  app.width = SIDE
  app.height = SIDE
  app.frames = frames
  app.fakeFrameMs = SLOW_MS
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

  setRenderDivisor(2)
  const halved = game(3)
  const status = runApp(halved)
  if (status !== 0) {
    return status
  }
  const p = halved.pixels
  console.log(`block ${pixelAt(p, 2, 2)} ${pixelAt(p, 3, 2)} ${pixelAt(p, 2, 3)} ${pixelAt(p, 3, 3)}`)
  console.log(`beside ${pixelAt(p, 1, 2)} ${pixelAt(p, 4, 2)} ${pixelAt(p, 2, 1)} ${pixelAt(p, 2, 4)}`)
  return 0
}
