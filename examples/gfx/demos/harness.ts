// The demo harness (WP89 S12): the flags, frame timing and benchmark line
// every nish/gfx demo shares. A demo's `main` hands `argv` to `demoArgs`,
// calls `demoStart` and sets its App from the harness's getters, calls `demoFrame` first thing in `draw`
// and `demoFrameEnd` last, `demoInput` once a step, and prints `demoReport`
// once `runApp` returns. A hook reaches no object made outside it, so everything the
// harness keeps is module storage, allocated before the first frame: the
// ring of the last 4,096 frame times among it.
//
//   --bench SECONDS  stop after SECONDS of frames (0: run to --frames or the
//                    window's close) and print one JSON line of statistics
//   --vsync          wait for the display's refresh (off by default)
//   --windowed       a window of --size rather than borderless fullscreen
//   --offscreen      no window: draw into a target, for tests
//   --size WxH       the window's or target's size (default the demo's)
//   --time T         fix the simulation clock at T seconds: every frame the
//                    same, for a screenshot or a pixel test
//   --frames N       stop after N turns of the loop (0: no limit)
//   --hud            start with the HUD shown (F1 toggles it)
//   --style NAME     the style chain to start with, in a demo that has one
//                    (none, neon, ink, pixel, riso, crt; Tab cycles them)
//                    (default: the demo's demoDefaultStyle, else none)
//   --cycle N        step to the next style every N draws (0: never)
//
// The bench line's statistics, over the frames in the ring:
//   fpsMedian   1000 / the median frame time in ms
//   fpsLow1     1000 / the mean of the slowest 1% of frame times (at least one)
//   frameP99Ms  the 99th percentile frame time, by nearest rank
//   cpuMsMedian the median of frameCpuMs, the loop thread's work a frame
//   gpuMsMedian null: no timestamp query is read back
//   style       the style chain the run ended on: "none" in a demo that
//               declared no chain (demoStyled)
//   chainGpuMs  null: the chain's passes are not timed on the GPU either
//   allocsPerFrame the arena bytes a frame leaves behind: the growth of the
//                  arena mark at demoFrame from the second draw to the last,
//                  over the draws between, as bench/gfx-sprites pins it at 0
//   drawArenaBytes the arena bytes a draw holds while it runs, the mean over
//                  the timed draws: Arena.mark at demoFrame and again at
//                  demoFrameEnd, inside the draw's scope
// The first two draws are not in the ring: the first has no frame before it
// (its time is 0), and the second's time is the first frame's, which holds
// the pipelines' and the textures' first use. A run of N frames has N - 2.
// The times are std/gfx's frameTimeMs, the loop's own unclamped clock, so
// the harness calls no clock itself and builds for wasm32 too.
import {
  adapterName,
  frameCpuMs,
  framePresentMode,
  frameRefreshHz,
  frameScale,
  frameTimeMs,
  stopApp,
} from "nish/gfx"
import { GFX_PRESENT_FIFO, GFX_PRESENT_IMMEDIATE, GFX_PRESENT_MAILBOX } from "nish/gfx"
import { GfxInput } from "nish/gfx/input"
import { ACTION_PRESS, EVENT_KEY, KEY_ESCAPE, KEY_TAB } from "nish/term"

/** The frame times the ring holds: the last 4,096. */
export const DEMO_RING: i32 = 4096

// The options demoArgs read. A BENCH, TIME, FRAMES, WIDTH or HEIGHT of -1 is "not given".
const OPT = new Float64Array(11)
const OPT_BENCH: i32 = 0
const OPT_VSYNC: i32 = 1
const OPT_WINDOWED: i32 = 2
const OPT_OFFSCREEN: i32 = 3
const OPT_WIDTH: i32 = 4
const OPT_HEIGHT: i32 = 5
const OPT_TIME: i32 = 6
const OPT_FRAMES: i32 = 7
const OPT_HUD: i32 = 8
const OPT_STYLE: i32 = 9
const OPT_CYCLE: i32 = 10

/** The style chains `--style` names, from 0: none, neon, ink, pixel, riso, crt. */
export const DEMO_STYLES: i32 = 6

// The style chain: [STYLE_AT] the one drawn, an index below DEMO_STYLES,
// [STYLE_DECLARED] 1 once a demo called demoStyled, and [STYLE_DEFAULT]
// the one it starts on when `--style` is absent.
const STYLE = new Float64Array(3)
const STYLE_AT: i32 = 0
const STYLE_DECLARED: i32 = 1
const STYLE_DEFAULT: i32 = 2

