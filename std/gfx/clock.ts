/**
 * `nish/gfx/clock` — the frame clock `nish/gfx`'s `runApp` and
 * `nish/page/gfx` both drive, written once so the two loops cannot disagree.
 *
 * It is pure: it reads no clock of its own. Its caller hands each frame's time
 * in milliseconds, which is how a test steps it with a fake clock.
 *
 * **The fixed step.** `step` runs at `stepsPerSecond`, at most
 * `maxStepsPerFrame` times a frame. A frame longer than
 * `GFX_LONGEST_FRAME_MS` (a stall, a debugger pause, a hidden tab) counts as
 * that long, and a backlog past the cap is dropped rather than carried, so a
 * slow machine slows the game down instead of falling ever further behind.
 * The first frame runs no step. These are `runtime/page-frame.mjs`'s
 * `runFixedStep` rules, which the browser already uses.
 *
 * **The run modes.** `GFX_RUN_CONTINUOUS` draws a frame every display
 * refresh. `GFX_RUN_WAIT_EVENTS` draws none until something asks for one:
 * an input event, a resize, or `requestRedraw()`. Requests made before the
 * frame runs are one frame, and the first frame after an idle wait starts the
 * clock afresh, so a long sleep is never a burst of steps.
 */

/** Draw a frame every display refresh: the default. */
export const GFX_RUN_CONTINUOUS: i32 = 0

/** Draw a frame only when an event, a resize or `requestRedraw()` asks for one. */
export const GFX_RUN_WAIT_EVENTS: i32 = 1

/** The longest frame the clock accounts for, in milliseconds: a longer one counts as this. */
export const GFX_LONGEST_FRAME_MS: f64 = 250.0

/** The default cap on steps a frame. */
export const GFX_MAX_STEPS_PER_FRAME: i32 = 8

/** The most steps a second a clock takes. */
export const GFX_MAX_STEPS_PER_SECOND: f64 = 10000.0

/**
 * A fixed-step accumulator: how many steps each frame runs and how far the
 * frame is between the last step and the next.
 */
export class FrameClock {
  /** Steps a second, 1 to `GFX_MAX_STEPS_PER_SECOND`. */
  readonly stepsPerSecond: f64
  /** Milliseconds not yet stepped. */
  accumulator: f64
  /** The last frame's time in milliseconds; meaningless until `started`. */
  last: f64
  /** The last frame's time in milliseconds after the clamp, 0 for a first frame. */
  frameMs: f64
  /** The fraction of a step the last frame lies past its last step, 0 to below 1. */
  alpha: f64
  /** The most steps one frame runs, 1 or above. */
  readonly maxSteps: i32
  /** Whether a frame has run since the clock was made or woken. */
  started: boolean

  /**
   * A clock that has not run a frame. A rate outside 1 to
   * `GFX_MAX_STEPS_PER_SECOND` (NaN included) is held to the nearer end, and
   * a cap below 1 is 1.
   *
   * @param stepsPerSecond the steps a second
   * @param maxSteps the most steps one frame runs
   */
  constructor(stepsPerSecond: f64, maxSteps: i32) {
    let rate: f64 = 1.0
    if (stepsPerSecond > GFX_MAX_STEPS_PER_SECOND) {
      rate = GFX_MAX_STEPS_PER_SECOND
    } else if (stepsPerSecond >= 1.0) {
      rate = stepsPerSecond
    }
    this.stepsPerSecond = rate
    this.maxSteps = maxSteps < 1 ? 1 : maxSteps
    this.accumulator = 0.0
    this.last = 0.0
    this.started = false
    this.frameMs = 0.0
    this.alpha = 0.0
  }

  /**
   * One step's length in milliseconds.
   *
   * @returns `1000 / stepsPerSecond`
   */
  interval(): f64 {
    return 1000.0 / this.stepsPerSecond
  }

