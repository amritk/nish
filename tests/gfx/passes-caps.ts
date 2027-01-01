// nish/gfx's per-frame and per-game caps (WP89 S12b), native only: what
// tests/gfx/checks/passes.js reads for each. Setup declares 8 targets and
// 32 shaders, then a 9th and a 33rd, which must each answer -1. Frame 0's
// scene hook records 2,049 passes, one past `GFX_MAX_COMMANDS`; frame 1's
// records a pass and 513 draws, one past `GFX_MAX_DRAWS`; frame 2's records
// a pass and a draw. The first two frames must be marked not ready, the
// third ready, and none may panic: the program runs to 0. Its last line pins
// nish/gfx/pass's sRGB format to std/gpu's.
import { App, GFX_PRESENT_FIFO, runApp } from "nish/gfx"
import { GPU_FORMAT_RGBA8_SRGB } from "nish/gpu/context"
import { Camera2D, SpriteBatch } from "nish/gfx/sprite"
import {
  GFX_FORMAT_RGBA8_SRGB,
  GFX_FORMAT_SCENE,
  GFX_LOAD_CLEAR,
  gfxDraw,
  gfxPass,
  gfxPassesReady,
  gfxShader,
  gfxTargetScaled,
} from "nish/gfx/pass"

const WIDTH: i32 = 64
const HEIGHT: i32 = 36
const WORLD_W: f64 = 64.0
const WORLD_H: f64 = 36.0
const NONE: f64 = 0.0
const FULL: f64 = 1.0
// The caps, spelled here rather than imported, so a cap that moves fails a
// check instead of moving the test with it: `GFX_MAX_TARGETS`,
// `GFX_MAX_SHADERS`, `GFX_MAX_COMMANDS` and `GFX_MAX_DRAWS`.
const TARGETS: i32 = 8
const SHADERS: i32 = 32
const COMMANDS: i32 = 2048
const DRAWS: i32 = 512

// A full-screen triangle in black.
const BLACK_WGSL: string = `
@vertex fn vs(@builtin(vertex_index) i: u32) -> @builtin(position) vec4<f32> {
  let x = f32((i << 1u) & 2u);
  let y = f32(i & 2u);
  return vec4<f32>(x * 2.0 - 1.0, 1.0 - y * 2.0, 0.0, 1.0);
}
@fragment fn fs() -> @location(0) vec4<f32> {
  return vec4<f32>(0.0, 0.0, 0.0, 1.0);
}
`

// [0] the first target, [1] the first shader, [2] what the 9th target
// answered, [3] what the 33rd shader answered.
const IDS = new Int32Array(4)
// [0] the frames begun, [1..3] whether frames 0 to 2 were ready (1) or not
// (0), [4] the passes frame 0 recorded, [5] the draws frame 1 recorded,
// [6] the targets the first 8 declares answered at 0 or more, [7] the
// shaders the first 32 did.
const STATE = new Float64Array(8)
// [0] what runApp answered.
const STATUS = new Int32Array(1)

/** Declares the game's 8 targets and 32 shaders, then one past each cap. */
export const setup = (): void => {
  for (let i: i32 = 0; i < TARGETS; i++) {
    const id = gfxTargetScaled(1, GFX_FORMAT_SCENE)
    if (i === 0) {
      IDS[0] = id
    }
    if (id >= 0) {
      STATE[6] = STATE[6] + FULL
    }
  }
  for (let i: i32 = 0; i < SHADERS; i++) {
    const id = gfxShader(BLACK_WGSL, GFX_FORMAT_SCENE)
    if (i === 0) {
      IDS[1] = id
    }
    if (id >= 0) {
      STATE[7] = STATE[7] + FULL
    }
  }
  IDS[2] = gfxTargetScaled(1, GFX_FORMAT_SCENE)
  IDS[3] = gfxShader(BLACK_WGSL, GFX_FORMAT_SCENE)
}

/** Reads whether the last frame was ready, then stages an empty scene. */
export const draw = (alpha: f64): void => {
  const frame: i32 = toI32(STATE[0])
  if (frame >= 1 && frame <= 3) {
    STATE[frame] = gfxPassesReady() ? FULL : NONE
  }
  const batch = new SpriteBatch(new Camera2D(WORLD_W, WORLD_H))
  batch.clear(NONE, NONE, NONE)
  batch.end()
  STATE[0] = STATE[0] + FULL
}

/** Records one command past the cap on frame 0, one draw past it on frame 1, and a frame that fits after. */
export const scene = (alpha: f64): void => {
  const frame: f64 = STATE[0] - FULL
  if (frame === 0.0) {
    for (let i: i32 = 0; i <= COMMANDS; i++) {
      if (gfxPass(IDS[0], GFX_LOAD_CLEAR, NONE, NONE, NONE, FULL)) {
        STATE[4] = STATE[4] + FULL
      }
    }
    return
  }
  gfxPass(IDS[0], GFX_LOAD_CLEAR, NONE, NONE, NONE, FULL)
  if (frame === 1.0) {
    for (let i: i32 = 0; i <= DRAWS; i++) {
      if (gfxDraw(IDS[1], 3)) {
        STATE[5] = STATE[5] + FULL
      }
    }
    return
  }
  gfxDraw(IDS[1], 3)
}

/**
 * Runs 4 frames offscreen and answers what each cap did.
 *
 * @returns the lines tests/gfx/checks/passes.js reads, or "" when runApp does not answer 0
 */
export const report = (): string => {
  const app = new App(draw)
  app.offscreen = true
  app.width = WIDTH
  app.height = HEIGHT
  app.frames = 4
  app.presentMode = GFX_PRESENT_FIFO
  app.setup = setup
  app.scene = scene
  STATUS[0] = runApp(app)
  if (STATUS[0] !== 0) {
    return ""
  }
  return `targets ${STATE[6]} then ${IDS[2]}\nshaders ${STATE[7]} then ${IDS[3]}\ncommands ${STATE[4]} ready ${STATE[1]}\ndraws ${STATE[5]} ready ${STATE[2]}\nafter ready ${STATE[3]}\nsrgb same ${GFX_FORMAT_RGBA8_SRGB === GPU_FORMAT_RGBA8_SRGB ? 1 : 0}`
}

/** Prints `report`, or answers runApp's status when that is not 0. */
export const main = (): i32 => {
  const text = report()
  if (STATUS[0] !== 0) {
    return STATUS[0]
  }
  console.log(text)
  return 0
}
