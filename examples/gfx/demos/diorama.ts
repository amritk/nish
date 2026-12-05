// The diorama demo (WP89 S18): diorama-scene.ts's paper theatre on the
// demo harness. A raymarched set (ground, a water-filled trench, a ridge of
// cliffs, a lit sky) stands under forty cut-out cards, sorted back to front
// each frame and depth tested against the set. The camera orbits in
// perspective with depth of field; Space blends it in one second to an
// orthographic side view, one interpolated projection, where the arrows
// walk the character and the layers slide in parallax; Space again blends
// back. A mouse or touch drag turns the orbit; a tap toggles the view, and
// in the side view a touch held at the left or right third walks. Then
// chain.ts restyles the frame: ink, outlining the depth the scene writes
// into alpha, unless `--style` names another (pixel turns the side view
// retro); Tab steps through the styles.
//
//   --style NAME none, neon, ink, pixel, riso or crt (ink by default)
//
//   --view V     pin the view: 3d the orbit, blend halfway, 2d the side view
//   --scale S    hold the scale at S, a number from 0.25 to 1
//   --ranks      paint each card one flat colour by the place the GPU
//                ranking gave it, so a grid pins the ranking itself
//   --grid       after the run, print the last frame as a 16 by 9 grid of
//                each cell's mean `r,g,b`, a row a line (offscreen only)
//   --held       after the --bench line, print a JSON line of the most arena
//                bytes a step (past gfxReadInput's), the scene hook, the post
//                hook and gfxReadInput each held, over the frames from the
//                third on, the events the steps read, the --drive steps, how
//                many steps each of the scene's input paths ran, and the
//                storages and compute shaders the run made
//   --drive      each step, push the next of a 24-step script into the input
//                ring: a mouse drag, a touch drag, a tap, an arrow held, a
//                touch held at the left, Space, `KEY_CHAR` 32 and a tap in
//                the middle, so an offscreen run reaches every input path;
//                it runs one step a frame, not 60 a second of wall time, so
//                a run's steps are its frames on any GPU; it refuses a step
//                rate of DRIVE_WAIT or more, exit 2
//
//   NISH_GFX_PREFIX=$PWD/build/gfx/linux-x86_64 nish examples/gfx/demos/diorama.ts --link build/diorama
//   ./build/diorama --windowed
//   ./build/diorama --offscreen --size 320x180 --time 2 --frames 3 --scale 1 --grid --view 2d
// smoke: skip links SDL3 and wgpu-native, which the examples job does not install; tests/gfx.js runs it
import { App, runApp } from "nish/gfx"
import { argv } from "nish:process"
import { demoArgs, demoReport, numberOf } from "./cli.ts"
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
  DRIVE_WAIT,
  dioramaRunClock,
  dioramaRunDrive,
  dioramaRunDriving,
  dioramaRunFrame,
  dioramaRunHeldLine,
  dioramaRunPost,
  dioramaRunScene,
  dioramaRunSetup,
  dioramaRunTick,
  dioramaRunTickOnce,
} from "./diorama-run.ts"
import { dioramaRanks, dioramaSize, dioramaView } from "./diorama-scene.ts"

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

/** Runs the demo on the harness: its flags, the loop, then the --bench line and, with --grid, the grid. */
export const main = (): i32 => {
  const args = argv
  const bad = demoArgs(args)
  if (bad !== "") {
    console.error(bad)
    return 2
  }
  demoDefaultStyle("ink")
  let grid: boolean = false
  let held: boolean = false
  let scale: f64 = -1.0
  let value: boolean = false
  for (let i: i32 = 1; i < args.length; i++) {
    const flag = args[i]
    if (value) {
      value = false
    } else if (flag === "--grid") {
      grid = true
    } else if (flag === "--held") {
      held = true
    } else if (flag === "--drive") {
      dioramaRunDrive()
    } else if (flag === "--ranks") {
      dioramaRanks(true)
    } else if (flag === "--view") {
      if (i + 1 >= args.length) {
        console.error(`${flag} needs a value`)
        return 2
      }
      const name = args[i + 1]
      if (name === "3d") {
        dioramaView(0)
      } else if (name === "blend") {
        dioramaView(1)
      } else if (name === "2d") {
        dioramaView(2)
      } else {
        console.error(`--view wants 3d, blend or 2d, not ${name}`)
        return 2
      }
      value = true
    } else if (flag === "--scale") {
      if (i + 1 >= args.length) {
        console.error(`${flag} needs a value`)
        return 2
      }
      // numberOf reads `0.5abc` and `3x` as no number, as the harness's flags do.
      const text = args[i + 1]
      const n: f64 = numberOf(text)
      if (!(n >= 0.25 && n <= 1.0)) {
        console.error(`--scale wants a number from 0.25 to 1, not ${text}`)
        return 2
      }
      scale = n
      value = true
    }
  }
  hudSetup(demoHud())
  const app = new App(dioramaRunFrame)
  if (dioramaRunDriving()) {
    app.update = dioramaRunTickOnce
  } else {
    app.step = dioramaRunTick
  }
  app.setup = dioramaRunSetup
  app.scene = dioramaRunScene
  app.post = dioramaRunPost
  app.title = "diorama"
  app.dynamicResolution = true
  if (scale > 0.0) {
    app.minScale = scale
    app.maxScale = scale
  }
  demoStart(WIDTH, HEIGHT)
  app.width = toI32(demoWidth())
  app.height = toI32(demoHeight())
  app.offscreen = demoOffscreen()
  app.fullscreen = demoFullscreen()
  app.vsync = demoVsync()
  app.frames = demoFrames()
  const stepsPerSecond: f64 = app.stepsPerSecond
  if (dioramaRunDriving() && stepsPerSecond >= toF64(DRIVE_WAIT)) {
    console.error(
      `--drive waits ${DRIVE_WAIT} steps for a blend of a second, so it wants fewer steps a second, not ${stepsPerSecond}`
    )
    return 2
  }
  dioramaRunClock(stepsPerSecond, demoTime())
  dioramaSize(app.width, app.height)
  const status = runApp(app)
  if (status !== 0) {
    return status
  }
  demoReport("diorama")
  if (held) {
    console.log(dioramaRunHeldLine())
  }
  if (grid && app.offscreen) {
    console.log(gridOf(app.pixels, toF64(app.width), toF64(app.height)))
  }
  return 0
}
