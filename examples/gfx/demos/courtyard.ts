// The courtyard demo (WP113 S7): a stone court at dusk, built from the 3D
// modules of nish/gfx. Brick, tile and stone are pictures made at start, with
// bumps that catch the light; a low sun casts one soft shadow map; lamps glow;
// and what the camera cannot see is not drawn. courtyard-place.ts lays the
// court out, courtyard-images.ts makes its pictures, courtyard-scene.ts draws
// it, courtyard-camera.ts moves the eye and courtyard-run.ts reads the input.
//
// Drag with the left button or a finger to go round; the wheel and a
// two-finger pinch move in and out. Click or tap a metal sphere to make it
// glow, and again to stop it. Left alone for three seconds, the camera goes
// slowly round by itself.
//
//   --cull-off     draw every object, whether the camera can see it or not
//   --play LIST    push input as the frames go by, for tests: events of five
//                  numbers, frame,kind,finger,x,y (courtyard-run.ts)
//   --frame-ms MS  step every frame by MS milliseconds, more than 0 up to 1000
//   --scale S      draw at S of the picture's width and height, 0.5 to 1, with
//                  S rounded down to a sixteenth, and spread that over the
//                  whole of it; 1 without the flag
//   --held         after the --bench line, print a JSON line of the objects
//                  drawn, the camera's pose and the spheres
//   --held-each    print that line after every frame too, `each ` first
//   --grid         after the run, print the last frame as a 64 by 36 grid
//                  of each cell's mean `r,g,b`, a row a line (offscreen only)
//   --rgba         after the run, print the last frame's RGBA bytes as one
//                  line of hex, `rgba ` first (offscreen only)
//
//   NISH_GFX_PREFIX=$PWD/build/gfx/linux-x86_64 nish examples/gfx/demos/courtyard.ts --link build/courtyard
//   ./build/courtyard --windowed
//   ./build/courtyard --offscreen --size 320x180 --time 0 --frames 1 --grid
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
  courtyardRunFrame,
  courtyardRunFrameMs,
  courtyardRunHeldLine,
  courtyardRunPlay,
  courtyardRunScene,
  courtyardRunSetup,
  courtyardRunUpdate,
} from "./courtyard-run.ts"
import { courtyardCulling, courtyardSign } from "./courtyard-scene.ts"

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

/** The sign's picture, from the root of the repository. */
const SIGN: string = "examples/gfx/demos/web/courtyard-sign.png"

/** Makes the courtyard and hangs its sign. */
const hung = (): void => {
  courtyardRunSetup()
  courtyardSign(SIGN)
}

/** A frame of the courtyard with `--held-each`: its line follows it. */
const heldFrame = (alpha: f64): void => {
  courtyardRunFrame(alpha)
  console.log(`each ${courtyardRunHeldLine()}`)
}

/** Runs the courtyard on the harness: its flags and this demo's, the loop, then the --bench line, the --held line and, with --grid, the grid. */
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
    } else if (flag === "--cull-off") {
      courtyardCulling(false)
    } else if (flag === "--play") {
      if (i + 1 >= args.length || !courtyardRunPlay(args[i + 1])) {
        console.error("--play takes events of five numbers, frame,kind,finger,x,y, 80 at most")
        return 2
      }
      value = true
    } else if (flag === "--frame-ms") {
      if (i + 1 >= args.length || !courtyardRunFrameMs(Number(args[i + 1]))) {
        console.error("--frame-ms takes milliseconds, more than 0 up to 1000")
        return 2
      }
      value = true
    } else if (flag === "--scale") {
      scale = i + 1 < args.length ? Number(args[i + 1]) : 0.0
      if (!(scale >= 0.5 && scale <= 1.0)) {
        console.error("--scale takes a number from 0.5 to 1")
        return 2
      }
      value = true
    }
  }
  hudSetup(demoHud())
  const app = new App(each ? heldFrame : courtyardRunFrame)
  app.update = courtyardRunUpdate
  app.setup = hung
  app.scene = courtyardRunScene
  app.title = "courtyard"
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
  demoReport("courtyard")
  if (held) {
    console.log(courtyardRunHeldLine())
  }
  if (grid && app.offscreen) {
    console.log(gridOf(app.pixels, toF64(app.width), toF64(app.height)))
  }
  if (rgba && app.offscreen) {
    console.log(rgbaOf(app.pixels))
  }
  return 0
}
