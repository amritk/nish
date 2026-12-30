// The scene for a person to look at: the floor and the boxes from the side,
// drawn with nish/gfx. `build.mjs --page` compiles it beside the bound scene.ts
// as a page of its own, so the page that is compared and timed has no drawing
// in it.
import { App, runApp } from "nish/gfx"
import { Camera2D, SpriteBatch } from "nish/gfx/sprite"
import { drop, places, step } from "./scene"

/** The view's side in pixels, and how many of them a metre is. */
const SIDE: i32 = 720
const METRE: f64 = 36

/** The floor's top, in pixels from the top of the view. */
const GROUND: f64 = 660

/**
 * Draws the frame: nish/page/gfx calls it by this name.
 *
 * @param _alpha how far the frame lies past the last step, which is too little to see here
 */
export const draw = (_alpha: f64): void => {
  const batch = new SpriteBatch(new Camera2D(toF64(SIDE), toF64(SIDE)))
  batch.clear(0.06, 0.07, 0.1)
  batch.rect(0, GROUND, toF64(SIDE), toF64(SIDE) - GROUND, 0.25, 0.28, 0.34, 1)
  for (let i = 0; i < 16; i++) {
    // Box3D's y grows upwards and gives a centre; the view's grows downwards
    // and wants a corner. The two pixels are the line between two boxes.
    const left = toF64(SIDE) / 2 + (toF64(places[i * 3]) - 0.5) * METRE
    const top = GROUND - (toF64(places[i * 3 + 1]) + 0.5) * METRE
    const shade: f64 = i % 2 === 0 ? 0.55 : 0.8
    batch.rect(left + 1, top + 1, METRE - 2, METRE - 2, 0.95, shade, 0.3, 1)
  }
  batch.end()
}

/**
 * Drops the boxes and starts the frames: nish/page/gfx calls it once.
 *
 * @returns what `runApp` answers, or 1 when the scene did not fit in a world
 */
export const start = (): i32 => {
  if (!drop()) {
    return 1
  }
  const app = new App(draw)
  app.step = step
  app.width = SIDE
  app.height = SIDE
  return runApp(app)
}