// The frame times in ms and each frame's frameCpuMs, rings of DEMO_RING,
// and the scratch a statistic sorts in.
const TIMES = new Float64Array(4096)
const CPU = new Float64Array(4096)
const SORTED = new Float64Array(4096)

// What the frames left: [RUN_DRAWS] the draws so far, [RUN_ELAPSED] the
// milliseconds since the first draw, [RUN_COUNT] the times
// in the ring, [RUN_HEAD] where the next goes, [RUN_ALLOC] the arena bytes
// the timed draws allocated, [RUN_START] the arena mark at this draw's
// demoFrame (-1 when the draw is not timed), [RUN_WIDTH] [RUN_HEIGHT] the
// window's size from its last resize, 0 until one, [RUN_ALLOCATED] the draws
// RUN_ALLOC sums, [RUN_MARK0] the arena mark at the second draw's
// demoFrame, [RUN_MARK] at the latest.
const RUN = new Float64Array(11)
const RUN_DRAWS: i32 = 0
const RUN_ELAPSED: i32 = 1
const RUN_COUNT: i32 = 2
const RUN_HEAD: i32 = 3
const RUN_ALLOC: i32 = 4
const RUN_START: i32 = 5
const RUN_WIDTH: i32 = 6
const RUN_HEIGHT: i32 = 7
const RUN_ALLOCATED: i32 = 8
const RUN_MARK0: i32 = 9
const RUN_MARK: i32 = 10

// The statistics frameStats answers: median ms, the 1% low in fps, p99 ms.
const STATS = new Float64Array(3)
/** `demoStat`'s index of the median frame time, in ms. */
export const STAT_MEDIAN_MS: i32 = 0
/** `demoStat`'s index of the 1% low, in frames a second. */
export const STAT_LOW1_FPS: i32 = 1
/** `demoStat`'s index of the 99th percentile frame time, in ms. */
export const STAT_P99_MS: i32 = 2

const NOT_GIVEN: f64 = -1.0

/**
 * The value `--size` and the other numbers read, or -1 when `text` is empty
 * (which `Number` reads as 0) or no number. An infinity is a number, past
 * every flag's range.
 */
const numberOf = (text: string): f64 => {
  const n = Number(text)
  // biome-ignore lint/suspicious/noSelfCompare: NaN is the only value that is not itself; Nish has no Number.isNaN
  return text !== "" && n === n ? n : NOT_GIVEN
}

/** The most seconds `--bench` and `--time` take: a day, so `--time`'s steps stay a count a loop runs. */
const SECONDS_MAX: f64 = 86400.0

/** The largest `--size` side, the largest target `nishgfx_offscreen_create` takes. */
const SIDE_MAX: f64 = 16384.0

/** Whether `n` is a whole number from `low` to `high`. */
const whole = (n: f64, low: f64, high: f64): boolean => n >= low && n <= high && Math.floor(n) === n

/**
 * Reads the demo flags. A flag it does not know is skipped, so a demo may
 * add its own. `main` calls it with `argv`; a test with a list of its own.
 * A flag that takes a value refuses a missing one and one out of its range
 * (a flag, an empty string or NaN in its place is no number, and an infinity
 * is past every range): `--bench` and `--time` take 0 to 86400 seconds,
 * `--frames` a whole number from 0 (no limit) to 2147483647, `--size` two
 * whole sides of 1 to 16384 around an `x`.
 *
 * @param args the command line, `args[0]` the program
 * @returns "" when every flag read, else a line for stderr naming the flag
 *   and its value: the demo exits 2
 */
