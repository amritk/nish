// A game that asks for a frame after every frame and loads one picture: the
// other half of tests/gfx/picture.ts, whose frames wait for its pictures.
// tests/gfx/picture-browser.mjs holds the picture's file back and counts the
// frames drawn meanwhile. `picture` answers the load's state. The hook draws
// nothing: a page calls `setup` for a game that has a `scene` or a `post`.
import { App, runApp } from "nish/gfx"
import { GfxImageDesc, gfxImage } from "nish/gfx/image"
import { gfxLoadPicture, gfxPictureState } from "nish/gfx/picture"

// [0] the picture.
const IDS = new Int32Array(1)

export const setup = (): void => {
  IDS[0] = gfxLoadPicture(gfxImage(new GfxImageDesc(2, 2)), 0, "busy.png")
}

export const draw = (alpha: f64): void => {}

export const post = (alpha: f64): void => {}

export const picture = (): i32 => gfxPictureState(IDS[0])

export const start = (): i32 => {
  const app = new App(draw)
  app.setup = setup
  app.post = post
  return runApp(app)
}
