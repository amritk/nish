// WP101 S1's native-size rendering through a resize and up to 960x540,
// offscreen, read back and printed for tests/gfx/checks/native-size.js to
// compare. Each frame paints GFX_FRAMEBUFFER at the window's device pixels,
// each pixel's colour naming its own place: red the column's low byte, green
// the row's, blue their high bits. The first game starts at 64x64 and asks,
// on its third frame, for 96x40 through GFX_FRAMEBUFFER_RESIZE; a frame drawn
// after it is read back at 96x40. The second opens a 960x540 window: a buffer
// of its own one column past GFX_FRAMEBUFFER's 960x540 is refused, and a
// 960x540 one is presented and read back one pixel to one. It also prints
// GFX_FRAMEBUFFER's length, which stays 960x540 whatever the window.
// It answers 77 when no GPU adapter answers, which the check reads as a skip.
import { App, runApp } from "nish/gfx"
import {
  GFX_FRAMEBUFFER,
  GFX_FRAMEBUFFER_RESIZE,
  GFX_FRAMEBUFFER_WINDOW,
  gfxPresent,
  gfxPresentPixels,
} from "nish/gfx/framebuffer"

const SMALL: i32 = 64
const WIDE: i32 = 96
const LOW: i32 = 40
const ASK_AT: i32 = 2
const LARGE_WIDTH: i32 = 960
const LARGE_HEIGHT: i32 = 540
const BUFFER_WIDTH: i32 = 960
const BUFFER_HEIGHT: i32 = 540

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

// The frames painted, whether paintLarge's buffer was presented, then each
// frame's window width and height, then whether its wider buffer was.
const STATE = new Int32Array(3 + 2 * 16)
const WIDER_AT: i32 = 2 + 2 * 16

/** Paints GFX_FRAMEBUFFER at the window's size, and asks for a resize once. */
const paint = (alpha: f64): void => {
  const w: i32 = GFX_FRAMEBUFFER_WINDOW[0]
  const h: i32 = GFX_FRAMEBUFFER_WINDOW[1]
  if (w >= 1 && h >= 1 && w <= SMALL * 2 && h <= SMALL * 2) {
    let at: i32 = 0
    for (let y: i32 = 0; y < h; y++) {
      for (let x: i32 = 0; x < w; x++) {
        if (at < GFX_FRAMEBUFFER.length) {
          GFX_FRAMEBUFFER[at] = colourAt(x, y)
          at = at + 1
        }
      }
    }
    gfxPresent(w, h)
  }
  const frames: i32 = STATE[0]
  if (frames >= 0 && frames < 16) {
    STATE[2 + frames * 2] = w
    STATE[3 + frames * 2] = h
    STATE[0] = frames + 1
  }
  if (frames === ASK_AT) {
    GFX_FRAMEBUFFER_RESIZE[0] = WIDE
    GFX_FRAMEBUFFER_RESIZE[1] = LOW
  }
}

/** Offers a 961x540 buffer (518940 pixels), then presents a 960x540 one. */
const paintLarge = (alpha: f64): void => {
  const wider = new Int32Array(518940)
  STATE[WIDER_AT] = gfxPresentPixels(wider, BUFFER_WIDTH + 1, BUFFER_HEIGHT) ? 1 : 0
  const buffer = new Int32Array(518400)
  for (let y: i32 = 0; y < BUFFER_HEIGHT; y++) {
    for (let x: i32 = 0; x < BUFFER_WIDTH; x++) {
      const at: i32 = y * BUFFER_WIDTH + x
      if (at < buffer.length) {
        buffer[at] = colourAt(x, y)
      }
    }
  }
  STATE[1] = gfxPresentPixels(buffer, BUFFER_WIDTH, BUFFER_HEIGHT) ? 1 : 0
}

export const main = (): i32 => {
  const app = new App(paint)
  app.offscreen = true
  app.width = SMALL
  app.height = SMALL
  app.frames = 6
  const ran = runApp(app)
  if (ran !== 0) {
    return ran
  }
  let sizes = ""
  for (let i: i32 = 0; i < STATE[0] && i < 16; i++) {
    sizes = `${sizes} ${STATE[2 + i * 2]}x${STATE[3 + i * 2]}`
  }
  console.log(`resize sizes${sizes}`)
  const p = app.pixels
  console.log(`resize read ${p.length} named ${allNamed(p, WIDE, LOW)}`)
  console.log(`resize corner ${pixelAt(p, ((LOW - 1) * WIDE + WIDE - 1) * 4) === named(WIDE - 1, LOW - 1)}`)

  const large = new App(paintLarge)
  large.offscreen = true
  large.width = LARGE_WIDTH
  large.height = LARGE_HEIGHT
  large.frames = 2
  const status = runApp(large)
  if (status !== 0) {
    return status
  }
  const q = large.pixels
  const far = pixelAt(q, ((BUFFER_HEIGHT - 1) * LARGE_WIDTH + BUFFER_WIDTH - 1) * 4) === named(BUFFER_WIDTH - 1, BUFFER_HEIGHT - 1)
  console.log(`large presented ${STATE[1] === 1} far ${far} named ${allNamed(q, LARGE_WIDTH, LARGE_HEIGHT)}`)
  console.log(`large wider refused ${STATE[WIDER_AT] === 0} framebuffer ${GFX_FRAMEBUFFER.length}`)
  return 0
}
