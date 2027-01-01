// WP111 S15's sign that a game draws sprites, read from the storage a page
// reads it from: tests/gfx/checks/page-files.js builds this for wasm32 and
// runs it under Node, with no page. GFX_SPRITES_USED is 0 in a module that
// only imports SpriteBatch, and 1 once it has made one.
import { Camera2D, SpriteBatch } from "nish/gfx/sprite"

/**
 * Makes an empty batch.
 *
 * @returns its count, 0
 */
export const make = (): i32 => {
  const batch = new SpriteBatch(new Camera2D(8, 8))
  return batch.count
}