  /**
   * Begins a frame at `nowMs`: the time since the last frame, held to 0 to
   * `GFX_LONGEST_FRAME_MS`, joins the accumulator, and the steps it covers,
   * at most `maxSteps`, are taken from it. A backlog still a step or more
   * long after the cap is cut to less than one step. A first frame takes no
   * time and runs no step. `frameMs` and `alpha` are this frame's after it.
   *
   * @param nowMs the frame's time in milliseconds, from any origin the caller keeps
   * @returns how many steps to run before the frame's update and draw
   */
  advance(nowMs: f64): i32 {
    const interval = this.interval()
    let steps: i32 = 0
    let frameMs: f64 = 0.0
    if (this.started) {
      const elapsed = nowMs - this.last
      if (elapsed > GFX_LONGEST_FRAME_MS) {
        frameMs = GFX_LONGEST_FRAME_MS
      } else if (elapsed > 0.0) {
        frameMs = elapsed
      }
      this.accumulator += frameMs
      while (this.accumulator >= interval && steps < this.maxSteps) {
        this.accumulator -= interval
        steps++
      }
      if (this.accumulator >= interval) {
        this.accumulator = this.accumulator % interval
      }
    }
    this.started = true
    this.last = nowMs
    this.frameMs = frameMs
    this.alpha = this.accumulator / interval
    return steps
  }

  /**
   * The moment step `step` of the last frame's `steps` stands for, on the
   * frame times' own clock: the last step is the frame's time less what is
   * left over, and each one before it is one interval earlier. Two steps
   * never share a moment, in one frame or in two, and after a frame cut at
   * `GFX_LONGEST_FRAME_MS` or at `maxSteps` the moments go on from real time.
   *
   * @param step which of the frame's steps, 0 first
   * @param steps the steps `advance` answered
   * @returns the moment, in milliseconds
   */
  stepAt(step: i32, steps: i32): f64 {
    const after: f64 = toF64(steps) - 1.0 - toF64(step)
    return this.last - this.accumulator - after * this.interval()
  }

  /**
   * Forgets the time since the last frame: the next frame is a first frame,
   * with no steps and no time, and the accumulator starts at 0.
   */
  wake(): void {
    this.started = false
    this.accumulator = 0.0
    this.alpha = 0.0
  }
}

/**
 * When a loop draws: every refresh under `GFX_RUN_CONTINUOUS`, and only once
 * asked under `GFX_RUN_WAIT_EVENTS`. It owns the loop's `FrameClock`.
 */
export class FrameScheduler {
  /** The frame clock. */
  readonly clock: FrameClock
  /** `GFX_RUN_CONTINUOUS` or `GFX_RUN_WAIT_EVENTS`. */
  mode: i32
  /** Whether a frame has been asked for and not yet run. */
  pending: boolean
  /** Whether the loop last waited instead of drawing. */
  idle: boolean

  /**
   * A scheduler whose first frame is due in either mode.
   *
   * @param stepsPerSecond the clock's steps a second
   * @param maxSteps the clock's cap on steps a frame
   * @param mode `GFX_RUN_CONTINUOUS`, or `GFX_RUN_WAIT_EVENTS`; any other value is continuous
   */
  constructor(stepsPerSecond: f64, maxSteps: i32, mode: i32) {
    this.clock = new FrameClock(stepsPerSecond, maxSteps)
    this.mode = mode === GFX_RUN_WAIT_EVENTS ? GFX_RUN_WAIT_EVENTS : GFX_RUN_CONTINUOUS
    this.pending = true
    this.idle = false
  }

  /** Asks for a frame. Any number of asks before it runs are one frame. */
  request(): void {
    this.pending = true
  }

  /**
   * Whether the loop draws now. Under `GFX_RUN_WAIT_EVENTS` with nothing
   * asked it answers false and the loop should wait for an event; the frame
   * that ends such a wait starts the clock afresh (`FrameClock.wake`).
   *
   * @returns true when a frame is due
   */
  due(): boolean {
    if (this.mode !== GFX_RUN_WAIT_EVENTS) {
      return true
    }
    if (this.pending) {
      if (this.idle) {
        this.clock.wake()
        this.idle = false
      }
      return true
    }
    this.idle = true
    return false
  }

  /**
   * Begins a due frame at `nowMs`, which clears the ask.
   *
   * @param nowMs the frame's time in milliseconds
   * @returns how many steps to run, as `FrameClock.advance` answers
   */
  begin(nowMs: f64): i32 {
    this.pending = false
    return this.clock.advance(nowMs)
  }
}

