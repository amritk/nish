// The fluid demo (WP101 S5): stable fluids on the GPU, white smoke on a dark
// ground, lit from its own density. Every frame runs the solver in compute
// passes over ping-pong storages (fluid-kernel.ts): a splat a stir, the
// velocity carried along itself with its small eddies kept spinning, its
// divergence, FLUID_RELAX red-black over-relaxed sweeps toward the pressure,
// the pressure's gradient taken away, and the density carried along what is
// left by a MacCormack step clamped to its neighbourhood, so it stays sharp. One fullscreen draw then reads the density
// through a cubic B-spline, so the smoke is smooth at any size, shades the
// side facing away from the light by the density's gradient, and dithers
// below one 8-bit step, so the dark ground shows no bands.
//
// Drag with the left button to push the smoke; every finger down pushes it
// too. Left alone for a second and a half, a stir of the demo's own wanders
// along the bottom.
//
//   --cells NXxNY  the grid, 8 to 512 cells a side (default 256x144)
//   --fit          the grid the gallery picks: the frame's shape,
//                  at most FLUID_PAGE_CELLS cells (not with --cells)
//   --drive        each step, push the next of a 40-step script into the
//                  input: a mouse drag, then a finger's drag
//   --held         after the --bench line, print a JSON line of the scenes,
//                  the stirs by kind, the dispatches, and the storages and
//                  computes the last frame declared
//   --grid         after the run, print the last frame as a 64 by 36 grid
//                  of each cell's mean `r,g,b`, a row a line (offscreen only)
//
//   NISH_GFX_PREFIX=$PWD/build/gfx/linux-x86_64 nish examples/gfx/demos/fluid.ts --link build/fluid
//   ./build/fluid --windowed
//   ./build/fluid --offscreen --size 320x180 --cells 64x36 --time 0 --frames 60 --drive --grid
// smoke: skip links SDL3 and wgpu-native, which the examples job does not install; tests/gfx.js runs it
import { App, runApp } from "nish/gfx"
import { argv } from "nish:process"
import { demoArgs, demoReport } from "./cli.ts"
import {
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
  FLUID_SIDE_MAX,
  FLUID_SIDE_MIN,
  FLUID_STEPS_PER_SECOND,
  fluidRunCells,
  fluidRunDrive,
  fluidRunFit,
  fluidRunFrame,
  fluidRunHeldLine,
  fluidRunScene,
  fluidRunSetup,
  fluidRunTick,
  fluidRunTickOnce,
} from "./fluid-run.ts"

const WIDTH: i32 = 960
const HEIGHT: i32 = 540
const COLUMNS: i32 = 64
const ROWS: i32 = 36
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

/** The side `text` gives, a whole FLUID_SIDE_MIN to FLUID_SIDE_MAX, or -1. */
const sideOf = (text: string): i32 => {
  if (text.length === 0 || text.length > 3) {
    return -1
  }
  for (let i: i32 = 0; i < text.length; i++) {
    const c: i32 = text.charCodeAt(i)
    if (c < 48 || c > 57) {
      return -1
    }
  }
  const n: f64 = Number(text)
  return n >= toF64(FLUID_SIDE_MIN) && n <= toF64(FLUID_SIDE_MAX) ? toI32(n) : -1
}

/** Runs the fluid on the harness: its flags and this demo's, the loop, then the --bench line, the --held line and, with --grid, the grid. */
export const main = (): i32 => {
  const args = argv
  const bad = demoArgs(args)
  if (bad !== "") {
    console.error(bad)
    return 2
  }
  let grid: boolean = false
  let held: boolean = false
  let driving: boolean = false
  let value: boolean = false
  let fit: boolean = false
  let cells: boolean = false
  for (let i: i32 = 1; i < args.length; i++) {
    const flag = args[i]
    if (value) {
      value = false
    } else if (flag === "--grid") {
      grid = true
    } else if (flag === "--held") {
      held = true
    } else if (flag === "--drive") {
      driving = true
    } else if (flag === "--fit") {
      fit = true
    } else if (flag === "--cells") {
      if (i + 1 >= args.length) {
        console.error(`${flag} needs a value`)
        return 2
      }
      const text = args[i + 1]
      const x: i32 = text.indexOf("x")
      const nx: i32 = x > 0 && x < 8 && x < text.length ? sideOf(text.substring(0, x)) : -1
      const ny: i32 = x > 0 && x < 8 && x < text.length ? sideOf(text.substring(x + 1, text.length)) : -1
      if (nx < 0 || ny < 0 || !fluidRunCells(nx, ny)) {
        console.error(`--cells wants NXxNY, each a whole ${FLUID_SIDE_MIN} to ${FLUID_SIDE_MAX}, not ${text}`)
        return 2
      }
      cells = true
      value = true
    }
  }
  if (fit && cells) {
    console.error("--fit and --cells both pick the grid: give one")
    return 2
  }
  hudSetup(demoHud())
  const app = new App(fluidRunFrame)
  if (driving) {
    fluidRunDrive()
    app.update = fluidRunTickOnce
  } else {
    app.step = fluidRunTick
    app.stepsPerSecond = FLUID_STEPS_PER_SECOND
  }
  app.setup = fluidRunSetup
  app.scene = fluidRunScene
  app.title = "fluid"
  demoStart(WIDTH, HEIGHT)
  app.width = toI32(demoWidth())
  app.height = toI32(demoHeight())
  if (fit) {
    fluidRunFit(demoWidth(), demoHeight())
  }
  app.offscreen = demoOffscreen()
  app.fullscreen = demoFullscreen()
  app.vsync = demoVsync()
  app.frames = demoFrames()
  const status = runApp(app)
  if (status !== 0) {
    return status
  }
  demoReport("fluid")
  if (held) {
    console.log(fluidRunHeldLine())
  }
  if (grid && app.offscreen) {
    console.log(gridOf(app.pixels, toF64(app.width), toF64(app.height)))
  }
  return 0
}
