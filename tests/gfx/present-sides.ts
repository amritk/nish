// WP101 S1b: gfxPresentPixels refuses a side past GFX_LENT_SIDE (16384)
// before it multiplies the sides, with no runner and no GPU. 46341 by 46341
// is 2147488281 pixels, past i32's 2147483647, so without that refusal the
// product can overflow and this program fails to link on the panic site its
// calls reach; 16385 by 1 and 1 by 16385 are one past the side on each axis.
import { gfxPresentPixels } from "nish/gfx/framebuffer"

export const main = (): i32 => {
  const pixels = new Int32Array(16385)
  const square = gfxPresentPixels(pixels, 46341, 46341)
  const wide = gfxPresentPixels(pixels, 16385, 1)
  const tall = gfxPresentPixels(pixels, 1, 16385)
  console.log(`sides refused ${!square} ${!wide} ${!tall}`)
  return 0
}
