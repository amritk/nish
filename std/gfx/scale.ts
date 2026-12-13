/**
 * `nish/gfx/scale` — the dynamic-resolution controller: the internal scale a
 * game draws at, so a frame that runs long draws fewer pixels until it fits.
 *
 * It is pure, like `nish/gfx/clock`: it reads no clock of its own. Its caller
 * hands it each frame's time in milliseconds, which is how a test feeds it a
 * synthetic load.
 *
 * **CPU time only.** `nish/gfx` feeds it `frameCpuMs`, the loop thread's
 * time a frame. GPU timestamp queries, which would time the scene pass
 * itself, are deferred: a frame the GPU is slow to draw while the CPU is
 * quick does not lower the scale, so a fill-bound game holds its scale and
 * misses its refresh instead.
 *
 * **The rules.** The target `T` is the display's refresh interval (60 Hz
 * when the display reports none), and the budget `B` is `0.85 T`. The frame
 * time is smoothed, `m ← m + 0.1 (t − m)`. When `m > B` for 8 frames running
 * the scale drops to `s · sqrt(B / m)`, as a frame's pixel cost goes with
 * the square of the scale, rounded down to a step of 1/16. When `m < 0.6 T`
 * for 60 frames running it rises by one step. Between `0.6 T` and `B`
 * nothing changes, and after any change the controller holds for 30 frames:
 * the band and the hold keep it from oscillating. The scale stays between
 * `minScale` and `maxScale`, 0.5 and 1 by default.
 *
 * Feeding it a frame allocates nothing.
 */

import { GFX_APP } from "nish/gfx/clock"

/** One step of the scale: it moves in sixteenths. */
export const GFX_SCALE_STEP: f64 = 0.0625

/** The lowest scale a controller allows by default. */
export const GFX_SCALE_MIN: f64 = 0.5

/** The highest scale a controller allows by default: the surface's own size. */
export const GFX_SCALE_MAX: f64 = 1.0

/** The refresh rate a controller aims at when the display reports none, in hertz. */
export const GFX_SCALE_FALLBACK_HZ: f64 = 60.0

/** The budget, as a fraction of the refresh interval: above it for long enough, the scale drops. */
export const GFX_SCALE_BUDGET: f64 = 0.85

/** The fraction of the refresh interval below which, for long enough, the scale rises. */
export const GFX_SCALE_HEADROOM: f64 = 0.6

/** The weight a new frame time takes in the smoothed one. */
export const GFX_SCALE_SMOOTHING: f64 = 0.1

/** The frames running over budget before the scale drops. */
export const GFX_SCALE_OVER_FRAMES: i32 = 8

/** The frames running under the headroom line before the scale rises. */
export const GFX_SCALE_UNDER_FRAMES: i32 = 60

/** The frames after a change in which the scale does not change again. */
export const GFX_SCALE_HOLD_FRAMES: i32 = 30

/** The longest frame time a controller takes in, in milliseconds: a longer one counts as this. */
export const GFX_SCALE_LONGEST_MS: f64 = 250.0

// The lowest refresh rate a controller aims at, and the highest, in hertz.
const GFX_SCALE_LOWEST_HZ: f64 = 1.0
const GFX_SCALE_HIGHEST_HZ: f64 = 1000.0
// A side no surface reaches: what `side` is held to.
const GFX_SCALE_MAX_SIDE: f64 = 16384.0
// Where `changes` stops: it saturates rather than wraps.
const GFX_SCALE_MAX_CHANGES: i32 = 2147483647

/**
 * `x` held to `GFX_SCALE_STEP` to 1 and rounded down to a step; NaN is
 * `fallback`.
 */
const gfxScaleBound = (x: f64, fallback: f64): f64 => {
  if (!(x >= GFX_SCALE_STEP)) {
    // biome-ignore lint/suspicious/noSelfCompare: NaN is the only value that is not itself; Nish has no Number.isNaN
    return x !== x ? fallback : GFX_SCALE_STEP
  }
  if (x >= 1.0) {
    return 1.0
  }
  return Math.floor(x / GFX_SCALE_STEP) * GFX_SCALE_STEP
}

/**
 * `hz` held to 1 to 1000; a rate that is not a positive number is
 * `GFX_SCALE_FALLBACK_HZ`.
 */
const gfxScaleRate = (hz: f64): f64 => {
  if (hz > GFX_SCALE_HIGHEST_HZ) {
    return GFX_SCALE_HIGHEST_HZ
  }
  return hz >= GFX_SCALE_LOWEST_HZ ? hz : GFX_SCALE_FALLBACK_HZ
}

