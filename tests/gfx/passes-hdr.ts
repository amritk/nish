// nish/gfx/pass's float targets and depth (gfx-neon-trails S1). A 2 by 1
// GFX_FORMAT_RGBA16F target is drawn 0.0 on its left texel and 8.0 on its
// right; a second is cleared to 0.0 and drawn 3.0 twice by an additive
// shader. A resolve shader reads both and writes a verdict a column: green
// when the value it read is the one expected, red when it is not. A third
// target, with depth, takes five columns of depth draws, each ending green
// only when depth is tested, written, cleared and kept as declared. The resolve
// copies those columns as they are. The columns, 16 pixels each from the
// left:
//
//   0  the right texel reads 8.0: a value above 1.0 survives the target
//   1  the linear sampler reads 4.0 midway between the texels
//   2  the additive target reads 6.0
//   3  a far fragment drawn after a near one loses
//   4  a fragment drawn by a shader that tests and does not write leaves
//      depth as it was: a farther one drawn after it still wins
//   5  a depth-off shader draws over a near fragment, and writes no depth:
//      a fragment between the two, drawn after, still loses to the near one
//   6  a fragment farther than the first frame's wins on every frame
//      after: GFX_LOAD_CLEAR clears depth to far
//   7  a far fragment drawn by a second pass, which opens the target with
//      GFX_LOAD_KEEP, loses to the near one the first pass drew: the pass
//      keeps the depth with the colour
//
// Frame 1 also records a depth shader's draw into a target with no depth,
// which is refused, so that frame is not ready. `counts` answers the
// refusals; a page runs the game through nish/page/gfx and reads it, and
// tests/gfx/passes-hdr-native.ts prints it natively with the last frame's
// columns, for tests/gfx/checks/passes.js to read.
import { App, GFX_PRESENT_FIFO, runApp } from "nish/gfx"
import { Camera2D, SpriteBatch } from "nish/gfx/sprite"
import {
  GFX_BLEND_ADD,
  GFX_BLEND_NONE,
  GFX_DEPTH_OFF,
  GFX_DEPTH_TEST,
  GFX_DEPTH_TEST_WRITE,
  GFX_FORMAT_RGBA16F,
  GFX_FORMAT_SCENE,
  GFX_LOAD_CLEAR,
  GFX_LOAD_KEEP,
  gfxBind,
  gfxDraw,
  gfxPass,
  gfxPassPresent,
  gfxPassesReady,
  gfxShaderBlend,
  gfxShaderDepth,
  gfxTarget,
  gfxTargetScaled,
  gfxTargetScaledDepth,
  gfxUniform,
} from "nish/gfx/pass"

const WIDTH: i32 = 128
const HEIGHT: i32 = 72
const WORLD_W: f64 = 128.0
const WORLD_H: f64 = 72.0
const NONE: f64 = 0.0
const FULL: f64 = 1.0
const COLUMN: f64 = 16.0
const COLUMNS: i32 = 8
const CENTRE_Y: i32 = 36
// A sampled channel above `BRIGHT` reads as lit, below `DARK` as off.
const BRIGHT: i32 = 200
const DARK: i32 = 50
// The frame that records the refused draw.
const REFUSED_FRAME: f64 = 1.0

// 0.0 on the left texel of a 2 by 1 target and 8.0 on the right.
const SPLIT_WGSL: string = `
@vertex fn vs(@builtin(vertex_index) i: u32) -> @builtin(position) vec4<f32> {
  let x = f32((i << 1u) & 2u);
  let y = f32(i & 2u);
  return vec4<f32>(x * 2.0 - 1.0, 1.0 - y * 2.0, 0.0, 1.0);
}
@fragment fn fs(@builtin(position) p: vec4<f32>) -> @location(0) vec4<f32> {
  if (p.x < 1.0) {
    return vec4<f32>(0.0, 0.0, 0.0, 1.0);
  }
  return vec4<f32>(8.0, 8.0, 8.0, 1.0);
}
`

// 3.0 everywhere.
const THREE_WGSL: string = `
@vertex fn vs(@builtin(vertex_index) i: u32) -> @builtin(position) vec4<f32> {
  let x = f32((i << 1u) & 2u);
  let y = f32(i & 2u);
  return vec4<f32>(x * 2.0 - 1.0, 1.0 - y * 2.0, 0.0, 1.0);
}
@fragment fn fs(@builtin(position) p: vec4<f32>) -> @location(0) vec4<f32> {
  return vec4<f32>(3.0, 3.0, 3.0, 1.0);
}
`