export const demoArgs = (args: string[]): string => {
  OPT[OPT_BENCH] = NOT_GIVEN
  OPT[OPT_VSYNC] = 0.0
  OPT[OPT_WINDOWED] = 0.0
  OPT[OPT_OFFSCREEN] = 0.0
  OPT[OPT_WIDTH] = NOT_GIVEN
  OPT[OPT_HEIGHT] = NOT_GIVEN
  OPT[OPT_TIME] = NOT_GIVEN
  OPT[OPT_FRAMES] = NOT_GIVEN
  OPT[OPT_HUD] = 0.0
  OPT[OPT_STYLE] = NOT_GIVEN
  OPT[OPT_CYCLE] = 0.0
  const n: i32 = args.length
  // A flag that takes a value skips the argument after it.
  let skip: boolean = false
  for (let i: i32 = 1; i < n && i < args.length; i++) {
    if (skip) {
      skip = false
      continue
    }
    const flag = args[i]
    const value = i + 1 < args.length ? args[i + 1] : ""
    const takes: boolean =
      flag === "--bench" ||
      flag === "--time" ||
      flag === "--frames" ||
      flag === "--size" ||
      flag === "--style" ||
      flag === "--cycle"
    if (takes && i + 1 >= n) {
      return `${flag} needs a value`
    }
    if (flag === "--vsync") {
      OPT[OPT_VSYNC] = 1.0
    } else if (flag === "--windowed") {
      OPT[OPT_WINDOWED] = 1.0
    } else if (flag === "--offscreen") {
      OPT[OPT_OFFSCREEN] = 1.0
    } else if (flag === "--hud") {
      OPT[OPT_HUD] = 1.0
    } else if (flag === "--bench") {
      OPT[OPT_BENCH] = numberOf(value)
      if (OPT[OPT_BENCH] < 0.0 || OPT[OPT_BENCH] > SECONDS_MAX) {
        return `--bench takes seconds, 0 to 86400, not \`${value}\``
      }
      skip = true
    } else if (flag === "--time") {
      OPT[OPT_TIME] = numberOf(value)
      if (OPT[OPT_TIME] < 0.0 || OPT[OPT_TIME] > SECONDS_MAX) {
        return `--time takes seconds, 0 to 86400, not \`${value}\``
      }
      skip = true
    } else if (flag === "--frames") {
      OPT[OPT_FRAMES] = numberOf(value)
      if (!whole(OPT[OPT_FRAMES], 0.0, 2147483647.0)) {
        return `--frames takes a whole number, 0 or more, not \`${value}\``
      }
      skip = true
    } else if (flag === "--size") {
      const x = value.indexOf("x")
      if (x > 0 && x < value.length) {
        OPT[OPT_WIDTH] = numberOf(value.substring(0, x))
        OPT[OPT_HEIGHT] = numberOf(value.substring(x + 1))
      }
      if (x <= 0 || !whole(OPT[OPT_WIDTH], 1.0, SIDE_MAX) || !whole(OPT[OPT_HEIGHT], 1.0, SIDE_MAX)) {
        return `--size takes WxH, each side a whole number from 1 to 16384, not \`${value}\``
      }
      skip = true
    } else if (flag === "--style") {
      const at: i32 = demoStyleIndex(value)
      if (at < 0) {
        return `--style takes one of none, neon, ink, pixel, riso, crt, not \`${value}\``
      }
      OPT[OPT_STYLE] = toF64(at)
      skip = true
    } else if (flag === "--cycle") {
      OPT[OPT_CYCLE] = numberOf(value)
      if (!whole(OPT[OPT_CYCLE], 0.0, 2147483647.0)) {
        return `--cycle takes a whole number of draws, 0 or more, not \`${value}\``
      }
      skip = true
    }
  }
  return ""
}

/**
 * The name of style chain `at`, as `--style` takes it.
 *
 * @param at an index from 0 to `DEMO_STYLES` - 1
 * @returns the name, or "none" for an index out of range
 */
export const demoStyleName = (at: i32): string => {
  if (at === 1) {
    return "neon"
  }
  if (at === 2) {
    return "ink"
  }
  if (at === 3) {
    return "pixel"
  }
  if (at === 4) {
    return "riso"
  }
  if (at === 5) {
    return "crt"
  }
  return "none"
}

/**
 * The index of the style chain `name` names.
 *
 * @param name a name as `--style` takes it
 * @returns its index, or -1 for a name no chain has
 */
export const demoStyleIndex = (name: string): i32 => {
  for (let i: i32 = 0; i < DEMO_STYLES; i++) {
    if (demoStyleName(i) === name) {
      return i
    }
  }
  return -1
}

/**
 * Sets the style chain a demo starts on when `--style` is absent: none
 * until a demo calls this. Call it before `demoStyled`.
 *
 * @param name a name as `--style` takes it
 * @returns false, leaving the default as it was, for a name no chain has
 */
export const demoDefaultStyle = (name: string): boolean => {
  const at: i32 = demoStyleIndex(name)
  if (at < 0) {
    return false
  }
  STYLE[STYLE_DEFAULT] = toF64(at)
  return true
}

