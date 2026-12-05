// Terrain (WP89 S17): a landscape drawn on the CPU, one ray a column, and
// presented through the framebuffer at the size the frame time allows. The
// landscape is terrain-sim.ts: a 2048 by 2048 height and colour map made
// once from fractal noise, ridged and carved by a river valley, lit by a low
// sun with its shadow swept over the ground. This file draws it on the demo
// harness: a frame renders into GFX_FRAMEBUFFER on every core with
// `parallelMapInto`, `gfxPresent` hands it over as one upload, and the
// runner draws it stretched over the window under the HUD and through the
// style chain, pixel art by default (`--style none` for full colour).
//
// The camera flies a closed path through the valley, dipping toward the
// water and climbing over the passes, TERRAIN_PERIOD seconds a lap. Holding
// the left button steers it: the pointer's offset from the middle turns the
// view and tilts it, eased, and on release it eases back to the path.
//
// The render size is a share of the window, `scale`, from SCALE_MIN to 1,
// capped at GFX_FRAMEBUFFER_MAX_WIDTH by GFX_FRAMEBUFFER_MAX_HEIGHT with the
// window's aspect kept. With no `--scale` it is automatic: it starts at
// SCALE_START and, every AUTO_WINDOW_MS of frames, moves toward the scale
// whose frame's time fits the display's refresh (60 Hz when it reports
// none), by the square root of the aimed time over the window's median time,
// since a frame's cost goes with its area. Without `--vsync` the time is the
// interval between frames, which holds everything the frame costs: on a
// CPU-only host the style chain, the upload and the present run on other
// threads, and `frameCpuMs`, the loop thread's own time, leaves them out and
// would climb the scale past the refresh. Under `--vsync` it is
// `frameCpuMs`: there the interval is the refresh however fast the frame is,
// and would hold a fast machine's scale where it started. The median, not the
// mean, so a few stalls in a window of fast frames do not lower it. Above the
// framebuffer's cap a larger scale draws nothing more, so the automatic scale
// stops at the cap's share of the window. `+` and `-` step the scale by
// KEY_STEP, an eighth, and turn the automatic scale off.
//
//   --scale S        a fixed scale, SCALE_MIN to 1 (the automatic one is off)
//   --frame-ms MS    time every frame as MS milliseconds, more than 0 up to
//                    1000, for the automatic scale only: a test of the
//                    controller that no runner's speed decides
//   --frame-work MS  time every frame's work, the part `frameCpuMs` reads, as
//                    MS milliseconds, more than 0 up to 1000, apart from its
//                    interval, which the other flags time
//   --frame-stall MS/EVERY  time every EVERYth frame (2 to 1000) as MS instead
//   --frame-cost FULL[/AT/LATER]  time every frame as FULL milliseconds (more
//                    than 0 up to 1000) times the drawn share squared (the
//                    scale, or less at the framebuffer's cap), the cost of a
//                    frame that goes with its area, and from frame AT (a whole
//                    1 to 100000) as LATER: the controller's closed loop on a
//                    simulated CPU, which wins over --frame-ms
//   --grid           after the run, print the last frame as a 16 by 9 grid
//                    of each cell's mean `r,g,b`, a row a line, then
//                    `inks` and the frame's colours as `rrggbb:count`, most
//                    first, at most INKS_MOST of them, the rest as
//                    `other:count`, and `mixed:count`, the pixels whose
//                    left neighbour is another colour (offscreen only)
//
// After a `--bench` run without `--grid` it prints `scale S, least L, moves
// M`: the scale the run ended at, the least it drew at, in 64ths, and how
// many times the automatic scale moved.
//
// In a page (web/terrain.ts, built with `--threads` for `--profile
// wasm-host`), the bands run on the page's worker pool, or on its one thread
// when the page is not cross-origin isolated (docs/wp89-gfx.md §21).
//
//   NISH_GFX_PREFIX=$PWD/build/gfx/linux-x86_64 nish examples/gfx/demos/terrain.ts --link build/terrain --profile speed
//   ./build/terrain --windowed
//   ./build/terrain --offscreen --size 320x180 --time 30 --frames 3 --scale 1 --bench 0 --grid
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
  SCALE_MIN,
  SCALE_START,
  terrainBegin,
  terrainFrame,
  terrainFrameCost,
  terrainFrameMs,
  terrainFrameStall,
  terrainFrameWork,
  terrainReport,
  terrainScale,
  terrainSetup,
  terrainTick,
} from "./terrain-run.ts"
import { TERRAIN_SIDE_MAX, terrainInit } from "./terrain-sim.ts"

