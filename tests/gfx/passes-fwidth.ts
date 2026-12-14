// A pass shader that calls `fwidth` (gfx-neon-trails S1): a fragment
// shader's derivative builtins compile and draw on both backends. The
// shader draws a white vertical line down the middle of a 128 by 72 target,
// its edge a ramp `fwidth` of the distance wide, so the line is lit at its
// centre, dark away from it, and a quarter lit one pixel inside its edge:
// with a zero `fwidth` that pixel would be dark. `counts` answers the frames
// drawn; a page runs the game through nish/page/gfx and reads it, and
// tests/gfx/passes-fwidth-native.ts prints it natively with the last
// frame's line, for tests/gfx/checks/passes.js to read.
import { App, GFX_PRESENT_FIFO, runApp } from "nish/gfx"
import { Camera2D, SpriteBatch } from "nish/gfx/sprite"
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

const WIDTH: i32 = 128
const HEIGHT: i32 = 72
const WORLD_W: f64 = 128.0
const WORLD_H: f64 = 72.0
const NONE: f64 = 0.0
const FULL: f64 = 1.0
const CENTRE_Y: i32 = 36
// The line's centre, the pixel a quarter lit, and one far from the line.
const LINE_X: i32 = 64
const EDGE_X: i32 = 61
const FAR_X: i32 = 40
// A sampled channel above `BRIGHT` reads as lit, below `DARK` as off.
const BRIGHT: i32 = 200
const DARK: i32 = 50

// `v` is the distance from x 64 in units of 8 pixels, so `fwidth(v)` is
// 0.125. The line is lit to 0.25 - 0.125, and falls to dark at 0.25 + 0.125.
const LINE_WGSL: string = `
@vertex fn vs(@builtin(vertex_index) i: u32) -> @builtin(position) vec4<f32> {
  let x = f32((i << 1u) & 2u);
  let y = f32(i & 2u);
  return vec4<f32>(x * 2.0 - 1.0, 1.0 - y * 2.0, 0.0, 1.0);
}
@fragment fn fs(@builtin(position) p: vec4<f32>) -> @location(0) vec4<f32> {
  let v = (p.x - 64.0) / 8.0;
  let w = fwidth(v);
  let a = clamp((0.25 + w - abs(v)) / (2.0 * w), 0.0, 1.0);
  return vec4<f32>(a, a, a, 1.0);
}
`

// [0] the line's shader, [1] the target presented.
const IDS = new Int32Array(2)
// [0] what `report`'s runApp answered.
const STATUS = new Int32Array(1)
// [0] the frames drawn, [1] the frames not ready.
const STATE = new Float64Array(2)

/** Declares the shader and the target. */
export const setup = (): void => {
  IDS[0] = gfxShader(LINE_WGSL, GFX_FORMAT_SCENE)
  IDS[1] = gfxTargetScaled(1, GFX_FORMAT_SCENE)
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

/** Draws the line and presents it. */
export const post = (alpha: f64): void => {
  gfxPass(IDS[1], GFX_LOAD_CLEAR, NONE, NONE, NONE, FULL)
  gfxDraw(IDS[0], 3)
  gfxPassPresent(IDS[1])
}

/**
 * How lit the frame's pixel at `x` on the centre row is: "l" for lit, "d"
 * for dark, "m" for between the two, and "?" for a frame too small.
 */
const lit = (pixels: u8[], x: i32): string => {
  if (x < 0 || x >= WIDTH) {
    return "?"
  }
  const at: i32 = (CENTRE_Y * WIDTH + x) * 4
  if (at + 3 >= toI32(pixels.length)) {
    return "?"
  }
  const r: i32 = toI32(pixels[at])
  if (r > BRIGHT) {
    return "l"
  }
  return r < DARK ? "d" : "m"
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
 * The counts a page reads once its frames are drawn: the shader's compile
 * error, "" for none, then the frames and those not ready.
 */
export const counts = (): string =>
  `error "${gfxShaderError(IDS[0])}"\nframes ${STATE[0]} unready ${STATE[1]}`

/**
 * Runs the app offscreen for `frames` frames and answers the counts, then
 * the last frame's line: its centre, its edge and a pixel far from it.
 *
 * @param frames how many frames to draw
 * @returns the counts and the line, or "" when runApp does not answer 0
 */
export const report = (frames: i32): string => {
  const app = appFor(frames)
  STATUS[0] = runApp(app)
  if (STATUS[0] !== 0) {
    return ""
  }
  const pixels = app.pixels
  return `${counts()}\nline ${lit(pixels, LINE_X)}${lit(pixels, EDGE_X)}${lit(pixels, FAR_X)}`
}

/**
 * What the last `report`'s runApp answered.
 *
 * @returns runApp's status
 */
export const status = (): i32 => STATUS[0]
