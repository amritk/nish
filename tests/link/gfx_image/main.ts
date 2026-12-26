// WP113 S1: nish/gfx/image in a build that is neither a page nor a program
// that links nish/gfx. The two calls that reach a device are the weak symbols
// src/codegen/emit.ts gives it, which answer 0, so no image is made and the
// rest of the module answers as it does for any id that names none.
import { GfxImageDesc, gfxBindImage, gfxImage, gfxImageHeight, gfxImageWidth, gfxImageWrite } from "nish/gfx/image"

export const main = (): i32 => {
  const id = gfxImage(new GfxImageDesc(2, 2))
  console.log(`image ${id}`)
  console.log(`size ${gfxImageWidth(id)} by ${gfxImageHeight(id)}`)
  const pixels: u8[] = new Array<u8>(16)
  console.log(`write ${gfxImageWrite(id, 0, pixels) ? "taken" : "refused"}`)
  console.log(`bind 0 ${gfxBindImage(0, 0) ? "taken" : "refused"}`)
  console.log(`unbind ${gfxBindImage(0, id) ? "taken" : "refused"}`)
  return 0
}