/**
 * Declares that the demo draws a style chain: from here on Tab steps to the
 * next style and the bench line names the one drawn. Call it after
 * `demoArgs`; it starts at the style `--style` named, else at the
 * `demoDefaultStyle`.
 */
export const demoStyled = (): void => {
  STYLE[STYLE_DECLARED] = 1.0
  STYLE[STYLE_AT] = OPT[OPT_STYLE] >= 0.0 ? OPT[OPT_STYLE] : STYLE[STYLE_DEFAULT]
}

/**
 * The style chain to draw this frame.
 *
 * @returns an index from 0 to `DEMO_STYLES` - 1, 0 (none) until `demoStyled`
 */
export const demoStyle = (): i32 => {
  const at: i32 = toI32(STYLE[STYLE_AT])
  return STYLE[STYLE_DECLARED] !== 0.0 && at >= 0 && at < DEMO_STYLES ? at : 0
}

/** Steps to the next style chain, after crt back to none. It allocates nothing. */
export const demoNextStyle = (): void => {
  const next: f64 = toF64(demoStyle()) + 1.0
  STYLE[STYLE_AT] = next >= toF64(DEMO_STYLES) ? 0.0 : next
}

/**
 * The draws between style steps `--cycle` asked for.
 *
 * @returns the draws, 0 for no cycling
 */
export const demoCycle = (): i32 =>
  OPT[OPT_CYCLE] >= 1.0 && OPT[OPT_CYCLE] <= 2147483647.0 ? toI32(Math.floor(OPT[OPT_CYCLE])) : 0

/**
 * Readies the frame timing and notes the window's size: call it after
 * `demoArgs` and before `runApp`, then set the App's fields from
 * `demoWidth`, `demoHeight`, `demoOffscreen`, `demoFullscreen`, `demoVsync`
 * and `demoFrames`. (The harness takes no App: an exported function's App
 * would hand its hooks to a host.)
 *
 * @param width the window's width without `--size`, in pixels
 * @param height the window's height without `--size`, in pixels
 */
export const demoStart = (width: i32, height: i32): void => {
  for (let i: i32 = 0; i < RUN.length; i++) {
    RUN[i] = 0.0
  }
  RUN[RUN_START] = -1.0
  const sized: boolean =
    OPT[OPT_WIDTH] >= 1.0 &&
    OPT[OPT_HEIGHT] >= 1.0 &&
    OPT[OPT_WIDTH] <= SIDE_MAX &&
    OPT[OPT_HEIGHT] <= SIDE_MAX
  RUN[RUN_WIDTH] = sized ? Math.floor(OPT[OPT_WIDTH]) : toF64(width)
  RUN[RUN_HEIGHT] = sized ? Math.floor(OPT[OPT_HEIGHT]) : toF64(height)
}

/**
 * Whether `--offscreen` asked for no window.
 *
 * @returns `App.offscreen`'s value
 */
export const demoOffscreen = (): boolean => OPT[OPT_OFFSCREEN] !== 0.0

/**
 * Whether the window fills its display: unless `--windowed` or `--offscreen`.
 *
 * @returns `App.fullscreen`'s value
 */
export const demoFullscreen = (): boolean => OPT[OPT_OFFSCREEN] === 0.0 && OPT[OPT_WINDOWED] === 0.0

/**
 * Whether `--vsync` asked to wait for the display's refresh.
 *
 * @returns `App.vsync`'s value
 */
export const demoVsync = (): boolean => OPT[OPT_VSYNC] !== 0.0

/**
 * The loop's turns `--frames` asked for.
 *
 * @returns `App.frames`'s value, 0 for no limit
 */
export const demoFrames = (): i32 =>
  OPT[OPT_FRAMES] >= 1.0 && OPT[OPT_FRAMES] <= 2147483647.0 ? toI32(Math.floor(OPT[OPT_FRAMES])) : 0

/**
 * The simulation time `--time` fixed, in seconds.
 *
 * @returns the time, or -1 when the clock runs
 */
export const demoTime = (): f64 => OPT[OPT_TIME]

/**
 * Whether `--hud` asked for the HUD at the start.
 *
 * @returns true when it did
 */
export const demoHud = (): boolean => OPT[OPT_HUD] !== 0.0

