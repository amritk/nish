// nish/gfx at its per-frame caps exactly (WP89 S12b): a frame that records
// `GFX_MAX_COMMANDS` commands, `GFX_MAX_DRAWS` of them draws, must be drawn.
// Each frame's post hook clears one target 1,535 times, then opens a pass into
// another and draws a full-screen fill into it 512 times, 1,536 passes and 512
// draws, and presents that target. The first 511 draws fill red, the 512th
// green, through the uniform block, so only the last uniform slot's floats
// make the frame green: a replay that refuses a frame at the cap, or a
// uniform buffer one slot short, leaves it another colour. `counts` answers
// what the hooks recorded and the frames not ready. A page runs it through
// nish/page/gfx and reads `counts`; tests/gfx/passes-full-native.ts prints
// it natively with the last frame's colour, for tests/gfx/checks/passes.js
// to read.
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
  gfxTargetScaled,
  gfxUniform,
} from "nish/gfx/pass"

const WIDTH: i32 = 64
const HEIGHT: i32 = 36
const WORLD_W: f64 = 64.0
const WORLD_H: f64 = 36.0
const NONE: f64 = 0.0
const FULL: f64 = 1.0
// The caps, spelled here rather than imported, so a cap that moves fails a
// check instead of moving the test with it: `GFX_MAX_COMMANDS` and
// `GFX_MAX_DRAWS`.
const COMMANDS: i32 = 2048
const DRAWS: i32 = 512
// A sampled channel above `BRIGHT` reads as lit, below `DARK` as off.
const BRIGHT: i32 = 200
const DARK: i32 = 50

// A full-screen triangle in the uniform block's second vector.
const FILL_WGSL: string = `
@group(0) @binding(4) var<uniform> u: array<vec4<f32>, 4>;
@vertex fn vs(@builtin(vertex_index) i: u32) -> @builtin(position) vec4<f32> {
  let x = f32((i << 1u) & 2u);
  let y = f32(i & 2u);
  return vec4<f32>(x * 2.0 - 1.0, 1.0 - y * 2.0, 0.0, 1.0);
}
@fragment fn fs(@builtin(position) p: vec4<f32>) -> @location(0) vec4<f32> {
  return u[1];
}
`

// [0] the fill, [1] the target cleared, [2] the target drawn and presented.
const IDS = new Int32Array(3)
// [0] the frames begun, [1] the frames not ready, [2] the commands the last
// frame's post hook recorded, [3] the draws among them.
const STATE = new Float64Array(4)
// [0] what `report`'s runApp answered.
const STATUS = new Int32Array(1)

/** Declares the fill and the two targets. */
export const setup = (): void => {
  IDS[0] = gfxShader(FILL_WGSL, GFX_FORMAT_SCENE)
  IDS[1] = gfxTargetScaled(1, GFX_FORMAT_SCENE)
  IDS[2] = gfxTargetScaled(1, GFX_FORMAT_SCENE)
}

/** Counts whether the last frame was drawn, then stages an empty scene. */
export const draw = (alpha: f64): void => {
  if (STATE[0] >= 1.0 && !gfxPassesReady()) {
    STATE[1] = STATE[1] + FULL
  }
  const batch = new SpriteBatch(new Camera2D(WORLD_W, WORLD_H))
  batch.clear(NONE, NONE, NONE)
  batch.end()
  STATE[0] = STATE[0] + FULL
}

/** Records 1,536 passes and 512 draws, the last draw alone green, and presents them. */
export const post = (alpha: f64): void => {
  let commands: f64 = NONE
  let draws: f64 = NONE
  for (let i: i32 = 0; i < COMMANDS - DRAWS - 1; i++) {
    if (gfxPass(IDS[1], GFX_LOAD_CLEAR, NONE, NONE, NONE, FULL)) {
      commands = commands + FULL
    }
  }
  if (gfxPass(IDS[2], GFX_LOAD_CLEAR, NONE, NONE, NONE, FULL)) {
    commands = commands + FULL
  }
  gfxUniform(7, FULL)
  for (let i: i32 = 0; i < DRAWS; i++) {
    const last: boolean = i === DRAWS - 1
    gfxUniform(4, last ? NONE : FULL)
    gfxUniform(5, last ? FULL : NONE)
    if (gfxDraw(IDS[0], 3)) {
      commands = commands + FULL
      draws = draws + FULL
    }
  }
  gfxPassPresent(IDS[2])
  STATE[2] = commands
  STATE[3] = draws
}

/**
 * The frame's colour at its centre: "green", "red", "black", or "?" for
 * any other colour or a frame too small.
 */
const colour = (pixels: u8[]): string => {
  const at: i32 = ((HEIGHT / 2) * WIDTH + WIDTH / 2) * 4
  if (at + 3 >= toI32(pixels.length)) {
    return "?"
  }
  const r: i32 = toI32(pixels[at])
  const g: i32 = toI32(pixels[at + 1])
  const b: i32 = toI32(pixels[at + 2])
  if (r < DARK && g > BRIGHT && b < DARK) {
    return "green"
  }
  if (r > BRIGHT && g < DARK && b < DARK) {
    return "red"
  }
  return r < DARK && g < DARK && b < DARK ? "black" : "?"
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
export const start = (): i32 => runApp(appFor(4))

/** The counts a page reads once its frames are drawn: what a frame recorded, then the frames and unready. */
export const counts = (): string =>
  `commands ${STATE[2]} draws ${STATE[3]}\nframes ${STATE[0]} unready ${STATE[1]}`

/**
 * Runs the app offscreen for `frames` frames and answers the counts, then
 * the last frame's colour.
 *
 * @param frames how many frames to draw
 * @returns the counts and the colour, or "" when runApp does not answer 0
 */
export const report = (frames: i32): string => {
  const app = appFor(frames)
  STATUS[0] = runApp(app)
  if (STATUS[0] !== 0) {
    return ""
  }
  return `${counts()}\ncolour ${colour(app.pixels)}`
}

/**
 * What the last `report`'s runApp answered.
 *
 * @returns runApp's status
 */
export const status = (): i32 => STATUS[0]
