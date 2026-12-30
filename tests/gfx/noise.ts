// The five functions of nish/gfx/noise beside the shader's of WGSL_NOISE, at
// 4,096 places each. A 128 by 160 target gives each function 32 rows, and a
// pixel holds the shader's answer there times 2^24 as a whole number, its high
// byte in red, then green, then blue: every bit of a hash, so a hash is
// compared for being the same. `counts` answers what the program makes of the
// same places, and tests/gfx/checks/noise.js matches the two.
//
// Every place is a number an f32 holds exactly. The hashes run out to nearly
// 2^24, and the octaves from 0 to 9, past both ends of what gfxFbm2 takes. A
// page runs this through nish/page/gfx; tests/gfx/noise-native.ts prints both
// sides natively.
import { App, GFX_PRESENT_FIFO, runApp } from "nish/gfx"
import { noise2, noise3, noiseFbm2, noiseHash2, noiseHash3 } from "nish/gfx/noise"
import {
  GFX_FORMAT_SCENE,
  GFX_LOAD_CLEAR,
  gfxDraw,
  gfxPass,
  gfxPassPresent,
  gfxPassesReady,
  gfxShader,
  gfxShaderError,
  gfxTargetScaled,
} from "nish/gfx/pass"
import { Camera2D, SpriteBatch } from "nish/gfx/sprite"
import { WGSL_NOISE } from "nish/gfx/wgsl"

const WIDTH: i32 = 128
const HEIGHT: i32 = 160
/** The rows each function has. */
const PART: i32 = 32
/** 2^24, what an answer is multiplied by. */
const STEPS: f64 = 16777216.0
const NONE: f64 = 0.0
const FULL: f64 = 1.0

/** The shader's side. `programAnswer` works out the same places. */
const SHADER: string = `
@vertex fn vs(@builtin(vertex_index) i: u32) -> @builtin(position) vec4<f32> {
  return vec4<f32>(f32(i32(i & 1u) * 4 - 1), f32(i32(i >> 1u) * 4 - 1), 0.0, 1.0);
}
fn answer(part: i32, col: f32, row: f32) -> f32 {
  let p = vec2<f32>((col - 64.0) * 0.28125, (row - 16.0) * 0.71875 + 0.125);
  switch (part) {
    case 0: { return gfxHash2(vec2<f32>((col - 64.0) * 262143.0, (row - 16.0) * 0.75)); }
    case 1: { return gfxHash3(vec3<f32>((col - 64.0) * 0.75, (row - 16.0) * 65535.5, (col * 3.0 + row - 200.0) * 1.25)); }
    case 2: { return gfxNoise2(p); }
    case 3: { return gfxNoise3(vec3<f32>(p, (col + row * 2.0 - 90.0) * 0.15625)); }
    default: { return gfxFbm2(p, i32(row) % 10); }
  }
}
@fragment fn fs(@builtin(position) at: vec4<f32>) -> @location(0) vec4<f32> {
  let row = i32(at.y);
  let v = answer(row / 32, floor(at.x), f32(row % 32));
  let n = min(u32(round(v * 16777216.0)), 16777215u);
  return vec4<f32>(f32(n >> 16u) / 255.0, f32((n >> 8u) & 255u) / 255.0, f32(n & 255u) / 255.0, 1.0);
}
`

/** [0] the target, [1] the shader. */
const IDS = new Int32Array(2)
/** [0] what `report`'s runApp answered. */
const STATUS = new Int32Array(1)
/** [0] the frames drawn, [1] the frames not ready. */
const STATE = new Float64Array(2)

/** Declares the target and the shader. */
export const setup = (): void => {
  IDS[0] = gfxTargetScaled(1, GFX_FORMAT_SCENE)
  IDS[1] = gfxShader(WGSL_NOISE + SHADER, GFX_FORMAT_SCENE)
}

/**
 * Stages a black scene. It first counts the last frame when its passes were
 * not drawn.
 *
 * @param alpha the frame's place between two ticks, which nothing here reads
 */
export const draw = (alpha: f64): void => {
  if (STATE[0] >= 1.0 && !gfxPassesReady()) {
    STATE[1] = STATE[1] + FULL
  }
  const batch = new SpriteBatch(new Camera2D(toF64(WIDTH), toF64(HEIGHT)))
  batch.clear(NONE, NONE, NONE)
  batch.end()
  STATE[0] = STATE[0] + FULL
}

/**
 * Draws every row and presents them.
 *
 * @param alpha the frame's place between two ticks, which nothing here reads
 */
export const post = (alpha: f64): void => {
  gfxPass(IDS[0], GFX_LOAD_CLEAR, NONE, NONE, NONE, FULL)
  gfxDraw(IDS[1], 3)
  gfxPassPresent(IDS[0])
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

/** What the program answers at one pixel of `part`'s rows, from 0 to 1. */
const programAnswer = (part: i32, col: f64, row: i32): f64 => {
  const down: f64 = toF64(row)
  const x: f64 = (col - 64.0) * 0.28125
  const y: f64 = (down - 16.0) * 0.71875 + 0.125
  if (part === 0) {
    return noiseHash2((col - 64.0) * 262143.0, (down - 16.0) * 0.75)
  }
  if (part === 1) {
    return noiseHash3((col - 64.0) * 0.75, (down - 16.0) * 65535.5, (col * 3.0 + down - 200.0) * 1.25)
  }
  if (part === 2) {
    return noise2(x, y)
  }
  if (part === 3) {
    return noise3(x, y, (col + down * 2.0 - 90.0) * 0.15625)
  }
  return noiseFbm2(x, y, row % 10)
}

/**
 * What a page reads once its frames are drawn: the shader's compile error, ""
 * for none, the frames and those not ready, then the program's own answers, a
 * line a row, each times 2^24.
 *
 * @returns the lines
 */
export const counts = (): string => {
  const lines: string[] = [`error "${gfxShaderError(IDS[1])}"`, `frames ${STATE[0]} unready ${STATE[1]}`]
  for (let y: i32 = 0; y < HEIGHT; y++) {
    const row: string[] = []
    for (let x: i32 = 0; x < WIDTH; x++) {
      const steps: f64 = Math.round(programAnswer(y / PART, toF64(x), y % PART) * STEPS)
      row.push(`${toI32(Math.min(steps, STEPS - 1.0))}`)
    }
    lines.push(row.join(" "))
  }
  return lines.join("\n")
}

/**
 * Runs the app offscreen for `frames` frames and answers `counts`, then the
 * shader's answers as the last frame holds them, a line a row.
 *
 * @param frames how many frames to draw
 * @returns the lines, or "" when runApp does not answer 0
 */
export const report = (frames: i32): string => {
  const app = appFor(frames)
  STATUS[0] = runApp(app)
  if (STATUS[0] !== 0) {
    return ""
  }
  const pixels = app.pixels
  const lines: string[] = [counts()]
  for (let y: i32 = 0; y < HEIGHT; y++) {
    const row: string[] = []
    for (let x: i32 = 0; x < WIDTH; x++) {
      const at: i32 = (y * WIDTH + x) * 4
      if (at + 2 < toI32(pixels.length)) {
        row.push(`${(toI32(pixels[at]) << 16) | (toI32(pixels[at + 1]) << 8) | toI32(pixels[at + 2])}`)
      }
    }
    lines.push(row.join(" "))
  }
  return lines.join("\n")
}

/**
 * What the last `report`'s runApp answered.
 *
 * @returns runApp's status
 */
export const status = (): i32 => STATUS[0]