/**
 * Notes the window's size from a step's input, as `GfxInput` gives it.
 *
 * @param width the window's width in pixels, 0 until a resize
 * @param height the window's height in pixels, 0 until a resize
 */
export const demoResized = (width: i32, height: i32): void => {
  if (width >= 1 && height >= 1) {
    RUN[RUN_WIDTH] = toF64(width)
    RUN[RUN_HEIGHT] = toF64(height)
  }
}

/**
 * Reads a step's input: notes a resize, an Escape press ends the run, and
 * in a demo that called `demoStyled` a Tab press steps to the next style.
 * Call it once a step with what `gfxReadInput` answered.
 *
 * @param input the step's input
 */
export const demoInput = (input: GfxInput): void => {
  demoResized(input.width, input.height)
  const events = input.step.events
  for (let i: i32 = 0; i < events.length; i++) {
    const e = events[i]
    if (e.type === EVENT_KEY && e.action === ACTION_PRESS && e.key === KEY_ESCAPE) {
      stopApp()
    }
    if (
      e.type === EVENT_KEY &&
      e.action === ACTION_PRESS &&
      e.key === KEY_TAB &&
      STYLE[STYLE_DECLARED] !== 0.0
    ) {
      demoNextStyle()
    }
  }
}

/**
 * The window's width as the harness last knew it: `--size`'s or the demo's
 * until a resize.
 *
 * @returns pixels
 */
export const demoWidth = (): f64 => RUN[RUN_WIDTH]

/**
 * The window's height as the harness last knew it: `--size`'s or the demo's
 * until a resize.
 *
 * @returns pixels
 */
export const demoHeight = (): f64 => RUN[RUN_HEIGHT]

/**
 * Times the frame: call it first thing in `draw`, and `demoFrameEnd` last.
 * It records the time since the last draw and the last frame's CPU time in
 * the rings, reads the arena's mark for `allocsPerFrame` and for
 * `demoFrameEnd`, and under
 * `--bench SECONDS` stops the loop once the seconds are up. It allocates
 * nothing.
 */
export const demoFrame = (): void => {
  const mark = Arena.mark()
  const frameMs: f64 = frameTimeMs()
  const draws: f64 = RUN[RUN_DRAWS]
  RUN[RUN_START] = -1.0
  if (draws === 0.0) {
    RUN[RUN_ELAPSED] = 0.0
  } else {
    RUN[RUN_ELAPSED] = RUN[RUN_ELAPSED] + frameMs
    if (draws === 1.0) {
      RUN[RUN_MARK0] = toF64(mark)
    }
    RUN[RUN_MARK] = toF64(mark)
    if (draws >= 2.0) {
      RUN[RUN_START] = toF64(mark)
      const head: i32 = toI32(RUN[RUN_HEAD])
      if (head >= 0 && head < DEMO_RING) {
        TIMES[head] = frameMs
        CPU[head] = frameCpuMs()
        RUN[RUN_HEAD] = head + 1 >= DEMO_RING ? 0.0 : toF64(head + 1)
      } else {
        RUN[RUN_HEAD] = 0.0
      }
      if (RUN[RUN_COUNT] < toF64(DEMO_RING)) {
        RUN[RUN_COUNT] = RUN[RUN_COUNT] + 1.0
      }
    }
  }
  RUN[RUN_DRAWS] = draws + 1.0
  const bench: f64 = OPT[OPT_BENCH]
  if (bench > 0.0 && RUN[RUN_ELAPSED] / 1000.0 >= bench) {
    stopApp()
  }
}

/**
 * Closes the frame's measurement: call it last in `draw`, after the batch
 * has ended. For a timed draw it adds the arena bytes allocated since
 * `demoFrame` to the run's sum, read before the draw's scope frees them, so
 * a draw that allocates nothing adds 0. A callee's temporary that dies with
 * the callee is freed by its own scope first and is not counted. It
 * allocates nothing.
 */
export const demoFrameEnd = (): void => {
  const start: f64 = RUN[RUN_START]
  if (start >= 0.0) {
    RUN[RUN_ALLOC] = RUN[RUN_ALLOC] + (toF64(Arena.mark()) - start)
    RUN[RUN_ALLOCATED] = RUN[RUN_ALLOCATED] + 1.0
    RUN[RUN_START] = -1.0
  }
}

