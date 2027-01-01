// A frame of two draws natively (WP114 S2), for the check in
// tests/gfx/checks/passes.js that counts the floats its uniform write hands
// the GPU: two slots of 64, however many slots the module's arrays hold. Each
// frame's post hook opens one pass and draws a full-screen fill into it
// twice, red and then green, so a write too short leaves the frame another
// colour. It prints the frames, those not ready and the last frame's red,
// green and blue, and answers runApp's status when that is not 0:
// `GFX_EXIT_NO_ADAPTER` when no GPU adapter answers, which the check reads as
// a skip.
import { App, GFX_PRESENT_FIFO, runApp } from "nish/gfx"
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

const SIDE: i32 = 16
const FRAMES: i32 = 4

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

// [0] the fill, [1] the target drawn and presented.
const IDS = new Int32Array(2)
// [0] the frames begun, [1] the frames not ready.
const STATE = new Float64Array(2)

/** Declares the fill and its target. */
const setup = (): void => {
  IDS[0] = gfxShader(FILL_WGSL, GFX_FORMAT_SCENE)
  IDS[1] = gfxTargetScaled(1, GFX_FORMAT_SCENE)
}

/** Counts whether the last frame was drawn. */
const draw = (alpha: f64): void => {
  if (STATE[0] >= 1.0 && !gfxPassesReady()) {
    STATE[1] = STATE[1] + 1.0
  }
  STATE[0] = STATE[0] + 1.0
}

/** Records one pass of two draws, the second green, and presents it. */
const post = (alpha: f64): void => {
  gfxPass(IDS[1], GFX_LOAD_CLEAR, 0.0, 0.0, 0.0, 1.0)
  gfxUniform(4, 1.0)
  gfxUniform(5, 0.0)
  gfxUniform(7, 1.0)
  gfxDraw(IDS[0], 3)
  gfxUniform(4, 0.0)
  gfxUniform(5, 1.0)
  gfxDraw(IDS[0], 3)
  gfxPassPresent(IDS[1])
}

/** Runs the frames offscreen and prints what they came to. */
export const main = (): i32 => {
  const app = new App(draw)
  app.offscreen = true
  app.width = SIDE
  app.height = SIDE
  app.frames = FRAMES
  app.presentMode = GFX_PRESENT_FIFO
  app.setup = setup
  app.post = post
  const status = runApp(app)
  if (status !== 0) {
    return status
  }
  console.log(`frames ${STATE[0]} unready ${STATE[1]}`)
  if (app.pixels.length >= 4) {
    console.log(`colour ${app.pixels[0]} ${app.pixels[1]} ${app.pixels[2]}`)
  }
  return 0
}
