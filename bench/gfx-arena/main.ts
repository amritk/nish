// bench/gfx-arena: the arena demo's frame (examples/gfx/demos/arena-run.ts)
// offscreen at 960 by 540 for FRAMES frames: the floor, its alpha-blended
// lights, the ships, shots and sparks and the HUD as one sprite batch, with the
// clock running and the bot playing, since no input arrives. It wires the hooks
// the demo's native entry runs, as web/arena.ts does, and wraps the frame hook
// to read frameCpuMs (the loop thread's time from the turn's start to the
// upload's end, the GPU's time excluded) and Arena.mark at the start of each
// draw. It prints the median and 90th percentile of frameCpuMs over every frame
// but the first two, the arena bytes a frame leaves behind, and the most
// sprites a frame drew and those the batch dropped.
// bench/gfx-arena/run.mjs builds and runs it. It answers 77 when no GPU
// adapter answers.
import { App, frameCpuMs, runApp } from "nish/gfx"
import { arenaDropped, arenaSpritesMost } from "../../examples/gfx/demos/arena-draw.ts"
import { arenaReset } from "../../examples/gfx/demos/arena-game.ts"
import {
  arenaRunClock,
  arenaRunFrame,
  arenaRunReset,
  arenaRunScene,
  arenaRunSetup,
  arenaRunTick,
} from "../../examples/gfx/demos/arena-run.ts"
import { demoHeight, demoReset, demoStart, demoWidth } from "../../examples/gfx/demos/harness.ts"
import { hudSetup } from "../../examples/gfx/demos/hud.ts"

/** The frames drawn. */
const FRAMES: i32 = 300
/** The size the demo draws at, its native entry's. */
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
  arenaRunFrame(alpha)
  STATE[0] = toF64(drawn + 1)
}

/** Makes the atlas, the sprite batch and the synth sounds before the first frame. */
const setup = (): void => {
  arenaRunSetup()
}

/**
 * The demo's scene hook.
 *
 * @param alpha how far the clock is into the next step
 */
const scene = (alpha: f64): void => {
  arenaRunScene(alpha)
}

/** The demo's step hook. */
const step = (): void => {
  arenaRunTick()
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
  arenaReset(0.0)
  arenaRunReset(0.0)
  hudSetup(true)
  const app = new App(draw)
  app.step = step
  app.setup = setup
  app.scene = scene
  app.title = "arena"
  demoStart(WIDTH, HEIGHT)
  app.width = toI32(demoWidth())
  app.height = toI32(demoHeight())
  app.offscreen = true
  app.frames = FRAMES
  arenaRunClock(app.stepsPerSecond, -1.0)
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
  console.log(`arena ${app.width}x${app.height} frames ${drawn} timed ${timed}`)
  console.log(`cpu median ${median} p90 ${p90}`)
  console.log(`arena per frame ${grown / toF64(drawn - 2)}`)
  console.log(`sprites most ${arenaSpritesMost()} dropped ${arenaDropped()}`)
  return 0
}
