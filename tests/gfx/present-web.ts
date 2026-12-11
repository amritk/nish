// WP101 S1b's lent present in a page: tests/gfx/checks/present.js runs it
// through nish/page/gfx in headless Chromium with deviceScaleFactor 2 on a
// canvas laid out 500 by 300 CSS pixels, so the window is 1000 by 600 device
// pixels, past GFX_FRAMEBUFFER's 960x540. Each frame fills GFX_FRAMEBUFFER
// with a sentinel, offers a buffer one column wider and one row taller than
// the window (both refused), then presents a buffer of its own at the
// window's size, each pixel's colour naming its own place: red the column's
// low byte, green the row's, blue their high bits. `checked` answers what the
// frames saw, and the check reads the 1000 by 600 frame back one pixel to one.
import { App, GFX_PRESENT_FIFO, runApp } from "nish/gfx"
import {
  GFX_FRAMEBUFFER,
  GFX_FRAMEBUFFER_LENT,
  GFX_FRAMEBUFFER_WINDOW,
  gfxPresentPixels,
} from "nish/gfx/framebuffer"

// The settings' sides, in CSS pixels: the canvas's box at a ratio of 1.
const WIDTH: i32 = 500
const HEIGHT: i32 = 300
// The window's sides in device pixels at a ratio of 2.
const SIDE_X: i32 = 1000
const SIDE_Y: i32 = 600
const SENTINEL: i32 = 0x123456

/** The `0xRRGGBB` colour that names column `x` and row `y`. */
const colourAt = (x: i32, y: i32): i32 => ((x & 255) << 16) | ((y & 255) << 8) | (((x >> 8) & 15) << 4) | ((y >> 8) & 15)

// Frames drawn at 1000 by 600, then of those: presented, lent, wider refused,
// taller refused, GFX_FRAMEBUFFER left holding the sentinel.
const STATE = new Int32Array(6)

/** Whether every pixel of GFX_FRAMEBUFFER still holds SENTINEL. */
const untouched = (): boolean => {
  for (let i: i32 = 0; i < GFX_FRAMEBUFFER.length; i++) {
    if (GFX_FRAMEBUFFER[i] !== SENTINEL) {
      return false
    }
  }
  return true
}

/**
 * Offers a 1001x600 buffer (600600 pixels) and a 1000x601 one (601000), then
 * presents a 1000x600 one (600000), once the page has sized the window.
 *
 * @param alpha how far the clock is into the next step
 */
export const draw = (alpha: f64): void => {
  if (GFX_FRAMEBUFFER_WINDOW[0] !== SIDE_X || GFX_FRAMEBUFFER_WINDOW[1] !== SIDE_Y) {
    return
  }
  for (let i: i32 = 0; i < GFX_FRAMEBUFFER.length; i++) {
    GFX_FRAMEBUFFER[i] = SENTINEL
  }
  const wider = new Int32Array(600600)
  const widerRefused = !gfxPresentPixels(wider, SIDE_X + 1, SIDE_Y)
  const taller = new Int32Array(601000)
  const tallerRefused = !gfxPresentPixels(taller, SIDE_X, SIDE_Y + 1)
  const buffer = new Int32Array(600000)
  for (let y: i32 = 0; y < SIDE_Y; y++) {
    for (let x: i32 = 0; x < SIDE_X; x++) {
      const at: i32 = y * SIDE_X + x
      if (at < buffer.length) {
        buffer[at] = colourAt(x, y)
      }
    }
  }
  const presented = gfxPresentPixels(buffer, SIDE_X, SIDE_Y)
  const seen = [presented, GFX_FRAMEBUFFER_LENT[0] === 1, widerRefused, tallerRefused, untouched()]
  for (let i: i32 = 0; i < STATE.length; i++) {
    const n: i32 = STATE[i]
    if (n >= 0 && n < 9 && (i === 0 || (i - 1 < seen.length && seen[i - 1]))) {
      STATE[i] = n + 1
    }
  }
}

/**
 * What the frames saw, one decimal digit each, highest first: the frames
 * drawn at 1000 by 600, then of those the ones presented, lent, whose wider
 * buffer was refused, whose taller buffer was refused, and that left
 * GFX_FRAMEBUFFER holding the sentinel: n frames that all held answer
 * six n digits.
 *
 * @returns the six counts, or -1 when one is past 9
 */
export const checked = (): i32 => {
  let code: i32 = 0
  for (let i: i32 = 0; i < STATE.length; i++) {
    const n: i32 = STATE[i]
    if (n < 0 || n > 9 || code < 0 || code > 99999) {
      return -1
    }
    code = code * 10 + n
  }
  return code
}

/**
 * Starts the app: in a page, which draws the frames itself.
 *
 * @returns what `runApp` answers
 */
export const start = (): i32 => {
  const app = new App(draw)
  app.width = WIDTH
  app.height = HEIGHT
  app.frames = 3
  app.presentMode = GFX_PRESENT_FIFO
  return runApp(app)
}
