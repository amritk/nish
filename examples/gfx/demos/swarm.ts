// Swarm (WP89 S16): a hundred thousand boids stepped at 120 Hz on every core,
// drawn as paper cut-outs through the riso chain of chain.ts. The simulation
// is swarm-sim.ts; swarm-run.ts draws it, and this file reads the flags and
// runs it on the demo harness. A step runs across
// every core with `parallelMapInto`, four lanes at a time with nish:simd, and
// every mode answers the same bits.
//
// A frame draws the boids in one SpriteBatch, one texture and so one
// instanced draw, each at its place between the last two steps (`alpha`),
// turned to its heading and tinted by it among three spot inks. A boid
// faster than the flock's floor speed is stretched and inked over toward a
// deep blue, so a surge through the flock reads as a dark streaking wave.
// Every third drawn boid trails a streak, as long as its speed, when it is
// moving fast, and a boid in a sparse cell of a 32 by 32 density grid
// fades toward the paper, so the crowd reads darker than its edges. The camera covers the frame: the
// world square fills its longer side. The batch holds GFX_MAX_SPRITES
// sprites at most, so a frame draws min(count, BODY_MAX) boids spread
// evenly over the ids, the same boids every frame, and the streaks take
// the rest of the cap; the step moves all of them. The HUD (F1) is the
// batch's overlay, drawn over the styled scene. Tab steps the style.
//
//   --count N     boids, 1 to 1048576 (default 100000)
//   --threads 1   step on the calling thread only
//   --scalar      step a lane at a time instead of four
//   --no-draw     draw no boids (the HUD still draws), to time the step alone
//   --grid        after the run, print the last frame as a 16 by 9 grid of
//                 each cell's mean `r,g,b`, a row a line (offscreen only)
//
// After the run it prints `swarm count N steps N hash H drawn D`: the hash
// bench/gfx-swarm/main.ts prints for the same count and steps, then the
// boids a frame drew, a stride sample of the swarm (0 under `--no-draw`).
// The HUD shows the same count as `DRAWN D OF N`.
//
//   NISH_GFX_PREFIX=$PWD/build/gfx/linux-x86_64 nish examples/gfx/demos/swarm.ts --link build/swarm --profile speed
//   ./build/swarm --windowed
//   ./build/swarm --offscreen --size 320x180 --count 20000 --time 1 --frames 3 --bench 0 --grid
// smoke: skip links SDL3 and wgpu-native, which the examples job does not install; tests/gfx.js runs it
import { App, runApp } from "nish/gfx"
import { argv } from "nish:process"
import { chainPost } from "./chain.ts"
import { demoArgs, demoReport } from "./cli.ts"
import {
  demoDefaultStyle,
  demoFrames,
  demoFullscreen,
  demoHeight,
  demoHud,
  demoOffscreen,
  demoStart,
  demoTime,
  demoVsync,
  demoWidth,
} from "./harness.ts"
import { hudSetup } from "./hud.ts"
import {
  SWARM_COUNT,
  swarmAdvance,
  swarmBegin,
  swarmFrame,
  swarmHud,
  swarmReport,
  swarmSetup,
  swarmTick,
} from "./swarm-run.ts"
import { SWARM_HZ, SWARM_MAX } from "./swarm-sim.ts"

const WIDTH: i32 = 960
const HEIGHT: i32 = 540
const COLUMNS: i32 = 16
const ROWS: i32 = 9

/** `pixels`, an RGBA frame `width` by `height`, as COLUMNS by ROWS cells of each one's mean `r,g,b`. */
const gridOf = (pixels: u8[], width: f64, height: f64): string => {
  const lines: string[] = []
  const count: f64 = toF64(pixels.length)
  for (let row: f64 = 0.0; row < toF64(ROWS); row = row + 1.0) {
    const cells: string[] = []
    const y0: f64 = Math.floor((row * height) / toF64(ROWS))
    const y1: f64 = Math.floor(((row + 1.0) * height) / toF64(ROWS))
    for (let column: f64 = 0.0; column < toF64(COLUMNS); column = column + 1.0) {
      const x0: f64 = Math.floor((column * width) / toF64(COLUMNS))
      const x1: f64 = Math.floor(((column + 1.0) * width) / toF64(COLUMNS))
      let r: f64 = 0.0
      let g: f64 = 0.0
      let b: f64 = 0.0
      let n: f64 = 0.0
      for (let y: f64 = y0; y < y1; y = y + 1.0) {
        for (let x: f64 = x0; x < x1; x = x + 1.0) {
          const at: f64 = (y * width + x) * 4.0
          if (at >= 0.0 && at + 2.0 < count) {
            const i: i32 = toI32(at)
            if (i >= 0 && i < pixels.length - 2) {
              r = r + toF64(pixels[i])
              g = g + toF64(pixels[i + 1])
              b = b + toF64(pixels[i + 2])
              n = n + 1.0
            }
          }
        }
      }
      const d: f64 = n > 0.0 ? n : 1.0
      cells.push(`${Math.round(r / d)},${Math.round(g / d)},${Math.round(b / d)}`)
    }
    lines.push(cells.join(" "))
  }
  return lines.join("\n")
}

/** Runs the swarm on the harness: its flags, the loop, then the swarm line, the --bench line and, with --grid, the grid. */
export const main = (): i32 => {
  const args = argv
  const bad = demoArgs(args)
  if (bad !== "") {
    console.error(bad)
    return 2
  }
  let grid: boolean = false
  let one: boolean = false
  let scalar: boolean = false
  let draw: boolean = true
  let count: i32 = SWARM_COUNT
  for (let i: i32 = 1; i < args.length; i++) {
    const flag = args[i]
    if (flag === "--grid") {
      grid = true
    } else if (flag === "--scalar") {
      scalar = true
    } else if (flag === "--no-draw") {
      draw = false
    } else if (flag === "--threads" || flag === "--count") {
      const v: f64 = i + 1 < args.length ? Number(args[i + 1]) : -1.0
      const limit: f64 = flag === "--count" ? toF64(SWARM_MAX) : 1.0
      if (!(v >= 1.0 && v <= limit && Math.floor(v) === v)) {
        console.error(
          flag === "--count"
            ? `--count takes a whole number of boids, 1 to ${SWARM_MAX}`
            : "--threads takes 1, to step on the calling thread only"
        )
        return 2
      }
      if (flag === "--count") {
        count = toI32(v)
      } else {
        one = true
      }
    }
  }
  if (swarmBegin(count, draw, one, scalar) !== 0) {
    console.error("swarm: the cut-out texture was refused")
    return 1
  }
  demoDefaultStyle("riso")
  hudSetup(demoHud())
  swarmHud()
  const app = new App(swarmFrame)
  app.step = swarmTick
  app.setup = swarmSetup
  app.post = chainPost
  app.title = "swarm"
  app.stepsPerSecond = SWARM_HZ
  demoStart(WIDTH, HEIGHT)
  app.width = toI32(demoWidth())
  app.height = toI32(demoHeight())
  app.offscreen = demoOffscreen()
  app.fullscreen = demoFullscreen()
  app.vsync = demoVsync()
  app.frames = demoFrames()
  // `--time T`: the steps of T seconds, then the clock stands still.
  swarmAdvance(Math.floor(demoTime() * SWARM_HZ))
  const status = runApp(app)
  if (status !== 0) {
    return status
  }
  console.log(swarmReport())
  demoReport("swarm")
  if (grid && app.offscreen) {
    console.log(gridOf(app.pixels, toF64(app.width), toF64(app.height)))
  }
  return 0
}
