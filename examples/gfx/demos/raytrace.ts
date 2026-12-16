// Ray tracer (WP101 S4): glass, mirror and matte spheres on a checker floor
// under an area light, traced on the CPU and refined to a clean image. The
// scene and the tracer are raytrace-kernel.ts: a frame is one sample a pixel,
// traced in bands of rows on every core with `parallelMapInto` and four
// pixels at a time with simd, and added to an f32 accumulator; the tone map
// turns the accumulator's mean into the frame. raytrace-run.ts drives it.
//
// While the camera moves each frame is one fresh sample at the window's
// size, taking the middle of every random choice so it has hard shadows and
// no grain, lent to the runner with `gfxPresentPixels`. While a
// moving frame misses its budget (the display's refresh, 60 Hz when it reports
// none) three times in a row the moving frames draw at half size into
// GFX_FRAMEBUFFER, upscaled nearest by `gfxPresent`, until eight in a row
// would fit at full size. Once the camera stops, every frame adds a sample at
// the window's size with its choices drawn at random, so the shadows soften
// within about a second.
//
// Dragging with the left button or one finger orbits the camera, the wheel
// and a two-finger pinch dolly it, the arrow keys turn it and `+` and `-`
// dolly it. Input moves an aim, and the camera eases toward it by
// `1 - exp(-12 dt)` of the gap a frame, dt the measured frame time; a
// released drag keeps spinning, at 2 radians a second at most, and slows. After two seconds without
// input the camera orbits by itself, turning for eight seconds and resting
// for four, so the image refines between turns; input takes over at once.
//
//   --drive          play scripted input: a mouse drag, two wheel notches, a
//                    pinch, a touch drag and two keys in the first 3 s
//   --frame-ms MS    time every frame as MS milliseconds, more than 0 up to 1000
//   --frame-cost MS  price a moving frame at MS milliseconds at full size and
//                    a quarter of that at half size, for the divisor
//   --cost-after N MS  from frame N on (every frame drawn counts, from 0, up
//                    to 1023), price a moving frame as `--frame-cost MS`;
//                    three times at most, each at a later frame
//   --scalar         trace one pixel at a time instead of four with simd
//   --grid           after the run, print the last frame as a 64 by 36 grid of
//                    each cell's mean `r,g,b`, a row a line (offscreen only)
//   --trace          after the run, print a `trace` line a frame: its dt, the
//                    pose, the aim, the divisor and 1 when it moved
//   --pixels         after the run, print the last frame's RGBA bytes in hex,
//                    a row of pixels a line (offscreen only)
//
// After a run without `--grid` or `--pixels` it prints `pose Y P D, samples S,
// divisor D, flips F, moving M, still T, refused R`, R the frames whose tone
// map or present was refused. Under `--time T` the pose is fixed at the
// orbit's yaw for T seconds and every frame refines it.
//
// In a page (web/raytrace.ts, built with `--threads` for `--profile
// wasm-host`), the bands run on the page's worker pool, or on its one thread
// when the page is not cross-origin isolated.
//
//   NISH_GFX_PREFIX=$PWD/build/gfx/linux-x86_64 nish examples/gfx/demos/raytrace.ts --link build/raytrace --profile speed
//   ./build/raytrace --windowed
//   ./build/raytrace --offscreen --size 320x180 --time 4 --frames 32 --grid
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
import { raytraceSetSimd } from "./raytrace-kernel.ts"
import {
  RAYTRACE_TRACE_FIELDS,
  RAYTRACE_TRACE_FRAMES,
  raytraceRunBegin,
  raytraceRunCostAfter,
  raytraceRunDrive,
  raytraceRunFrame,
  raytraceRunFrameCost,
  raytraceRunFrameMs,
  raytraceRunReport,
  raytraceRunTrace,
  raytraceRunTraced,
  raytraceRunTracing,
  raytraceRunUpdate,
} from "./raytrace-run.ts"

const WIDTH: i32 = 960
const HEIGHT: i32 = 540
const COLUMNS: i32 = 64
const ROWS: i32 = 36

