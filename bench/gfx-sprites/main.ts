// bench/gfx-sprites: 10,000 sprites a frame through a SpriteBatch,
// offscreen, for FRAMES frames. Each frame makes its batch, moves every
// sprite, stages it and ends the batch; the loop uploads them and records the
// frame. A hook reaches no object made outside it, so the sprites live in
// typed arrays and one Sprite is filled for each. It prints the median and
// 90th percentile of frameCpuMs (the loop thread's time from the turn's start
// to the upload's end, the GPU's time excluded) over every frame but the
// first, and the arena bytes a frame leaves behind, read with Arena.mark at
// the start of each draw. bench/gfx-sprites/run.mjs builds and
// runs it; tests/gfx/checks/bench.js pins its budgets. It answers 77 when no
// GPU adapter answers.
import { App, frameCpuMs, runApp } from "nish/gfx"
import { gfxAddTexture } from "nish/gfx/texture"
import { Camera2D, Sprite, SpriteBatch } from "nish/gfx/sprite"
import { argv } from "nish:process"

const SPRITES: i32 = 10000
const FRAMES: i32 = 1000
const SIDE: i32 = 256
const WORLD: f64 = 256.0
const SPAN: f64 = 248.0
const TILE: f64 = 8.0
const NONE: f64 = 0.0
const DARK: f64 = 0.1
const FULL: f64 = 1.0

// Each sprite's row, tint and texture, filled in main.
const ROW = new Float64Array(SPRITES)
const RED = new Float64Array(SPRITES)
const BLUE = new Float64Array(SPRITES)
const TEXTURE = new Int32Array(SPRITES)
// Each draw's frameCpuMs, the frame before it's, and its arena mark.
const CPU = new Float64Array(FRAMES + 1)
const MARK = new Float64Array(FRAMES + 1)
// [0] the draws run, [1] the bytes draw's own staging bumped, summed, [2]
// the sprites to draw, [3] the batch's dropped sprites at the last draw.
const STATE = new Float64Array(4)

/**
 * Draws one frame: every sprite moved along its row and staged.
 *
 * @param alpha how far the frame lies past the last step
 */
const draw = (alpha: f64): void => {
  const drawn: i32 = toI32(STATE[0])
  const before = Arena.mark()
  if (drawn >= 0 && drawn < toI32(MARK.length) && drawn < toI32(CPU.length)) {
    MARK[drawn] = toF64(before)
    CPU[drawn] = frameCpuMs()
  }
  const batch = new SpriteBatch(new Camera2D(WORLD, WORLD))
  batch.clear(NONE, NONE, DARK)
  const s = new Sprite(0, TILE, TILE)
  const shift: f64 = toF64(drawn) + alpha
  const count: i32 = toI32(STATE[2])
  for (let i: i32 = 0; i < count && i < toI32(ROW.length); i++) {
    const x: f64 = toF64(i % 31) * TILE + shift
    s.texture = TEXTURE[i]
    s.x = x - Math.floor(x / SPAN) * SPAN
    s.y = ROW[i]
    s.rotation = shift * 0.01
    s.r = RED[i]
    s.b = BLUE[i]
    batch.draw(s)
  }
  batch.end()
  STATE[3] = toF64(batch.dropped)
  STATE[1] = STATE[1] + toF64(Arena.mark() - before)
  STATE[0] = toF64(drawn + 1)
}

/** The value `rank` places from the bottom of `values[from..to)`, which it sorts. */
const ranked = (values: Float64Array, from: i32, to: i32, rank: i32): f64 => {
  for (let i: i32 = from + 1; i < to && i < toI32(values.length); i++) {
    const v = values[i]
    let j: i32 = i - 1
    while (j >= from && j >= 0 && j + 1 < toI32(values.length) && values[j] > v) {
      values[j + 1] = values[j]
      j = j - 1
    }
    const into: i32 = j + 1
    if (into >= 0 && into < toI32(values.length)) {
      values[into] = v
    }
  }
  const at: i32 = from + rank
  return at >= from && at < to && at < toI32(values.length) ? values[at] : 0.0
}

export const main = (): i32 => {
  const args = argv
  const sprites: i32 = toI32(args.length) > 1 ? toI32(Number(args[1])) : SPRITES
  let count: i32 = sprites < SPRITES ? sprites : SPRITES
  if (count < 0) {
    count = 0
  }
  STATE[2] = toF64(count)
  const texels: u8[] = [255, 255, 255, 255, 255, 128, 0, 255]
  const texture = gfxAddTexture(texels, 2, 1)
  for (let i: i32 = 0; i < SPRITES; i++) {
    ROW[i] = toF64((i / 31) % 31) * TILE
    RED[i] = toF64(i % 7) / 7.0
    BLUE[i] = toF64(i % 5) / 5.0
    TEXTURE[i] = i % 2 === 0 ? texture : 0
  }
  const app = new App(draw)
  app.offscreen = true
  app.width = SIDE
  app.height = SIDE
  app.frames = FRAMES
  const status = runApp(app)
  if (status !== 0) {
    return status
  }
  const drawn: i32 = toI32(STATE[0])
  // Frame k's cpuMs is read at draw k + 1, so frames 1 .. drawn - 1 are timed;
  // the first is left out as a warm-up.
  const timed: i32 = drawn - 2
  if (timed < 1) {
    console.log(`frames ${drawn}: too few to time`)
    return 1
  }
  const grown: f64 = MARK[drawn - 1] - MARK[1]
  const median = ranked(CPU, 2, drawn, timed / 2)
  const p90 = ranked(CPU, 2, drawn, (timed * 9) / 10)
  console.log(`sprites ${STATE[2]} frames ${drawn} timed ${timed} dropped ${STATE[3]}`)
  console.log(`cpu median ${median} p90 ${p90}`)
  console.log(`arena per frame ${grown / toF64(drawn - 2)} draw ${STATE[1] / toF64(drawn)}`)
  return 0
}
