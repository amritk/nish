// WP113 S8: nish/gfx/picture in a program that links no nish/gfx. The calls
// that reach a device are weak symbols that answer 0, so there is no image to
// load a picture into, and each way to ask for one is answered with -1.
import { GfxImageDesc, gfxImage } from "nish/gfx/image"
import { GFX_PICTURE_FAILED, gfxLoadPicture, gfxPictureError, gfxPictureState } from "nish/gfx/picture"

/** What a load of `path` into layer 0 of `image` came to. */
const loaded = (image: i32, path: string): string => {
  const id = gfxLoadPicture(image, 0, path)
  const failed: boolean = gfxPictureState(id) === GFX_PICTURE_FAILED
  return `${id} ${failed ? "failed" : "not failed"}: ${gfxPictureError(id)}`
}

export const main = (): i32 => {
  const image = gfxImage(new GfxImageDesc(2, 2))
  console.log(`image ${image}`)
  console.log(`load ${loaded(image, "main.ts")}`)
  console.log(`load into image 0 ${loaded(0, "main.ts")}`)
  console.log(`load into image 64 ${loaded(64, "main.ts")}`)
  console.log(`id 0 ${gfxPictureError(0)}`)
  console.log(`id 64 ${gfxPictureError(64)}`)
  return 0
}