/** `pixels`, an RGBA frame `width` by `height`, as COLUMNS by ROWS cells of each one's mean `r,g,b`. */
const gridOf = (pixels: u8[], width: f64, height: f64): string => {
  const lines: string[] = []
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
          const i: i32 = toI32((y * width + x) * 4.0)
          if (i >= 0 && i < pixels.length - 2) {
            r = r + toF64(pixels[i])
            g = g + toF64(pixels[i + 1])
            b = b + toF64(pixels[i + 2])
            n = n + 1.0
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

/** Each byte 0 to 255 as its two lower-case hex digits. */
const hexBytes = (): string[] => {
  const digits: string[] = ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9", "a", "b", "c", "d", "e", "f"]
  const out: string[] = []
  for (const hi of digits) {
    for (const lo of digits) {
      out.push(`${hi}${lo}`)
    }
  }
  return out
}

/** `pixels`, an RGBA frame `width` pixels wide, as hex: a row of pixels a line. */
const hexOf = (pixels: u8[], width: i32): string => {
  const table = hexBytes()
  const row: i32 = (width & 4095) * 4
  const lines: string[] = []
  let parts: string[] = []
  for (let i: i32 = 0; i < pixels.length; i++) {
    const v: i32 = toI32(pixels[i])
    parts.push(v < table.length ? table[v] : "00")
    if (parts.length >= row) {
      lines.push(parts.join(""))
      parts = []
    }
  }
  return lines.join("\n")
}

/** The milliseconds after flag `at` in `args`, more than 0 up to 1000, or -1 when they are not. */
const msAfter = (args: string[], at: i32): f64 => {
  const v: f64 = at + 1 < args.length ? numberOf(args[at + 1]) : -1.0
  return v > 0.0 && v <= 1000.0 ? v : -1.0
}

/** Runs the ray tracer on the harness: its flags, the loop, then the --bench line and the pixels, grid, trace or report. */
export const main = (): i32 => {
  const args = argv
  const bad = demoArgs(args)
  if (bad !== "") {
    console.error(bad)
    return 2
  }
  let grid: boolean = false
  let tracing: boolean = false
  let hex: boolean = false
  for (let i: i32 = 1; i < args.length; i++) {
    const flag = args[i]
    if (flag === "--grid") {
      grid = true
    } else if (flag === "--pixels") {
      hex = true
    } else if (flag === "--trace") {
      tracing = true
    } else if (flag === "--drive") {
      raytraceRunDrive(true)
    } else if (flag === "--scalar") {
      raytraceSetSimd(false)
    } else if (flag === "--frame-ms" || flag === "--frame-cost") {
      const v: f64 = msAfter(args, i)
      if (v < 0.0) {
        console.error(
          `${flag} takes milliseconds, more than 0 up to 1000, not ${i + 1 < args.length ? args[i + 1] : "nothing"}`
        )
        return 2
      }
      if (flag === "--frame-ms") {
        raytraceRunFrameMs(v)
      } else {
        raytraceRunFrameCost(v)
      }
    } else if (flag === "--cost-after") {
      const atText: string = i < args.length - 1 ? args[i + 1] : ""
      const msText: string = i < args.length - 2 ? args[i + 2] : ""
      const at: f64 = numberOf(atText)
      const v: f64 = numberOf(msText)
      if (
        !(at >= 0.0 && at < toF64(RAYTRACE_TRACE_FRAMES) && Math.floor(at) === at) ||
        !(v > 0.0 && v <= 1000.0)
      ) {
        console.error(
          `--cost-after takes a frame from 0 up to ${RAYTRACE_TRACE_FRAMES - 1} and milliseconds, more than 0 up to 1000, not ${atText === "" ? "nothing" : `${atText} ${msText}`}`
        )
        return 2
      }
      if (!raytraceRunCostAfter(at, v)) {
        console.error("--cost-after takes three changes at most, each at a later frame than the one before")
        return 2
      }
    }
  }
  raytraceRunTracing(tracing)
  raytraceRunBegin()
  hudSetup(demoHud())
  const app = new App(raytraceRunFrame)
  app.update = raytraceRunUpdate
  app.title = "raytrace"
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
  demoReport("raytrace")
  if (tracing) {
    const n: i32 = raytraceRunTraced()
    for (let f: i32 = 0; f < n; f++) {
      const fields: string[] = ["trace"]
      for (let k: i32 = 0; k < RAYTRACE_TRACE_FIELDS; k++) {
        fields.push(`${raytraceRunTrace(f, k)}`)
      }
      console.log(fields.join(" "))
    }
  }
  if (hex && app.offscreen) {
    console.log(hexOf(app.pixels, app.width))
  }
  if (grid && app.offscreen) {
    console.log(gridOf(app.pixels, toF64(app.width), toF64(app.height)))
  } else if (!grid && !hex) {
    console.log(raytraceRunReport())
  }
  return 0
}
