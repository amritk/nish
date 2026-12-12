// examples/gfx/demos/sprites.ts in a page (WP89 S19): the sprites game
// (examples/gfx/sprites-game.ts) with the HUD hidden until F1, for the gallery
// (examples/gfx/demos/build.mjs). The native entry reads its flags through
// cli.ts, whose argv and printing do not link for --profile wasm-host, so this
// entry wires the same game and harness to the hooks nish/page/gfx calls by
// name. The game's own `step` is exported (sprites-game.ts), so the page
// calls it by that name; this entry reads the input in `draw`, a frame at a
// time. It drops `--time`, which only tests fix the clock with.
import { App, runApp } from "nish/gfx"
import { gfxReadInput } from "nish/gfx/input"
import { Camera2D, SpriteBatch } from "nish/gfx/sprite"
import { addAtlas, drawInto, SIZE, step } from "../../sprites-game.ts"
import {
  demoFrame,
  demoFrameEnd,
  demoHeight,
  demoInput,
  demoPageSize,
  demoReset,
  demoStart,
  demoWidth,
} from "../harness.ts"
import { hudDraw, hudInput, hudSetup } from "../hud.ts"

/**
 * A frame: the input the harness and the HUD read, then the game and the
 * HUD over it, in one batch.
 *
 * @param alpha how far the frame lies past the last step
 */
export const draw = (alpha: f64): void => {
  const input = gfxReadInput()
  demoInput(input)
  hudInput(input)
  demoFrame()
  // The square world fits the frame's shorter side, centred: a phone held
  // upright shows all of it across, with the clear colour above and below.
  const w: f64 = Math.max(demoWidth(), 1.0)
  const h: f64 = Math.max(demoHeight(), 1.0)
  const camera = new Camera2D(w, h)
  camera.x = toF64(SIZE) / 2.0
  camera.y = toF64(SIZE) / 2.0
  camera.zoom = Math.min(w, h) / toF64(SIZE)
  const batch = new SpriteBatch(camera)
  drawInto(batch, alpha)
  hudDraw(batch)
  batch.end()
  demoFrameEnd()
}

/**
 * Takes the backing size the gallery picked for the canvas, its shape and
 * pixel density, before it calls `start`.
 *
 * @param width the backing's width in pixels
 * @param height the backing's height in pixels
 */
export const pageSize = (width: i32, height: i32): void => {
  demoPageSize(width, height)
}

/**
 * Starts the game in the page, which draws the frames itself.
 *
 * @returns what `runApp` answers
 */
export const start = (): i32 => {
  demoReset()
  addAtlas()
  hudSetup(false)
  const app = new App(draw)
  app.step = step
  app.title = "sprites"
  demoStart(SIZE * 8, SIZE * 8)
  app.width = toI32(demoWidth())
  app.height = toI32(demoHeight())
  return runApp(app)
}