/**
 * The refresh rate a controller aims at for a display that reports
 * `millihz` thousandths of a hertz, as `nishgfx_display_refresh_millihz`
 * does: the rate in hertz held to 1 to 1000, or `GFX_SCALE_FALLBACK_HZ`
 * where the display reports none (0).
 *
 * @param millihz the display's refresh rate in thousandths of a hertz, 0 for none
 * @returns the rate in hertz to pass to `ScaleController.setRefresh`
 */
export const gfxScaleRefreshHz = (millihz: u32): f64 => gfxScaleRate(toF64(millihz) / 1000.0)

/**
 * The frame time above which a controller aiming at `hz` drops its scale:
 * `GFX_SCALE_BUDGET` of the refresh interval, the interval taken at 60 Hz
 * for a rate that is not a positive number.
 *
 * @param hz the refresh rate in hertz
 * @returns the budget in milliseconds
 */
export const gfxScaleBudgetMs = (hz: f64): f64 => (1000.0 / gfxScaleRate(hz)) * GFX_SCALE_BUDGET

/** The largest render divisor: a game draws at no less than a quarter of each side. */
export const GFX_RENDER_DIVISOR_MAX: i32 = 4

/**
 * `GFX_APP`'s slot for the render divisor, which `runApp` and the page read.
 * `nish/gfx` keeps slots 9 to 13 for the page's own settings.
 */
const GFX_APP_RENDER_DIVISOR: i32 = 14

/**
 * Sets the render divisor `runApp` draws at: with `d` above 1, a frame draws
 * into `ceil(width / d)` by `ceil(height / d)` pixels and is stretched over
 * the window by `d`, each pixel a `d` by `d` block, sampled nearest so its
 * edges stay sharp. 1, the default, draws at the window's device pixels.
 * Set it before `runApp`; it holds for the run. `d` is held to 1 to
 * `GFX_RENDER_DIVISOR_MAX`. With dynamic resolution on, the controller's
 * scale applies below the divided size.
 *
 * @param d the divisor, 1 to 4
 * @returns the divisor set, `d` held to 1 to 4
 */
export const setRenderDivisor = (d: i32): i32 => {
  let held: i32 = d
  if (held < 1) {
    held = 1
  } else if (held > GFX_RENDER_DIVISOR_MAX) {
    held = GFX_RENDER_DIVISOR_MAX
  }
  GFX_APP[GFX_APP_RENDER_DIVISOR] = toF64(held)
  return held
}

/**
 * The render divisor `setRenderDivisor` set, 1 to 4: 1 when it was never set.
 *
 * @returns the divisor
 */
export const renderDivisor = (): i32 => {
  const d: f64 = GFX_APP[GFX_APP_RENDER_DIVISOR]
  return d >= 2.0 && d <= toF64(GFX_RENDER_DIVISOR_MAX) ? toI32(d) : toI32(1)
}

/**
 * The scale a game draws at: fed each frame's time, it lowers the scale
 * while frames run over budget and raises it again once they have room.
 */
export class ScaleController {
  /** The lowest scale, a multiple of `GFX_SCALE_STEP`, `GFX_SCALE_STEP` to `maxScale`. */
  readonly minScale: f64
  /** The highest scale, a multiple of `GFX_SCALE_STEP`, `minScale` to 1. */
  readonly maxScale: f64
  /** The refresh interval the controller aims at, in milliseconds. */
  targetMs: f64
  /** The scale to draw at now, `minScale` to `maxScale`. */
  scale: f64
  /** The smoothed frame time in milliseconds; meaningless until a frame is fed. */
  smoothed: f64
  /** The frames running with the smoothed time over budget. */
  over: i32
  /** The frames running with the smoothed time under the headroom line. */
  under: i32
  /** The frames left before the scale may change again. */
  hold: i32
  /** How many times the scale has changed. */
  changes: i32
  /** Whether a frame time has been fed. */
  primed: boolean

