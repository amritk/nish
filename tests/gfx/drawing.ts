// nish/gfx/drawing's picture as a screen shows it (WP117 S3): one painted
// picture, handed to an image and drawn on a plane over the whole view, a pixel
// of it a pixel of the frame. The plane mixes it over a flat blue by its alpha,
// so what was erased shows as the blue. Each row of the 16 by 9 grid is
// inside one band of the picture:
//
//   rows 0 and 1  a linear gradient from left to right, in three colours
//   rows 2 and 3  a disc with a hole, and a bar turned by `at`
//   rows 4 and 5  a radial gradient with two centres, and a thick curve
//   row 6         an erased line through a plain band
//   row 7         a colour painted inside what is there, half of it empty
//   row 8         a clip of two parts
//
// `counts` answers what the loop left behind and `report` adds the grid. A
// page runs this through nish/page/gfx; tests/gfx/drawing-native.ts prints
// `report` natively, for tests/gfx/checks/drawing.js to compare.
import { App, GFX_PRESENT_FIFO, runApp } from "nish/gfx"
import {
  DRAWING_ERASE,
  DRAWING_FLAT,
  DRAWING_INSIDE,
  DRAWING_OVER,
  DRAWING_ROUND,
  GfxDrawing,
} from "nish/gfx/drawing"
import { GfxImageDesc, gfxBindImage, gfxImage, gfxImageWrite } from "nish/gfx/image"
import {
  GFX_FORMAT_SCENE,
  GFX_LOAD_CLEAR,
  gfxDraw,
  gfxPass,
  gfxPassPresent,
  gfxPassesReady,
  gfxShader,
  gfxTargetScaled,
} from "nish/gfx/pass"
import { Camera2D, SpriteBatch } from "nish/gfx/sprite"

const WIDTH: i32 = 128
const HEIGHT: i32 = 72
const COLUMNS: i32 = 16
const ROWS: i32 = 9
// A grid cell's side in pixels: `WIDTH / COLUMNS` and `HEIGHT / ROWS`.
const CELL: i32 = 8
const NONE: f64 = 0.0
const FULL: f64 = 1.0
// Once round, in radians.
const ROUND: f64 = 6.2832

// Two triangles over the view, whose u runs right and whose v runs down.
const PLANE_WGSL: string = `
@group(0) @binding(10) var picture: texture_2d_array<f32>;
@group(0) @binding(14) var tiled: sampler;
struct Out {
  @builtin(position) at: vec4<f32>,
  @location(0) uv: vec2<f32>,
};
@vertex fn vs(@builtin(vertex_index) i: u32) -> Out {
  let x = f32((0x32u >> i) & 1u);
  let y = f32((0x2cu >> i) & 1u);
  return Out(vec4<f32>(x * 2.0 - 1.0, 1.0 - y * 2.0, 0.0, 1.0), vec2<f32>(x, y));
}
@fragment fn fs(in: Out) -> @location(0) vec4<f32> {
  let c = textureSampleLevel(picture, tiled, in.uv, 0, 0.0);
  return vec4<f32>(mix(vec3<f32>(0.0, 0.1, 0.6), c.rgb, c.a), 1.0);
}
`

// [0] the plane's shader, [1] the target, [2] the image.
const IDS = new Int32Array(3)
// [0] what `report`'s runApp answered.
const STATUS = new Int32Array(1)
// [0] the frames drawn, [1] the frames not ready, [2] the arena bytes the
// loop left over the frames after the first, [3] the paints and writes of
// setup that answered false.
const STATE = new Float64Array(4)
// [0] the arena's mark at the start of the last draw.
const MARK = new Float64Array(1)
// [0] the frames' camera. One made in `draw` would be kept every frame: what calls the
// painter keeps what it makes, because a painter may keep it too.
const CAMERA = new Array<Camera2D | null>(1)
// [0] the drawing, which each frame paints again.
const PICTURE = new Array<GfxDrawing | null>(1)

/** Counts a paint or a write that was refused. */
const did = (done: boolean): void => {
  if (!done) {
    STATE[3] = STATE[3] + FULL
  }
}

