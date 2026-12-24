// The native leg of tests/gfx/shadow-scene.ts: it draws the window argv
// names, 0 with none, offscreen for 3 frames and prints what the loop left
// behind, then a 16 by 9 grid of the last frame's pixels, each cell's centre
// as `r,g,b`, a row a line, for tests/gfx/checks/shadow.js to compare. A word
// after the window changes the run:
//
//   --long     600 frames
//   --resized  a frame at half the width, then 3 at the whole of it, so the
//              shadow map only the first frame draws is read once the window
//              has changed size
//   --clear    no shader at all: each frame clears the window to a grey
//   --scaled   `dynamicResolution` on, at half size for good: the counts line
//              ends in `frameScale()` as each frame's draw hook read it, which
//              is what the frame before left, and as its post hook did, then
//              in the scale the last frame ran at, which is 1
//   --unknown  no window: `runApp`'s answers for settings it refuses
//
// A page module may not print or read argv, so this entry is apart from the
// game's. It answers runApp's status when that is not 0: `GFX_EXIT_NO_ADAPTER`
// when no GPU adapter answers, which the check reads as a skip.
import { App, frameScale, runApp } from "nish/gfx"
import { GFX_FRAMEBUFFER_RESIZE } from "nish/gfx/framebuffer"
import { GFX_LOAD_CLEAR, GFX_TARGET_WINDOW, gfxPass } from "nish/gfx/pass"
import {
  runs,
  shadowCounts,
  shadowDepth,
  shadowDraw,
  shadowPost,
  shadowSamples,
  shadowSetup,
  shadowUnknown,
} from "./shadow-scene"
import { argv } from "nish:process"

const WIDTH: i32 = 128
const HEIGHT: i32 = 72
const COLUMNS: i32 = 16
const ROWS: i32 = 9
/** Pixels to a grid cell's side. */
const CELL: i32 = 8

/** `shadowDraw`, then the whole size asked for: only the first frame's asking changes it. */
const drawResized = (alpha: f64): void => {
  shadowDraw(alpha)
  GFX_FRAMEBUFFER_RESIZE[0] = WIDTH
  GFX_FRAMEBUFFER_RESIZE[1] = HEIGHT
}

/** `frameScale()` as each hook of a `--scaled` run read it, in order. */
const SCALES = new Float64Array(6)
/** How many of `SCALES` are read. */
const READ = new Int32Array(1)

/** Keeps the scale the hook that calls it reads. */
const readScale = (): void => {
  const at: i32 = READ[0]
  if (at >= 0 && at < SCALES.length) {
    SCALES[at] = frameScale()
    READ[0] = at + 1
  }
}

/** `shadowDraw`, and the scale the frame before left. */
const drawScaled = (alpha: f64): void => {
  readScale()
  shadowDraw(alpha)
}

/** `shadowPost`, and the scale this frame is drawn at. */
const postScaled = (alpha: f64): void => {
  readScale()
  shadowPost(alpha)
}

/** Clears the window and draws nothing into it. */
const clearOnly = (alpha: f64): void => {
  gfxPass(GFX_TARGET_WINDOW, GFX_LOAD_CLEAR, 0.5, 0.5, 0.5, 1.0)
}

/** Draws nothing: the clear alone fills the frame. */
const drawNothing = (alpha: f64): void => {}

/** The pixel at (x, y) as `r,g,b`, or "none" past the frame's end. */
const pixelAt = (pixels: u8[], x: i32, y: i32): string => {
  if (x < 0 || x >= WIDTH || y < 0 || y >= HEIGHT) {
    return "none"
  }
  const at: i32 = (y * WIDTH + x) * 4
  if (at + 3 >= toI32(pixels.length)) {
    return "none"
  }
  return `${pixels[at]},${pixels[at + 1]},${pixels[at + 2]}`
}

/** Runs the frames argv asks for and prints the counts and the grid. */
export const main = (): i32 => {
  const args = argv
  const named: string = toI32(args.length) > 1 ? args[1] : "0"
  const how: string = toI32(args.length) > 2 ? args[2] : ""
  const window: i32 = named === "2" ? 2 : named === "1" ? 1 : 0
  runs(window)
  if (how === "--unknown") {
    console.log(shadowUnknown())
    return 0
  }
  const resized: boolean = how === "--resized"
  const scales: boolean = how === "--scaled"
  const app = new App(resized ? drawResized : scales ? drawScaled : how === "--clear" ? drawNothing : shadowDraw)
  app.offscreen = true
  app.width = resized ? WIDTH / 2 : WIDTH
  app.height = HEIGHT
  app.frames = how === "--long" ? 600 : resized ? 4 : 3
  app.windowDepth = shadowDepth()
  app.windowSamples = shadowSamples()
  app.windowSrgb = window !== 0
  if (scales) {
    app.dynamicResolution = true
    app.minScale = 0.5
    app.maxScale = 0.5
  }
  app.post = clearOnly
  if (how !== "--clear") {
    app.setup = shadowSetup
    app.post = scales ? postScaled : shadowPost
  }
  const status = runApp(app)
  if (status !== 0) {
    return status
  }
  const counts: string[] = [shadowCounts()]
  if (scales) {
    counts.push("scales")
    for (const scale of SCALES) {
      counts.push(`${scale}`)
    }
    counts.push(`last ${app.scale} ${frameScale()}`)
  }
  const lines: string[] = [counts.join(" ")]
  const pixels = app.pixels
  for (let row: i32 = 0; row < ROWS; row++) {
    const cells: string[] = []
    for (let column: i32 = 0; column < COLUMNS; column++) {
      cells.push(pixelAt(pixels, column * CELL + CELL / 2, row * CELL + CELL / 2))
    }
    lines.push(cells.join(" "))
  }
  console.log(lines.join("\n"))
  return 0
}
