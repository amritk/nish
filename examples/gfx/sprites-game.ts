// The game of examples/gfx/sprites.ts: its hooks and its atlas, apart from
// the entry so tests/gfx/sprites-offscreen.ts can run the same game
// offscreen. See sprites.ts for what it draws. Every export of a program is
// the program's, so `step` here is what the page calls, and no export hands
// out an App, whose hooks are this program's own. The frame is `drawFrame`,
// not `draw`, so an entry may export a `draw` of its own: sprites.ts's calls
// it, and the gallery's (examples/gfx/demos/web/sprites.ts) draws the HUD
// over `drawInto`.
import { gfxAddTexture } from "nish/gfx/texture"
import { Camera2D, SpriteBatch, TextureAtlas } from "nish/gfx/sprite"

/** The scene's side in world units. */
export const SIZE: i32 = 64

// The step count, and the atlas's texture: storage, so `step` and `drawFrame`
// read what `main` set however the runner calls them.
const STATE = new Float64Array(2)
// Typed constants: a bare literal handed to a method is a `number`.
const NONE: f64 = 0.0
const FULL: f64 = 1.0
const DARK: f64 = 0.2
const TILE: f64 = 16.0
const STEPS: i32 = 0
const ATLAS: i32 = 1

/** Runs one fixed step: the turning sprite turns a degree. */
export const step = (): void => {
  STATE[STEPS] = STATE[STEPS] + 1.0
}

/**
 * Draws the frame.
 *
 * @param alpha how far the frame lies past the last step
 */
export const drawFrame = (alpha: f64): void => {
  const batch = new SpriteBatch(new Camera2D(toF64(SIZE), toF64(SIZE)))
  drawInto(batch, alpha)
  batch.end()
}

/**
 * Draws the scene into `batch`, which the caller ends: what `drawFrame` draws, for
 * a caller that draws more over it, as examples/gfx/demos/harness-sprites.ts's HUD does.
 *
 * @param batch the frame's batch, its camera `SIZE` units square
 * @param alpha how far the frame lies past the last step
 */
export const drawInto = (batch: SpriteBatch, alpha: f64): void => {
  batch.clear(NONE, NONE, DARK)
  batch.rect(NONE, NONE, TILE, TILE, FULL, FULL, FULL, FULL)
  const atlas = new TextureAtlas(toI32(STATE[ATLAS]), 2, 1)
  const red = atlas.add(0, 0, 1, 1)
  const green = atlas.add(1, 0, 1, 1)
  const a = atlas.sprite(red)
  if (a !== null) {
    a.x = 48.0
    a.y = 16.0
    a.scaleX = 16.0
    a.scaleY = 16.0
    batch.draw(a)
  }
  const b = atlas.sprite(green)
  if (b !== null) {
    b.x = 16.0
    b.y = 48.0
    b.scaleX = 16.0
    b.scaleY = 16.0
    batch.draw(b)
  }
  const c = atlas.sprite(red)
  if (c !== null) {
    c.x = 48.0
    c.y = 48.0
    c.scaleX = 8.0
    c.scaleY = 8.0
    c.rotation = (STATE[STEPS] + alpha) * 0.0174533
    c.b = 1.0
    batch.draw(c)
  }
}

/** Adds the atlas's texture, red then green: call it once before `runApp`. */
export const addAtlas = (): void => {
  const texels: u8[] = [255, 0, 0, 255, 0, 255, 0, 255]
  STATE[ATLAS] = toF64(gfxAddTexture(texels, 2, 1))
}
