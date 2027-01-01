// nish/gfx's depth states (WP111 S4): 32-bit reversed depth, depth-only
// draws and passes, and depth bias. Each cell of the 16 by 9 grid is a red
// quad, a green one or both, and its colour is which of them won. Where a
// cell has both, red is drawn first:
//
//   row 0  a 32-bit depth target cleared to 0, so nearer is greater: green
//          nearer, farther and equal under greater; equal and farther under
//          greater-equal; farther under always; equal and nearer under
//          equal; nearer without a depth write, then blue between the two;
//          a constant bias either way; a slope bias on a tilted quad and on
//          a flat one; green alone at the clear value under greater and
//          under greater-equal; green farther under less
//   row 1  a 24-bit target cleared to 0.5, drawn over row 0's by a shader
//          with no depth: green alone on each side of the clear value under
//          less; nearer, farther and equal under less; equal and farther
//          under less-equal; equal and nearer under equal; nearer and
//          farther under greater; a negative bias under less
//   row 2  a depth-only quad: green behind it, before it, over a red one it
//          covers, at its depth under equal, and at its depth under
//          greater-equal when it is biased and when it is not
//   rows 3 to 5  twelve overlapping tilted quads, drawn plainly
//   rows 6 to 8  the same quads as a depth pre-pass, then in a second pass
//          that keeps the target and draws under equal
//
// A target with no colour is drawn into first, which nothing reads: it shows
// that such a pass leaves the frame ready and raises no device error.
//
// `counts` answers what the loop left behind and `report` adds the grid. A
// page runs this through nish/page/gfx; tests/gfx/depth-native.ts prints
// `report`. The native reference is tests/gfx/grids/depth.txt, which
// tests/gfx/checks/depth.js holds both runs to.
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
  GFX_COMPARE_ALWAYS,
  GFX_COMPARE_EQUAL,
  GFX_COMPARE_GREATER,
  GFX_COMPARE_GREATER_EQUAL,
  GFX_COMPARE_LESS,
  GFX_COMPARE_LESS_EQUAL,
  GFX_FORMAT_DEPTH24,
  GFX_FORMAT_DEPTH32F,
  GFX_FORMAT_NONE,
  GFX_FORMAT_SCENE,
  GFX_LOAD_CLEAR,
  GFX_LOAD_KEEP,
  GfxTargetDesc,
  gfxBind,
  gfxDraw,
  gfxPass,
  gfxPassDepth,
  gfxPassesReady,
  gfxPassPresent,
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
/** A depth step far past either bias, and past a depth format's rounding. */
const STEP: f64 = 0.05
/** Red's depth in rows 0 and 2, and row 1's clear value. */
const MID: f64 = 0.5
/** Red's depth in row 1, which the clear value of 0.5 lets through under less. */
const LOW: f64 = 0.4
/** A tilted quad's change in depth from its centre to its side. */
const TILT: f64 = 0.2
/** A constant bias of about 6e-5 at 0.5: under STEP, over any rounding. */
const BIAS: i32 = 1024
const RED: i32 = 0
const GREEN: i32 = 1
const BLUE: i32 = 2
const QUADS: i32 = 12

/** An instance's floats: centre x and y, half side and depth, then colour and tilt. */
const INSTANCE_FLOATS: i32 = 8

// The slots of IDS: the targets, then a shader for each state a cell needs.
const DEEP: i32 = 0
const SHALLOW: i32 = 1
const BARE: i32 = 2
const GREATER: i32 = 3
const GREATER_EQUAL: i32 = 4
const EQUAL: i32 = 5
const ALWAYS: i32 = 6
const LESS_DEEP: i32 = 7
const NO_WRITE: i32 = 8
const BIASED: i32 = 9
const BIASED_BACK: i32 = 10
const SLOPED: i32 = 11
const DEPTH_ONLY: i32 = 12
const DEPTH_ONLY_BIASED: i32 = 13
const DEPTH_BARE: i32 = 14
const LESS: i32 = 15
const LESS_EQUAL: i32 = 16
const EQUAL_LOW: i32 = 17
const GREATER_LOW: i32 = 18
const BIASED_LOW: i32 = 19
const COPY: i32 = 20

