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
// A wasm32 build with `--profile wasm-host` (a page) fails to link: that
// profile does not link `nish:parallel` (docs/wp89-gfx.md §20). In the
// wasm32 twin's source, `parallelMapInto` runs each band on the one thread.
//
//   NISH_GFX_PREFIX=$PWD/build/gfx/linux-x86_64 nish examples/gfx/demos/terrain.ts --link build/terrain --profile speed
//   ./build/terrain --windowed
//   ./build/terrain --offscreen --size 320x180 --time 30 --frames 3 --scale 1 --bench 0 --grid
// smoke: skip links SDL3 and wgpu-native, which the examples job does not install; tests/gfx.js runs it
import { App, frameCpuMs, frameRefreshHz, frameTimeMs, runApp } from "nish/gfx"
import {
  GFX_FRAMEBUFFER,
  GFX_FRAMEBUFFER_MAX_HEIGHT,
  GFX_FRAMEBUFFER_MAX_WIDTH,
  gfxPresent,
} from "nish/gfx/framebuffer"
import { gfxReadInput } from "nish/gfx/input"
import { Camera2D, SpriteBatch } from "nish/gfx/sprite"
import { ACTION_PRESS, ACTION_RELEASE, EVENT_KEY, EVENT_MOUSE, KEY_CHAR, MOUSE_LEFT } from "nish/term"
import { argv } from "nish:process"
import { chainPost, chainSetup } from "./chain.ts"
import { demoArgs, demoReport } from "./cli.ts"
import {
  demoDefaultStyle,
  demoFrame,
  demoFrameEnd,
  demoFrames,
  demoFullscreen,
  demoHeight,
  demoHud,
  demoInput,
  demoOffscreen,
  demoStart,
  demoTime,
  demoVsync,
  demoWidth,
} from "./harness.ts"
import { hudDraw, hudInput, hudSetup } from "./hud.ts"
import { TERRAIN_SIDE_MAX, terrainInit, terrainRender } from "./terrain-sim.ts"

const WIDTH: i32 = 960
const HEIGHT: i32 = 540
const COLUMNS: i32 = 16
const ROWS: i32 = 9

/** The scale a run starts at, a share of the window's side. */
const SCALE_START: f64 = 0.5
/** The least scale: an eighth of the window's side. */
const SCALE_MIN: f64 = 0.125
/** The scale moves in whole steps of this: 64ths. */
const SCALE_STEP: f64 = 1.0 / 64.0
/** What `+` and `-` move the scale by: an eighth. */
const KEY_STEP: f64 = 1.0 / 8.0
/** The most colours `--grid`'s `inks` line names; the rest are `other`. */
const INKS_MOST: i32 = 32
/** The digits of the `inks` line's hex colours. */
const HEX_DIGITS: string = "0123456789abcdef"

/** The share of the refresh period the automatic scale aims a frame at. */
const AUTO_AIM: f64 = 0.85
/** A window whose median frame is past the period times this lowers the scale. */
const AUTO_HIGH: f64 = 1.1
/** A window whose median frame is under the period times this raises it. */
const AUTO_LOW: f64 = 0.7
/** The frame time a window gathers before the scale moves. */
const AUTO_WINDOW_MS: f64 = 250.0
/** The frames after a move that are not measured: the first holds the new size's first use. */
const AUTO_SETTLE: f64 = 2.0
/** The most one move scales the side by, down and up: a quarter and twice the area. */
const AUTO_DOWN: f64 = 0.5
const AUTO_UP: f64 = 1.41
/** The most frames a window holds; a window of very fast frames moves when it fills. */
const AUTO_WINDOW_MAX: i32 = 1024
/** The refresh rate the automatic scale aims at when the display reports none. */
const HZ_DEFAULT: f64 = 60.0

/** The longest step of the clock, in seconds: a stall does not jump the camera. */
const DT_MAX: f64 = 0.1
/** How fast the view eases toward where the pointer steers it, per second. */
const EASE: f64 = 3.0
/** The most the pointer turns the view, in radians, at the window's edge. */
const YAW_MOST: f64 = 0.7
/** Where the horizon sits above the middle, a share of the height, and the most the pointer tilts it. */
const PITCH_BASE: f64 = 0.06
const PITCH_MOST: f64 = 0.18