const WIDTH: i32 = 960
const HEIGHT: i32 = 540
const COLUMNS: i32 = 16
const ROWS: i32 = 9

/** The most colours `--grid`'s `inks` line names; the rest are `other`. */
const INKS_MOST: i32 = 32
/** The digits of the `inks` line's hex colours. */
const HEX_DIGITS: string = "0123456789abcdef"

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

/**
 * `pixels`, an RGBA frame `width` wide, as `inks rrggbb:count ...`: its
 * colours, most first, at most INKS_MOST of them, then `other:count` for the
 * pixels of every colour past those, then `mixed:count` for the pixels whose
 * left neighbour in their row is another colour, which a dither raises.
 * Colours are kept in the order first seen and a colour seen once the slots
 * are full counts as other, so a frame of more than INKS_MOST colours names
 * only some of them.
 */
const inksOf = (pixels: u8[], width: f64): string => {
  const keys = new Float64Array(INKS_MOST)
  const counts = new Float64Array(INKS_MOST)
  let used: i32 = 0
  let other: f64 = 0.0
  let mixed: f64 = 0.0
  let before: f64 = -1.0
  for (let i: i32 = 0; i < pixels.length - 2; i++) {
    if (i % 4 === 0) {
      const key: f64 = toF64(pixels[i]) * 65536.0 + toF64(pixels[i + 1]) * 256.0 + toF64(pixels[i + 2])
      const at: f64 = toF64(i) / 4.0
      if (at - Math.floor(at / width) * width > 0.0 && key !== before) {
        mixed = mixed + 1.0
      }
      before = key
      let found: boolean = false
      for (let k: i32 = 0; k < keys.length && k < counts.length; k++) {
        if (k >= used) {
          break
        }
        if (keys[k] === key) {
          counts[k] = counts[k] + 1.0
          found = true
          break
        }
      }
      if (!found) {
        if (used >= 0 && used < keys.length && used < counts.length) {
          keys[used] = key
          counts[used] = 1.0
          used++
        } else {
          other = other + 1.0
        }
      }
    }
  }
  const parts: string[] = ["inks"]
  const taken = new Float64Array(INKS_MOST)
  for (let n: i32 = 0; n < INKS_MOST; n++) {
    let best: i32 = -1
    let bestCount: f64 = 0.0
    let bestKey: f64 = 0.0
    for (let k: i32 = 0; k < keys.length && k < counts.length && k < taken.length; k++) {
      if (k >= used) {
        break
      }
      if (taken[k] === 0.0 && (best < 0 || counts[k] > bestCount)) {
        best = k
        bestCount = counts[k]
        bestKey = keys[k]
      }
    }
    if (best < 0 || best >= taken.length) {
      break
    }
    taken[best] = 1.0
    let hex: string = ""
    let rest: f64 = bestKey
    for (let d: i32 = 0; d < 6; d++) {
      const digit: i32 = toI32(rest - Math.floor(rest / 16.0) * 16.0)
      if (digit >= 0 && digit < HEX_DIGITS.length) {
        hex = `${HEX_DIGITS.substring(digit, digit + 1)}${hex}`
      }
      rest = Math.floor(rest / 16.0)
    }
    parts.push(`${hex}:${bestCount}`)
  }
  parts.push(`other:${other}`)
  parts.push(`mixed:${mixed}`)
  return parts.join(" ")
}

/** The number after flag `at` in `args`, or -1 when there is none. */
const valueAfter = (args: string[], at: i32): f64 => (at + 1 < args.length ? Number(args[at + 1]) : -1.0)