/** What each vertex and instance attribute is, and the one place a quad's position is made. */
const QUAD_WGSL: string = `
struct Out {
  @invariant @builtin(position) at: vec4<f32>,
  @location(0) tint: vec3<f32>,
};
@vertex fn vs(@location(0) corner: vec2<f32>, @location(1) box: vec4<f32>, @location(2) paint: vec4<f32>) -> Out {
  var out: Out;
  let x = box.x + corner.x * box.z;
  let y = box.y - corner.y * box.z;
  out.at = vec4<f32>(x / 64.0 - 1.0, 1.0 - y / 36.0, box.w + corner.x * paint.w, 1.0);
  out.tint = paint.xyz;
  return out;
}
@fragment fn fs(in: Out) -> @location(0) vec4<f32> {
  return vec4<f32>(in.tint, 1.0);
}
`

/** Row 1 of the grid, copied from the target at binding 1. */
const COPY_WGSL: string = `
@group(0) @binding(1) var low: texture_2d<f32>;
@vertex fn vs(@builtin(vertex_index) i: u32) -> @builtin(position) vec4<f32> {
  let x = f32((i << 1u) & 2u);
  let y = f32(i & 2u);
  return vec4<f32>(x * 2.0 - 1.0, 1.0 - y * 2.0, 0.0, 1.0);
}
@fragment fn fs(@builtin(position) at: vec4<f32>) -> @location(0) vec4<f32> {
  if (at.y < 8.0 || at.y >= 16.0) {
    discard;
  }
  return textureLoad(low, vec2<i32>(at.xy), 0);
}
`

/** The ids setup declares, at the slots named above. */
const IDS = new Int32Array(21)
/** The mesh, then the instances written this frame. */
const COUNTS = new Int32Array(2)
/** runApp's answer. */
const STATUS = new Int32Array(1)
/** Frames drawn, frames whose passes were not ready, and arena bytes left behind. */
const STATE = new Float64Array(3)
/** The arena's mark at the last frame. */
const MARK = new Float64Array(1)

/**
 * Declares one shader over QUAD_WGSL at `slot` of IDS.
 *
 * @param slot where its id goes
 * @param depthFormat its target's depth format
 * @param compare the compare a fragment must pass
 * @param write whether one that does writes its depth
 * @param bias the constant bias
 * @param slope the bias a unit of slope
 */
const state = (slot: i32, depthFormat: i32, compare: i32, write: boolean, bias: i32, slope: f64): void => {
  const desc = new GfxShaderDesc(QUAD_WGSL)
  desc.vertexStride = 8
  desc.attribute(GFX_VERTEX_F32X2, 0, 0)
  desc.instanceStride = INSTANCE_FLOATS * 4
  desc.instanceAttribute(GFX_VERTEX_F32X4, 0, 1)
  desc.instanceAttribute(GFX_VERTEX_F32X4, 16, 2)
  desc.format = slot === DEPTH_BARE ? GFX_FORMAT_NONE : GFX_FORMAT_SCENE
  desc.depthFormat = depthFormat
  desc.depthCompare = compare
  desc.depthWrite = write
  desc.depthBias = bias
  desc.depthBiasSlope = slope
  if (slot === DEPTH_ONLY || slot === DEPTH_ONLY_BIASED || slot === DEPTH_BARE) {
    desc.fragment = ""
  }
  if (slot >= 0 && slot < IDS.length) {
    IDS[slot] = gfxShaderFrom(desc)
  }
}

