// WP101 S1's native-size rendering in a page at a device pixel ratio of 2:
// tests/gfx/checks/native-size.js runs it through nish/page/gfx in headless
// Chromium with deviceScaleFactor 2 on a canvas laid out 100 by 60 CSS
// pixels. Each frame paints GFX_FRAMEBUFFER at the window's device pixels,
// each pixel's colour naming its own place (red the column, green the row),
// and presents it; `sized` answers the window the page wrote, so the check
// reads 200 by 120 back one pixel to one.
import { App, GFX_PRESENT_FIFO, runApp } from "nish/gfx"
import { GFX_FRAMEBUFFER, GFX_FRAMEBUFFER_WINDOW, gfxPresent } from "nish/gfx/framebuffer"

// The settings' sides, in CSS pixels: the canvas's box at a ratio of 1.
const WIDTH: i32 = 100
const HEIGHT: i32 = 60

/**
 * Paints GFX_FRAMEBUFFER at the window's sides and presents it.
 *
 * @param alpha how far the clock is into the next step
 */
export const draw = (alpha: f64): void => {
  const w: i32 = GFX_FRAMEBUFFER_WINDOW[0]
  const h: i32 = GFX_FRAMEBUFFER_WINDOW[1]
  if (w < 1 || h < 1 || w > 255 || h > 255) {
    return
  }
  let at: i32 = 0
  for (let y: i32 = 0; y < h; y++) {
    for (let x: i32 = 0; x < w; x++) {
      if (at < GFX_FRAMEBUFFER.length) {
        GFX_FRAMEBUFFER[at] = (x << 16) | (y << 8) | 0x40
        at = at + 1
      }
    }
  }
  gfxPresent(w, h)
}

/**
 * The window the page wrote, as `width * 10000 + height`, or -1 when a
 * side is past 9999.
 *
 * @returns the window's sides
 */
export const sized = (): i32 => {
  const w: i32 = GFX_FRAMEBUFFER_WINDOW[0]
  const h: i32 = GFX_FRAMEBUFFER_WINDOW[1]
  if (w < 0 || w > 9999 || h < 0 || h > 9999) {
    return -1
  }
  return w * 10000 + h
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
