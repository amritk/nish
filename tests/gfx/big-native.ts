// The native leg of the scene the `big` rows of bench/realtime time
// (bench/realtime/big.ts): its first 5 frames, offscreen at 320 by 180. It
// prints what the scene counted, then a 16 by 9 grid of the last frame, each
// cell's mean as `r,g,b`, a row a line, for tests/gfx/checks/big.js. The
// browser leg is the scene's own page, in a canvas of the same size: every
// frame moves the scene on by one fixed step, so both end on one picture.
//
// Its last line is the counts again after two calls of `draw` with no `post`:
// frames that held nothing, which the scene has to have counted as short.
//
// It answers runApp's status when that is not 0: `GFX_EXIT_NO_ADAPTER` when no
// GPU adapter answers, which the check reads as a skip.
import { App, GFX_PRESENT_FIFO, runApp } from "nish/gfx"
import { GFX_FORMAT_DEPTH32F } from "nish/gfx/pass"
import { counts, draw, post, setup } from "../../bench/realtime/big"

const WIDTH: i32 = 320
const HEIGHT: i32 = 180
const COLUMNS: i32 = 16
const ROWS: i32 = 9
const CELL: i32 = 20

/** Channel `channel` of the frame over the cell whose first pixel is (`left`, `top`): its mean, rounded. */
const meanOf = (pixels: readonly u8[], left: i32, top: i32, channel: i32): i32 => {
  let sum: f64 = 0.0
  for (let y: i32 = 0; y < CELL; y++) {
    for (let x: i32 = 0; x < CELL; x++) {
      const at: i32 = ((top + y) * WIDTH + left + x) * 4 + channel
      if (at >= 0 && at < toI32(pixels.length)) {
        sum += toF64(pixels[at])
      }
    }
  }
  return toI32(Math.floor(sum / (toF64(CELL) * toF64(CELL)) + 0.5))
}

/** The mean colour of a cell, as `r,g,b`. */
const cellAt = (pixels: readonly u8[], left: i32, top: i32): string =>
  `${meanOf(pixels, left, top, 0)},${meanOf(pixels, left, top, 1)},${meanOf(pixels, left, top, 2)}`

/** Draws the frames, and prints the counts, the grid and the counts of two frames more that hold nothing. */
export const main = (): i32 => {
  const app = new App(draw)
  app.offscreen = true
  app.width = WIDTH
  app.height = HEIGHT
  app.frames = 5
  app.presentMode = GFX_PRESENT_FIFO
  app.setup = setup
  app.post = post
  app.windowSamples = 4
  app.windowDepth = GFX_FORMAT_DEPTH32F
  const status = runApp(app)
  if (status !== 0) {
    return status
  }
  const lines: string[] = [counts()]
  for (let row: i32 = 0; row < ROWS; row++) {
    const cells: string[] = []
    for (let column: i32 = 0; column < COLUMNS; column++) {
      cells.push(cellAt(app.pixels, column * CELL, row * CELL))
    }
    lines.push(cells.join(" "))
  }
  draw(0.0)
  draw(0.0)
  lines.push(counts())
  console.log(lines.join("\n"))
  return 0
}
