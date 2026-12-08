// The shrine demo: shrine-scene.ts's overgrown cliff shrine at dusk on the
// demo harness, an isometric action-RPG scene. An orthographic camera at a
// 33 degree pitch and 45 degree yaw follows a hooded wanderer with a staff
// lantern, leading toward the cursor on a critically damped spring. The
// court is a raymarched SDF that writes its depth into alpha; the wanderer,
// three dash ghosts, six ash golems and the brazier and altar flames are
// cards the GPU ranks each frame and depth tests against it. WASD or the
// arrows walk, a click walks to the ground under it, Space dashes.
//
//   --view V     pin the wanderer: 0 idle in the court, 1 behind a pillar,
//                2 mid-dash, 3 by a brazier with golems near, 4 in front
//                of the pillar
//   --scale S    hold the scale at S, a number from 0.25 to 1
//   --grid       after the run, print the last frame as a 16 by 9 grid of
//                each cell's mean `r,g,b`, a row a line (offscreen only)
//   --held       after the --bench line, print a JSON line of the most arena
//                bytes a step (past gfxReadInput's), the scene hook and
//                gfxReadInput each held, over the frames from the third on,
//                the events and --drive steps the run read, how far the
//                wanderer walked and dashed, the most one step of each moved,
//                where W left them, how far a click's walk ended from it,
//                the camera's longest lead before and while --drive holds
//                the cursor in the window's corner, the WGSL bytes, and the storages and computes made
//   --drive      each step, push the next of a 240-step round into the input
//                ring: W held, D held, Space, then a click on the ground and
//                the walk there, with the cursor moved to the window's
//                corner on the way; it runs one step a frame, not 60 a second
//                of wall time, so a run's steps are its frames on any GPU; it
//                refuses a step rate of DRIVE_WAIT or more, exit 2
//
//   NISH_GFX_PREFIX=$PWD/build/gfx/linux-x86_64 nish examples/gfx/demos/shrine.ts --link build/shrine
//   ./build/shrine --windowed
//   ./build/shrine --offscreen --size 320x180 --time 2 --frames 3 --scale 1 --grid
// smoke: skip links SDL3 and wgpu-native, which the examples job does not install; tests/gfx.js runs it
import { App, runApp } from "nish/gfx"
import { argv } from "nish:process"
import { demoArgs, demoReport, numberOf } from "./cli.ts"
import {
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
  shrineRunClock,
  shrineRunDrive,
  shrineRunDriving,
  shrineRunFrame,
  shrineRunHeldLine,
  shrineRunScene,
  shrineRunSetup,
  shrineRunTick,
  shrineRunTickOnce,
} from "./shrine-run.ts"
import { shrineReset, shrineSize, shrineView } from "./shrine-scene.ts"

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
  shrineReset()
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
      shrineRunDrive()
    } else if (flag === "--view" || flag === "--scale") {
      if (i + 1 >= args.length) {
        console.error(`${flag} needs a value`)
        return 2
      }
      // numberOf reads `0.5abc` and `3x` as no number, as the harness's flags do.
      const text = args[i + 1]
      const n: f64 = numberOf(text)
      if (flag === "--view") {
        if (!(n >= 0.0 && n <= 4.0 && n === Math.floor(n))) {
          console.error(`--view wants a whole number from 0 to 4, not ${text}`)
          return 2
        }
        shrineView(toI32(n))
      } else {
        if (!(n >= 0.25 && n <= 1.0)) {
          console.error(`--scale wants a number from 0.25 to 1, not ${text}`)
          return 2
        }
        scale = n
      }
      value = true
    }
  }
  hudSetup(demoHud())
  const app = new App(shrineRunFrame)
  if (shrineRunDriving()) {
    app.update = shrineRunTickOnce
  } else {
    app.step = shrineRunTick
  }
  app.setup = shrineRunSetup
  app.scene = shrineRunScene
  app.title = "shrine"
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
  if (shrineRunDriving() && stepsPerSecond >= toF64(DRIVE_WAIT)) {
    console.error(
      `--drive walks to its click over ${DRIVE_WAIT} steps of a second, so it wants fewer steps a second, not ${stepsPerSecond}`
    )
    return 2
  }
  shrineRunClock(stepsPerSecond, demoTime())
  shrineSize(app.width, app.height)
  const status = runApp(app)
  if (status !== 0) {
    return status
  }
  demoReport("shrine")
  if (held) {
    console.log(shrineRunHeldLine())
  }
  if (grid && app.offscreen) {
    console.log(gridOf(app.pixels, toF64(app.width), toF64(app.height)))
  }
  return 0
}
