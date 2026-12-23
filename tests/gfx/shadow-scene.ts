// nish/gfx's shadow maps and window frames (WP111 S5): a frame drawn into the
// window's own texture, over the three windows `runs` picks from. A shadow map
// is drawn by the first frame alone and kept, and row 3 of the 16
// by 9 grid shows one state a cell, its neighbours the clear colour:
//
//   rows 0 to 2  a plane under three boxes, lit where the map's depth is no
//   and 4 to 8   nearer than the plane's: in a shadow, out of it, and on a
//                shadow's edge, where the linear compare answers a part
//   row 3        0   a vertical edge just left of the cell's centre, drawn
//                    into a target of 1 sample and copied here: covered
//                1   the same into a target of 4 samples: half covered
//                2   red, then farther green, in the 4-sample target's depth
//                3   green a second pass that keeps the 4-sample target adds
//                4   the same edge drawn into the window
//                5   a linear grey of a half
//                6   red, then farther green, in the window's depth
//                7   white at half alpha over the black window
//                8   blue, drawn by a last pass that keeps the window
//                9   red, then farther green in that last pass
//                10  a sprite of a half grey, drawn on top
//                11  a red quad under a sprite of blue at half alpha
//
// The windows are 0, 4 samples with sprites on top; 1, 1 sample with an sRGB
// view and no sprites; and 2, 4 samples with an sRGB view and sprites. The
// pages are tests/gfx/shadow.ts and window.ts, for the first two. The third
// is drawn natively alone: Chromium's SwiftShader resolves 4 samples into an
// sRGB view of an rgba8unorm texture without encoding them, though it encodes
// both a draw through that view and a resolve into an rgba8unorm-srgb texture.
//
// `shadowCounts` answers what the loop left behind and `report` adds the grid,
// which tests/gfx/shadow-native.ts prints. The native references are
// tests/gfx/grids/shadow.txt, window.txt and window-srgb.txt, which
// tests/gfx/checks/shadow.js holds the runs to.
import { App, GFX_PRESENT_FIFO, runApp } from "nish/gfx"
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
  GFX_BLEND_ALPHA,
  GFX_COMPARE_LESS,
  GFX_FORMAT_DEPTH24,
  GFX_FORMAT_DEPTH32F,
  GFX_FORMAT_NONE,
  GFX_FORMAT_SCENE,
  GFX_FORMAT_WINDOW,
  GFX_LOAD_CLEAR,
  GFX_LOAD_KEEP,
  GFX_TARGET_WINDOW,
  GfxTargetDesc,
  gfxBind,
  gfxBindDepth,
  gfxDraw,
  gfxPass,
  gfxPassesReady,
  gfxShader,
  gfxTargetWith,
} from "nish/gfx/pass"
import { Camera2D, SpriteBatch } from "nish/gfx/sprite"

const WIDTH: i32 = 128
const HEIGHT: i32 = 72
const COLUMNS: i32 = 16
const ROWS: i32 = 9
/** A cell's side in pixels. */
const CELL: i32 = 8
const WORLD_W: f64 = 128.0
const WORLD_H: f64 = 72.0
const NONE: f64 = 0.0
const FULL: f64 = 1.0
const HALF: f64 = 0.5
/** The top of row 3. */
const BAND: f64 = 24.0
/**
 * How far into its cell an edge starts: before the pixel's centre at 4.5 and
 * past two of its four samples, on the 1/16 pixel a rasterizer may round to.
 */
const EDGE: f64 = 4.4375
/** The side of the shadow map. */
const MAP_SIDE: i32 = 64
/** The floats of an instance: the centre, the two half sides, the colour and the depth. */
const INSTANCE_FLOATS: i32 = 8

// The slots of IDS: the targets, then the shaders.
const MAP: i32 = 0
const ONE: i32 = 1
const FOUR: i32 = 2
const CASTER: i32 = 3
const PLANE: i32 = 4
const FLAT_ONE: i32 = 5
const FLAT_FOUR: i32 = 6
const FLAT_WINDOW: i32 = 7
const GLASS: i32 = 8
const COPY: i32 = 9

/** What each vertex and instance attribute is, and how a quad is placed on a frame of 128 by 72. */
const QUAD_WGSL: string = `
struct Out {
  @builtin(position) at: vec4<f32>,
  @location(0) tint: vec4<f32>,
};
@vertex fn vs(@location(0) corner: vec2<f32>, @location(1) box: vec4<f32>, @location(2) paint: vec4<f32>) -> Out {
  var out: Out;
  let x = box.x + corner.x * box.z;
  let y = box.y - corner.y * box.w;
  out.at = vec4<f32>(x / 64.0 - 1.0, 1.0 - y / 36.0, paint.w, 1.0);
  out.tint = vec4<f32>(paint.xyz, 1.0);
  return out;
}
@fragment fn fs(in: Out) -> @location(0) vec4<f32> {
  return in.tint;
}
@fragment fn half(in: Out) -> @location(0) vec4<f32> {
  return vec4<f32>(in.tint.xyz, 0.5);
}
`

