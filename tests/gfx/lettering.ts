// A sign of nish/gfx/lettering as a screen shows it (WP117 S4): a program that
// reads no file takes the font from a string, writes three texts on a drawing and
// hands the picture to an image, drawn on a plane over the whole view, a pixel of
// it a pixel of the frame. The plane mixes the picture over a flat blue by its
// alpha, so erased letters show as the blue. In the 16 by 9 grid:
//
//   rows 0 to 4  a word in the middle, as large as the sign lets it be
//   rows 5 to 8  on the left, a stripe painted inside letters that are a clip, and
//                on the right, letters with holes that are erased
//
// `counts` answers what the loop left behind and `report` adds the grid. A
// page runs this through nish/page/gfx; tests/gfx/lettering-native.ts prints
// `report` natively, for tests/gfx/checks/lettering.js to compare.
import { base64StdPadDecode } from "nish/crypto/base64url"
import { parseFont } from "nish/font/ttf"
import { App, GFX_PRESENT_FIFO, runApp } from "nish/gfx"
import { DRAWING_ERASE, DRAWING_OVER, GfxDrawing } from "nish/gfx/drawing"
import { GfxImageDesc, gfxBindImage, gfxImage, gfxImageWrite } from "nish/gfx/image"
import { GfxLettering, LETTERING_LEFT, LETTERING_MIDDLE, LETTERING_RIGHT } from "nish/gfx/lettering"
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
import { Face } from "nish/ui/text"
import { ROBOTO_SUBSET } from "../fonts/roboto-subset-base64"

const WIDTH: i32 = 128
const HEIGHT: i32 = 72
const COLUMNS: i32 = 16
const ROWS: i32 = 9
// A grid cell's side in pixels: `WIDTH / COLUMNS` and `HEIGHT / ROWS`.
const CELL: i32 = 8
const NONE: f64 = 0.0
const FULL: f64 = 1.0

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
// loop left over the frames after the first, [3] what answered false.
const STATE = new Float64Array(4)
// [0] the arena's mark at the start of the last draw.
const MARK = new Float64Array(1)
// [0] the frames' camera, kept so that no frame makes one.
const CAMERA = new Array<Camera2D | null>(1)
// [0] the drawing, which each frame paints again.
const PICTURE = new Array<GfxDrawing | null>(1)
// [0] the lettering, one for its font.
const WORDS = new Array<GfxLettering | null>(1)

/** Counts a paint or a write that was refused. */
const did = (done: boolean): void => {
  if (!done) {
    STATE[3] = STATE[3] + FULL
  }
}

/** Paints the sign. */
const paint = (sign: GfxDrawing, words: GfxLettering): void => {
  sign.mode(DRAWING_OVER)
  sign.color(0xff145a32)
  did(sign.fillRect(0.0, 0.0, 128.0, 72.0))

  const size = words.sizeToFit("SHOP", 200.0, 116.0)
  sign.color(0xffffffff)
  sign.begin()
  did(words.add(sign, "SHOP", 64.0, 20.0 + words.drop(size), size, LETTERING_MIDDLE))
  did(sign.fill())

  sign.begin()
  did(words.add(sign, "AV", 4.0, 68.0, 40.0, LETTERING_LEFT))
  did(sign.clip())
  sign.color(0xffffc83c)
  did(sign.fillRect(0.0, 40.0, 128.0, 14.0))
  sign.color(0xffe04030)
  did(sign.fillRect(0.0, 54.0, 128.0, 18.0))
  sign.unclip()

  sign.mode(DRAWING_ERASE)
  sign.color(0xff000000)
  sign.begin()
  did(words.add(sign, "80", 124.0, 68.0, 40.0, LETTERING_RIGHT))
  did(sign.fill())
}

/** Takes the font from its string. */
const open = (): void => {
  const bytes = base64StdPadDecode(ROBOTO_SUBSET)
  if (bytes === null) {
    did(false)
    return
  }
  const font = parseFont(bytes)
  if (font.isErr()) {
    did(false)
    return
  }
  WORDS[0] = new GfxLettering(new Face(font.value))
}

/** Declares the target and the shader, and paints the sign into the image. */
export const setup = (): void => {
  IDS[1] = gfxTargetScaled(1, GFX_FORMAT_SCENE)
  IDS[0] = gfxShader(PLANE_WGSL, GFX_FORMAT_SCENE)
  const desc = new GfxImageDesc(WIDTH, HEIGHT)
  desc.mips = false
  IDS[2] = gfxImage(desc)
  const sign = new GfxDrawing(WIDTH, HEIGHT)
  PICTURE[0] = sign
  CAMERA[0] = new Camera2D(128.0, 72.0)
  open()
  const words = WORDS[0]
  if (words !== null) {
    paint(sign, words)
  }
  did(gfxImageWrite(IDS[2], 0, sign.pixels))
}

/**
 * Paints the sign again, stages a frame's sprites, none, and counts the last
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
  const sign = PICTURE[0]
  const words = WORDS[0]
  const camera = CAMERA[0]
  if (sign === null || words === null || camera === null) {
    did(false)
  } else {
    paint(sign, words)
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

/** The frames, unready and leftover, then what was refused. */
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
