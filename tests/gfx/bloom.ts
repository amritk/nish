// nish/gfx/bloom drawn on a GPU (WP113 S6). The program draws up to two
// rectangles over a flat colour into a target of its own, blooms it, and
// writes the glow out as numbers: the frame's four quadrants hold the glow's
// red, green and blue, a pixel a texel, and black. A value `v` is written as
// `v / (1 + v)` in 16 bits, the high byte in the pixel's red and the low one in
// its green, so an 8-bit frame carries the half floats of the glow. At a scale
// below 1 the runner stretches the frame through a filter that mixes
// neighbours, so there the frame holds the glow's red alone, 2 by 2 pixels a
// texel, and the middle of each block reads back exactly.
//
// `CASE` says what is drawn, a number a slot; the names below give each. A page
// draws the one `startCase` sets, and tests/gfx/bloom-native.ts writes the slots
// its arguments give. tests/gfx/checks/bloom.js works out the same glow
// from the same numbers and compares every texel.
import { App, GFX_PRESENT_FIFO, runApp } from "nish/gfx"
import { gfxBloom, gfxBloomSetup } from "nish/gfx/bloom"
import { GFX_FRAMEBUFFER_RESIZE } from "nish/gfx/framebuffer"
import {
  GFX_BLEND_NONE,
  GFX_FORMAT_RGBA16F,
  GFX_FORMAT_RGBA8,
  GFX_FORMAT_RGBA8_SRGB,
  GFX_LOAD_CLEAR,
  gfxBind,
  gfxDraw,
  gfxPass,
  gfxPassPresent,
  gfxPassesReady,
  gfxShaderBlend,
  gfxTarget,
  gfxTargetScaled,
  gfxUniform,
} from "nish/gfx/pass"
import { Camera2D, SpriteBatch } from "nish/gfx/sprite"

const WIDTH_AT: i32 = 0
const HEIGHT_AT: i32 = 1
// The scale of dynamic resolution, held for the whole run; 1 is off.
const SCALE_AT: i32 = 2
const LEVELS_AT: i32 = 3
const THRESHOLD_AT: i32 = 4
// The source's format: 0 is RGBA16F, 1 is RGBA8 and 2 is RGBA8_SRGB.
const FORMAT_AT: i32 = 5
// The source's side, for a square of a fixed size; 0 is the scene's own size.
const SIDE_AT: i32 = 6
// The size the run asks for after its second frame; 0 asks for none.
const RESIZE_WIDTH_AT: i32 = 7
const RESIZE_HEIGHT_AT: i32 = 8
const FRAMES_AT: i32 = 9
// The colour the source is cleared to, which is all that an area dynamic
// resolution leaves undrawn shows.
const CLEAR_AT: i32 = 10
// The flat colour, then two rectangles: left, top, right, bottom, red, green, blue.
const FLAT_AT: i32 = 13
const RECTS_AT: i32 = 16
/** How many numbers a case is. */
export const CASE_NUMBERS: i32 = 30

/** What is drawn, laid out as the names above say. */
export const CASE = new Float64Array(CASE_NUMBERS)

const SOURCE_WGSL: string = `
@group(0) @binding(4) var<uniform> u: array<vec4<f32>, 8>;
@vertex fn vs(@builtin(vertex_index) i: u32) -> @builtin(position) vec4<f32> {
  let x = f32((i << 1u) & 2u);
  let y = f32(i & 2u);
  return vec4<f32>(x * 2.0 - 1.0, 1.0 - y * 2.0, 0.0, 1.0);
}
@fragment fn fs(@builtin(position) p: vec4<f32>) -> @location(0) vec4<f32> {
  if (p.x > u[1].x && p.y > u[1].y && p.x < u[1].z && p.y < u[1].w) {
    return vec4<f32>(u[2].rgb, 1.0);
  }
  if (p.x > u[3].x && p.y > u[3].y && p.x < u[3].z && p.y < u[3].w) {
    return vec4<f32>(u[4].rgb, 1.0);
  }
  return vec4<f32>(u[0].rgb, 1.0);
}
`