  /**
   * A controller at `maxScale` that has seen no frame. Each bound is held
   * to `GFX_SCALE_STEP` to 1 and rounded down to a step, a NaN bound is its
   * default, and a `minScale` above `maxScale` is `maxScale`. A refresh rate
   * that is not a positive number is `GFX_SCALE_FALLBACK_HZ`.
   *
   * @param minScale the lowest scale
   * @param maxScale the highest scale
   * @param refreshHz the display's refresh rate in hertz
   */
  constructor(minScale: f64, maxScale: f64, refreshHz: f64) {
    const hi = gfxScaleBound(maxScale, GFX_SCALE_MAX)
    const lo = gfxScaleBound(minScale, GFX_SCALE_MIN)
    this.maxScale = hi
    this.minScale = lo > hi ? hi : lo
    this.targetMs = 1000.0 / GFX_SCALE_FALLBACK_HZ
    this.scale = hi
    this.smoothed = 0.0
    this.over = 0
    this.under = 0
    this.hold = 0
    this.changes = 0
    this.primed = false
    this.setRefresh(refreshHz)
  }

  /**
   * Aims at a display of `hz` hertz. A rate that is not a positive number is
   * `GFX_SCALE_FALLBACK_HZ`; one outside 1 to 1000 is held to the nearer end.
   *
   * @param hz the refresh rate in hertz
   */
  setRefresh(hz: f64): void {
    this.targetMs = 1000.0 / gfxScaleRate(hz)
  }

  /**
   * The frame time above which the scale drops: `GFX_SCALE_BUDGET` of the
   * target.
   *
   * @returns the budget in milliseconds
   */
  budgetMs(): f64 {
    return this.targetMs * GFX_SCALE_BUDGET
  }

  /**
   * Feeds one frame's time and moves the scale by the rules. A time that is
   * not a positive number (a first frame's 0, NaN) is not a frame and changes
   * nothing; one longer than `GFX_SCALE_LONGEST_MS` counts as that long.
   *
   * @param frameMs the frame's time in milliseconds
   * @returns the scale to draw the next frame at
   */
  observe(frameMs: f64): f64 {
    if (!(frameMs > 0.0)) {
      return this.scale
    }
    const t = frameMs > GFX_SCALE_LONGEST_MS ? GFX_SCALE_LONGEST_MS : frameMs
    if (this.primed) {
      this.smoothed = this.smoothed + GFX_SCALE_SMOOTHING * (t - this.smoothed)
    } else {
      this.smoothed = t
      this.primed = true
    }
    const hold: i32 = this.hold
    if (hold > 0) {
      this.hold = hold - 1
      this.over = 0
      this.under = 0
      return this.scale
    }
    const budget = this.budgetMs()
    const m = this.smoothed
    if (m > budget) {
      this.under = 0
      const over: i32 = this.over
      this.over = over >= 0 && over < GFX_SCALE_OVER_FRAMES ? over + 1 : GFX_SCALE_OVER_FRAMES
      if (this.over >= GFX_SCALE_OVER_FRAMES) {
        this.moveTo(this.scale * Math.sqrt(budget / m))
      }
    } else if (m < this.targetMs * GFX_SCALE_HEADROOM) {
      this.over = 0
      const under: i32 = this.under
      this.under = under >= 0 && under < GFX_SCALE_UNDER_FRAMES ? under + 1 : GFX_SCALE_UNDER_FRAMES
      if (this.under >= GFX_SCALE_UNDER_FRAMES) {
        this.moveTo(this.scale + GFX_SCALE_STEP)
      }
    } else {
      this.over = 0
      this.under = 0
    }
    return this.scale
  }

  /**
   * Moves the scale to `x`, rounded down to a step and held to the bounds;
   * a move that changes it starts the hold.
   */
  private moveTo(x: f64): void {
    let next = gfxScaleBound(x, this.scale)
    if (next < this.minScale) {
      next = this.minScale
    } else if (next > this.maxScale) {
      next = this.maxScale
    }
    this.over = 0
    this.under = 0
    if (next === this.scale) {
      return
    }
    this.scale = next
    this.hold = GFX_SCALE_HOLD_FRAMES
    const changes: i32 = this.changes
    if (changes >= 0 && changes < GFX_SCALE_MAX_CHANGES) {
      this.changes = changes + 1
    }
  }

  /**
   * A surface side at the current scale: `side · scale` rounded down, at
   * least 1, a side below 1 counting as 1 and one past 16384 as 16384.
   *
   * @param side the surface's width or height in pixels
   * @returns the side the scene is drawn at
   */
  side(side: i32): i32 {
    let full: f64 = toF64(side)
    if (!(full >= 1.0)) {
      full = 1.0
    } else if (full > GFX_SCALE_MAX_SIDE) {
      full = GFX_SCALE_MAX_SIDE
    }
    const scaled = Math.floor(full * this.scale)
    return scaled >= 1.0 ? toI32(scaled) : toI32(1)
  }
}
