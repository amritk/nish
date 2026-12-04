// The particles demo (WP89 S15): a million particles simulated and drawn on
// the GPU, restyled by chain.ts (it starts on neon). Two modes, M or Space
// to swap them:
//
//   attract  every particle mapped through a Clifford map each frame, the
//            map's four parameters morphing through particles-kernel.ts's
//            presets; holding the left button bends the map toward the
//            pointer, and it eases back on release
//   flow     the particles ride the curl of a drifting noise and three
//            orbiting attractors; holding the left button adds a fourth at
//            the pointer
//
// With no `--count` the count is automatic: it starts at AUTO_START and,
// every AUTO_WINDOW_MS, moves toward the count whose frame fits the
// display's refresh (60 Hz when the display reports none), judged by the
// window's median frame so a stall does not lower it, and lowers it again
// only while lowering speeds the frame, so the demo
// stays smooth on a software rasterizer and fills a fast GPU, up to
// AUTO_CAP. Frame time is the measure, so under `--vsync` it only lowers
// the count. `+` (or `=`) doubles the particles drawn and `-` halves them,
// which ends the automatic count, from 1,024 up to the storage setup made:
// AUTO_CAP, or four times `--count` (at most 2^22).
//
// Two ways to draw them, D to swap:
//
//   splat    each particle adds its colour, in fixed point, to the pixel it
//            falls in with an integer atomicAdd, and one full-screen draw
//            tone-maps the sums: a pixel's cost is one add, however many
//            particles share it
//   sprites  one soft additive quad a particle, an instanced draw: rounder
//            dots, and a cost that grows with the pixels they cover
//
// Setup makes the two storages (the particles and the splat's sums), the
// five compute shaders, the two draws and the chain before the first frame.
// A splat frame then dispatches the clear of the sums, one step over the
// particles and the splat, and draws the full-screen resolve; a sprites
// frame dispatches the step and draws the instanced quads. Either writes one
// uniform block a dispatch or draw, so it allocates nothing and its CPU time
// does not grow with the count.
//
//   --count N        the particles drawn at the start, fixed (default: automatic)
//   --mode M         attract or flow (default attract)
//   --draw D         splat or sprites (default splat)
//   --grid           after the run, print the last frame as a 16 by 9 grid
//                    of each cell's mean `r,g,b`, a row a line (offscreen only)
//
// Under `--bench` with no `--grid`, a line after the bench line gives the
// count the run ended at, the least it drew, the most, and the frame it last
// moved at and how many moves it made:
// `count 262144, least 65536, most 524288, moved 40, moves 2`.
//
// Under `--time T` every frame seeds the particles again and steps them
// TIME_STEPS times at the clock T, so every frame is the same picture.
//
// `--frame-ms MS`, for tests, reads every frame as taking MS against the
// 60 Hz default, in place of the clock and the display, so the automatic
// count moves the same on every device. `--frame-stall MS/EVERY` then reads
// every EVERY-th frame as taking MS instead, a stall the count must ride out.
// `--frame-cost MS` reads each frame as MS for every AUTO_START particles
// drawn, a frame the particles' count sets, as on a machine whose only
// device is its CPU: the count must settle where that frame fits.
// `--frame-rise FRAME/TIMES` multiplies that frame or that cost by TIMES
// from frame FRAME on, a load that worsens after the count settles or holds:
// it must lower again.
//
//   NISH_GFX_PREFIX=$PWD/build/gfx/linux-x86_64 nish examples/gfx/demos/particles.ts --link build/particles
//   ./build/particles --windowed
//   ./build/particles --offscreen --size 320x180 --time 2 --frames 3 --count 65536 --grid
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
  demoVsync,
  demoWidth,
} from "./harness.ts"
import { hudSetup } from "./hud.ts"
import {
  AUTO_CAP,
  AUTO_START,
  COUNT_MAX,
  particlesCount,
  particlesCountLine,
  particlesDraw,
  particlesFrame,
  particlesFrameCost,
  particlesFrameMs,
  particlesMode,
  particlesRise,
  particlesScene,
  particlesSetup,
  particlesStall,
  particlesSynthetic,
  particlesTick,
} from "./particles-run.ts"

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

/** The value after `flag` in `args`, or "" when it is not there. */
const flagValue = (args: string[], flag: string): string => {
  for (let i: i32 = 1; i < args.length - 1; i++) {
    if (args[i] === flag) {
      return args[i + 1]
    }
  }
  return ""
}

/** Whether `flag` is one of this demo's flags that take a value. */
const valued = (flag: string): boolean =>
  flag === "--count" ||
  flag === "--mode" ||
  flag === "--draw" ||
  flag === "--frame-ms" ||
  flag === "--frame-cost" ||
  flag === "--frame-stall" ||
  flag === "--frame-rise"

/** The first of `args` that is a flag of this demo's that takes a value with none after it, or an empty one, or "". */
const valueless = (args: string[]): string => {
  for (let i: i32 = 1; i < args.length - 1; i++) {
    if (valued(args[i]) && args[i + 1] === "") {
      return args[i]
    }
  }
  const at: i32 = args.length - 1
  if (at < 1) {
    return ""
  }
  const last: string = args[at]
  return valued(last) ? last : ""
}