// It reads its texels by number, so nothing here filters.
const WRITE_WGSL: string = `
@group(0) @binding(1) var glow: texture_2d<f32>;
@group(0) @binding(4) var<uniform> u: array<vec4<f32>, 1>;
@vertex fn vs(@builtin(vertex_index) i: u32) -> @builtin(position) vec4<f32> {
  let x = f32((i << 1u) & 2u);
  let y = f32(i & 2u);
  return vec4<f32>(x * 2.0 - 1.0, 1.0 - y * 2.0, 0.0, 1.0);
}
@fragment fn fs(@builtin(position) p: vec4<f32>) -> @location(0) vec4<f32> {
  let size = vec2<i32>(textureDimensions(glow));
  let at = vec2<i32>(p.xy);
  let c = textureLoad(glow, at % size, 0).rgb;
  var v = 0.0;
  if (u[0].x > 0.0) {
    v = textureLoad(glow, at / 2, 0).r;
  } else if (at.x < size.x && at.y < size.y) {
    v = c.r;
  } else if (at.y < size.y) {
    v = c.g;
  } else if (at.x < size.x) {
    v = c.b;
  }
  let n = floor(v / (1.0 + v) * 65535.0 + 0.5);
  let high = floor(n / 256.0);
  return vec4<f32>(high / 255.0, (n - high * 256.0) / 255.0, 0.0, 1.0);
}
`

// [0] the source's shader, [1] the writer's, [2] the source, [3] the frame
// presented, [4] whether gfxBloomSetup answered true, [5] what the last
// gfxBloom answered, [6] runApp's status, [7] the buffers and [8] the textures
// the run made.
const IDS = new Int32Array(9)
// The frames drawn, and those whose passes were not ready.
const FRAMES = new Int32Array(2)

/** Sets the case a page draws: tests/gfx/checks/bloom.js has the same numbers, as its first case. */
export const startCase = (): void => {
  CASE[WIDTH_AT] = 128.0
  CASE[HEIGHT_AT] = 72.0
  CASE[SCALE_AT] = 1.0
  CASE[LEVELS_AT] = 5.0
  CASE[THRESHOLD_AT] = 1.0
  CASE[FRAMES_AT] = 3.0
  CASE[FLAT_AT] = 0.25
  CASE[FLAT_AT + 1] = 0.5
  CASE[FLAT_AT + 2] = 0.125
  CASE[RECTS_AT] = 40.0
  CASE[RECTS_AT + 1] = 20.0
  CASE[RECTS_AT + 2] = 48.0
  CASE[RECTS_AT + 3] = 26.0
  CASE[RECTS_AT + 4] = 12.0
  CASE[RECTS_AT + 5] = 6.0
  CASE[RECTS_AT + 6] = 1.0
  CASE[RECTS_AT + 7] = 100.0
  CASE[RECTS_AT + 8] = 60.0
  CASE[RECTS_AT + 9] = 128.0
  CASE[RECTS_AT + 10] = 72.0
  CASE[RECTS_AT + 11] = 0.5
  CASE[RECTS_AT + 12] = 2.0
  CASE[RECTS_AT + 13] = 8.0
}

/** Declares the source, the bloom and the frame presented. */
export const setup = (): void => {
  const asked: i32 = toI32(CASE[FORMAT_AT])
  const format: i32 =
    asked === 1 ? GFX_FORMAT_RGBA8 : asked === 2 ? GFX_FORMAT_RGBA8_SRGB : GFX_FORMAT_RGBA16F
  const side: i32 = toI32(CASE[SIDE_AT])
  IDS[0] = gfxShaderBlend(SOURCE_WGSL, format, GFX_BLEND_NONE)
  IDS[1] = gfxShaderBlend(WRITE_WGSL, GFX_FORMAT_RGBA8, GFX_BLEND_NONE)
  IDS[2] = side > 0 ? gfxTarget(side, side, format) : gfxTargetScaled(1, format)
  IDS[3] = gfxTargetScaled(1, GFX_FORMAT_RGBA8)
  IDS[4] = gfxBloomSetup(toI32(CASE[LEVELS_AT])) ? toI32(1) : toI32(0)
}

