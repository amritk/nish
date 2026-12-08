// bench/gfx-shrine: the shrine demo's frame (examples/gfx/demos/shrine-run.ts)
// offscreen, at 960 by 540 and a fixed scale of 1, for FRAMES frames: the
// ranking compute, the arena, the cards and the grade on the GPU, and the HUD
// over them, with the clock running and no input. It wires the hooks the demo's
// native entry runs, as web/shrine.ts does, and wraps the frame hook to read
// frameCpuMs (the loop thread's time from the turn's start to the upload's
// end, the GPU's time excluded) and Arena.mark at the start of each draw. It
// prints the median and 90th percentile of frameCpuMs over every frame but the
// first two, and the arena bytes a frame leaves behind.
// bench/gfx-shrine/run.mjs builds and runs it. It answers 77 when no GPU
// adapter answers.
import { App, frameCpuMs, runApp } from "nish/gfx"
import {
  shrineRunClock,
  shrineRunFrame,
  shrineRunScene,
  shrineRunSetup,
  shrineRunTick,
} from "../../examples/gfx/demos/shrine-run.ts"
import { shrineReset, shrineSize } from "../../examples/gfx/demos/shrine-scene.ts"
import { demoHeight, demoReset, demoStart, demoWidth } from "../../examples/gfx/demos/harness.ts"
import { hudSetup } from "../../examples/gfx/demos/hud.ts"

/** The frames drawn. */
const FRAMES: i32 = 300
/** The size the demo draws at a scale of 1. */
const WIDTH: i32 = 960
const HEIGHT: i32 = 540

// Each draw's frameCpuMs, the frame before it's, and its arena mark.
const CPU = new Float64Array(FRAMES + 1)
const MARK = new Float64Array(FRAMES + 1)
// [0] the draws run.
const STATE = new Float64Array(1)

/**
 * Records the frame's time and mark, then draws the demo's frame.
 *
 * @param alpha how far the clock is into the next step
 */
const draw = (alpha: f64): void => {
  const drawn: i32 = toI32(STATE[0])
  if (drawn >= 0 && drawn < toI32(MARK.length) && drawn < toI32(CPU.length)) {
    MARK[drawn] = toF64(Arena.mark())
    CPU[drawn] = frameCpuMs()
  }
  shrineRunFrame(alpha)
  STATE[0] = toF64(drawn + 1)
}

/** Makes the scene's shaders, targets, storage and compute before the first frame. */
const setup = (): void => {
  shrineRunSetup()
}

/**
 * The demo's scene hook.
 *
 * @param alpha how far the clock is into the next step
 */
const scene = (alpha: f64): void => {
  shrineRunScene(alpha)
}

/** The demo's step hook. */
const step = (): void => {
  shrineRunTick()
}

/** The value `rank` places from the bottom of `values[from..to)`, which it sorts. */
const ranked = (values: Float64Array, from: i32, to: i32, rank: i32): f64 => {
  for (let i: i32 = from + 1; i < to && i < toI32(values.length); i++) {
    const v = values[i]
    let j: i32 = i - 1
    while (j >= from && j >= 0 && j + 1 < toI32(values.length) && values[j] > v) {
      values[j + 1] = values[j]
      j = j - 1
    }
    const into: i32 = j + 1
    if (into >= 0 && into < toI32(values.length)) {
      values[into] = v
    }
  }
  const at: i32 = from + rank
  return at >= from && at < to && at < toI32(values.length) ? values[at] : 0.0
}

export const main = (): i32 => {
  demoReset()
  shrineReset()
  hudSetup(true)
  const app = new App(draw)
  app.step = step
  app.setup = setup
  app.scene = scene
  app.title = "shrine"
  app.dynamicResolution = true
  app.minScale = 1.0
  app.maxScale = 1.0
  demoStart(WIDTH, HEIGHT)
  app.width = toI32(demoWidth())
  app.height = toI32(demoHeight())
  app.offscreen = true
  app.frames = FRAMES
  shrineRunClock(app.stepsPerSecond, -1.0)
  shrineSize(app.width, app.height)
  const status = runApp(app)
  if (status !== 0) {
    return status
  }
  const drawn: i32 = toI32(STATE[0])
  // Frame k's cpuMs is read at draw k + 1, so frames 1 .. drawn - 1 are timed;
  // the first is left out as a warm-up.
  const timed: i32 = drawn - 2
  if (timed < 1) {
    console.log(`frames ${drawn}: too few to time`)
    return 1
  }
  const grown: f64 = MARK[drawn - 1] - MARK[1]
  const median = ranked(CPU, 2, drawn, timed / 2)
  const p90 = ranked(CPU, 2, drawn, (timed * 9) / 10)
  console.log(`shrine ${app.width}x${app.height} frames ${drawn} timed ${timed}`)
  console.log(`cpu median ${median} p90 ${p90}`)
  console.log(`arena per frame ${grown / toF64(drawn - 2)}`)
  return 0
}
