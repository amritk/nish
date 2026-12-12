// The nave demo (WP101 S6): a gothic nave raymarched in one fragment
// shader at the target's own size (nave-scene.ts). Repeated piers carry
// pointed arches under a pointed vault; the sun comes in through tall
// windows in the aisles' outer walls and lays shafts through the haze and
// patches on a polished marble floor, which reflects the nave once. Soft
// shadows and ambient occlusion are marched in the same shader. The App
// pins its scale to 1: a slow device draws fewer march steps and fewer AO
// and shadow samples, never fewer pixels.
//
// Drag with the left button or a finger to look around; the drag coasts
// after release. The wheel and a two-finger pinch move in and out. Left
// alone for three seconds, the camera orbits slowly by itself.
//
//   --quality N    hold the quality at N, 1 to 4, instead of letting the
//                  frame's time pick it (default 3 under --time and --drive)
//   --frame-ms MS  for tests, judge the quality as if every frame took MS
//                  milliseconds, more than 0 up to 1000, whatever the device
//   --drive        each frame, push the next of a 150-frame script into the
//                  input: a mouse drag, the wheel, a finger's drag, a pinch
//   --held         after the --bench line, print a JSON line of the scenes,
//                  the lowest scale one drew at, the quality and the pose
//   --grid         after the run, print the last frame as a 64 by 36 grid
//                  of each cell's mean `r,g,b`, a row a line (offscreen only)
//   --rgba         after the run, print the last frame's RGBA bytes as one
//                  line of hex, `rgba ` first (offscreen only)
//
//   NISH_GFX_PREFIX=$PWD/build/gfx/linux-x86_64 nish examples/gfx/demos/nave.ts --link build/nave
//   ./build/nave --windowed
//   ./build/nave --offscreen --size 320x180 --time 0 --frames 1 --grid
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
import { NAVE_QUALITY_MAX, NAVE_QUALITY_MIN } from "./nave-scene.ts"
import {
  naveRunDrive,
  naveRunFrame,
  naveRunFrameMs,
  naveRunHeldLine,
  naveRunQuality,
  naveRunScene,
  naveRunSetup,
  naveRunUpdate,
} from "./nave-run.ts"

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

const HEX: string = "0123456789abcdef"
/** `pixels` as `rgba ` and two hex digits a byte, one line. */
const rgbaOf = (pixels: u8[]): string => {
  const parts: string[] = ["rgba "]
  for (let i: i32 = 0; i < pixels.length; i++) {
    const byte: i32 = toI32(pixels[i])
    parts.push(`${HEX.substring(byte >> 4, (byte >> 4) + 1)}${HEX.substring(byte & 15, (byte & 15) + 1)}`)
  }
  return parts.join("")
}

/** Runs the nave on the harness: its flags and this demo's, the loop, then the --bench line, the --held line and, with --grid, the grid. */
export const main = (): i32 => {
  const args = argv
  const bad = demoArgs(args)
  if (bad !== "") {
    console.error(bad)
    return 2
  }
  let grid: boolean = false
  let rgba: boolean = false
  let held: boolean = false
  let driving: boolean = false
  let value: boolean = false
  for (let i: i32 = 1; i < args.length; i++) {
    const flag = args[i]
    if (value) {
      value = false
    } else if (flag === "--grid") {
      grid = true
    } else if (flag === "--rgba") {
      rgba = true
    } else if (flag === "--held") {
      held = true
    } else if (flag === "--drive") {
      driving = true
    } else if (flag === "--quality") {
      if (i + 1 >= args.length) {
        console.error(`${flag} needs a value`)
        return 2
      }
      const text = args[i + 1]
      const digit: i32 = text.length === 1 ? text.charCodeAt(0) - 48 : -1
      if (!naveRunQuality(digit)) {
        console.error(`--quality wants a whole ${NAVE_QUALITY_MIN} to ${NAVE_QUALITY_MAX}, not ${text}`)
        return 2
      }
      value = true
    } else if (flag === "--frame-ms") {
      if (i + 1 >= args.length) {
        console.error(`${flag} needs a value`)
        return 2
      }
      const text = args[i + 1]
      if (!naveRunFrameMs(Number(text))) {
        console.error(`--frame-ms takes milliseconds, more than 0 up to 1000, not ${text}`)
        return 2
      }
      value = true
    }
  }
  hudSetup(demoHud())
  const app = new App(naveRunFrame)
  if (driving) {
    naveRunDrive()
  }
  app.update = naveRunUpdate
  app.setup = naveRunSetup
  app.scene = naveRunScene
  app.title = "nave"
  // The scale stays 1: a slow frame lowers the quality, never the pixels.
  app.dynamicResolution = true
  app.minScale = 1.0
  app.maxScale = 1.0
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
  demoReport("nave")
  if (held) {
    console.log(naveRunHeldLine())
  }
  if (grid && app.offscreen) {
    console.log(gridOf(app.pixels, toF64(app.width), toF64(app.height)))
  }
  if (rgba && app.offscreen) {
    console.log(rgbaOf(app.pixels))
  }
  return 0
}