/** The plane, at a depth of 0.9 in the window and of 0.5 to the light, which looks straight down on it. */
const PLANE_WGSL: string = `
@group(0) @binding(8) var map: texture_depth_2d;
@group(0) @binding(9) var nearer: sampler_comparison;
@vertex fn vs(@builtin(vertex_index) i: u32) -> @builtin(position) vec4<f32> {
  let x = f32((i << 1u) & 2u);
  let y = f32(i & 2u);
  return vec4<f32>(x * 2.0 - 1.0, 1.0 - y * 2.0, 0.9, 1.0);
}
@fragment fn fs(@builtin(position) at: vec4<f32>) -> @location(0) vec4<f32> {
  if (at.y >= 24.0 && at.y < 32.0) {
    discard;
  }
  let lit = textureSampleCompareLevel(map, nearer, at.xy / vec2<f32>(128.0, 72.0), 0.5);
  return vec4<f32>(mix(vec3<f32>(0.02, 0.02, 0.1), vec3<f32>(0.7, 0.5, 0.2), lit), 1.0);
}
`

/** The cells of row 3 the ordinary targets hold: column 0 of the one at binding 1, 1 to 3 of the one at 2. */
const COPY_WGSL: string = `
@group(0) @binding(1) var one: texture_2d<f32>;
@group(0) @binding(2) var four: texture_2d<f32>;
@vertex fn vs(@builtin(vertex_index) i: u32) -> @builtin(position) vec4<f32> {
  let x = f32((i << 1u) & 2u);
  let y = f32(i & 2u);
  return vec4<f32>(x * 2.0 - 1.0, 1.0 - y * 2.0, 0.0, 1.0);
}
@fragment fn fs(@builtin(position) at: vec4<f32>) -> @location(0) vec4<f32> {
  if (at.y < 24.0 || at.y >= 32.0 || at.x >= 32.0) {
    discard;
  }
  if (at.x < 8.0) {
    return textureLoad(one, vec2<i32>(at.xy), 0);
  }
  return textureLoad(four, vec2<i32>(at.xy), 0);
}
`

/** The ids setup declares, at the slots named above. */
const IDS = new Int32Array(10)
/** The mesh, then the instances written this frame. */
const COUNTS = new Int32Array(2)
/** runApp's answer, then which window `runs` picked. */
const STATUS = new Int32Array(2)
/** Frames drawn, frames whose passes were not ready, and arena bytes left behind. */
const STATE = new Float64Array(3)
/** The arena's mark at the last frame. */
const MARK = new Float64Array(1)

/**
 * Picks the window the next `start` or `report` draws into.
 *
 * @param window 0 for 4 samples, a 32-bit depth and sprites on top, 1 for 1
 * sample, a 24-bit depth, an sRGB view and no sprites, or 2 for 0 with an
 * sRGB view
 */
export const runs = (window: i32): void => {
  STATUS[1] = window
}

const windowDepth = (): i32 => (STATUS[1] !== 1 ? GFX_FORMAT_DEPTH32F : GFX_FORMAT_DEPTH24)

/**
 * Declares one shader over QUAD_WGSL at `slot` of IDS.
 *
 * @param slot where its id goes
 * @param format its target's colour format
 * @param depthFormat its target's depth format
 * @param samples its target's samples
 */
const flat = (slot: i32, format: i32, depthFormat: i32, samples: i32): void => {
  const desc = new GfxShaderDesc(QUAD_WGSL)
  desc.vertexStride = 8
  desc.attribute(GFX_VERTEX_F32X2, 0, 0)
  desc.instanceStride = INSTANCE_FLOATS * 4
  desc.instanceAttribute(GFX_VERTEX_F32X4, 0, 1)
  desc.instanceAttribute(GFX_VERTEX_F32X4, 16, 2)
  desc.format = format
  desc.depthFormat = depthFormat
  desc.samples = samples
  if (depthFormat !== 0) {
    desc.depthCompare = GFX_COMPARE_LESS
    desc.depthWrite = true
  }
  if (slot === CASTER) {
    desc.fragment = ""
  }
  if (slot === GLASS) {
    desc.fragment = "half"
    desc.blend = GFX_BLEND_ALPHA
  }
  if (slot >= 0 && slot < IDS.length) {
    IDS[slot] = gfxShaderFrom(desc)
  }
}