// STATE: [SCALE] the scale, [LEAST] the least it drew at, [AUTO] 1 while
// it is automatic, [AUTO_FRAMES] frames since its last move, [AUTO_SUM]
// the window's frame time so far, [FRAME_MS] `--frame-ms` (0 without),
// [STALL_MS] and [STALL_EVERY] `--frame-stall`, [FRAME] frames drawn,
// [CLOCK] the camera's seconds, [YAW] and [PITCH] the view now,
// [AIM_YAW] and [AIM_PITCH] where the pointer steers it, [HELD] 1 while
// the left button is down, [MOVES] the automatic scale's moves, [COST_FULL],
// [COST_AT] and [COST_LATER] `--frame-cost` (0 without), [FRAME_WORK]
// `--frame-work` (0 without).
const STATE = new Float64Array(20)
const SCALE: i32 = 0
const LEAST: i32 = 1
const AUTO: i32 = 2
const AUTO_FRAMES: i32 = 3
const AUTO_SUM: i32 = 4
const FRAME_MS: i32 = 5
const STALL_MS: i32 = 6
const STALL_EVERY: i32 = 7
const FRAME: i32 = 8
const CLOCK: i32 = 9
const YAW: i32 = 10
const PITCH: i32 = 11
const AIM_YAW: i32 = 12
const AIM_PITCH: i32 = 13
const HELD: i32 = 14
const MOVES: i32 = 15
const COST_FULL: i32 = 16
const COST_AT: i32 = 17
const COST_LATER: i32 = 18
const FRAME_WORK: i32 = 19

/** The window's frame times, the first `measured` of them this window. */
const WINDOW = new Float64Array(AUTO_WINDOW_MAX)

/** Declares the chain's shaders and targets before the first frame. */
const setup = (): void => {
  chainSetup()
}

/** `scale` held to SCALE_MIN..1 in whole SCALE_STEPs. */
const stepped = (scale: f64): f64 => {
  const s: f64 = Math.round(scale / SCALE_STEP) * SCALE_STEP
  return Math.min(Math.max(s, SCALE_MIN), 1.0)
}

/** A step: the harness's and the HUD's input, then `+`, `-` and where the pointer steers. */
const tick = (): void => {
  const input = gfxReadInput()
  demoInput(input)
  hudInput(input)
  const events = input.step.events
  for (let i: i32 = 0; i < events.length; i++) {
    const e = events[i]
    if (e.type === EVENT_KEY && e.action === ACTION_PRESS && e.key === KEY_CHAR) {
      if (e.code === 43 || e.code === 61) {
        STATE[AUTO] = 0.0
        STATE[SCALE] = stepped(STATE[SCALE] + KEY_STEP)
      } else if (e.code === 45) {
        STATE[AUTO] = 0.0
        STATE[SCALE] = stepped(STATE[SCALE] - KEY_STEP)
      }
    } else if (e.type === EVENT_MOUSE && e.button === MOUSE_LEFT) {
      if (e.action === ACTION_PRESS) {
        STATE[HELD] = 1.0
      } else if (e.action === ACTION_RELEASE) {
        STATE[HELD] = 0.0
      }
    }
  }
  const w: f64 = Math.max(demoWidth(), 1.0)
  const h: f64 = Math.max(demoHeight(), 1.0)
  const across: f64 = Math.min(Math.max((toF64(input.mouseX) / w) * 2.0 - 1.0, -1.0), 1.0)
  const down: f64 = Math.min(Math.max((toF64(input.mouseY) / h) * 2.0 - 1.0, -1.0), 1.0)
  const held: f64 = STATE[HELD]
  STATE[AIM_YAW] = across * YAW_MOST * held
  STATE[AIM_PITCH] = PITCH_BASE - down * PITCH_MOST * held
}

/**
 * The middle of the window's first `n` frame times, the lower of the two for
 * an even `n`. A stall moves a window's mean by its whole length over the
 * window's frames, and its median not at all while fewer than half of the
 * frames stall: a window of 5 ms frames and one of 200 ms has a mean of
 * 24.5 ms in ten frames, which would lower the scale, and a median of 5.
 */
const windowMedian = (n: i32): f64 => {
  const last: f64 = Math.min(toF64(n), toF64(WINDOW.length))
  const middle: f64 = Math.floor((last - 1.0) / 2.0)
  for (let i: i32 = 0; i < WINDOW.length; i++) {
    if (toF64(i) >= last) {
      break
    }
    const v: f64 = WINDOW[i]
    let below: f64 = 0.0
    let same: f64 = 0.0
    for (let j: i32 = 0; j < WINDOW.length; j++) {
      if (toF64(j) >= last) {
        break
      }
      if (WINDOW[j] < v) {
        below = below + 1.0
      } else if (WINDOW[j] === v) {
        same = same + 1.0
      }
    }
    if (below <= middle && middle < below + same) {
      return v
    }
  }
  return 0.0
}

