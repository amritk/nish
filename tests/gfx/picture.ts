// nish/gfx/picture's pictures (WP113 S8), read a texel a cell, so a grid of
// 16 by 9 holds every byte of tests/gfx/picture.png as the image has it:
//
//   rows 0-3  the picture in layer 0 of a linear image: its colours on the
//             left, its alpha as a grey on the right
//   rows 4-7  left, layer 1, whose file is missing: it keeps what was written
//             before the load. Right, the same picture in an sRGB image
//   row 8     that image's first smaller copy, its two rows side by side,
//             then layer 2 of the linear image, which nothing loads into
//
// A page draws only when asked. While a picture loads nothing asks but the
// picture's arrival, and once none does each frame asks for the next, so the
// frame the check reads, the fifth, has every picture in it however slow the
// server was: three loads end in at most three frames.
//
// `counts` answers what the loop left behind and each picture's state, and
// `report` adds the grid. A page runs this through nish/page/gfx;
// tests/gfx/picture-native.ts prints `report` natively, for
// tests/gfx/checks/picture.js to compare.
import { App, GFX_PRESENT_FIFO, runApp } from "nish/gfx"
import { GFX_RUN_WAIT_EVENTS, requestRedraw } from "nish/gfx/clock"
import { GfxImageDesc, gfxBindImage, gfxImage, gfxImageWrite } from "nish/gfx/image"
import {
  GFX_FORMAT_RGBA8,
  GFX_FORMAT_SCENE,
  GFX_LOAD_CLEAR,
  gfxDraw,
  gfxPass,
  gfxPassPresent,
  gfxPassesReady,
  gfxShader,
  gfxTargetScaled,
} from "nish/gfx/pass"
import { GFX_PICTURE_LOADING, gfxLoadPicture, gfxPictureState } from "nish/gfx/picture"
import { Camera2D, SpriteBatch } from "nish/gfx/sprite"

const WIDTH: i32 = 128
const HEIGHT: i32 = 72
const COLUMNS: i32 = 16
const ROWS: i32 = 9
// A grid cell's side in pixels: `WIDTH / COLUMNS` and `HEIGHT / ROWS`.
const CELL: i32 = 8
const NONE: f64 = 0.0
const FULL: f64 = 1.0

// Two triangles over the frame. A cell loads one texel, so no sampler blends.
const WGSL: string = `
@group(0) @binding(10) var linear: texture_2d_array<f32>;
@group(0) @binding(11) var srgb: texture_2d_array<f32>;
@vertex fn vs(@builtin(vertex_index) i: u32) -> @builtin(position) vec4<f32> {
  let x = f32((0x32u >> i) & 1u);
  let y = f32((0x2cu >> i) & 1u);
  return vec4<f32>(x * 2.0 - 1.0, y * 2.0 - 1.0, 0.0, 1.0);
}
@fragment fn fs(@builtin(position) at: vec4<f32>) -> @location(0) vec4<f32> {
  let cell = vec2<i32>(at.xy) / 8;
  let texel = vec2<i32>(cell.x % 8, cell.y % 4);
  var c = vec3<f32>(0.0);
  if (cell.y < 4 && cell.x < 8) { c = textureLoad(linear, texel, 0, 0).rgb; }
  else if (cell.y < 4) { c = textureLoad(linear, texel, 0, 0).aaa; }
  else if (cell.y < 8 && cell.x < 8) { c = textureLoad(linear, texel, 1, 0).rgb; }
  else if (cell.y < 8) { c = textureLoad(srgb, texel, 0, 0).rgb; }
  else if (cell.x < 8) { c = textureLoad(srgb, vec2<i32>(cell.x % 4, cell.x / 4), 0, 1).rgb; }
  else { c = textureLoad(linear, texel, 2, 0).rgb; }
  return vec4<f32>(c, 1.0);
}
`

// [0] the shader, [1] the target, [2] the linear image, [3] the sRGB one,
// [4] to [6] the pictures.
const IDS = new Int32Array(7)
// [0] what `report`'s runApp answered, [1] 1 in a native run.
const STATUS = new Int32Array(2)
// [0] the frames drawn, [1] the frames not ready, [2] the arena bytes the
// loop left over the frames after the first, [3] the writes refused.
const STATE = new Float64Array(4)
// [0] the arena's mark at the start of the last draw.
const MARK = new Float64Array(1)

/** Writes an 8 by 4 layer whose texel at x, y is `x * 30, y * 60, blue`. */
const ramp = (image: i32, layer: i32, blue: i32): void => {
  const pixels: u8[] = []
  for (let i: i32 = 0; i < 32; i++) {
    pixels.push(toU8((i % 8) * 30))
    pixels.push(toU8((i / 8) * 60))
    pixels.push(toU8(blue & 255))
    pixels.push(255)
  }
  if (!gfxImageWrite(image, layer, pixels)) {
    STATE[3] = STATE[3] + FULL
  }
}

/** Declares the target, the shader and the images, and starts the loads. */
export const setup = (): void => {
  IDS[1] = gfxTargetScaled(1, GFX_FORMAT_SCENE)
  IDS[0] = gfxShader(WGSL, GFX_FORMAT_SCENE)
  const linear = new GfxImageDesc(8, 4)
  linear.mips = false
  linear.layers = 3
  linear.format = GFX_FORMAT_RGBA8
  IDS[2] = gfxImage(linear)
  IDS[3] = gfxImage(new GfxImageDesc(8, 4))
  ramp(IDS[2], 0, 0)
  ramp(IDS[2], 1, 128)
  ramp(IDS[2], 2, 255)
  ramp(IDS[3], 0, 64)
  // A native run starts at the repository's root. A page is served the file.
  const file = STATUS[1] === 1 ? "tests/gfx/picture.png" : "app/picture.png"
  IDS[4] = gfxLoadPicture(IDS[2], 0, file)
  IDS[5] = gfxLoadPicture(IDS[2], 1, "app/no-such-picture.png")
  IDS[6] = gfxLoadPicture(IDS[3], 0, file)
}

/** Whether no picture is still loading. */
const settled = (): boolean =>
  gfxPictureState(IDS[4]) !== GFX_PICTURE_LOADING &&
  gfxPictureState(IDS[5]) !== GFX_PICTURE_LOADING &&
  gfxPictureState(IDS[6]) !== GFX_PICTURE_LOADING

/**
 * Stages a frame's sprites, none, asks for the next frame once the pictures
 * settled, and counts the last frame when its passes were not drawn. From the
 * third frame on it adds the arena's growth since the last draw began to the
 * loop's leftover.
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
  const batch = new SpriteBatch(new Camera2D(128.0, 72.0))
  batch.clear(NONE, NONE, NONE)
  batch.end()
  STATE[0] = STATE[0] + FULL
  if (settled()) {
    requestRedraw()
  }
}

/** Draws every cell into the target and presents it. */
export const post = (alpha: f64): void => {
  gfxPass(IDS[1], GFX_LOAD_CLEAR, NONE, NONE, 0.25, FULL)
  gfxBindImage(0, IDS[2])
  gfxBindImage(1, IDS[3])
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
  app.mode = GFX_RUN_WAIT_EVENTS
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

/** The frames, unready and leftover, then the writes refused and each picture's state. */
export const counts = (): string =>
  `frames ${STATE[0]} unready ${STATE[1]} leftover ${STATE[2]}\nrefused ${STATE[3]} pictures ${gfxPictureState(IDS[4])} ${gfxPictureState(IDS[5])} ${gfxPictureState(IDS[6])}`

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
  STATUS[1] = 1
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