/** Declares the shadow map, the two targets the edge is drawn into, the mesh and the shaders. */
export const shadowSetup = (): void => {
  const map = new GfxTargetDesc()
  map.width = MAP_SIDE
  map.height = MAP_SIDE
  map.format = GFX_FORMAT_NONE
  map.depthFormat = GFX_FORMAT_DEPTH32F
  map.sampled = true
  IDS[MAP] = gfxTargetWith(map)
  const one = new GfxTargetDesc()
  IDS[ONE] = gfxTargetWith(one)
  const four = new GfxTargetDesc()
  four.depthFormat = GFX_FORMAT_DEPTH24
  four.samples = 4
  IDS[FOUR] = gfxTargetWith(four)

  const quad: Float32Array = [-1.0, -1.0, 1.0, -1.0, 1.0, 1.0, -1.0, 1.0]
  COUNTS[0] = gfxMesh(quad, [0, 1, 2, 0, 2, 3])

  flat(CASTER, GFX_FORMAT_NONE, GFX_FORMAT_DEPTH32F, 1)
  flat(FLAT_ONE, GFX_FORMAT_SCENE, 0, 1)
  flat(FLAT_FOUR, GFX_FORMAT_SCENE, GFX_FORMAT_DEPTH24, 4)
  flat(FLAT_WINDOW, GFX_FORMAT_WINDOW, windowDepth(), 1)
  flat(GLASS, GFX_FORMAT_WINDOW, 0, 1)
  const plane = new GfxShaderDesc(PLANE_WGSL)
  plane.format = GFX_FORMAT_WINDOW
  plane.depthFormat = windowDepth()
  plane.depthCompare = GFX_COMPARE_LESS
  plane.depthWrite = true
  IDS[PLANE] = gfxShaderFrom(plane)
  IDS[COPY] = gfxShader(COPY_WGSL, GFX_FORMAT_WINDOW)
}

/**
 * Stages the two sprites that go on top, when the window has them, and
 * counts the frames whose passes were not ready and the arena bytes a frame
 * after the first left behind.
 *
 * @param alpha the frame's place between two ticks, which nothing here reads
 */
export const shadowDraw = (alpha: f64): void => {
  if (STATE[0] >= 1.0 && !gfxPassesReady()) {
    STATE[1] = STATE[1] + FULL
  }
  const before = Arena.mark()
  if (STATE[0] >= 2.0) {
    STATE[2] = STATE[2] + (toF64(before) - MARK[0])
  }
  MARK[0] = toF64(before)
  const batch = new SpriteBatch(new Camera2D(WORLD_W, WORLD_H))
  if (STATUS[1] !== 1) {
    batch.rect(80.0, BAND, 8.0, 8.0, HALF, HALF, HALF, FULL)
    batch.rect(88.0, BAND, 8.0, 8.0, NONE, NONE, FULL, HALF)
  }
  batch.end()
  STATE[0] = STATE[0] + FULL
}

/** Draws one quad from (x, y) to (x + w, y + h) at depth `z` with the shader at `slot`. */
const quad = (slot: i32, x: f64, y: f64, w: f64, h: f64, z: f64, r: f64, g: f64, b: f64): void => {
  const id: i32 = COUNTS[1]
  if (id < 0 || id > 1000) {
    return
  }
  const at: i32 = id * INSTANCE_FLOATS
  if (at + 7 >= toI32(GFX_MESH_INSTANCES.length) || slot < 0 || slot >= IDS.length) {
    return
  }
  GFX_MESH_INSTANCES[at] = toF32(x + w / 2.0)
  GFX_MESH_INSTANCES[at + 1] = toF32(y + h / 2.0)
  GFX_MESH_INSTANCES[at + 2] = toF32(w / 2.0)
  GFX_MESH_INSTANCES[at + 3] = toF32(h / 2.0)
  GFX_MESH_INSTANCES[at + 4] = toF32(r)
  GFX_MESH_INSTANCES[at + 5] = toF32(g)
  GFX_MESH_INSTANCES[at + 6] = toF32(b)
  GFX_MESH_INSTANCES[at + 7] = toF32(z)
  COUNTS[1] = id + 1
  gfxDrawMesh(IDS[slot], COUNTS[0], id, 1)
}

/** Fills the cell at `column` of row 3 at depth `z`. */
const cell = (slot: i32, column: i32, z: f64, r: f64, g: f64, b: f64): void => {
  quad(slot, toF64(column) * 8.0, BAND, 8.0, 8.0, z, r, g, b)
}

