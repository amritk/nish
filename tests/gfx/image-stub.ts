// A stand-in for the page's module that tests/gfx/image-refuse.ts runs
// nish/gfx/image over: it makes nothing, answers what the program asks it to,
// and keeps how often each call crossed and what the last one held.

/** What the next calls answer, how many images were asked for, how many writes. */
const STUB = new Float64Array(3)

/** The last call's numbers: an image's 6, or a write's 8, the first being `pixels.length + at`. */
export const IMAGE_STUB_LAST = new Float64Array(8)

/**
 * Sets what the calls answer.
 *
 * @param answer 1 for a page that does the work, 0 for one that refuses
 */
export const imageStubAnswer = (answer: i32): void => {
  STUB[0] = toF64(answer)
}

/**
 * The images asked for so far, refused by the stub or not.
 *
 * @returns the count
 */
export const imageStubMade = (): f64 => STUB[1]

/**
 * The writes asked for so far, refused by the stub or not.
 *
 * @returns the count
 */
export const imageStubWritten = (): f64 => STUB[2]

/**
 * `nishPageGfxImageNew`, which makes nothing.
 *
 * @param image the image's id
 * @param width its width
 * @param height its height
 * @param layers its layers
 * @param format its format
 * @param flags its flags
 * @returns what `imageStubAnswer` was last given
 */
export const nishPageGfxImageNew = (
  image: i32,
  width: i32,
  height: i32,
  layers: i32,
  format: i32,
  flags: i32
): i32 => {
  STUB[1] = STUB[1] + 1.0
  IMAGE_STUB_LAST[0] = toF64(image)
  IMAGE_STUB_LAST[1] = toF64(width)
  IMAGE_STUB_LAST[2] = toF64(height)
  IMAGE_STUB_LAST[3] = toF64(layers)
  IMAGE_STUB_LAST[4] = toF64(format)
  IMAGE_STUB_LAST[5] = toF64(flags)
  return toI32(STUB[0])
}

/**
 * `nishPageGfxImageWrite`, which writes nothing.
 *
 * @param pixels the bytes the call lends
 * @param at the first of them written
 * @param n how many are
 * @param image the image's id
 * @param layer its layer
 * @param x the rectangle's left edge
 * @param y its top edge
 * @param width its width
 * @param height its height
 * @returns what `imageStubAnswer` was last given
 */
export const nishPageGfxImageWrite = (
  pixels: u8[],
  at: u32,
  n: u32,
  image: i32,
  layer: i32,
  x: i32,
  y: i32,
  width: i32,
  height: i32
): i32 => {
  STUB[2] = STUB[2] + 1.0
  IMAGE_STUB_LAST[0] = toF64(pixels.length) + toF64(at)
  IMAGE_STUB_LAST[1] = toF64(n)
  IMAGE_STUB_LAST[2] = toF64(image)
  IMAGE_STUB_LAST[3] = toF64(layer)
  IMAGE_STUB_LAST[4] = toF64(x)
  IMAGE_STUB_LAST[5] = toF64(y)
  IMAGE_STUB_LAST[6] = toF64(width)
  IMAGE_STUB_LAST[7] = toF64(height)
  return toI32(STUB[0])
}
