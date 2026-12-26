// The smaller copies of nish/gfx/image's images (WP113 S2), its mip levels,
// made on the GPU. Each row of the 16 by 9 grid is one behaviour. "Level 1" is
// the first copy, half the size, and "level 2" the copy of that:
//
//   row 0  an 8 by 8 black and white checker, a pixel a square: two of its
//          own pixels, then both halves of levels 1 and 2 and level 3, as an
//          sRGB image, whose grey is 188, and as a linear one, whose is 128
//   row 1  a 4 by 4 image in four colours: level 1, level 2, and halfway
//          between them; then a GFX_FORMAT_R8 image 4 by 2: levels 1 and 2
//   row 2  every copy of an 8 by 2 image, then of a 2 by 8 one
//   row 3  the copies of a 5 by 3 image, then an image with mips = false,
//          asked for level 1
//   row 4  levels 1 and 2 of three layers. Setup writes the first and the
//          last; each frame writes the middle one, by two rectangles, in the
//          other of two colour pairs than the frame before
//   row 5  levels 1 and 2 of an image setup writes, then the second frame
//          alone writes one pixel of
//   row 6  level 1 of two layers that no setup writes: each frame writes both
//   row 7  the sRGB checker, drawn one whole image to a pixel, so the GPU
//          picks the level; then row 1's image halfway between levels through
//          the sampler at binding 0
//   row 8  stripes a cell wide that run away from the viewer: 1 / 8 of an
//          image pixel to a pixel across them, and 4 along them
//
// `counts` answers what the loop left behind and `report` adds the grid. A
// page runs this through nish/page/gfx; tests/gfx/image-mips-native.ts prints
// `report` natively, for tests/gfx/checks/image-mips.js to compare.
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
// the level it asks for.
const INSTANCE_FLOATS: i32 = 8