/**
 * The automatic scale after a window whose median frame took `frameMs`,
 * against a refresh period of `periodMs`: unchanged inside the band, else
 * moved by the square root of the aimed time over that frame (the frame's
 * cost goes with its area, the scale's square), by at most AUTO_DOWN and
 * AUTO_UP, in whole SCALE_STEPs from SCALE_MIN to 1.
 */
const autoScale = (scale: f64, frameMs: f64, periodMs: f64): f64 => {
  if (!(frameMs > 0.0) || !(periodMs > 0.0)) {
    return scale
  }
  if (frameMs <= periodMs * AUTO_HIGH && frameMs >= periodMs * AUTO_LOW) {
    return scale
  }
  const by: f64 = Math.min(Math.max(Math.sqrt((periodMs * AUTO_AIM) / frameMs), AUTO_DOWN), AUTO_UP)
  return stepped(scale * by)
}

/**
 * Adds the last frame's time, `ms`, to the automatic scale's window, and its
 * interval, `wallMs`, to the window's length, and once the window is full
 * moves the scale by the window's median time, to at most `top`. A frame
 * with no time is not counted, so every counted frame has its WINDOW slot.
 */
const autoStep = (ms: f64, wallMs: f64, top: f64): void => {
  if (!(ms > 0.0)) {
    return
  }
  const frames: f64 = STATE[AUTO_FRAMES] + 1.0
  STATE[AUTO_FRAMES] = frames
  if (frames <= AUTO_SETTLE) {
    return
  }
  const sum: f64 = STATE[AUTO_SUM] + Math.max(wallMs, ms)
  STATE[AUTO_SUM] = sum
  const measured: f64 = frames - AUTO_SETTLE
  const at: i32 = toI32(measured - 1.0)
  if (at >= 0 && at < WINDOW.length) {
    WINDOW[at] = ms
  }
  if ((sum < AUTO_WINDOW_MS && measured < toF64(AUTO_WINDOW_MAX)) || measured < 3.0) {
    return
  }
  const synthetic: boolean = STATE[FRAME_MS] > 0.0 || STATE[COST_FULL] > 0.0
  const hz: f64 = !synthetic && frameRefreshHz() > 0.0 ? frameRefreshHz() : HZ_DEFAULT
  const typical: f64 = windowMedian(toI32(measured))
  const next: f64 = Math.min(autoScale(STATE[SCALE], typical, 1000.0 / hz), top)
  STATE[AUTO_SUM] = 0.0
  STATE[AUTO_FRAMES] = next === STATE[SCALE] ? AUTO_SETTLE : 0.0
  STATE[MOVES] = next === STATE[SCALE] ? STATE[MOVES] : STATE[MOVES] + 1.0
  STATE[SCALE] = next
  STATE[LEAST] = Math.min(STATE[LEAST], next)
}

/** The share of a `w` by `h` window the framebuffer's cap allows, the window's aspect kept. */
const capOf = (w: f64, h: f64): f64 =>
  Math.min(toF64(GFX_FRAMEBUFFER_MAX_WIDTH) / w, toF64(GFX_FRAMEBUFFER_MAX_HEIGHT) / h)

/**
 * The share of the window the frame renders: the scale, or less where the
 * framebuffer's cap is reached first, so the window's aspect is kept.
 */
const shareOf = (w: f64, h: f64): f64 => Math.min(STATE[SCALE], capOf(w, h))

/**
 * The highest scale the automatic one takes in a `w` by `h` window: the
 * cap's share in whole SCALE_STEPs down, from SCALE_MIN to 1. Above it a
 * larger scale renders the same frame, and the controller would climb on
 * frames that do not grow.
 */
const autoTop = (w: f64, h: f64): f64 =>
  Math.min(Math.max(Math.floor(capOf(w, h) / SCALE_STEP) * SCALE_STEP, SCALE_MIN), 1.0)

/**
 * A frame: the clock and the automatic scale moved by the last frame's
 * time (or fixed by `--time`), the view eased toward where the pointer
 * steers it, the landscape rendered into the framebuffer and presented,
 * then the HUD as the overlay.
 */