/**
 * The frame times in the ring, in ms: the newest `count` of them, newest
 * last, for a graph.
 *
 * @param back how many frames before the newest: 0 is the newest
 * @returns the time, or 0 when the ring holds no frame that far back
 */
export const demoFrameMs = (back: i32): f64 => {
  const count: i32 = toI32(RUN[RUN_COUNT])
  const head: i32 = toI32(RUN[RUN_HEAD])
  if (back < 0 || back >= count || back >= DEMO_RING || head < 0 || head > DEMO_RING) {
    return 0.0
  }
  let at: i32 = head - 1 - back
  if (at < 0) {
    at = at + DEMO_RING
  }
  if (at >= 0 && at < TIMES.length) {
    return TIMES[at]
  }
  return 0.0
}

/**
 * The frame times in the ring.
 *
 * @returns 0 to `DEMO_RING`
 */
export const demoFrameCount = (): i32 => toI32(RUN[RUN_COUNT])

/** The value at `rank` from the bottom of `SORTED[0..n)`, sorted first. */
const sortScratch = (n: i32): void => {
  for (let i: i32 = 1; i < DEMO_RING && i < n && i < SORTED.length; i++) {
    const v: f64 = SORTED[i]
    // Shift the larger ones up one, from i - 1 down, then put v in the gap.
    let gap: i32 = i
    for (let j: i32 = i - 1; j >= 0 && j < DEMO_RING && j < SORTED.length && SORTED[j] > v; j--) {
      SORTED[j + 1] = SORTED[j]
      gap = j
    }
    if (gap >= 0 && gap < SORTED.length) {
      SORTED[gap] = v
    }
  }
}

/** The median of `SORTED[0..n)`, sorted: the middle one, or the mean of the middle two. */
const sortedMedian = (n: i32): f64 => {
  const mid: i32 = toI32(Math.floor(toF64(n) / 2.0))
  if (n < 1 || mid < 0 || mid >= DEMO_RING || mid >= SORTED.length) {
    return 0.0
  }
  if (n % 2 === 1 || mid < 1) {
    return SORTED[mid]
  }
  return (SORTED[mid - 1] + SORTED[mid]) / 2.0
}

/**
 * Computes the statistics of `count` frame times: the median, the 1% low and
 * the 99th percentile, which `demoStat` then answers. It sorts a copy and
 * allocates nothing.
 *
 * @param times frame times in ms, the first `count` of which are read
 * @param count how many: at most `DEMO_RING`, and at most `times.length`
 */
export const frameStats = (times: Float64Array, count: i32): void => {
  let n: i32 = count < DEMO_RING ? count : DEMO_RING
  if (n > times.length) {
    n = times.length
  }
  STATS[STAT_MEDIAN_MS] = 0.0
  STATS[STAT_LOW1_FPS] = 0.0
  STATS[STAT_P99_MS] = 0.0
  if (n < 1 || n > DEMO_RING) {
    return
  }
  for (let i: i32 = 0; i < DEMO_RING && i < n && i < SORTED.length && i < times.length; i++) {
    SORTED[i] = times[i]
  }
  sortScratch(n)
  STATS[STAT_MEDIAN_MS] = sortedMedian(n)
  // The nearest rank: the smallest time at least 99% of the frames are within.
  const rank: i32 = toI32(Math.floor(toF64(n * 99 + 99) / 100.0))
  const at: i32 = rank >= 1 && rank <= n ? rank - 1 : n - 1
  if (at >= 0 && at < SORTED.length) {
    STATS[STAT_P99_MS] = SORTED[at]
  }
  // The slowest 1%, at least one frame: 1000 over their mean.
  const slow: i32 = toI32(Math.floor(toF64(n + 99) / 100.0))
  if (slow < 1 || slow > n) {
    return
  }
  let sum: f64 = 0.0
  for (let i: i32 = n - slow; i < n; i++) {
    if (i >= 0 && i < SORTED.length) {
      sum = sum + SORTED[i]
    }
  }
  const mean: f64 = sum / toF64(slow)
  STATS[STAT_LOW1_FPS] = mean > 0.0 ? 1000.0 / mean : 0.0
}

/**
 * A statistic `frameStats` last computed.
 *
 * @param which `STAT_MEDIAN_MS`, `STAT_LOW1_FPS` or `STAT_P99_MS`
 * @returns its value, 0 for any other index
 */
export const demoStat = (which: i32): f64 => {
  if (which >= 0 && which < STATS.length) {
    return STATS[which]
  }
  return 0.0
}