// The colour u[1] at depth u[0].x, in the pixels from u[0].y to u[0].z.
const DEPTH_WGSL: string = `
@group(0) @binding(4) var<uniform> u: array<vec4<f32>, 4>;
@vertex fn vs(@builtin(vertex_index) i: u32) -> @builtin(position) vec4<f32> {
  let x = f32((i << 1u) & 2u);
  let y = f32(i & 2u);
  return vec4<f32>(x * 2.0 - 1.0, 1.0 - y * 2.0, u[0].x, 1.0);
}
@fragment fn fs(@builtin(position) p: vec4<f32>) -> @location(0) vec4<f32> {
  if (p.x < u[0].y || p.x >= u[0].z) {
    discard;
  }
  return u[1];
}
`

// The verdicts of columns 0 to 2, and the depth target's pixels after them.
const RESOLVE_WGSL: string = `
@group(0) @binding(0) var linear: sampler;
@group(0) @binding(1) var split: texture_2d<f32>;
@group(0) @binding(2) var sum: texture_2d<f32>;
@group(0) @binding(3) var deep: texture_2d<f32>;
@vertex fn vs(@builtin(vertex_index) i: u32) -> @builtin(position) vec4<f32> {
  let x = f32((i << 1u) & 2u);
  let y = f32(i & 2u);
  return vec4<f32>(x * 2.0 - 1.0, 1.0 - y * 2.0, 0.0, 1.0);
}
fn verdict(v: f32, want: f32) -> vec4<f32> {
  if (v > want - 0.5 && v < want + 0.5) {
    return vec4<f32>(0.0, 1.0, 0.0, 1.0);
  }
  return vec4<f32>(1.0, 0.0, 0.0, 1.0);
}
@fragment fn fs(@builtin(position) p: vec4<f32>) -> @location(0) vec4<f32> {
  let right = textureSampleLevel(split, linear, vec2<f32>(0.75, 0.5), 0.0).r;
  let middle = textureSampleLevel(split, linear, vec2<f32>(0.5, 0.5), 0.0).r;
  let added = textureLoad(sum, vec2<i32>(1, 0), 0).r;
  if (p.x < 16.0) {
    return verdict(right, 8.0);
  }
  if (p.x < 32.0) {
    return verdict(middle, 4.0);
  }
  if (p.x < 48.0) {
    return verdict(added, 6.0);
  }
  return textureLoad(deep, vec2<i32>(p.xy), 0);
}
`

// Shaders: [0] the split, [1] the additive 3.0, [2] depth off, [3] depth
// test, [4] depth test and write, [5] the resolve, [6] what gfxShaderDepth
// answers an unknown depth mode. Targets: [7] the split's, [8] the sum's,
// [9] the one with depth, [10] the one presented, which has none.
const IDS = new Int32Array(11)
// [0] what `report`'s runApp answered.
const STATUS = new Int32Array(1)
// [0] the frames drawn, [1] the frames not ready, [2] the draws of a depth
// shader into the target with no depth that were recorded, [3] those refused.
const STATE = new Float64Array(4)

/** Declares the shaders and the targets. */
export const setup = (): void => {
  IDS[0] = gfxShaderBlend(SPLIT_WGSL, GFX_FORMAT_RGBA16F, GFX_BLEND_NONE)
  IDS[1] = gfxShaderBlend(THREE_WGSL, GFX_FORMAT_RGBA16F, GFX_BLEND_ADD)
  IDS[2] = gfxShaderDepth(DEPTH_WGSL, GFX_FORMAT_SCENE, GFX_BLEND_NONE, GFX_DEPTH_OFF)
  IDS[3] = gfxShaderDepth(DEPTH_WGSL, GFX_FORMAT_SCENE, GFX_BLEND_NONE, GFX_DEPTH_TEST)
  IDS[4] = gfxShaderDepth(DEPTH_WGSL, GFX_FORMAT_SCENE, GFX_BLEND_NONE, GFX_DEPTH_TEST_WRITE)
  IDS[5] = gfxShaderBlend(RESOLVE_WGSL, GFX_FORMAT_SCENE, GFX_BLEND_NONE)
  IDS[6] = gfxShaderDepth(DEPTH_WGSL, GFX_FORMAT_SCENE, GFX_BLEND_NONE, 3)
  IDS[7] = gfxTarget(2, 1, GFX_FORMAT_RGBA16F)
  IDS[8] = gfxTarget(2, 1, GFX_FORMAT_RGBA16F)
  IDS[9] = gfxTargetScaledDepth(1, GFX_FORMAT_SCENE)
  IDS[10] = gfxTargetScaled(1, GFX_FORMAT_SCENE)
}

/**
 * Stages a black scene. It first counts the last frame when its passes
 * were not drawn.
 */
export const draw = (alpha: f64): void => {
  if (STATE[0] >= 1.0 && !gfxPassesReady()) {
    STATE[1] = STATE[1] + FULL
  }
  const batch = new SpriteBatch(new Camera2D(WORLD_W, WORLD_H))
  batch.clear(NONE, NONE, NONE)
  batch.end()
  STATE[0] = STATE[0] + FULL
}

