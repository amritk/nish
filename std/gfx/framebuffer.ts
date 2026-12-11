/**
 * `nish/gfx/framebuffer` — a software framebuffer for a `nish/gfx` game: a
 * grid of `0xRRGGBB` pixels the game paints itself, with `nish/raster` or by
 * hand, that the runner scales to the window with nearest sampling.
 *
 *     import { rasterRect, RASTER_SOLID } from "nish/raster"
 *     import { GFX_FRAMEBUFFER, gfxPresent } from "nish/gfx/framebuffer"
 *
 *     const draw = (alpha: f64): void => {
 *       rasterRect(GFX_FRAMEBUFFER, 320, 180, 0, 0, 320, 180, 0x203040, RASTER_SOLID)
 *       gfxPresent(320, 180)
 *     }
 *
 * The pixels are module storage, `GFX_FRAMEBUFFER`, row by row from the top
 * left, `width` to a row; a game lends it to any function taking an
 * `Int32Array`. `gfxPresent` names the frame's size, and the runner draws it
 * stretched over the window, before the frame's sprites, so a sprite layer
 * sits on top of it. A frame that presents nothing draws no framebuffer.
 * The module is pure: no capability, no I/O.
 */

import { GFX_FRAME } from "nish/gfx/sprite"

/**
 * A frame size within the 960 by 540 pixels `GFX_FRAMEBUFFER` held before a
 * frame was bounded by the window: a width a game that does not follow the
 * window may keep to. Nothing refuses a frame past it.
 */
export const GFX_FRAMEBUFFER_MAX_WIDTH: i32 = 960

/** The height that goes with `GFX_FRAMEBUFFER_MAX_WIDTH`, 540 pixels. */
export const GFX_FRAMEBUFFER_MAX_HEIGHT: i32 = 540

/**
 * The pixels `GFX_FRAMEBUFFER` holds, 3840 by 2160: a frame the size of a
 * 4K UHD window's device pixels. A frame of more pixels presents nothing.
 */
export const GFX_FRAMEBUFFER_CAPACITY: i32 = 8294400

/**
 * The framebuffer's pixels, `0xRRGGBB`, row by row; the frame uses the first
 * `width * height`. Its 32 MiB are zero storage a program that never writes
 * them does not touch.
 */
export const GFX_FRAMEBUFFER = new Int32Array(3840 * 2160)

/**
 * The window's size in device pixels, width then height, which the runner
 * writes: `nish/gfx`'s loop at each window size, and `nish/page/gfx` at
 * start and at each resize. 0 while no runner has written it.
 */
export const GFX_FRAMEBUFFER_WINDOW = new Int32Array(2)

/**
 * A window size an offscreen run (`App.offscreen`) takes next, width then
 * height, for a test that resizes a run with no window: `nish/gfx`'s loop
 * reads it before each frame, resizes the offscreen frame to it when both
 * sides are above 0, and writes 0 back. A windowed run never reads it.
 */
export const GFX_FRAMEBUFFER_RESIZE = new Int32Array(2)

/**
 * Presents the first `width * height` pixels of `GFX_FRAMEBUFFER` this
 * frame, `width` to a row. The bound is the window: a side of 0 or below,
 * a side past the window's device pixels (`GFX_FRAMEBUFFER_WINDOW`, once a
 * runner has written it), or more pixels than `GFX_FRAMEBUFFER_CAPACITY`
 * holds presents nothing.
 *
 * @param width the frame's width in pixels
 * @param height the frame's height in pixels
 * @returns false when the size was out of range and nothing is presented
 */
export const gfxPresent = (width: i32, height: i32): boolean => {
  if (!gfxFrameFits(width, height)) {
    GFX_FRAME[4] = 0.0
    GFX_FRAME[5] = 0.0
    return false
  }
  GFX_FRAME[4] = toF64(width)
  GFX_FRAME[5] = toF64(height)
  return true
}

/**
 * Copies `pixels`, `width` to a row, into `GFX_FRAMEBUFFER` and presents
 * them this frame: for a game that paints into a buffer of its own, up to
 * the window's device-pixel size. A buffer one pixel wider or taller than
 * the window is refused, as `gfxPresent` refuses it.
 *
 * @param pixels the pixels, `0xRRGGBB`, at least `width * height` of them
 * @param width the frame's width in pixels
 * @param height the frame's height in pixels
 * @returns false when the size was out of range, past the window, or
 * `pixels` too short, and nothing is presented
 */
export const gfxPresentPixels = (pixels: Int32Array, width: i32, height: i32): boolean => {
  if (!gfxFrameFits(width, height)) {
    return gfxPresent(0, 0)
  }
  const n: i64 = toI64(width) * toI64(height)
  if (toI64(pixels.length) < n) {
    return gfxPresent(0, 0)
  }
  gfxCopyPixels(pixels, GFX_FRAMEBUFFER, n)
  return gfxPresent(width, height)
}

/**
 * Whether a `width` by `height` frame fits the window's device pixels, once
 * a runner has written them, and `GFX_FRAMEBUFFER`.
 */
const gfxFrameFits = (width: i32, height: i32): boolean => {
  if (width < 1 || height < 1) {
    return false
  }
  const windowWidth: i32 = GFX_FRAMEBUFFER_WINDOW[0]
  const windowHeight: i32 = GFX_FRAMEBUFFER_WINDOW[1]
  if ((windowWidth > 0 && width > windowWidth) || (windowHeight > 0 && height > windowHeight)) {
    return false
  }
  // Each side is at least 1, so a side past the capacity is too many pixels
  // without the product, which could overflow.
  if (width > GFX_FRAMEBUFFER_CAPACITY || height > GFX_FRAMEBUFFER_CAPACITY) {
    return false
  }
  return toI64(width) * toI64(height) <= toI64(GFX_FRAMEBUFFER_CAPACITY)
}

/** Copies the first `n` of `from` into `to`, as far as both reach. */
const gfxCopyPixels = (from: Int32Array, to: Int32Array, n: i64): void => {
  for (let i: i32 = 0; toI64(i) < n && i < toI32(from.length) && i < toI32(to.length); i++) {
    to[i] = from[i]
  }
}
