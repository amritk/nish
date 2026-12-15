// WP101 S1b's lent present, natively and offscreen, read back and printed for
// tests/gfx/checks/present.js to compare. A 1280x720 window, past
// GFX_FRAMEBUFFER's 960x540, is painted by a buffer of the game's own: each
// pixel's colour names its own place, red the column's low byte, green the
// row's, blue their high bits. Before it, GFX_FRAMEBUFFER is filled with a
// sentinel; a buffer one column wider or one row taller than the window is
// refused; and after it GFX_FRAMEBUFFER still holds the sentinel, so the
// pixels were read from the buffer and never copied in.
// It answers 77 when no GPU adapter answers, which the check reads as a skip.
import { App, runApp } from "nish/gfx"
import { GFX_FRAMEBUFFER, GFX_FRAMEBUFFER_LENT, gfxPresentPixels } from "nish/gfx/framebuffer"

const WIDTH: i32 = 1280
const HEIGHT: i32 = 720
const SENTINEL: i32 = 0x123456

/** The `0xRRGGBB` colour that names column `x` and row `y`. */
const colourAt = (x: i32, y: i32): i32 => ((x & 255) << 16) | ((y & 255) << 8) | (((x >> 8) & 15) << 4) | ((y >> 8) & 15)

/** What colourAt(x, y) reads back as, `"r,g,b,a"`. */
const named = (x: i32, y: i32): string => {
  const c = colourAt(x, y)
  return `${(c >> 16) & 255},${(c >> 8) & 255},${c & 255},255`
}

/** `"r,g,b,a"` of the pixel at byte `at` of an RGBA frame. */
const pixelAt = (pixels: u8[], at: i32): string => {
  if (at >= 0 && at < pixels.length - 3) {
    return `${pixels[at]},${pixels[at + 1]},${pixels[at + 2]},${pixels[at + 3]}`
  }
  return "none"
}

/** Whether `pixels`, `width` by `height`, reads back colourAt at every place. */
const allNamed = (pixels: u8[], width: i32, height: i32): boolean => {
  let at: i32 = 0
  for (let y: i32 = 0; y < height; y++) {
    for (let x: i32 = 0; x < width; x++) {
      if (at > pixels.length - 4 || pixelAt(pixels, at) !== named(x, y)) {
        return false
      }
      at = at + 4
    }
  }
  return at === pixels.length
}

/** Whether every pixel of GFX_FRAMEBUFFER still holds SENTINEL. */
const untouched = (): boolean => {
  for (let i: i32 = 0; i < GFX_FRAMEBUFFER.length; i++) {
    if (GFX_FRAMEBUFFER[i] !== SENTINEL) {
      return false
    }
  }
  return true
}

// Whether the window-sized buffer was presented, then whether it was lent,
// then whether the wider and the taller buffer were presented.
const STATE = new Int32Array(4)

/**
 * Offers a 1281x700 buffer (896700 pixels) and a 1000x721 one (721000), each
 * with fewer pixels than the window's 921600 so only its side refuses it,
 * then a 1280x720 one (921600).
 */
const paint = (alpha: f64): void => {
  for (let i: i32 = 0; i < GFX_FRAMEBUFFER.length; i++) {
    GFX_FRAMEBUFFER[i] = SENTINEL
  }
  const wider = new Int32Array(896700)
  STATE[2] = gfxPresentPixels(wider, WIDTH + 1, 700) ? 1 : 0
  const taller = new Int32Array(721000)
  STATE[3] = gfxPresentPixels(taller, 1000, HEIGHT + 1) ? 1 : 0
  const buffer = new Int32Array(921600)
  for (let y: i32 = 0; y < HEIGHT; y++) {
    for (let x: i32 = 0; x < WIDTH; x++) {
      const at: i32 = y * WIDTH + x
      if (at < buffer.length) {
        buffer[at] = colourAt(x, y)
      }
    }
  }
  STATE[0] = gfxPresentPixels(buffer, WIDTH, HEIGHT) ? 1 : 0
  STATE[1] = GFX_FRAMEBUFFER_LENT[0]
}

export const main = (): i32 => {
  const app = new App(paint)
  app.offscreen = true
  app.width = WIDTH
  app.height = HEIGHT
  app.frames = 2
  const status = runApp(app)
  if (status !== 0) {
    return status
  }
  const p = app.pixels
  const far = pixelAt(p, ((HEIGHT - 1) * WIDTH + WIDTH - 1) * 4) === named(WIDTH - 1, HEIGHT - 1)
  console.log(`lend presented ${STATE[0] === 1} lent ${STATE[1] === 1} far ${far} named ${allNamed(p, WIDTH, HEIGHT)}`)
  console.log(`lend wider refused ${STATE[2] === 0} taller refused ${STATE[3] === 0}`)
  console.log(`lend framebuffer untouched ${untouched()}`)
  return 0
}