/** Paints the picture: a band of it for each thing the grid shows. */
const paint = (to: GfxDrawing): void => {
  did(to.linear(0.0, 0.0, 128.0, 0.0))
  did(to.stop(0.0, 0xffffd27a))
  did(to.stop(0.5, 0xffe0762f))
  did(to.stop(1.0, 0xff1c3a5e))
  did(to.fillRect(0.0, 0.0, 128.0, 16.0))

  to.color(0xfff04050)
  to.begin()
  to.arc(28.0, 24.0, 24.0, 8.0, 0.0, ROUND)
  to.close()
  to.arc(28.0, 24.0, 10.0, 5.0, ROUND, 0.0)
  did(to.fill())
  to.at(92.0, 24.0, 0.1, 24.0, 5.0)
  to.color(0xff40c060)
  to.begin()
  to.rect(-1.0, -1.0, 2.0, 2.0)
  did(to.fill())
  to.at(0.0, 0.0, 0.0, 1.0, 1.0)

  did(to.radial(20.0, 37.0, 0.0, 28.0, 40.0, 24.0))
  did(to.stop(0.0, 0xffffffff))
  did(to.stop(1.0, 0xff302080))
  to.begin()
  to.arc(28.0, 40.0, 24.0, 8.0, 0.0, ROUND)
  did(to.fill())
  to.color(0xffe0e020)
  to.begin()
  to.moveTo(62.0, 36.0)
  to.cubicTo(80.0, 30.0, 96.0, 54.0, 120.0, 40.0)
  did(to.stroke(6.0, DRAWING_ROUND))

  to.color(0xff909090)
  did(to.fillRect(0.0, 48.0, 128.0, 8.0))
  to.mode(DRAWING_ERASE)
  to.color(0xff000000)
  to.begin()
  to.moveTo(-10.0, 48.0)
  to.lineTo(138.0, 56.0)
  did(to.stroke(6.0, DRAWING_FLAT))

  to.mode(DRAWING_OVER)
  to.color(0xff208040)
  did(to.fillRect(0.0, 56.0, 64.0, 8.0))
  to.mode(DRAWING_INSIDE)
  to.color(0x80ffffff)
  did(to.fillRect(32.0, 56.0, 64.0, 8.0))

  to.mode(DRAWING_OVER)
  to.begin()
  to.rect(8.0, 64.0, 40.0, 8.0)
  to.rect(72.0, 64.0, 40.0, 8.0)
  did(to.clip())
  to.color(0xffff00c0)
  did(to.fillRect(0.0, 64.0, 128.0, 8.0))
  to.unclip()
}

/** Declares the target and the shader, and paints the picture into the image. */
export const setup = (): void => {
  IDS[1] = gfxTargetScaled(1, GFX_FORMAT_SCENE)
  IDS[0] = gfxShader(PLANE_WGSL, GFX_FORMAT_SCENE)
  const desc = new GfxImageDesc(WIDTH, HEIGHT)
  desc.mips = false
  IDS[2] = gfxImage(desc)
  const picture = new GfxDrawing(WIDTH, HEIGHT)
  PICTURE[0] = picture
  CAMERA[0] = new Camera2D(128.0, 72.0)
  paint(picture)
  did(gfxImageWrite(IDS[2], 0, picture.pixels))
}

/**
 * Paints the picture again, stages a frame's sprites, none, and counts the last
 * frame when its passes were not drawn. From the third frame on it adds the
 * arena's growth since the last draw began to the loop's leftover.
 */
export const draw = (alpha: f64): void => {
  if (STATE[0] >= 1.0 && !gfxPassesReady()) {
    STATE[1] = STATE[1] + FULL
  }
  const before = Arena.mark()
  if (STATE[0] >= 2.0) {
    STATE[2] = STATE[2] + (toF64(before) - MARK[0])
  }
  MARK[0] = toF64(before)
  const picture = PICTURE[0]
  const camera = CAMERA[0]
  if (picture === null || camera === null) {
    did(false)
  } else {
    picture.clear(0)
    paint(picture)
    const batch = new SpriteBatch(camera)
    batch.clear(NONE, NONE, NONE)
    batch.end()
  }
  STATE[0] = STATE[0] + FULL
}

/** Draws the plane into the target and presents it. */
export const post = (alpha: f64): void => {
  gfxPass(IDS[1], GFX_LOAD_CLEAR, NONE, NONE, NONE, FULL)
  gfxBindImage(0, IDS[2])
  gfxDraw(IDS[0], 6)
  gfxPassPresent(IDS[1])
}

/** `r,g,b` of the pixel at `x`, `y` of an RGBA frame `WIDTH` pixels wide. */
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

/**
 * The app for `frames` frames, its hooks set: what `main` runs, and, with
 * the hooks exported by name, what nish/page/gfx calls in a page.
 *
 * @param frames how many frames an offscreen run draws
 * @returns the app, not yet run
 */
const appFor = (frames: i32): App => {
  const app = new App(draw)
  app.offscreen = true
  app.width = WIDTH
  app.height = HEIGHT
  app.frames = frames
  app.presentMode = GFX_PRESENT_FIFO
  app.setup = setup
  app.post = post
  return app
}

/**
 * Starts the app: in a page, which draws the frames itself.
 *
 * @returns what `runApp` answers
 */
export const start = (): i32 => runApp(appFor(3))

/** The frames, unready and leftover, then the paints and writes setup was refused. */
export const counts = (): string =>
  `frames ${STATE[0]} unready ${STATE[1]} leftover ${STATE[2]}\nrefused ${STATE[3]}`

/**
 * Runs the app offscreen for `frames` frames and answers the counts, then a
 * 16 by 9 grid of the frame's pixels, each cell's centre as `r,g,b`, a row a
 * line. It answers "" when runApp does not answer 0, and `status` answers
 * what it did.
 *
 * @param frames how many frames to draw
 * @returns the counts and the grid, or ""
 */
export const report = (frames: i32): string => {
  const app = appFor(frames)
  STATUS[0] = runApp(app)
  if (STATUS[0] !== 0) {
    return ""
  }
  const lines: string[] = [counts()]
  const pixels = app.pixels
  for (let row: i32 = 0; row < ROWS; row++) {
    const found: string[] = []
    for (let column: i32 = 0; column < COLUMNS; column++) {
      found.push(pixelAt(pixels, column * CELL + CELL / 2, row * CELL + CELL / 2))
    }
    lines.push(found.join(" "))
  }
  return lines.join("\n")
}

/**
 * What the last `report`'s runApp answered.
 *
 * @returns runApp's status
 */
export const status = (): i32 => STATUS[0]