/** Fills the cell at `column` of row 3 from `EDGE` rightwards with white. */
const edge = (slot: i32, column: i32): void => {
  quad(slot, toF64(column) * 8.0 + EDGE, BAND, 8.0 - EDGE, 8.0, HALF, FULL, FULL, FULL)
}

/** Draws the three boxes into the map as the light sees them: the third is below the plane and shadows nothing. */
const casters = (): void => {
  gfxPass(IDS[MAP], GFX_LOAD_CLEAR, NONE, NONE, NONE, FULL)
  quad(CASTER, 20.0, 4.5, 44.0, 13.5, 0.3, NONE, NONE, NONE)
  quad(CASTER, 36.0, 40.5, 24.0, 18.0, 0.45, NONE, NONE, NONE)
  quad(CASTER, 84.0, 40.5, 24.0, 18.0, 0.55, NONE, NONE, NONE)
}

/**
 * Records the passes that draw the grid.
 *
 * @param alpha the frame's place between two ticks, which nothing here reads
 */
export const shadowPost = (alpha: f64): void => {
  COUNTS[1] = 0
  // `shadowDraw` has counted this frame already.
  if (STATE[0] <= 1.0) {
    casters()
  }
  gfxPass(IDS[ONE], GFX_LOAD_CLEAR, NONE, NONE, NONE, FULL)
  edge(FLAT_ONE, 0)
  gfxPass(IDS[FOUR], GFX_LOAD_CLEAR, NONE, NONE, NONE, FULL)
  edge(FLAT_FOUR, 1)
  cell(FLAT_FOUR, 2, 0.4, FULL, NONE, NONE)
  cell(FLAT_FOUR, 2, 0.6, NONE, FULL, NONE)

  gfxPass(GFX_TARGET_WINDOW, GFX_LOAD_CLEAR, NONE, NONE, NONE, FULL)
  gfxBindDepth(IDS[MAP])
  gfxDraw(IDS[PLANE], 3)
  gfxBindDepth(-1)
  edge(FLAT_WINDOW, 4)
  cell(FLAT_WINDOW, 5, HALF, HALF, HALF, HALF)
  cell(FLAT_WINDOW, 6, 0.4, FULL, NONE, NONE)
  cell(FLAT_WINDOW, 6, 0.6, NONE, FULL, NONE)
  cell(GLASS, 7, HALF, FULL, FULL, FULL)
  cell(FLAT_WINDOW, 9, 0.4, FULL, NONE, NONE)
  cell(FLAT_WINDOW, 11, 0.4, FULL, NONE, NONE)

  gfxPass(IDS[FOUR], GFX_LOAD_KEEP, NONE, NONE, NONE, FULL)
  cell(FLAT_FOUR, 3, 0.4, NONE, FULL, NONE)

  gfxPass(GFX_TARGET_WINDOW, GFX_LOAD_KEEP, NONE, NONE, NONE, FULL)
  gfxBind(1, IDS[ONE])
  gfxBind(2, IDS[FOUR])
  gfxDraw(IDS[COPY], 3)
  cell(FLAT_WINDOW, 8, HALF, NONE, NONE, FULL)
  cell(FLAT_WINDOW, 9, 0.6, NONE, FULL, NONE)
}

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

/**
 * The app for `frames` frames, its hooks set.
 *
 * @param frames how many frames an offscreen run draws
 * @returns the app, not yet run
 */
const appFor = (frames: i32): App => {
  const app = new App(shadowDraw)
  app.offscreen = true
  app.width = WIDTH
  app.height = HEIGHT
  app.frames = frames
  app.presentMode = GFX_PRESENT_FIFO
  app.windowDepth = windowDepth()
  app.windowSamples = STATUS[1] !== 1 ? 4 : 1
  app.windowSrgb = STATUS[1] !== 0
  app.setup = shadowSetup
  app.post = shadowPost
  return app
}

/**
 * Starts the app: in a page, which draws the frames itself.
 *
 * @returns what `runApp` answers
 */
export const shadowStart = (): i32 => runApp(appFor(3))

/** The frames, unready and leftover. */
export const shadowCounts = (): string =>
  `frames ${STATE[0]} unready ${STATE[1]} leftover ${STATE[2]}`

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
  const lines: string[] = [shadowCounts()]
  const pixels = app.pixels
  for (let row: i32 = 0; row < ROWS; row++) {
    const cells: string[] = []
    for (let column: i32 = 0; column < COLUMNS; column++) {
      cells.push(pixelAt(pixels, column * CELL + CELL / 2, row * CELL + CELL / 2))
    }
    lines.push(cells.join(" "))
  }
  return lines.join("\n")
}

/**
 * What the last `report`'s runApp answered.
 *
 * @returns runApp's status
 */
export const status = (): i32 => STATUS[0]