// A cell reads one point of its image, so the grid holds no blend of two
// cells. The slot is an instance's, and a switch picks its binding.
// The fourth image is an sRGB one: its cells read the bytes it stores.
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
// The byte an sRGB image stores for a brightness.
fn stored(c: vec4<f32>) -> vec4<f32> {
  return select(1.055 * pow(c, vec4<f32>(1.0 / 2.4)) - 0.055, c * 12.92, c <= vec4<f32>(0.0031308));
}
@fragment fn fs(in: Out) -> @location(0) vec4<f32> {
  let layer = i32(in.uv.z);
  var c = vec4<f32>(0.0);
  switch in.slot {
    case 0: { c = textureSampleLevel(image0, tiled, in.uv.xy, layer, in.uv.w); }
    case 1: { c = textureSampleLevel(image1, tiled, in.uv.xy, layer, in.uv.w); }
    case 2: { c = textureSampleLevel(image2, tiled, in.uv.xy, layer, in.uv.w); }
    default: { c = stored(textureSampleLevel(image3, tiled, in.uv.xy, layer, in.uv.w)); }
  }
  return vec4<f32>(c.rgb, 1.0);
}
`

// Two triangles over the last two rows. A cell's 8 pixels start on an even
// one, so no 2 by 2 block of pixels, which is what the GPU takes a level from,
// straddles the cells whose u jumps.
const PLAIN_WGSL: string = `
@group(0) @binding(0) var edged: sampler;
@group(0) @binding(10) var checks: texture_2d_array<f32>;
@group(0) @binding(11) var stripes: texture_2d_array<f32>;
@group(0) @binding(12) var colours: texture_2d_array<f32>;
@group(0) @binding(14) var tiled: sampler;
@vertex fn vs(@builtin(vertex_index) i: u32) -> @builtin(position) vec4<f32> {
  let x = f32((0x32u >> i) & 1u);
  let y = f32((0x2cu >> i) & 1u);
  return vec4<f32>(x * 2.0 - 1.0, 1.0 - (56.0 + y * 16.0) / 36.0, 0.0, 1.0);
}
// The byte an sRGB image stores for a brightness.
fn stored(c: vec4<f32>) -> vec4<f32> {
  return select(1.055 * pow(c, vec4<f32>(1.0 / 2.4)) - 0.055, c * 12.92, c <= vec4<f32>(0.0031308));
}
@fragment fn fs(@builtin(position) at: vec4<f32>) -> @location(0) vec4<f32> {
  let column = floor(at.x / 8.0);
  let whole = textureSample(checks, tiled, at.xy + vec2<f32>(0.0625 + 0.125 * column, 0.0625), 0);
  let slant = textureSample(stripes, tiled, vec2<f32>((at.x - 0.5) / 64.0, at.y / 2.0), 0);
  let place = vec2<f32>(0.25 + 0.5 * (column % 2.0), 0.25);
  let blend = textureSampleLevel(colours, edged, place, 0, 1.5);
  var c = stored(slant);
  if (at.y < 64.0) {
    c = blend;
    if (at.x < 64.0) {
      c = stored(whole);
    }
  }
  return vec4<f32>(c.rgb, 1.0);
}
`

// [0] the mesh shader, [1] the plain one, [2] the target, [3] the quad.
const IDS = new Int32Array(4)
// [0] the sRGB checker, [1] the linear one, [2] the four colours, [3] the
// mask, [4] the wide image, [5] the tall one, [6] the 5 by 3 one, [7] the one
// with no copies, [8] three layers, [9] the one the second frame changes,
// [10] the one only frames write, [11] the stripes.
const IMAGES = new Int32Array(12)
// [0] what `report`'s runApp answered.
const STATUS = new Int32Array(1)
// [0] the frames drawn, [1] the frames not ready, [2] the arena bytes the
// loop left over the frames after the first, [3] the writes of setup that
// answered false, [4] those of the frames.
const STATE = new Float64Array(5)
// [0] the arena's mark at the start of the last draw.
const MARK = new Float64Array(1)
// The pixels a frame writes, half an image and one pixel: kept here so that a
// frame allocates none.
const HALF: u8[] = new Array<u8>(32)
const DOT: u8[] = new Array<u8>(4)

/** A byte, for a value the caller keeps from 0 to 255. */
const byte = (value: i32): u8 => toU8(value & 255)

/** Counts a write of setup that was refused. */
const wrote = (done: boolean): void => {
  if (!done) {
    STATE[3] = STATE[3] + FULL
  }
}

/** Counts a write of a frame that was refused. */
const rewrote = (done: boolean): void => {
  if (!done) {
    STATE[4] = STATE[4] + FULL
  }
}

/** Declares an image of the size, layers and format, with its smaller copies. */
const made = (width: i32, height: i32, layers: i32, format: i32): i32 => {
  const desc = new GfxImageDesc(width, height)
  desc.layers = layers
  desc.format = format
  return gfxImage(desc)
}

/** Appends one opaque pixel. */
const dot = (pixels: u8[], red: i32, green: i32, blue: i32): void => {
  pixels.push(byte(red))
  pixels.push(byte(green))
  pixels.push(byte(blue))
  pixels.push(255)
}

/** An 8 by 8 checker, white where x + y is even; with `stripes`, where x is. */
const checker = (stripes: boolean): u8[] => {
  const pixels: u8[] = []
  for (let i: i32 = 0; i < 64; i++) {
    const across: i32 = i % 8
    const down: i32 = stripes ? toI32(0) : i / 8
    const grey: i32 = (across + down) % 2 === 0 ? toI32(255) : toI32(0)
    dot(pixels, grey, grey, grey)
  }
  return pixels
}

/** `count` pixels whose red climbs by `step` and whose green falls by it, `blue` alike. */
const ramp = (count: i32, step: i32, blue: i32): u8[] => {
  const pixels: u8[] = []
  for (let i: i32 = 0; i < count; i++) {
    dot(pixels, i * step, 255 - i * step, blue)
  }
  return pixels
}

/**
 * An 8 by 2 image, or with `tall` a 2 by 8 one, whose red climbs faster and
 * faster along the long side. On a straight climb a sampler held at level 1
 * reads what levels 2 and 3 hold, so the grid would not show them missing.
 */
const curve = (tall: boolean, blue: i32): u8[] => {
  const pixels: u8[] = []
  for (let i: i32 = 0; i < 16; i++) {
    const along: i32 = tall ? i / 2 : i % 8
    const aside: i32 = tall ? i % 2 : i / 8
    const red: i32 = along * along * 4 + aside * 40
    dot(pixels, red, 255 - red, blue)
  }
  return pixels
}

/** A 4 by 4 image: red and green over blue and yellow, each 2 by 2. */
const quarters = (): u8[] => {
  const pixels: u8[] = []
  for (let i: i32 = 0; i < 16; i++) {
    const right: boolean = i % 4 >= 2
    if (i < 8) {
      dot(pixels, right ? 0 : 255, right ? 255 : 0, 0)
    } else {
      dot(pixels, right ? 255 : 0, right ? 255 : 0, right ? 0 : 255)
    }
  }
  return pixels
}

/** Makes the images and writes every layer but the ones only frames write. */
const paint = (): void => {
  IMAGES[0] = gfxImage(new GfxImageDesc(8, 8))
  wrote(gfxImageWrite(IMAGES[0], 0, checker(false)))
  IMAGES[1] = made(8, 8, 1, GFX_FORMAT_RGBA8)
  wrote(gfxImageWrite(IMAGES[1], 0, checker(false)))
  IMAGES[2] = made(4, 4, 1, GFX_FORMAT_RGBA8)
  wrote(gfxImageWrite(IMAGES[2], 0, quarters()))
  IMAGES[3] = made(4, 2, 1, GFX_FORMAT_R8)
  wrote(gfxImageWrite(IMAGES[3], 0, [0, 40, 200, 240, 80, 120, 220, 100]))
  IMAGES[4] = made(8, 2, 1, GFX_FORMAT_RGBA8)
  wrote(gfxImageWrite(IMAGES[4], 0, curve(false, 64)))
  IMAGES[5] = made(2, 8, 1, GFX_FORMAT_RGBA8)
  wrote(gfxImageWrite(IMAGES[5], 0, curve(true, 192)))
  IMAGES[6] = made(5, 3, 1, GFX_FORMAT_RGBA8)
  wrote(gfxImageWrite(IMAGES[6], 0, ramp(15, 16, 128)))
  const plain = new GfxImageDesc(2, 2)
  plain.mips = false
  plain.format = GFX_FORMAT_RGBA8
  IMAGES[7] = gfxImage(plain)
  wrote(gfxImageWrite(IMAGES[7], 0, ramp(4, 80, 0)))
  IMAGES[8] = made(4, 4, 3, GFX_FORMAT_RGBA8)
  wrote(gfxImageWrite(IMAGES[8], 0, ramp(16, 16, 0)))
  wrote(gfxImageWrite(IMAGES[8], 2, ramp(16, 16, 255)))
  IMAGES[9] = made(4, 4, 1, GFX_FORMAT_RGBA8)
  wrote(gfxImageWrite(IMAGES[9], 0, ramp(16, 0, 0)))
  IMAGES[10] = made(4, 2, 2, GFX_FORMAT_RGBA8)
  IMAGES[11] = gfxImage(new GfxImageDesc(8, 8))
  wrote(gfxImageWrite(IMAGES[11], 0, checker(true)))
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

/** Fills `HALF`, 2 by 4 or 4 by 2 pixels, with one colour. */
const flood = (red: i32, green: i32, blue: i32): void => {
  for (let i: i32 = 0; i < 8; i++) {
    HALF[i * 4] = byte(red)
    HALF[i * 4 + 1] = byte(green)
    HALF[i * 4 + 2] = byte(blue)
    HALF[i * 4 + 3] = 255
  }
}

/**
 * Puts every pixel of every copy of an image `across` by `down` along `row`,
 * from `column`. The images it is given have copies one pixel wide or high.
 */
const copies = (column: i32, row: i32, slot: i32, across: f64, down: f64): void => {
  let at: i32 = column
  let wide: f64 = across
  let high: f64 = down
  for (let level: i32 = 1; level < 4; level++) {
    wide = Math.max(Math.floor(wide / 2.0), FULL)
    high = Math.max(Math.floor(high / 2.0), FULL)
    for (let i: i32 = 0; i < 4; i++) {
      const pixel: f64 = toF64(i) + 0.5
      if (pixel < wide * high && at < COLUMNS) {
        put(at, row, slot, wide > FULL ? pixel / wide : 0.5, high > FULL ? pixel / high : 0.5, 0, toF64(level))
        at++
      }
    }
  }
}

/** Fills the frame's instances in place. */
const fill = (): void => {
  for (let i: i32 = 0; i < 2; i++) {
    const half: f64 = (toF64(i) + 0.5) / 2.0
    const pixel: f64 = (toF64(i) + 0.5) / 8.0
    for (let slot: i32 = 0; slot < 2; slot++) {
      const at: i32 = slot * 8 + i
      const from: i32 = slot === 0 ? toI32(3) : toI32(1)
      put(at, 0, from, pixel, 0.0625, 0, NONE)
      put(at + 2, 0, from, half * 0.5, 0.125, 0, FULL)
      put(at + 4, 0, from, half, 0.25, 0, 2.0)
      put(at + 6, 0, from, 0.5, 0.5, 0, 3.0)
    }
    put(i + 5, 1, 0, half, 0.25, 0, 1.5)
    put(i + 8, 1, 1, half, 0.5, 0, FULL)
    put(i + 4, 3, 1, half, 0.25, 0, FULL)
    put(i + 6, 3, 1, half, 0.75, 0, FULL)
  }
  put(10, 1, 1, 0.5, 0.5, 0, 2.0)
  copies(0, 2, 0, 8.0, 2.0)
  copies(8, 2, 1, 2.0, 8.0)
  copies(0, 3, 0, 5.0, 3.0)
  for (let i: i32 = 0; i < 4; i++) {
    const u: f64 = (toF64(i % 2) + 0.5) / 2.0
    const v: f64 = (toF64(i / 2) + 0.5) / 2.0
    put(i, 1, 0, u, v, 0, FULL)
    for (let layer: i32 = 0; layer < 3; layer++) {
      put(layer * 5 + i, 4, 0, u, v, layer, FULL)
    }
    put(i, 5, 1, u, v, 0, FULL)
    put(i, 6, 2, u, 0.5, i / 2, FULL)
  }
  put(4, 1, 0, 0.5, 0.5, 0, 2.0)
  put(4, 4, 0, 0.5, 0.5, 0, 2.0)
  put(9, 4, 0, 0.5, 0.5, 1, 2.0)
  put(14, 4, 0, 0.5, 0.5, 2, 2.0)
  put(4, 5, 1, 0.5, 0.5, 0, 2.0)
}

/** Writes what this frame changes, after its draws were recorded. */
const rewrite = (): void => {
  const odd: boolean = toI32(STATE[0]) % 2 !== 0
  flood(odd ? 255 : 0, 0, odd ? 0 : 255)
  rewrote(gfxImageWriteRect(IMAGES[8], 1, 0, 0, 2, 4, HALF))
  rewrote(gfxImageWrite(IMAGES[10], 0, HALF))
  flood(0, odd ? 255 : 128, 0)
  rewrote(gfxImageWriteRect(IMAGES[8], 1, 2, 0, 2, 4, HALF))
  rewrote(gfxImageWrite(IMAGES[10], 1, HALF))
  if (STATE[0] === 2.0) {
    for (let i: i32 = 0; i < 4; i++) {
      DOT[i] = 255
    }
    rewrote(gfxImageWriteRect(IMAGES[9], 0, 3, 0, 1, 1, DOT))
  }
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
  gfxBindImage(3, IMAGES[0])
  gfxBindImage(1, IMAGES[1])
  cells(0, 0, 16)
  gfxBindImage(0, IMAGES[2])
  gfxBindImage(1, IMAGES[3])
  cells(1, 0, 7)
  cells(1, 8, 3)
  gfxBindImage(0, IMAGES[4])
  gfxBindImage(1, IMAGES[5])
  cells(2, 0, 7)
  cells(2, 8, 7)
  gfxBindImage(0, IMAGES[6])
  gfxBindImage(1, IMAGES[7])
  cells(3, 0, 3)
  cells(3, 4, 4)
  gfxBindImage(0, IMAGES[8])
  gfxBindImage(1, IMAGES[9])
  gfxBindImage(2, IMAGES[10])
  cells(4, 0, 15)
  cells(5, 0, 5)
  cells(6, 0, 4)
  gfxBindImage(0, IMAGES[0])
  gfxBindImage(1, IMAGES[11])
  gfxBindImage(2, IMAGES[2])
  gfxDraw(IDS[1], 6)
  rewrite()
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