/** `GFX_APP`'s slot for the steps a second. */
export const GFX_APP_STEPS_PER_SECOND: i32 = 0
/** `GFX_APP`'s slot for the cap on steps a frame. */
export const GFX_APP_MAX_STEPS: i32 = 1
/** `GFX_APP`'s slot for the frames the GPU may have in flight. */
export const GFX_APP_FRAMES_IN_FLIGHT: i32 = 2
/** `GFX_APP`'s slot for the run mode. */
export const GFX_APP_MODE: i32 = 3
/** `GFX_APP`'s slot that is 1 while a `requestRedraw()` waits for its frame. */
export const GFX_APP_REDRAW: i32 = 4
/** `GFX_APP`'s slot that is 1 once `runApp` has run. */
export const GFX_APP_STARTED: i32 = 5
/** `GFX_APP`'s slot that is 1 for a fullscreen window. */
export const GFX_APP_FULLSCREEN: i32 = 6
/** `GFX_APP`'s slot for the window's width in pixels. */
export const GFX_APP_WIDTH: i32 = 7
/** `GFX_APP`'s slot for the window's height in pixels. */
export const GFX_APP_HEIGHT: i32 = 8
/** `GFX_APP`'s slot for the highest device pixel ratio the canvas is backed at, 0 for no cap. */
export const GFX_APP_MAX_PIXEL_RATIO: i32 = 15
/** `GFX_APP`'s slot for the window's samples a pixel, 1 or 4. */
export const GFX_APP_WINDOW_SAMPLES: i32 = 16
/** `GFX_APP`'s slot for the depth format a pass into the window tests against, 0 for none. */
export const GFX_APP_WINDOW_DEPTH: i32 = 17
/** `GFX_APP`'s slot that is 1 for a window drawn through its sRGB view. */
export const GFX_APP_WINDOW_SRGB: i32 = 18
/**
 * `GFX_APP`'s slot for the moment the running step stands for, or the frame's
 * time outside a step: milliseconds since the app opened, which the runner writes.
 */
export const GFX_APP_STEP_AT: i32 = 19
/** `GFX_APP`'s slot that is 1 for a screen that stays on while the game runs. */
export const GFX_APP_KEEP_AWAKE: i32 = 20
/** `GFX_APP`'s slot that is 1 for a screen held in landscape. */
export const GFX_APP_LANDSCAPE: i32 = 21

/**
 * Whether `samples` and `depth` are ones a pass into the window can take: 1
 * or 4 samples, and depth 0, `GFX_FORMAT_DEPTH24` or `GFX_FORMAT_DEPTH32F`,
 * by number, since a game with no pass of its own keeps none of that module.
 *
 * @param samples an `App`'s `windowSamples`
 * @param depth its `windowDepth`
 * @returns whether both are
 */
export const gfxWindowKnown = (samples: i32, depth: i32): boolean =>
  (samples === 1 || samples === 4) && (depth === 0 || depth === 0x2e || depth === 0x30)

/**
 * An app's settings, where both runners read them: `runApp` writes them, and
 * natively reads them back itself, while in the browser `nish/page/gfx` reads
 * them once `start` returns. The slots are the `GFX_APP_` constants.
 */
export const GFX_APP = new Float64Array(22)

/**
 * Asks for one more frame under `GFX_RUN_WAIT_EVENTS`: the runner draws it
 * as soon as the frame that asked ends, or at once from outside a frame. Any
 * number of asks before it runs are one frame. Under `GFX_RUN_CONTINUOUS`
 * every refresh draws anyway and it does nothing more.
 */
export const requestRedraw = (): void => {
  GFX_APP[GFX_APP_REDRAW] = 1.0
}

/**
 * Takes the ask `requestRedraw` left, for a runner.
 *
 * @returns whether a redraw was asked for since the last take
 */
export const gfxTakeRedraw = (): boolean => {
  const asked = GFX_APP[GFX_APP_REDRAW] !== 0.0
  GFX_APP[GFX_APP_REDRAW] = 0.0
  return asked
}
