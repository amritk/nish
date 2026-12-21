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
// @ts-expect-error `nish/gfx/page` is the page's own module, whose text the compiler holds (src/features/module-storage/page.ts): no file for tsc.
import { nishPageGfxPresent } from "nish/gfx/page"

/** The widest framebuffer, in pixels: `GFX_FRAMEBUFFER`'s width. */
export const GFX_FRAMEBUFFER_MAX_WIDTH: i32 = 960

/** The tallest framebuffer, in pixels: `GFX_FRAMEBUFFER`'s height. */
export const GFX_FRAMEBUFFER_MAX_HEIGHT: i32 = 540

/** The framebuffer's pixels, `0xRRGGBB`, row by row; the frame uses the first `width * height`. */
export const GFX_FRAMEBUFFER = new Int32Array(960 * 540)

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
 * The most pixels a lent frame holds (`gfxPresentPixels`): 960 to a row of
 * the runner's frame texture, by the 8192 rows a WebGPU texture is
 * guaranteed, so a frame of up to 7680 by 1024 or 3840 by 2048.
 */
export const GFX_FRAMEBUFFER_MAX_LENT: i32 = 960 * 8192

/**
 * 1 while this frame's pixels are the caller's own, lent by
 * `gfxPresentPixels` to the runner, and 0 while they are
 * `GFX_FRAMEBUFFER`'s: the runner then uploads no copy of its own.
 */
export const GFX_FRAMEBUFFER_LENT = new Int32Array(1)

/** The longest side of a lent frame: a texture's widest guaranteed side, twice over. */
const GFX_LENT_SIDE: i32 = 16384

/**
 * Presents the first `width * height` pixels of `GFX_FRAMEBUFFER` this
 * frame, `width` to a row. A side of 0 or below, a size past
 * `GFX_FRAMEBUFFER_MAX_WIDTH` by `GFX_FRAMEBUFFER_MAX_HEIGHT`, or a side past
 * the window's device pixels (`GFX_FRAMEBUFFER_WINDOW`, once a runner has
 * written it) presents nothing.
 *
 * @param width the frame's width in pixels
 * @param height the frame's height in pixels
 * @returns false when the size was out of range and nothing is presented
 */
export const gfxPresent = (width: i32, height: i32): boolean => {
  GFX_FRAMEBUFFER_LENT[0] = 0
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
 * Presents `pixels`, `width` to a row, this frame: for a game that paints
 * into a buffer of its own. Where the runner takes the buffer, under
 * `nish/gfx`'s loop natively and on a `nish/page/gfx` page, it reads the
 * pixels straight from `pixels` during this call, with no copy into
 * `GFX_FRAMEBUFFER`, at any size up to the window's device pixels and
 * `GFX_FRAMEBUFFER_MAX_LENT`. Elsewhere it copies them into
 * `GFX_FRAMEBUFFER`, and a size `gfxPresent` refuses is refused. A side
 * below 1 or one pixel wider or taller than the window is refused either way.
 *
 * @param pixels the pixels, `0xRRGGBB`, at least `width * height` of them
 * @param width the frame's width in pixels
 * @param height the frame's height in pixels
 * @returns false when the size was out of range, past the window, or
 * `pixels` too short, and nothing is presented
 */
export const gfxPresentPixels = (pixels: Int32Array, width: i32, height: i32): boolean => {
  if (width < 1 || height < 1 || width > GFX_LENT_SIDE || height > GFX_LENT_SIDE) {
    return gfxPresent(0, 0)
  }
  const n: i32 = width * height
  if (n > GFX_FRAMEBUFFER_MAX_LENT || !gfxWindowFits(width, height) || toI32(pixels.length) < n) {
    return gfxPresent(0, 0)
  }
  if (nishPageGfxPresent(pixels, 0, toU32(pixels.length), width, height) === 1) {
    GFX_FRAMEBUFFER_LENT[0] = 1
    GFX_FRAME[4] = toF64(width)
    GFX_FRAME[5] = toF64(height)
    return true
  }
  if (!gfxFrameFits(width, height)) {
    return gfxPresent(0, 0)
  }
  gfxCopyPixels(pixels, GFX_FRAMEBUFFER, n)
  return gfxPresent(width, height)
}

/**
 * Whether a `width` by `height` frame fits `GFX_FRAMEBUFFER` and the
 * window's device pixels, once a runner has written them.
 */
const gfxFrameFits = (width: i32, height: i32): boolean => {
  if (width < 1 || height < 1 || width > GFX_FRAMEBUFFER_MAX_WIDTH || height > GFX_FRAMEBUFFER_MAX_HEIGHT) {
    return false
  }
  return gfxWindowFits(width, height)
}

/** Whether no side of a `width` by `height` frame is past the window, once a runner has written it. */
const gfxWindowFits = (width: i32, height: i32): boolean => {
  const windowWidth: i32 = GFX_FRAMEBUFFER_WINDOW[0]
  const windowHeight: i32 = GFX_FRAMEBUFFER_WINDOW[1]
  return !((windowWidth > 0 && width > windowWidth) || (windowHeight > 0 && height > windowHeight))
}

/** Copies the first `n` of `from` into `to`, as far as both reach. */
const gfxCopyPixels = (from: Int32Array, to: Int32Array, n: i32): void => {
  for (let i: i32 = 0; i < n && i < toI32(from.length) && i < toI32(to.length); i++) {
    to[i] = from[i]
  }
}