/**
 * The present mode's name, as the bench line spells it.
 *
 * @param mode a `GFX_PRESENT_*` mode, or 0
 * @returns `"fifo"`, `"immediate"`, `"mailbox"` or `"none"`
 */
export const presentModeName = (mode: i32): string => {
  if (mode === GFX_PRESENT_FIFO) {
    return "fifo"
  }
  if (mode === GFX_PRESENT_IMMEDIATE) {
    return "immediate"
  }
  if (mode === GFX_PRESENT_MAILBOX) {
    return "mailbox"
  }
  return "none"
}

/** `text` as a JSON string, its quotes, backslashes and control bytes escaped. */
const jsonString = (text: string): string => {
  const parts: string[] = ['"']
  for (let i: i32 = 0; i < text.length; i++) {
    const c = text.charCodeAt(i)
    if (c === 34 || c === 92) {
      parts.push("\\")
      parts.push(String.fromCharCode(c))
    } else if (c < 32) {
      parts.push(" ")
    } else {
      parts.push(String.fromCharCode(c))
    }
  }
  parts.push('"')
  return parts.join("")
}

/** `n` for JSON: a finite number, or 0. */
const jsonNumber = (n: f64): string => (n < 1.0e300 && n > -1.0e300 ? `${n}` : "0")

/**
 * The adapter's name as `adapterName` copies it. Each byte becomes the
 * character of that code, Latin-1 style: a non-ASCII name comes out
 * garbled, and the 255-byte cut can split a UTF-8 sequence.
 *
 * @returns the name, "" when no adapter was opened
 */
export const demoAdapter = (): string => {
  const bytes = new Array<u8>(256)
  const n: i32 = adapterName(bytes)
  const parts: string[] = []
  for (let i: i32 = 0; i < n && i < bytes.length; i++) {
    parts.push(String.fromCharCode(toI32(bytes[i])))
  }
  return parts.join("")
}

/**
 * Prints the bench line under `--bench`, once `runApp` has returned: one
 * JSON object of the run's statistics on stdout.
 *
 * @param demo the demo's name
 */
export const demoReport = (demo: string): void => {
  if (OPT[OPT_BENCH] < 0.0) {
    return
  }
  const count: i32 = toI32(RUN[RUN_COUNT])
  frameStats(TIMES, count)
  const median: f64 = STATS[STAT_MEDIAN_MS]
  const low: f64 = STATS[STAT_LOW1_FPS]
  const p99: f64 = STATS[STAT_P99_MS]
  for (let i: i32 = 0; i < count && i < DEMO_RING; i++) {
    SORTED[i] = CPU[i]
  }
  sortScratch(count)
  const cpu: f64 = sortedMedian(count)
  const draws: f64 = RUN[RUN_DRAWS]
  const allocs: f64 = draws > 2.0 ? (RUN[RUN_MARK] - RUN[RUN_MARK0]) / (draws - 2.0) : 0.0
  const measured: f64 = RUN[RUN_ALLOCATED]
  const held: f64 = measured > 0.0 ? RUN[RUN_ALLOC] / measured : 0.0
  const fields: string[] = [
    `"demo":${jsonString(demo)}`,
    `"adapter":${jsonString(demoAdapter())}`,
    `"presentMode":${jsonString(presentModeName(framePresentMode()))}`,
    `"width":${jsonNumber(RUN[RUN_WIDTH])}`,
    `"height":${jsonNumber(RUN[RUN_HEIGHT])}`,
    `"displayHz":${jsonNumber(frameRefreshHz())}`,
    `"frames":${jsonNumber(RUN[RUN_DRAWS])}`,
    `"fpsMedian":${jsonNumber(median > 0.0 ? 1000.0 / median : 0.0)}`,
    `"fpsLow1":${jsonNumber(low)}`,
    `"frameP99Ms":${jsonNumber(p99)}`,
    `"cpuMsMedian":${jsonNumber(cpu)}`,
    `"gpuMsMedian":null`,
    `"style":${jsonString(demoStyleName(demoStyle()))}`,
    `"chainGpuMs":null`,
    `"scale":${jsonNumber(frameScale())}`,
    `"allocsPerFrame":${jsonNumber(allocs)}`,
    `"drawArenaBytes":${jsonNumber(held)}`,
  ]
  console.log(`{${fields.join(",")}}`)
}