/** Declares the three targets, the mesh and the shaders. */
export const setup = (): void => {
  const deep = new GfxTargetDesc()
  deep.width = WIDTH
  deep.height = HEIGHT
  deep.depthFormat = GFX_FORMAT_DEPTH32F
  IDS[DEEP] = gfxTargetWith(deep)
  const shallow = new GfxTargetDesc()
  shallow.depthFormat = GFX_FORMAT_DEPTH24
  IDS[SHALLOW] = gfxTargetWith(shallow)
  const bare = new GfxTargetDesc()
  bare.width = 32
  bare.height = 32
  bare.format = GFX_FORMAT_NONE
  bare.depthFormat = GFX_FORMAT_DEPTH32F
  IDS[BARE] = gfxTargetWith(bare)

  const quad: Float32Array = [-1.0, -1.0, 1.0, -1.0, 1.0, 1.0, -1.0, 1.0]
  COUNTS[0] = gfxMesh(quad, [0, 1, 2, 0, 2, 3])

  state(GREATER, GFX_FORMAT_DEPTH32F, GFX_COMPARE_GREATER, true, 0, NONE)
  state(GREATER_EQUAL, GFX_FORMAT_DEPTH32F, GFX_COMPARE_GREATER_EQUAL, true, 0, NONE)
  state(EQUAL, GFX_FORMAT_DEPTH32F, GFX_COMPARE_EQUAL, false, 0, NONE)
  state(ALWAYS, GFX_FORMAT_DEPTH32F, GFX_COMPARE_ALWAYS, true, 0, NONE)
  state(LESS_DEEP, GFX_FORMAT_DEPTH32F, GFX_COMPARE_LESS, true, 0, NONE)
  state(NO_WRITE, GFX_FORMAT_DEPTH32F, GFX_COMPARE_GREATER, false, 0, NONE)
  state(BIASED, GFX_FORMAT_DEPTH32F, GFX_COMPARE_GREATER, true, BIAS, NONE)
  state(BIASED_BACK, GFX_FORMAT_DEPTH32F, GFX_COMPARE_GREATER_EQUAL, true, -BIAS, NONE)
  state(SLOPED, GFX_FORMAT_DEPTH32F, GFX_COMPARE_GREATER, true, 0, FULL)
  state(DEPTH_ONLY, GFX_FORMAT_DEPTH32F, GFX_COMPARE_GREATER, true, 0, NONE)
  state(DEPTH_ONLY_BIASED, GFX_FORMAT_DEPTH32F, GFX_COMPARE_GREATER, true, BIAS, NONE)
  state(DEPTH_BARE, GFX_FORMAT_DEPTH32F, GFX_COMPARE_GREATER, true, 0, NONE)
  state(LESS, GFX_FORMAT_DEPTH24, GFX_COMPARE_LESS, true, 0, NONE)
  state(LESS_EQUAL, GFX_FORMAT_DEPTH24, GFX_COMPARE_LESS_EQUAL, true, 0, NONE)
  state(EQUAL_LOW, GFX_FORMAT_DEPTH24, GFX_COMPARE_EQUAL, false, 0, NONE)
  state(GREATER_LOW, GFX_FORMAT_DEPTH24, GFX_COMPARE_GREATER, true, 0, NONE)
  state(BIASED_LOW, GFX_FORMAT_DEPTH24, GFX_COMPARE_LESS, true, -BIAS, NONE)
  IDS[COPY] = gfxShader(COPY_WGSL, GFX_FORMAT_SCENE)
}

/**
 * Clears the scene, and counts the frames whose passes were not ready and
 * the arena bytes a frame after the first left behind.
 *
 * @param alpha the frame's place between two ticks, which nothing here reads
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
  const batch = new SpriteBatch(new Camera2D(WORLD_W, WORLD_H))
  batch.clear(NONE, NONE, NONE)
  batch.end()
  STATE[0] = STATE[0] + FULL
}

/** Writes the frame's next instance. */
const put = (x: f64, y: f64, half: f64, z: f64, tilt: f64, r: f64, g: f64, b: f64): void => {
  const id: i32 = COUNTS[1]
  if (id < 0 || id > 1000) {
    return
  }
  const at: i32 = id * INSTANCE_FLOATS
  if (at + 7 >= toI32(GFX_MESH_INSTANCES.length)) {
    return
  }
  GFX_MESH_INSTANCES[at] = toF32(x)
  GFX_MESH_INSTANCES[at + 1] = toF32(y)
  GFX_MESH_INSTANCES[at + 2] = toF32(half)
  GFX_MESH_INSTANCES[at + 3] = toF32(z)
  GFX_MESH_INSTANCES[at + 4] = toF32(r)
  GFX_MESH_INSTANCES[at + 5] = toF32(g)
  GFX_MESH_INSTANCES[at + 6] = toF32(b)
  GFX_MESH_INSTANCES[at + 7] = toF32(tilt)
  COUNTS[1] = id + 1
}

