// nish/gfx's render passes at a forced scale of 0.5, native only: what
// tests/gfx/checks/passes.js reads for the pass viewport, the uniform
// block's per-draw offset and gfxShaderError's answers.
//
// The post hook clears a scaled target to blue and draws red over all of
// it: the runner's viewport keeps the red to the target's top-left half of
// each side, the part the frame draws at, and the rest stays blue. A second
// pass into a fixed target of the window's size copies the whole scaled
// target into its own top-left half, which the upscale stretches over the
// window, so the frame shows both parts. Two more draws in that pass write
// two bands from two uniform blocks: green on the left, white on the right.
import { App, GFX_PRESENT_FIFO, frameScale, runApp } from "nish/gfx"
import { Camera2D, SpriteBatch } from "nish/gfx/sprite"
import {
  GFX_FORMAT_SCENE,
  GFX_LOAD_CLEAR,
  GFX_SHADER_UNDECLARED,
  gfxBind,
  gfxDraw,
  gfxPass,
  gfxPassPresent,
  gfxPassScale,
  gfxPassWidth,
  gfxPassHeight,
  gfxShader,
  gfxShaderError,
  gfxTarget,
  gfxTargetScaled,
  gfxUniform,
} from "nish/gfx/pass"

const WIDTH: i32 = 128
const HEIGHT: i32 = 72
const WORLD_W: f64 = 128.0
const WORLD_H: f64 = 72.0
const NONE: f64 = 0.0
const FULL: f64 = 1.0
const HALF_SCALE: f64 = 0.5
// The band rows, in the fixed target's pixels: the bottom of its top-left
// half, which the frame shows as its bottom two grid rows.
const BAND_TOP: f64 = 28.0
const BAND_BOTTOM: f64 = 36.0
// The bands' split, in the fixed target's pixels: a quarter of its width.
const BAND_SPLIT: f64 = 32.0
const BAND_RIGHT: f64 = 64.0
const ANYWHERE: f64 = 65536.0

// A full-screen triangle that writes the block's second vector where the
// pixel lies inside the rectangle its third vector holds (x0, x1, y0, y1).
const SOLID_WGSL: string = `
@group(0) @binding(4) var<uniform> u: array<vec4<f32>, 4>;
@vertex fn vs(@builtin(vertex_index) i: u32) -> @builtin(position) vec4<f32> {
  let x = f32((i << 1u) & 2u);
  let y = f32(i & 2u);
  return vec4<f32>(x * 2.0 - 1.0, 1.0 - y * 2.0, 0.0, 1.0);
}
@fragment fn fs(@builtin(position) p: vec4<f32>) -> @location(0) vec4<f32> {
  if (p.x < u[2].x || p.x >= u[2].y || p.y < u[2].z || p.y >= u[2].w) {
    discard;
  }
  return u[1];
}
`

// The scaled target, read whole with the nearest sampler into the part of
// the pass's target the frame draws: its size times the scale.
const COPY_WGSL: string = `
@group(0) @binding(1) var drawn: texture_2d<f32>;
@group(0) @binding(5) var nearest: sampler;
@group(0) @binding(4) var<uniform> u: array<vec4<f32>, 4>;
@vertex fn vs(@builtin(vertex_index) i: u32) -> @builtin(position) vec4<f32> {
  let x = f32((i << 1u) & 2u);
  let y = f32(i & 2u);
  return vec4<f32>(x * 2.0 - 1.0, 1.0 - y * 2.0, 0.0, 1.0);
}
@fragment fn fs(@builtin(position) p: vec4<f32>) -> @location(0) vec4<f32> {
  let uv = p.xy / (u[0].xy * u[0].z);
  return textureSample(drawn, nearest, uv);
}
`

// [0] the solid shader, [1] the copy, [2] the scaled target, [3] the fixed one.
const IDS = new Int32Array(4)
// [0] what `report`'s runApp answered.
const STATUS = new Int32Array(1)

/** Declares the two shaders and the two targets. */
export const setup = (): void => {
  IDS[0] = gfxShader(SOLID_WGSL, GFX_FORMAT_SCENE)
  IDS[1] = gfxShader(COPY_WGSL, GFX_FORMAT_SCENE)
  IDS[2] = gfxTargetScaled(1, GFX_FORMAT_SCENE)
  IDS[3] = gfxTarget(WIDTH, HEIGHT, GFX_FORMAT_SCENE)
}