/** Runs the particles on the harness: its flags and this demo's, the loop, then the --bench line and then, with --grid, the grid or, without it, the count line. */
export const main = (): i32 => {
  const args = argv
  const bad = demoArgs(args)
  if (bad !== "") {
    console.error(bad)
    return 2
  }
  const bare = valueless(args)
  if (bare !== "") {
    console.error(`${bare} takes a value`)
    return 2
  }
  let grid: boolean = false
  for (let i: i32 = 1; i < args.length; i++) {
    if (args[i] === "--grid") {
      grid = true
    }
  }
  let count: f64 = toF64(AUTO_START)
  let cap: f64 = toF64(AUTO_CAP)
  let auto: boolean = true
  const countText = flagValue(args, "--count")
  if (countText !== "") {
    const n = Number(countText)
    if (!(n >= 1.0 && n <= toF64(COUNT_MAX) && Math.floor(n) === n)) {
      console.error(`--count takes a whole number from 1 to ${COUNT_MAX}, not ${countText}`)
      return 2
    }
    count = n
    cap = Math.min(count * 4.0, toF64(COUNT_MAX))
    auto = false
  }
  const mode = flagValue(args, "--mode")
  if (mode === "flow") {
    particlesMode(false)
  } else if (mode === "attract" || mode === "") {
    particlesMode(true)
  } else {
    console.error(`--mode takes attract or flow, not ${mode}`)
    return 2
  }
  const draw = flagValue(args, "--draw")
  if (draw === "sprites") {
    particlesDraw(true)
  } else if (draw === "splat" || draw === "") {
    particlesDraw(false)
  } else {
    console.error(`--draw takes splat or sprites, not ${draw}`)
    return 2
  }
  const frameMsText = flagValue(args, "--frame-ms")
  if (frameMsText !== "") {
    const ms = Number(frameMsText)
    if (!(ms > 0.0 && ms <= 1000.0)) {
      console.error(`--frame-ms takes milliseconds, more than 0 up to 1000, not ${frameMsText}`)
      return 2
    }
    particlesFrameMs(ms)
  }
  const costText = flagValue(args, "--frame-cost")
  if (costText !== "") {
    const cost = Number(costText)
    if (!(cost > 0.0 && cost <= 1000.0)) {
      console.error(`--frame-cost takes milliseconds, more than 0 up to 1000, not ${costText}`)
      return 2
    }
    particlesFrameCost(cost)
  }
  const stallText = flagValue(args, "--frame-stall")
  if (stallText !== "") {
    const slash: i32 = stallText.indexOf("/")
    let stallMs: f64 = 0.0
    let every: f64 = 0.0
    if (slash > 0 && slash < 1000) {
      stallMs = Number(stallText.substring(0, slash))
      every = Number(stallText.substring(slash + 1, stallText.length))
    }
    if (
      !(stallMs > 0.0 && stallMs <= 1000.0 && every >= 2.0 && every <= 1000.0 && Math.floor(every) === every)
    ) {
      console.error(
        `--frame-stall takes MS/EVERY, MS more than 0 up to 1000 and EVERY a whole 2 to 1000, not ${stallText}`
      )
      return 2
    }
    particlesStall(stallMs, every)
  }
  const riseText = flagValue(args, "--frame-rise")
  if (riseText !== "") {
    const slash: i32 = riseText.indexOf("/")
    let at: f64 = 0.0
    let times: f64 = 0.0
    if (slash > 0 && slash < 1000) {
      at = Number(riseText.substring(0, slash))
      times = Number(riseText.substring(slash + 1, riseText.length))
    }
    if (!(at >= 1.0 && at <= 100000.0 && Math.floor(at) === at && times > 1.0 && times <= 16.0)) {
      console.error(
        `--frame-rise takes FRAME/TIMES, FRAME a whole 1 to 100000 and TIMES more than 1 up to 16, not ${riseText}`
      )
      return 2
    }
    if (!particlesSynthetic()) {
      console.error("--frame-rise needs --frame-cost or --frame-ms")
      return 2
    }
    particlesRise(at, times)
  }
  particlesCount(count, cap, auto)
  demoDefaultStyle("neon")
  hudSetup(demoHud())
  const app = new App(particlesFrame)
  app.step = particlesTick
  app.setup = particlesSetup
  app.scene = particlesScene
  app.post = chainPost
  app.title = "particles"
  demoStart(WIDTH, HEIGHT)
  app.width = toI32(demoWidth())
  app.height = toI32(demoHeight())
  app.offscreen = demoOffscreen()
  app.fullscreen = demoFullscreen()
  app.vsync = demoVsync()
  app.frames = demoFrames()
  const status = runApp(app)
  if (status !== 0) {
    return status
  }
  demoReport("particles")
  if (grid && app.offscreen) {
    console.log(gridOf(app.pixels, toF64(app.width), toF64(app.height)))
  } else if (flagValue(args, "--bench") !== "") {
    console.log(particlesCountLine())
  }
  return 0
}
