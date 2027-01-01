// nish/gfx/image's images (WP113 S1): sampled by instanced meshes and by a
// plain draw. Each row of the 16 by 9 grid is one behaviour, so a wrong
// layer, wrap, format, rectangle or slot moves cells of its own row:
//
//   row 0  one image of sixteen layers, a layer an instance
//   row 1  a 4 by 1 image read from two repeats before 0 to two past it
//   row 2  the same bytes as an sRGB image, then as a linear one
//   row 3  a GFX_FORMAT_R8 mask 5 pixels wide, three rows of it
//   row 4  the layer a rectangle was written over, a texel a cell, read two
//          repeats above 0
//   row 5  the layer beside it, which the rectangle left alone, read one
//          repeat past 0
//   row 6  a layer written in setup, then one each later frame writes after
//          the draw that reads it was recorded: its bright pixel changes
//          column a frame, so the frame before's write reads red
//   row 7  slots 0 to 3 with slot 0 unbound, then all four in the next pass,
//          which starts with none bound, then a point halfway between two
//          texels, magnified and minified
//   row 8  a plain draw, no mesh, that samples slot 3
//
// `counts` answers what the loop left behind and `report` adds the grid. A
// page runs this through nish/page/gfx; tests/gfx/image-native.ts prints
// `report` natively, for tests/gfx/checks/image.js to compare.
import { App, GFX_PRESENT_FIFO, runApp } from "nish/gfx"
import { GfxImageDesc, gfxBindImage, gfxImage, gfxImageWrite, gfxImageWriteRect } from "nish/gfx/image"
import {
  GFX_MESH_INSTANCES,
  GFX_VERTEX_F32X2,
  GFX_VERTEX_F32X4,
  GfxShaderDesc,
  gfxDrawMesh,
  gfxMesh,
  gfxShaderFrom,
} from "nish/gfx/mesh"
import {
  GFX_FORMAT_R8,
  GFX_FORMAT_RGBA8,
  GFX_FORMAT_SCENE,
  GFX_LOAD_CLEAR,
  GFX_LOAD_KEEP,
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
// The floats an instance is: x, y, half size and slot, then u, v, layer and
// mip level. Every image is made with one level, so a level past 0 only minifies.
const INSTANCE_FLOATS: i32 = 8

// A cell reads one point of its image, so the grid holds no blend of two
// cells. The slot is an instance's, and a switch picks its binding.
const MESH_WGSL: string = `
@group(0) @binding(10) var image0: texture_2d_array<f32>;
@group(0) @binding(11) var image1: texture_2d_array<f32>;
@group(0) @binding(12) var image2: texture_2d_array<f32>;
@group(0) @binding(13) var image3: texture_2d_array<f32>;
@group(0) @binding(14) var tiled: sampler;
struct Out {
  @builtin(position) at: vec4<f32>,
  @location(0) @interpolate(flat) slot: i32,
  @location(1) @interpolate(flat) uv: vec4<f32>,
};
@vertex fn vs(@location(0) corner: vec2<f32>, @location(1) box: vec4<f32>,
              @location(2) uv: vec4<f32>) -> Out {
  let x = box.x + corner.x * box.z;
  let y = box.y - corner.y * box.z;
  return Out(vec4<f32>(x / 64.0 - 1.0, 1.0 - y / 36.0, 0.0, 1.0), i32(box.w), uv);
}
@fragment fn fs(in: Out) -> @location(0) vec4<f32> {
  let layer = i32(in.uv.z);
  var c = vec4<f32>(0.0);
  switch in.slot {
    case 0: { c = textureSampleLevel(image0, tiled, in.uv.xy, layer, in.uv.w); }
    case 1: { c = textureSampleLevel(image1, tiled, in.uv.xy, layer, in.uv.w); }
    case 2: { c = textureSampleLevel(image2, tiled, in.uv.xy, layer, in.uv.w); }
    default: { c = textureSampleLevel(image3, tiled, in.uv.xy, layer, in.uv.w); }
  }
  return vec4<f32>(c.rgb, 1.0);
}
`

// Two triangles over the last row, whose u runs from 0 to 4.
const PLAIN_WGSL: string = `
@group(0) @binding(13) var image3: texture_2d_array<f32>;
@group(0) @binding(14) var tiled: sampler;
struct Out {
  @builtin(position) at: vec4<f32>,
  @location(0) uv: vec2<f32>,
};
@vertex fn vs(@builtin(vertex_index) i: u32) -> Out {
  let x = f32((0x32u >> i) & 1u);
  let y = f32((0x2cu >> i) & 1u);
  return Out(vec4<f32>(x * 2.0 - 1.0, 1.0 - (64.0 + y * 8.0) / 36.0, 0.0, 1.0), vec2<f32>(x * 4.0, 0.5));
}
@fragment fn fs(in: Out) -> @location(0) vec4<f32> {
  return vec4<f32>(textureSampleLevel(image3, tiled, in.uv, 0, 0.0).rgb, 1.0);
}
`

// [0] the mesh shader, [1] the plain one, [2] the target, [3] the quad.
const IDS = new Int32Array(4)
// [0] sixteen layers, [1] the strip, [2] the sRGB greys, [3] the linear ones,
// [4] the mask, [5] the patched image, [6] the one written each frame.
const IMAGES = new Int32Array(7)
// [0] what `report`'s runApp answered.
const STATUS = new Int32Array(1)
// [0] the frames drawn, [1] the frames not ready, [2] the arena bytes the
// loop left over the frames after the first, [3] the writes of setup that
// answered false, [4] those of the frames.
const STATE = new Float64Array(5)
// [0] the arena's mark at the start of the last draw.
const MARK = new Float64Array(1)
// The pixels a frame writes: kept here so that a frame allocates none.
const LATE: u8[] = new Array<u8>(8)

/** A byte, for a value the caller keeps from 0 to 255. */
const byte = (value: i32): u8 => toU8(value & 255)

/** Counts a write of setup that was refused. */
const wrote = (done: boolean): void => {
  if (!done) {
    STATE[3] = STATE[3] + FULL
  }
}

/** Declares an image of the size, layers and format. */
const made = (width: i32, height: i32, layers: i32, format: i32): i32 => {
  const desc = new GfxImageDesc(width, height)
  desc.mips = false
  desc.layers = layers
  desc.format = format
  return gfxImage(desc)
}

/** The four by one strip: red, green, blue, yellow. */
const strip = (): u8[] => [255, 0, 0, 255, 0, 255, 0, 255, 0, 0, 255, 255, 255, 255, 0, 255]

/** A four by four layer whose texel at x, y is `x * 80, y * 80, blue`. */
const ramp = (blue: i32): u8[] => {
  const pixels: u8[] = []
  for (let i: i32 = 0; i < 16; i++) {
    pixels.push(byte((i % 4) * 80))
    pixels.push(byte((i / 4) * 80))
    pixels.push(byte(blue))
    pixels.push(255)
  }
  return pixels
}

/** Makes the images and writes every layer but the one a frame writes. */
const paint = (): void => {
  IMAGES[0] = made(1, 1, 16, GFX_FORMAT_RGBA8)
  for (let layer: i32 = 0; layer < 16; layer++) {
    wrote(gfxImageWrite(IMAGES[0], layer, [byte(layer * 17), byte(255 - layer * 17), 0, 255]))
  }
  IMAGES[1] = made(4, 1, 1, GFX_FORMAT_RGBA8)
  wrote(gfxImageWrite(IMAGES[1], 0, strip()))
  const greys: u8[] = []
  for (let i: i32 = 0; i < 8; i++) {
    greys.push(byte(i * 32 + 16))
    greys.push(byte(i * 32 + 16))
    greys.push(byte(i * 32 + 16))
    greys.push(255)
  }
  const desc = new GfxImageDesc(8, 1)
  desc.mips = false
  IMAGES[2] = gfxImage(desc)
  wrote(gfxImageWrite(IMAGES[2], 0, greys))
  IMAGES[3] = made(8, 1, 1, GFX_FORMAT_RGBA8)
  wrote(gfxImageWrite(IMAGES[3], 0, greys))
  IMAGES[4] = made(5, 3, 1, GFX_FORMAT_R8)
  const mask: u8[] = []
  for (let i: i32 = 0; i < 15; i++) {
    mask.push(byte(i * 18))
  }
  wrote(gfxImageWrite(IMAGES[4], 0, mask))
  IMAGES[5] = made(4, 4, 2, GFX_FORMAT_RGBA8)
  wrote(gfxImageWrite(IMAGES[5], 0, ramp(0)))
  wrote(gfxImageWrite(IMAGES[5], 1, ramp(128)))
  const patch: u8[] = [255, 0, 0, 255, 0, 255, 0, 255, 0, 0, 255, 255, 255, 255, 255, 255]
  wrote(gfxImageWriteRect(IMAGES[5], 1, 1, 2, 2, 2, patch))
  IMAGES[6] = made(2, 1, 2, GFX_FORMAT_RGBA8)
  wrote(gfxImageWrite(IMAGES[6], 0, [255, 128, 0, 255, 255, 128, 0, 255]))
  wrote(gfxImageWrite(IMAGES[6], 1, [255, 0, 0, 255, 255, 0, 0, 255]))
}

/** Declares the target, the quad, the shaders and the images. */
export const setup = (): void => {
  IDS[2] = gfxTargetScaled(1, GFX_FORMAT_SCENE)
  const quad: Float32Array = [-1.0, -1.0, 1.0, -1.0, 1.0, 1.0, -1.0, 1.0]
  IDS[3] = gfxMesh(quad, [0, 1, 2, 0, 2, 3])
  const desc = new GfxShaderDesc(MESH_WGSL)
  desc.vertexStride = 8
  desc.attribute(GFX_VERTEX_F32X2, 0, 0)
  desc.instanceStride = INSTANCE_FLOATS * 4
  desc.instanceAttribute(GFX_VERTEX_F32X4, 0, 1)
  desc.instanceAttribute(GFX_VERTEX_F32X4, 16, 2)
  IDS[0] = gfxShaderFrom(desc)
  IDS[1] = gfxShader(PLAIN_WGSL, GFX_FORMAT_SCENE)
  paint()
}

/**
 * Stages a frame's sprites, none, and counts the last frame when its passes
 * were not drawn. From the third frame on it adds the arena's growth since
 * the last draw began to the loop's leftover.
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
}

/** Writes instance `row * 16 + column`: that cell, reading `slot` at u, v of `layer`, at mip `level`. */
const put = (column: i32, row: i32, slot: i32, u: f64, v: f64, layer: i32, level: f64): void => {
  if (column < 0 || column >= COLUMNS || row < 0 || row >= ROWS) {
    return
  }
  const at: i32 = (row * COLUMNS + column) * INSTANCE_FLOATS
  if (at + 7 >= toI32(GFX_MESH_INSTANCES.length)) {
    return
  }
  GFX_MESH_INSTANCES[at] = toF32(toF64(column) * 8.0 + 4.0)
  GFX_MESH_INSTANCES[at + 1] = toF32(toF64(row) * 8.0 + 4.0)
  GFX_MESH_INSTANCES[at + 2] = toF32(4.0)
  GFX_MESH_INSTANCES[at + 3] = toF32(toF64(slot))
  GFX_MESH_INSTANCES[at + 4] = toF32(u)
  GFX_MESH_INSTANCES[at + 5] = toF32(v)
  GFX_MESH_INSTANCES[at + 6] = toF32(toF64(layer))
  GFX_MESH_INSTANCES[at + 7] = toF32(level)
}

/** The column of `IMAGES[6]` this frame writes bright: 0 and 1 by turns. */
const turn = (): i32 => toI32(STATE[0]) % 2

/** Fills the frame's instances in place. */
const fill = (): void => {
  const late: f64 = (toF64(turn()) + 0.5) / 2.0
  for (let column: i32 = 0; column < COLUMNS; column++) {
    const x = toF64(column)
    const across: f64 = (toF64(column % 4) + 0.5) / 4.0
    const down: f64 = (toF64(column / 4) + 0.5) / 4.0
    put(column, 0, 0, 0.5, 0.5, column, NONE)
    put(column, 1, 1, (x + 0.5) / 4.0 - 2.0, 0.5, 0, NONE)
    put(column, 2, column < 8 ? toI32(2) : toI32(3), (toF64(column % 8) + 0.5) / 8.0, 0.5, 0, NONE)
    if (column < 15) {
      put(column, 3, 0, (toF64(column % 5) + 0.5) / 5.0, (toF64(column / 5) + 0.5) / 3.0, 0, NONE)
    }
    put(column, 4, 1, across, down - 2.0, 1, NONE)
    put(column, 5, 1, across, down + 1.0, 0, NONE)
    put(column, 6, 2, column < 8 ? 0.25 : late, 0.5, column < 8 ? toI32(0) : toI32(1), NONE)
    if (column < 8) {
      put(column, 7, column % 4, 0.125, 0.125, 0, NONE)
    }
  }
  put(8, 7, 1, 0.25, 0.125, 0, NONE)
  put(9, 7, 1, 0.25, 0.125, 0, FULL)
}

/** Draws `count` cells of `row` from `column`. */
const cells = (row: i32, column: i32, count: i32): void => {
  if (row >= 0 && row < ROWS && column >= 0 && column < COLUMNS) {
    gfxDrawMesh(IDS[0], IDS[3], row * COLUMNS + column, count)
  }
}

/** Draws every row into the target and presents it. */
export const post = (alpha: f64): void => {
  fill()
  gfxPass(IDS[2], GFX_LOAD_CLEAR, NONE, NONE, 0.25, FULL)
  gfxBindImage(0, IMAGES[0])
  gfxBindImage(1, IMAGES[1])
  gfxBindImage(2, IMAGES[2])
  gfxBindImage(3, IMAGES[3])
  cells(0, 0, 16)
  cells(1, 0, 16)
  cells(2, 0, 16)
  gfxBindImage(0, IMAGES[4])
  gfxBindImage(1, IMAGES[5])
  gfxBindImage(2, IMAGES[6])
  cells(3, 0, 15)
  cells(4, 0, 16)
  cells(5, 0, 16)
  cells(6, 0, 16)
  // From the second frame on, so that no setup or first frame wrote it.
  if (STATE[0] >= 2.0) {
    for (let column: i32 = 0; column < 2; column++) {
      const bright: boolean = column === turn()
      LATE[column * 4] = bright ? 0 : 255
      LATE[column * 4 + 1] = bright ? 128 : 0
      LATE[column * 4 + 2] = bright ? 255 : 0
      LATE[column * 4 + 3] = 255
    }
    if (!gfxImageWrite(IMAGES[6], 1, LATE)) {
      STATE[4] = STATE[4] + FULL
    }
  }
  gfxBindImage(0, -1)
  cells(7, 0, 4)
  cells(7, 8, 2)
  gfxPass(IDS[2], GFX_LOAD_KEEP, NONE, NONE, NONE, NONE)
  cells(7, 4, 4)
  gfxBindImage(3, IMAGES[1])
  gfxDraw(IDS[1], 6)
  gfxPassPresent(IDS[2])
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

/** The frames, unready and leftover, then the writes refused in setup and in the frames. */
export const counts = (): string =>
  `frames ${STATE[0]} unready ${STATE[1]} leftover ${STATE[2]}\nrefused ${STATE[3]} ${STATE[4]}`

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