/** Draws `count` instances from `first` as one draw with the shader at `slot`. */
const drawFrom = (slot: i32, first: i32, count: i32): void => {
  if (slot >= 0 && slot < IDS.length) {
    gfxDrawMesh(IDS[slot], COUNTS[0], first, count)
  }
}

/** Writes one instance and draws it with the shader at `slot`. */
const quad = (slot: i32, x: f64, y: f64, half: f64, z: f64, tilt: f64, r: f64, g: f64, b: f64): void => {
  const first: i32 = COUNTS[1]
  put(x, y, half, z, tilt, r, g, b)
  drawFrom(slot, first, 1)
}

/** Fills one cell of the grid with a flat quad of one of the three colours. */
const cell = (slot: i32, column: i32, row: i32, z: f64, colour: i32): void => {
  const r: f64 = colour === RED ? FULL : NONE
  const g: f64 = colour === GREEN ? FULL : NONE
  const b: f64 = colour === BLUE ? FULL : NONE
  quad(slot, toF64(column) * 8.0 + 4.0, toF64(row) * 8.0 + 4.0, 4.0, z, NONE, r, g, b)
}

/**
 * Fills a run of a row's cells with red in one draw: a frame has 64 draws,
 * and a red quad under each cell's own would take half of them.
 */
const reds = (slot: i32, from: i32, cells: i32, row: i32, z: f64): void => {
  const first: i32 = COUNTS[1]
  for (let i: i32 = 0; i < cells; i++) {
    put((toF64(from) + toF64(i)) * 8.0 + 4.0, toF64(row) * 8.0 + 4.0, 4.0, z, NONE, FULL, NONE, NONE)
  }
  drawFrom(slot, first, cells)
}

/** Row 0: the compares, the write, the biases and the clear value of the 32-bit target. */
const reversed = (): void => {
  reds(GREATER, 0, 11, 0, MID)
  reds(GREATER, 12, 1, 0, MID)
  reds(GREATER, 15, 1, 0, MID)
  cell(GREATER, 0, 0, MID + STEP, GREEN)
  cell(GREATER, 1, 0, MID - STEP, GREEN)
  cell(GREATER, 2, 0, MID, GREEN)
  cell(GREATER_EQUAL, 3, 0, MID, GREEN)
  cell(GREATER_EQUAL, 4, 0, MID - STEP, GREEN)
  cell(ALWAYS, 5, 0, MID - STEP, GREEN)
  cell(EQUAL, 6, 0, MID, GREEN)
  cell(EQUAL, 7, 0, MID + STEP, GREEN)
  cell(NO_WRITE, 8, 0, MID + STEP + STEP, GREEN)
  cell(GREATER, 8, 0, MID + STEP, BLUE)
  cell(BIASED, 9, 0, MID, GREEN)
  cell(BIASED_BACK, 10, 0, MID, GREEN)
  quad(GREATER, 92.0, 4.0, 4.0, MID, TILT, FULL, NONE, NONE)
  quad(SLOPED, 92.0, 4.0, 4.0, MID, TILT, NONE, FULL, NONE)
  cell(SLOPED, 12, 0, MID, GREEN)
  cell(GREATER, 13, 0, NONE, GREEN)
  cell(GREATER_EQUAL, 14, 0, NONE, GREEN)
  cell(LESS_DEEP, 15, 0, MID - STEP, GREEN)
}

