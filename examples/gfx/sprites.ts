// Sprites (WP89 S8): a game over nish/gfx. An atlas of two texels, a white
// rectangle, two still sprites of the atlas and one that turns a little each
// step, drawn by a SpriteBatch through a Camera2D. The same file runs natively,
// in a window or offscreen, and in the browser under nish/page/gfx, which
// calls the exported `start`, then `step` and `draw`, itself.
//   NISH_GFX_PREFIX=build/gfx/linux-x86_64 nish examples/gfx/sprites.ts --link build/sprites
//   ./build/sprites
// tests/gfx/sprites-offscreen.ts runs the same game offscreen on a fake
// clock and prints the colour of four pixels, which tests/gfx.js compares;
// in a page, tests/gfx.js draws it in Chromium. It answers 77 when no GPU
// adapter answers.
// smoke: skip links SDL3 and wgpu-native, which the examples job does not install; tests/gfx.js runs it
import { App, runApp } from "nish/gfx"
import { addAtlas, drawFrame, SIZE, step } from "./sprites-game.ts"

/**
 * Draws the frame: the export nish/page/gfx calls by name.
 *
 * @param alpha how far the frame lies past the last step
 */
export const draw = (alpha: f64): void => {
  drawFrame(alpha)
}

/**
 * Starts the game: what `main` runs, and what nish/page/gfx calls in a page.
 *
 * @returns what `runApp` answers
 */
export const start = (): i32 => {
  addAtlas()
  const app = new App(draw)
  app.step = step
  app.title = "sprites"
  app.width = SIZE * 8
  app.height = SIZE * 8
  return runApp(app)
}

export const main = (): number => start()
