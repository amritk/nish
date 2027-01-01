// Frames that pose a few joints, and then none, natively (WP114 S3), for the
// check in tests/gfx/checks/skin.js that counts the floats each frame's joint
// write hands the GPU: 12 a joint up to the highest one posed, however many
// joints the module's block holds, and no write for a frame that poses none.
// Of four frames, the first poses a skeleton of three joints at joint 3, the
// third poses it at joint 0, and the second and fourth pose nothing. Each
// frame draws one full-screen fill, so each is a frame of passes the runner
// replays. It prints the frames, those not ready and the poses refused, and
// answers runApp's status when that is not 0: `GFX_EXIT_NO_ADAPTER` when no
// GPU adapter answers, which the check reads as a skip.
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
} from "nish/gfx/pass"
import { gfxSkeleton, gfxSkinPose } from "nish/gfx/skin"

const SIDE: i32 = 16
const FRAMES: i32 = 4

// A full-screen triangle of one colour.
const FILL_WGSL: string = `
@vertex fn vs(@builtin(vertex_index) i: u32) -> @builtin(position) vec4<f32> {
  let x = f32((i << 1u) & 2u);
  let y = f32(i & 2u);
  return vec4<f32>(x * 2.0 - 1.0, 1.0 - y * 2.0, 0.0, 1.0);
}
@fragment fn fs(@builtin(position) p: vec4<f32>) -> @location(0) vec4<f32> {
  return vec4<f32>(0.0, 1.0, 0.0, 1.0);
}
`

// A chain of three joints, each one unit along x from the last: place, turn
// and size a joint.
const REST = new Float32Array(30)
// [0] the fill, [1] the target drawn and presented, [2] the skeleton.
const IDS = new Int32Array(3)
// [0] the frames begun, [1] the frames not ready, [2] the poses refused.
const STATE = new Float64Array(3)

/** Declares the fill, its target and the skeleton. */
const setup = (): void => {
  for (let j: i32 = 0; j < 3; j++) {
    REST[j * 10] = 1.0
    REST[j * 10 + 6] = 1.0
    REST[j * 10 + 7] = 1.0
    REST[j * 10 + 8] = 1.0
    REST[j * 10 + 9] = 1.0
  }
  IDS[0] = gfxShader(FILL_WGSL, GFX_FORMAT_SCENE)
  IDS[1] = gfxTargetScaled(1, GFX_FORMAT_SCENE)
  IDS[2] = gfxSkeleton([-1, 0, 1], REST)
}

/** Counts whether the last frame was drawn. */
const draw = (alpha: f64): void => {
  if (STATE[0] >= 1.0 && !gfxPassesReady()) {
    STATE[1] = STATE[1] + 1.0
  }
  STATE[0] = STATE[0] + 1.0
}

/** Poses the skeleton at joint `first`, and counts a refusal. */
const pose = (first: i32): void => {
  if (!gfxSkinPose(IDS[2], REST, 0, first)) {
    STATE[2] = STATE[2] + 1.0
  }
}

/** Poses in the first frame and the third, and draws the fill in every one. */
const post = (alpha: f64): void => {
  if (STATE[0] === 1.0) {
    pose(3)
  } else if (STATE[0] === 3.0) {
    pose(0)
  }
  gfxPass(IDS[1], GFX_LOAD_CLEAR, 0.0, 0.0, 0.0, 1.0)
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
  console.log(`frames ${STATE[0]} unready ${STATE[1]} refused ${STATE[2]}`)
  return 0
}