/**
 * Records one draw of `shader` at depth `z` over column `at`, in the colour
 * `r`, `g`, `b`, and answers what gfxDraw answered.
 */
const column = (shader: i32, at: i32, z: f64, r: f64, g: f64, b: f64): boolean => {
  gfxUniform(0, z)
  gfxUniform(1, COLUMN * toF64(at))
  gfxUniform(2, COLUMN * toF64(at + 1))
  gfxUniform(4, r)
  gfxUniform(5, g)
  gfxUniform(6, b)
  gfxUniform(7, FULL)
  return gfxDraw(shader, 3)
}

/** Draws the float targets and the depth columns, resolves and presents them. */
export const post = (alpha: f64): void => {
  const frame: f64 = STATE[0] - FULL
  gfxPass(IDS[7], GFX_LOAD_CLEAR, NONE, NONE, NONE, FULL)
  gfxDraw(IDS[0], 3)
  gfxPass(IDS[8], GFX_LOAD_CLEAR, NONE, NONE, NONE, FULL)
  gfxDraw(IDS[1], 3)
  gfxDraw(IDS[1], 3)
  gfxPass(IDS[9], GFX_LOAD_CLEAR, NONE, NONE, NONE, FULL)
  column(IDS[4], 3, 0.25, NONE, FULL, NONE)
  column(IDS[4], 3, 0.75, FULL, NONE, NONE)
  column(IDS[3], 4, 0.25, FULL, NONE, NONE)
  column(IDS[4], 4, 0.75, NONE, FULL, NONE)
  column(IDS[4], 5, 0.25, FULL, NONE, NONE)
  column(IDS[2], 5, 0.9, NONE, FULL, NONE)
  column(IDS[3], 5, 0.5, NONE, NONE, FULL)
  column(IDS[4], 6, frame < FULL ? 0.2 : 0.6, NONE, FULL, NONE)
  column(IDS[4], 7, 0.25, NONE, FULL, NONE)
  gfxPass(IDS[9], GFX_LOAD_KEEP, NONE, NONE, NONE, FULL)
  column(IDS[4], 7, 0.75, FULL, NONE, NONE)
  gfxPass(IDS[10], GFX_LOAD_CLEAR, NONE, NONE, NONE, FULL)
  gfxBind(1, IDS[7])
  gfxBind(2, IDS[8])
  gfxBind(3, IDS[9])
  gfxDraw(IDS[5], 3)
  if (frame === REFUSED_FRAME) {
    STATE[2] = STATE[2] + FULL
    if (!column(IDS[3], 0, 0.5, FULL, NONE, NONE)) {
      STATE[3] = STATE[3] + FULL
    }
  }
  gfxPassPresent(IDS[10])
}

/**
 * The columns the frame shows, a letter each: "g" for green, "r" for red,
 * "b" for blue, "k" for black, and "?" for any other colour or a frame too
 * small.
 */
const columns = (pixels: u8[]): string => {
  let out = ""
  for (let k: i32 = 0; k < COLUMNS; k++) {
    const x: i32 = 8 + 16 * k
    const at: i32 = (CENTRE_Y * WIDTH + x) * 4
    if (at + 3 >= toI32(pixels.length)) {
      return "????????"
    }
    const r: i32 = toI32(pixels[at])
    const g: i32 = toI32(pixels[at + 1])
    const b: i32 = toI32(pixels[at + 2])
    if (r < DARK && g > BRIGHT && b < DARK) {
      out = `${out}g`
    } else if (r > BRIGHT && g < DARK && b < DARK) {
      out = `${out}r`
    } else if (r < DARK && g < DARK && b > BRIGHT) {
      out = `${out}b`
    } else if (r < DARK && g < DARK && b < DARK) {
      out = `${out}k`
    } else {
      out = `${out}?`
    }
  }
  return out
}

/**
 * The app for `frames` frames, its hooks set: what `report` runs, and, with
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
export const start = (): i32 => runApp(appFor(5))

/**
 * The counts a page reads once its frames are drawn: the depth draws into a
 * target with no depth recorded and refused and what an unknown depth mode
 * was answered, then the frames and those not ready.
 */
export const counts = (): string =>
  `depthless ${STATE[2]} refused ${STATE[3]} unknown ${IDS[6]}\nframes ${STATE[0]} unready ${STATE[1]}`

/**
 * Runs the app offscreen for `frames` frames and answers the counts, then
 * the last frame's columns.
 *
 * @param frames how many frames to draw
 * @returns the counts and the columns, or "" when runApp does not answer 0
 */
export const report = (frames: i32): string => {
  const app = appFor(frames)
  STATUS[0] = runApp(app)
  if (STATUS[0] !== 0) {
    return ""
  }
  return `${counts()}\ncolumns ${columns(app.pixels)}`
}

/**
 * What the last `report`'s runApp answered.
 *
 * @returns runApp's status
 */
export const status = (): i32 => STATUS[0]