/** Runs the landscape on the harness: its flags, the maps, the loop, then the --bench lines and, with --grid, the grid. */
export const main = (): i32 => {
  const args = argv
  const bad = demoArgs(args)
  if (bad !== "") {
    console.error(bad)
    return 2
  }
  let grid: boolean = false
  terrainScale(SCALE_START, true)
  for (let i: i32 = 1; i < args.length; i++) {
    const flag = args[i]
    if (flag === "--grid") {
      grid = true
    } else if (flag === "--scale") {
      const v: f64 = valueAfter(args, i)
      if (!(v >= SCALE_MIN && v <= 1.0)) {
        console.error(
          `--scale takes a share of the window, ${SCALE_MIN} to 1, not ${i + 1 < args.length ? args[i + 1] : "nothing"}`
        )
        return 2
      }
      terrainScale(v, false)
    } else if (flag === "--frame-ms") {
      const v: f64 = valueAfter(args, i)
      if (!(v > 0.0 && v <= 1000.0)) {
        console.error(
          `--frame-ms takes milliseconds, more than 0 up to 1000, not ${i + 1 < args.length ? args[i + 1] : "nothing"}`
        )
        return 2
      }
      terrainFrameMs(v)
    } else if (flag === "--frame-work") {
      const v: f64 = valueAfter(args, i)
      if (!(v > 0.0 && v <= 1000.0)) {
        console.error(
          `--frame-work takes milliseconds, more than 0 up to 1000, not ${i + 1 < args.length ? args[i + 1] : "nothing"}`
        )
        return 2
      }
      terrainFrameWork(v)
    } else if (flag === "--frame-stall") {
      const text: string = i + 1 < args.length ? args[i + 1] : ""
      const slash: i32 = text.indexOf("/")
      let ms: f64 = -1.0
      let every: f64 = -1.0
      if (slash > 0 && slash < text.length) {
        ms = Number(text.substring(0, slash))
        every = Number(text.substring(slash + 1, text.length))
      }
      if (!(ms > 0.0 && ms <= 1000.0 && every >= 2.0 && every <= 1000.0 && Math.floor(every) === every)) {
        console.error(
          `--frame-stall takes MS/EVERY: MS more than 0 up to 1000, EVERY a whole 2 to 1000, not ${text}`
        )
        return 2
      }
      terrainFrameStall(ms, every)
    } else if (flag === "--frame-cost") {
      const text: string = i + 1 < args.length ? args[i + 1] : ""
      const first: i32 = text.indexOf("/")
      const rest: string = first >= 0 && first < text.length ? text.substring(first + 1, text.length) : ""
      const second: i32 = rest.indexOf("/")
      const full: f64 = Number(first >= 0 ? text.substring(0, first) : text)
      const at: f64 = second >= 0 ? Number(rest.substring(0, second)) : 0.0
      const later: f64 =
        second >= 0 && second < rest.length ? Number(rest.substring(second + 1, rest.length)) : 0.0
      const lateOk: boolean =
        first < 0 ||
        (second >= 0 &&
          at >= 1.0 &&
          at <= 100000.0 &&
          Math.floor(at) === at &&
          later > 0.0 &&
          later <= 1000.0)
      if (!(full > 0.0 && full <= 1000.0 && lateOk)) {
        console.error(
          `--frame-cost takes FULL or FULL/AT/LATER: FULL and LATER more than 0 up to 1000, AT a whole 1 to 100000, not ${text}`
        )
        return 2
      }
      terrainFrameCost(full, at, later)
    }
  }
  terrainBegin()
  if (!terrainInit(TERRAIN_SIDE_MAX)) {
    console.error("terrain: the maps were not made")
    return 1
  }
  demoDefaultStyle("pixel")
  hudSetup(demoHud())
  const app = new App(terrainFrame)
  app.step = terrainTick
  app.setup = terrainSetup
  app.post = chainPost
  app.title = "terrain"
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
  demoReport("terrain")
  if (grid && app.offscreen) {
    console.log(gridOf(app.pixels, toF64(app.width), toF64(app.height)))
    console.log(inksOf(app.pixels, toF64(app.width)))
  } else if (!grid) {
    console.log(terrainReport())
  }
  return 0
}