/** Stages a black scene, counts a frame that was not ready, and asks for the resize. */
export const draw = (alpha: f64): void => {
  if (FRAMES[0] > 0 && !gfxPassesReady()) {
    FRAMES[1] = 1
  }
  const drawn: i32 = FRAMES[0]
  if (drawn < 1000) {
    FRAMES[0] = drawn + 1
  }
  if (drawn === 1 && CASE[RESIZE_WIDTH_AT] > 0.0) {
    GFX_FRAMEBUFFER_RESIZE[0] = toI32(CASE[RESIZE_WIDTH_AT])
    GFX_FRAMEBUFFER_RESIZE[1] = toI32(CASE[RESIZE_HEIGHT_AT])
  }
  const batch = new SpriteBatch(new Camera2D(CASE[WIDTH_AT], CASE[HEIGHT_AT]))
  batch.clear(0.0, 0.0, 0.0)
  batch.end()
}

/** Draws the source, blooms it and writes the glow out. */
export const post = (alpha: f64): void => {
  gfxPass(IDS[2], GFX_LOAD_CLEAR, CASE[CLEAR_AT], CASE[CLEAR_AT + 1], CASE[CLEAR_AT + 2], 1.0)
  for (let i: i32 = 0; i < 3; i++) {
    gfxUniform(i, CASE[FLAT_AT + i])
  }
  for (let r: i32 = 0; r < 2; r++) {
    for (let i: i32 = 0; i < 7; i++) {
      gfxUniform(4 + r * 8 + i, CASE[RECTS_AT + r * 7 + i])
    }
  }
  gfxDraw(IDS[0], 3)
  const glow: i32 = gfxBloom(IDS[2], CASE[THRESHOLD_AT])
  IDS[5] = glow
  gfxPass(IDS[3], GFX_LOAD_CLEAR, 0.0, 0.0, 0.0, 1.0)
  gfxBind(1, glow)
  gfxUniform(0, CASE[SCALE_AT] < 1.0 ? 1.0 : 0.0)
  gfxDraw(IDS[1], 3)
  gfxPassPresent(IDS[3])
}

/** The app for `frames` frames, at the case's size and scale, its hooks set. */
const appFor = (frames: i32): App => {
  const app = new App(draw)
  app.offscreen = true
  app.width = toI32(CASE[WIDTH_AT])
  app.height = toI32(CASE[HEIGHT_AT])
  app.frames = frames
  app.presentMode = GFX_PRESENT_FIFO
  if (CASE[SCALE_AT] < 1.0) {
    app.dynamicResolution = true
    app.minScale = CASE[SCALE_AT]
    app.maxScale = CASE[SCALE_AT]
  }
  app.setup = setup
  app.post = post
  return app
}

/**
 * Starts the app: in a page, which draws the frames itself.
 *
 * @returns what `runApp` answers
 */
export const start = (): i32 => {
  startCase()
  return runApp(appFor(5))
}

/**
 * What the bloom answered, and the frames.
 *
 * @returns `setup S glow G frames N unready U`
 */
export const counts = (): string => `setup ${IDS[4]} glow ${IDS[5]} frames ${FRAMES[0]} unready ${FRAMES[1]}`

/**
 * Runs the case offscreen.
 *
 * @returns the last frame's pixels, four bytes each, or none when runApp does not answer 0
 */
export const report = (): u8[] => {
  FRAMES[0] = 0
  FRAMES[1] = 0
  const app = appFor(toI32(CASE[FRAMES_AT]))
  IDS[6] = runApp(app)
  IDS[7] = app.buffersCreated
  IDS[8] = app.texturesCreated
  return IDS[6] === 0 ? app.pixels : []
}

/**
 * What the last `report`'s runApp answered.
 *
 * @returns runApp's status
 */
export const status = (): i32 => IDS[6]

/**
 * What the last `report` made on the GPU.
 *
 * @returns `created B T`, its buffers and textures
 */
export const created = (): string => `created ${IDS[7]} ${IDS[8]}`