const frame = (alpha: f64): void => {
  demoFrame()
  const w: f64 = Math.max(demoWidth(), 1.0)
  const h: f64 = Math.max(demoHeight(), 1.0)
  const fixed: f64 = demoTime()
  if (fixed >= 0.0) {
    STATE[CLOCK] = fixed
    STATE[YAW] = 0.0
    STATE[PITCH] = PITCH_BASE
  } else {
    const stalled: boolean =
      STATE[STALL_EVERY] > 0.0 &&
      Math.floor((STATE[FRAME] + 1.0) / STATE[STALL_EVERY]) * STATE[STALL_EVERY] === STATE[FRAME] + 1.0
    const drawn: f64 = shareOf(w, h)
    const late: boolean = STATE[COST_AT] > 0.0 && STATE[FRAME] + 1.0 >= STATE[COST_AT]
    const cost: f64 = (late ? STATE[COST_LATER] : STATE[COST_FULL]) * drawn * drawn
    let ms: f64 = cost
    if (STATE[COST_FULL] <= 0.0) {
      ms = STATE[FRAME_MS] > 0.0 ? STATE[FRAME_MS] : frameTimeMs()
    }
    let work: f64 = STATE[COST_FULL] > 0.0 || STATE[FRAME_MS] > 0.0 ? ms : frameCpuMs()
    if (STATE[FRAME_WORK] > 0.0) {
      work = STATE[FRAME_WORK]
    }
    if (stalled) {
      ms = STATE[STALL_MS]
      work = STATE[STALL_MS]
    }
    if (STATE[AUTO] !== 0.0) {
      const top: f64 = autoTop(w, h)
      STATE[SCALE] = Math.min(STATE[SCALE], top)
      const steer: f64 = demoVsync() ? work : ms
      autoStep(steer, ms, top)
    }
    const dt: f64 = Math.min(Math.max(ms / 1000.0, 0.0), DT_MAX)
    STATE[CLOCK] = STATE[CLOCK] + dt
    const ease: f64 = Math.min(dt * EASE, 1.0)
    STATE[YAW] = STATE[YAW] + (STATE[AIM_YAW] - STATE[YAW]) * ease
    STATE[PITCH] = STATE[PITCH] + (STATE[AIM_PITCH] - STATE[PITCH]) * ease
    STATE[FRAME] = STATE[FRAME] >= 1048575.0 ? 0.0 : STATE[FRAME] + 1.0
  }
  const share: f64 = shareOf(w, h)
  const rw: i32 = toI32(Math.min(Math.max(Math.round(w * share), 1.0), toF64(GFX_FRAMEBUFFER_MAX_WIDTH)))
  const rh: i32 = toI32(Math.min(Math.max(Math.round(h * share), 1.0), toF64(GFX_FRAMEBUFFER_MAX_HEIGHT)))
  if (terrainRender(GFX_FRAMEBUFFER, rw, rh, STATE[CLOCK], STATE[YAW], STATE[PITCH])) {
    gfxPresent(rw, rh)
  } else {
    gfxPresent(0, 0)
  }
  const batch = new SpriteBatch(new Camera2D(w, h))
  const black: f64 = 0.0
  batch.clear(black, black, black)
  batch.overlay()
  hudDraw(batch)
  batch.end()
  demoFrameEnd()
}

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
  STATE[SCALE] = SCALE_START
  STATE[AUTO] = 1.0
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
      STATE[SCALE] = stepped(v)
      STATE[AUTO] = 0.0
    } else if (flag === "--frame-ms") {
      const v: f64 = valueAfter(args, i)
      if (!(v > 0.0 && v <= 1000.0)) {
        console.error(
          `--frame-ms takes milliseconds, more than 0 up to 1000, not ${i + 1 < args.length ? args[i + 1] : "nothing"}`
        )
        return 2
      }
      STATE[FRAME_MS] = v
    } else if (flag === "--frame-work") {
      const v: f64 = valueAfter(args, i)
      if (!(v > 0.0 && v <= 1000.0)) {
        console.error(
          `--frame-work takes milliseconds, more than 0 up to 1000, not ${i + 1 < args.length ? args[i + 1] : "nothing"}`
        )
        return 2
      }
      STATE[FRAME_WORK] = v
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
      STATE[STALL_MS] = ms
      STATE[STALL_EVERY] = every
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
      STATE[COST_FULL] = full
      STATE[COST_AT] = at
      STATE[COST_LATER] = later
    }
  }
  STATE[LEAST] = STATE[SCALE]
  STATE[PITCH] = PITCH_BASE
  STATE[AIM_PITCH] = PITCH_BASE
  if (!terrainInit(TERRAIN_SIDE_MAX)) {
    console.error("terrain: the maps were not made")
    return 1
  }
  demoDefaultStyle("pixel")
  hudSetup(demoHud())
  const app = new App(frame)
  app.step = tick
  app.setup = setup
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
    console.log(
      `scale ${Math.round(STATE[SCALE] * 64.0)}, least ${Math.round(STATE[LEAST] * 64.0)}, moves ${STATE[MOVES]}`
    )
  }
  return 0
}