/** Stages no sprites: a clear to black. */
export const draw = (alpha: f64): void => {
  const batch = new SpriteBatch(new Camera2D(WORLD_W, WORLD_H))
  batch.clear(NONE, NONE, NONE)
  batch.end()
}

/**
 * Sets the solid shader's colour and rectangle in the pending block.
 *
 * @param r the red channel
 * @param g the green channel
 * @param b the blue channel
 * @param x0 the rectangle's left edge
 * @param x1 its right edge
 * @param y0 its top edge
 * @param y1 its bottom edge
 */
const solid = (r: f64, g: f64, b: f64, x0: f64, x1: f64, y0: f64, y1: f64): void => {
  gfxUniform(4, r)
  gfxUniform(5, g)
  gfxUniform(6, b)
  gfxUniform(7, FULL)
  gfxUniform(8, x0)
  gfxUniform(9, x1)
  gfxUniform(10, y0)
  gfxUniform(11, y1)
}

/** Red over a blue clear in the scaled target, then the copy and the two bands, presented. */
export const post = (alpha: f64): void => {
  gfxPass(IDS[2], GFX_LOAD_CLEAR, NONE, NONE, FULL, FULL)
  solid(FULL, NONE, NONE, NONE, ANYWHERE, NONE, ANYWHERE)
  gfxDraw(IDS[0], 3)
  gfxPass(IDS[3], GFX_LOAD_CLEAR, NONE, NONE, NONE, FULL)
  gfxBind(1, IDS[2])
  gfxUniform(0, toF64(gfxPassWidth()))
  gfxUniform(1, toF64(gfxPassHeight()))
  gfxUniform(2, gfxPassScale())
  gfxDraw(IDS[1], 3)
  gfxBind(1, -1)
  solid(NONE, FULL, NONE, NONE, BAND_SPLIT, BAND_TOP, BAND_BOTTOM)
  gfxDraw(IDS[0], 3)
  solid(FULL, FULL, FULL, BAND_SPLIT, BAND_RIGHT, BAND_TOP, BAND_BOTTOM)
  gfxDraw(IDS[0], 3)
  gfxPassPresent(IDS[3])
}

/** `r,g,b` of the pixel at `x`, `y` of an RGBA frame `WIDTH` pixels wide. */
const pixelAt = (pixels: u8[], x: i32, y: i32): string => {
  const at: i32 = (y * WIDTH + x) * 4
  if (x < 0 || x >= WIDTH || y < 0 || y >= HEIGHT || at + 3 >= toI32(pixels.length)) {
    return "none"
  }
  return `${pixels[at]},${pixels[at + 1]},${pixels[at + 2]}`
}

/**
 * Runs 2 frames at a scale of 0.5 and prints the scale, gfxShaderError's
 * answers for an id below 0, one past the last and one never declared (1
 * each for `GFX_SHADER_UNDECLARED`) and for the two shaders that compiled
 * (1 each for ""), and five pixels: inside the drawn part, right of it,
 * below it, and the two bands.
 *
 * @returns runApp's status, or 0
 */
export const main = (): i32 => {
  const app = new App(draw)
  app.offscreen = true
  app.width = WIDTH
  app.height = HEIGHT
  app.frames = 2
  app.presentMode = GFX_PRESENT_FIFO
  app.dynamicResolution = true
  app.minScale = HALF_SCALE
  app.maxScale = HALF_SCALE
  app.setup = setup
  app.post = post
  STATUS[0] = runApp(app)
  if (STATUS[0] !== 0) {
    return STATUS[0]
  }
  const below = gfxShaderError(-1) === GFX_SHADER_UNDECLARED ? 1 : 0
  const past = gfxShaderError(16) === GFX_SHADER_UNDECLARED ? 1 : 0
  const undeclared = gfxShaderError(9) === GFX_SHADER_UNDECLARED ? 1 : 0
  const solidOk = gfxShaderError(IDS[0]).length === 0 ? 1 : 0
  const copyOk = gfxShaderError(IDS[1]).length === 0 ? 1 : 0
  const pixels = app.pixels
  console.log(`scale ${frameScale()}`)
  console.log(`errors ${below}${past}${undeclared} compiled ${solidOk}${copyOk}`)
  console.log(`inside ${pixelAt(pixels, 16, 16)}`)
  console.log(`right ${pixelAt(pixels, 100, 20)}`)
  console.log(`below ${pixelAt(pixels, 16, 44)}`)
  console.log(`left-band ${pixelAt(pixels, 20, 64)}`)
  console.log(`right-band ${pixelAt(pixels, 100, 64)}`)
  return 0
}