/** Row 1: the compares, the bias and the clear value of the 24-bit target. */
const forward = (): void => {
  cell(LESS, 0, 1, MID - STEP, GREEN)
  cell(LESS, 1, 1, MID + STEP, GREEN)
  reds(LESS, 2, 10, 1, LOW)
  cell(LESS, 2, 1, LOW - STEP, GREEN)
  cell(LESS, 3, 1, LOW + STEP, GREEN)
  cell(LESS, 4, 1, LOW, GREEN)
  cell(LESS_EQUAL, 5, 1, LOW, GREEN)
  cell(LESS_EQUAL, 6, 1, LOW + STEP, GREEN)
  cell(EQUAL_LOW, 7, 1, LOW, GREEN)
  cell(EQUAL_LOW, 8, 1, LOW - STEP, GREEN)
  cell(GREATER_LOW, 9, 1, LOW + STEP, GREEN)
  cell(GREATER_LOW, 10, 1, LOW - STEP, GREEN)
  cell(BIASED_LOW, 11, 1, LOW, GREEN)
}

/** Row 2: what a depth-only quad hides, and what it leaves alone. */
const hidden = (): void => {
  cell(DEPTH_ONLY, 0, 2, MID, BLUE)
  cell(GREATER, 0, 2, MID - STEP, GREEN)
  cell(DEPTH_ONLY, 1, 2, MID, BLUE)
  cell(GREATER, 1, 2, MID + STEP, GREEN)
  cell(GREATER, 2, 2, MID - STEP, RED)
  cell(DEPTH_ONLY, 2, 2, MID + STEP, BLUE)
  cell(GREATER, 2, 2, MID, GREEN)
  cell(DEPTH_ONLY, 3, 2, MID, BLUE)
  cell(EQUAL, 3, 2, MID, GREEN)
  cell(DEPTH_ONLY_BIASED, 4, 2, MID, BLUE)
  cell(GREATER_EQUAL, 4, 2, MID, GREEN)
  cell(DEPTH_ONLY, 5, 2, MID, BLUE)
  cell(GREATER_EQUAL, 5, 2, MID, GREEN)
}

/** Twelve overlapping quads in the 24-pixel band whose top is `top`, in no order of depth. */
const scene = (slot: i32, top: f64): void => {
  const first: i32 = COUNTS[1]
  for (let i: i32 = 0; i < QUADS; i++) {
    const x: f64 = 8.0 + toF64((i * 29) % 113)
    const y: f64 = top + 9.0 + toF64(i % 3) * 3.0
    const half: f64 = 9.0
    const z: f64 = 0.25 + toF64((i * 5) % 12) * 0.04
    const tilt: f64 = i % 2 === 0 ? TILT : -TILT
    put(x, y, half, z, tilt, toF64(1 + (i % 2)) / 2.0, toF64(i % 3) / 2.0, toF64(i % 5) / 4.0)
  }
  drawFrom(slot, first, QUADS)
}

/**
 * Records the passes that draw the grid.
 *
 * @param alpha the frame's place between two ticks, which nothing here reads
 */
export const post = (alpha: f64): void => {
  COUNTS[1] = 0
  gfxPass(IDS[BARE], GFX_LOAD_CLEAR, NONE, NONE, NONE, FULL)
  gfxPassDepth(NONE)
  cell(DEPTH_BARE, 0, 0, MID, RED)

  gfxPass(IDS[SHALLOW], GFX_LOAD_CLEAR, NONE, NONE, NONE, FULL)
  gfxPassDepth(MID)
  forward()

  gfxPass(IDS[DEEP], GFX_LOAD_CLEAR, NONE, NONE, NONE, FULL)
  gfxPassDepth(NONE)
  reversed()
  hidden()
  gfxBind(1, IDS[SHALLOW])
  gfxDraw(IDS[COPY], 3)
  gfxBind(1, -1)
  scene(GREATER, 24.0)
  scene(DEPTH_ONLY, 48.0)

  gfxPass(IDS[DEEP], GFX_LOAD_KEEP, NONE, NONE, NONE, FULL)
  scene(EQUAL, 48.0)
  gfxPassPresent(IDS[DEEP])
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

/** The frames, unready and leftover. */
export const counts = (): string =>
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
  const lines: string[] = [counts()]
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
