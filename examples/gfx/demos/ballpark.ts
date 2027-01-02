// The ballpark demo (WP117 S5): a small ballpark at dusk, made only of code,
// with no model file and no picture file. ballpark-place.ts builds its models
// from nish/gfx/solids, merge, curve and sweep; ballpark-pictures.ts paints its
// grass, wire, sign and scoreboard with nish/gfx/drawing and letters them with
// nish/gfx/lettering; ballpark-scene.ts draws it; ballpark-game.ts moves the
// ball and the camera; and ballpark-run.ts reads the input.
//
// Click, tap or press space to hit the ball. It flies along its curve over the
// fence, and when it lands the scoreboard is painted again with one more home
// run, up to 99. The camera turns slowly from side to side by itself.
//
//   --play LIST    press things as the frames go by, for tests: pairs of
//                  numbers, frame,kind (ballpark-run.ts)
//   --frame-ms MS  step every frame by MS milliseconds, more than 0 up to 100
//   --scale S      draw at S of the picture's width and height, 0.5 to 1, with
//                  S rounded down to a sixteenth, and spread that over the
//                  whole of it; 1 without the flag
//   --held         after the --bench line, print a JSON line of the ball, the
//                  home runs and the frames drawn
//   --held-each    print that line after every frame too, `each ` first
//   --grid         after the run, print the last frame as a 64 by 36 grid
//                  of each cell's mean `r,g,b`, a row a line (offscreen only)
//   --rgba         after the run, print the last frame's RGBA bytes as one
//                  line of hex, `rgba ` first (offscreen only)
//
//   NISH_GFX_PREFIX=$PWD/build/gfx/linux-x86_64 nish examples/gfx/demos/ballpark.ts --link build/ballpark
//   ./build/ballpark --windowed
//   ./build/ballpark --offscreen --size 320x180 --time 0 --frames 1 --grid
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
  demoVsync,
  demoWidth,
} from "./harness.ts"
import { hudSetup } from "./hud.ts"
import {
  ballparkRunFrame,
  ballparkRunFrameMs,
  ballparkRunHeldLine,
  ballparkRunPlay,
  ballparkRunScene,
  ballparkRunSetup,
  ballparkRunSound,
  ballparkRunUpdate,
} from "./ballpark-run.ts"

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
  for (const pixel of pixels) {
    const byte: i32 = toI32(pixel)
    parts.push(`${HEX.substring(byte >> 4, (byte >> 4) + 1)}${HEX.substring(byte & 15, (byte & 15) + 1)}`)
  }
  return parts.join("")
}

/** A frame of the ballpark with `--held-each`: its line follows it. */
const heldFrame = (alpha: f64): void => {
  ballparkRunFrame(alpha)
  console.log(`each ${ballparkRunHeldLine()}`)
}

/**
 * Runs the ballpark on the harness: its flags and this demo's, the loop, then
 * the --bench line, the --held line and, with --grid, the grid.
 */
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
  let each: boolean = false
  let scale: f64 = 1.0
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
    } else if (flag === "--held-each") {
      each = true
    } else if (flag === "--play") {
      if (i + 1 >= args.length || !ballparkRunPlay(args[i + 1])) {
        console.error(
          "--play takes pairs of whole numbers, frame,kind, with a frame from 1 to 100000 and a kind from 0 to 2, 40 at most"
        )
        return 2
      }
      value = true
    } else if (flag === "--frame-ms") {
      if (i + 1 >= args.length || !ballparkRunFrameMs(numberOf(args[i + 1]))) {
        console.error("--frame-ms takes milliseconds, more than 0 up to 100")
        return 2
      }
      value = true
    } else if (flag === "--scale") {
      scale = i + 1 < args.length ? numberOf(args[i + 1]) : 0.0
      if (!(scale >= 0.5 && scale <= 1.0)) {
        console.error("--scale takes a number from 0.5 to 1")
        return 2
      }
      value = true
    }
  }
  hudSetup(demoHud())
  const app = new App(each ? heldFrame : ballparkRunFrame)
  app.update = ballparkRunUpdate
  app.setup = ballparkRunSetup
  app.scene = ballparkRunScene
  app.title = "ballpark"
  // The scale stays where --scale put it, so a frame draws the same at every speed.
  app.dynamicResolution = true
  app.minScale = scale
  app.maxScale = scale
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
  demoReport("ballpark")
  if (held) {
    console.log(ballparkRunHeldLine())
  }
  if (!ballparkRunSound()) {
    console.error("the ballpark was not made, or its scoreboard not painted again")
    return 1
  }
  if (grid && app.offscreen) {
    console.log(gridOf(app.pixels, toF64(app.width), toF64(app.height)))
  }
  if (rgba && app.offscreen) {
    console.log(rgbaOf(app.pixels))
  }
  return 0
}
