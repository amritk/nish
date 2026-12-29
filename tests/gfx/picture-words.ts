// The words std/gfx/picture.wasm32.ts has for each number a page leaves in
// GFX_PICTURES (WP113 S8). tests/gfx/checks/picture.js builds this for the
// desktop over a copy of that file saved as picture.ts, so its text runs
// without a browser and each number is tried, the ones no server here answers
// too. It does not link as it stands, for picture-refuse.ts's reason, and over
// std/gfx/picture.ts it does not compile: a desktop load has no such number.
import { imageStubAnswer } from "./image-stub"
import { GfxImageDesc, gfxImage } from "nish/gfx/image"
import { GFX_FORMAT_RGBA8, gfxPassReset, gfxPassSceneFormat, gfxPassSceneSize } from "nish/gfx/pass"
import { GFX_PICTURES, gfxLoadPicture, gfxPictureError } from "nish/gfx/picture"

/** Writes what a page does when a load ends: its state, its reason and the picture's size. */
const answer = (state: i32, reason: i32): void => {
  GFX_PICTURES[2] = state
  GFX_PICTURES[3] = reason
  GFX_PICTURES[4] = 3
  GFX_PICTURES[5] = 5
}

export const main = (): i32 => {
  gfxPassReset()
  gfxPassSceneFormat(GFX_FORMAT_RGBA8)
  gfxPassSceneSize(64, 36)
  imageStubAnswer(1)
  const desc = new GfxImageDesc(4, 2)
  desc.mips = false
  const id = gfxLoadPicture(gfxImage(desc), 0, "a.png")
  console.log(`loading ${id}: ${gfxPictureError(id)}.`)
  answer(2, 0)
  console.log(`ready: ${gfxPictureError(id)}.`)
  for (const reason of [1, 2, 3, 4, 5, 6, 7, 100, 404, 503]) {
    answer(3, reason)
    console.log(`${reason}: ${gfxPictureError(id)}`)
  }
  return 0
}
