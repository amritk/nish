// The ray tracer demo's run (WP101 S4): the camera's input and motion, the
// accumulation and the divisor, shared by the native entry (raytrace.ts) and
// the page's (web/raytrace.ts). raytrace.ts says what the demo does; this
// module holds all of it but the flags, which an entry gives through the
// setters at the end. It prints nothing, so the page links it: the native
// entry reads the trace and the report through the accessors.
import { frameCpuMs, frameRefreshHz } from "nish/gfx"
import {
  GFX_FRAMEBUFFER,
  GFX_FRAMEBUFFER_MAX_HEIGHT,
  GFX_FRAMEBUFFER_MAX_WIDTH,
  gfxPresent,
  gfxPresentPixels,
} from "nish/gfx/framebuffer"
import {
  GFX_EVENT_TOUCH,
  GFX_EVENT_WHEEL,
  GFX_WHEEL_FIXED,
  GFX_WHEEL_NOTCH_PX,
  GfxInput,
  gfxPushInput,
  gfxReadInput,
} from "nish/gfx/input"
import { Camera2D, SpriteBatch } from "nish/gfx/sprite"
import { GfxPinch } from "nish/gfx/touch"
import {
  ACTION_MOVE,
  ACTION_PRESS,
  ACTION_RELEASE,
  ACTION_REPEAT,
  EVENT_KEY,
  EVENT_MOUSE,
  KEY_CHAR,
  KEY_DOWN,
  KEY_LEFT,
  KEY_RIGHT,
  KEY_UP,
  MOUSE_LEFT,
} from "nish/term"
import { demoFrame, demoFrameEnd, demoHeight, demoInput, demoTime, demoWidth } from "./harness.ts"
import { hudDraw, hudInput } from "./hud.ts"
import {
  RAYTRACE_HEIGHT_MAX,
  RAYTRACE_WIDTH_MAX,
  raytraceCamera,
  raytraceReset,
  raytraceSample,
  raytraceSamples,
  raytraceSetSteady,
  raytraceTonemap,
} from "./raytrace-kernel.ts"

/**
 * The longest step of the clock, in seconds: nish/gfx's own longest frame.
 * A shorter cap would slow the camera's time on a host whose frames run
 * longer, and a drag's turn divided by the capped step reads as a spin
 * several times the pointer's.
 */
const DT_MAX: f64 = 0.25
/** How fast the camera closes on its aim, per second: it moves by `1 - exp(-EASE * dt)` of the gap a frame. */
export const RAYTRACE_EASE: f64 = 12.0
/** A gap under this, in radians or units, is closed at once, so a camera at rest is still. */
const SNAP: f64 = 0.00001
/** The radians a pointer's pixel turns the camera. */
const TURN: f64 = 0.008
/** The radians an arrow key's press turns the camera. */
const KEY_TURN: f64 = 0.15
/** The units a wheel's device pixel dollies the camera: a notch of 48 px is one unit. */
const WHEEL_DIST: f64 = 1.0 / 48.0
/** What `+` and `-` scale the distance by. */
const KEY_DOLLY: f64 = 0.85
/** How fast a released drag's spin dies away, per second. */
const FRICTION: f64 = 4.0
/** How fast a drag's measured spin follows the pointer, per second. */
const SPIN_FOLLOW: f64 = 20.0
/** The fastest spin a drag leaves, in radians a second: a flick glides SPIN_MAX / FRICTION radians at most. */
const SPIN_MAX: f64 = 2.0
/** A spin under this, in radians a second, stops. */
const SPIN_STOP: f64 = 0.001
/** The seconds without input, counted from when the still image is clean, before the camera orbits by itself. */
const IDLE_AFTER: f64 = 2.0
/** The samples a still image takes before it stops refining: past them, a frame shows the image it holds. */
const STILL_SAMPLES: i32 = 64
/** The seconds the orbit takes to reach its speed and to stop again. */
const AUTO_FADE: f64 = 1.5
/** The seconds the orbit takes to give way to input. */
const AUTO_YIELD: f64 = 0.25
/** The orbit's speed, in radians a second. */
const AUTO_SPEED: f64 = 0.25
/** The seconds the orbit turns, then rests so the image refines, in turn. */
const AUTO_TURNS: f64 = 8.0
const AUTO_RESTS: f64 = 4.0
/** The pose a run starts at and `--time` draws, but for the yaw. */
const PITCH_START: f64 = 0.3
const DIST_START: f64 = 7.0
/** The pitch and distance the camera keeps to (the kernel's own bounds). */
const PITCH_MIN: f64 = 0.05
const PITCH_MAX: f64 = 1.45
const DIST_MIN: f64 = 2.0
const DIST_MAX: f64 = 30.0

/** The refresh rate a moving frame's budget is measured against when the display reports none. */
const HZ_DEFAULT: f64 = 60.0
/** Missed budgets in a row at divisor 1 that drop it to 2. */
const MISS_LIMIT: f64 = 3.0
/** Met budgets in a row at divisor 2 that return it to 1. */
const MEET_LIMIT: f64 = 8.0
/** The share of the budget a full-size frame must fit for divisor 2 to count it as met. */
const MEET_SHARE: f64 = 0.8

/** The frames the trace holds, and the numbers it keeps for each. */
export const RAYTRACE_TRACE_FRAMES: i32 = 1024
export const RAYTRACE_TRACE_FIELDS: i32 = 9
/** A trace frame's fields: its dt, the pose, the aim, the divisor and whether it moved. */
export const TRACE_DT: i32 = 0
export const TRACE_YAW: i32 = 1
export const TRACE_PITCH: i32 = 2
export const TRACE_DIST: i32 = 3
export const TRACE_AIM_YAW: i32 = 4
export const TRACE_AIM_PITCH: i32 = 5
export const TRACE_AIM_DIST: i32 = 6
export const TRACE_DIVISOR: i32 = 7
export const TRACE_MOVED: i32 = 8

// STATE: [YAW] [PITCH] [DIST] the camera now, [AIM_YAW] [AIM_PITCH]
// [AIM_DIST] where input steers it, [DRAWN_YAW] [DRAWN_PITCH] [DRAWN_DIST]
// the pose the accumulator holds (DRAWN_DIST 0 for none), [SPIN_YAW]
// [SPIN_PITCH] a drag's spin in radians a second, [HELD] 1 while the left
// button is down, [LAST_X] [LAST_Y] the pointer when last read, [IDLE] the
// seconds since input, [AUTO] the orbit's share of its speed, [DIVISOR] the
// moving frames' divisor, [MISSES] [MEETS] the budgets missed and met in a
// row, [FLIPS] the divisor's changes, [LAST_DIVISOR] the last frame's
// divisor (0 for a still frame), [FRAME_MS] `--frame-ms` (0 without),
// [FRAME_COST] `--frame-cost` (0 without), [DRIVE] 1 under `--drive`,
// [DRIVE_CLOCK] the drive script's seconds, [DT] this frame's dt,
// [TRACE] 1 under `--trace`, [TRACED] the frames traced, [MOVING] frames
// drawn moving, [STILL] frames drawn still, [REFUSED] frames the tone map
// or the present refused, [CHANGES] the `--cost-after` changes in COSTS.
const STATE = new Float64Array(32)
const YAW: i32 = 0
const PITCH: i32 = 1
const DIST: i32 = 2
const AIM_YAW: i32 = 3
const AIM_PITCH: i32 = 4
const AIM_DIST: i32 = 5
const DRAWN_YAW: i32 = 6
const DRAWN_PITCH: i32 = 7
const DRAWN_DIST: i32 = 8
const SPIN_YAW: i32 = 9
const SPIN_PITCH: i32 = 10
const HELD: i32 = 11
const LAST_X: i32 = 12
const LAST_Y: i32 = 13
const IDLE: i32 = 14
const AUTO: i32 = 15
const DIVISOR: i32 = 16
const MISSES: i32 = 17
const MEETS: i32 = 18
const FLIPS: i32 = 19
const LAST_DIVISOR: i32 = 20
const FRAME_MS: i32 = 21
const FRAME_COST: i32 = 22
const DRIVE: i32 = 23
const DRIVE_CLOCK: i32 = 24
const DT: i32 = 25
const TRACE: i32 = 26
const TRACED: i32 = 27
const MOVING: i32 = 28
const STILL: i32 = 29
const REFUSED: i32 = 30
const CHANGES: i32 = 31

/** `--cost-after`'s changes, a frame and its new price each, STATE[CHANGES] of them in frame order. */
const COSTS = new Float64Array(6)

/** The frames' poses under `--trace`, RAYTRACE_TRACE_FIELDS to a frame. */
const TRACE_LOG = new Float64Array(RAYTRACE_TRACE_FRAMES * RAYTRACE_TRACE_FIELDS)

/** A native-size frame, tone mapped, lent to the runner as it is. */
const PIXELS = new Int32Array(RAYTRACE_WIDTH_MAX * RAYTRACE_HEIGHT_MAX)

// PINCH: a GfxPinch's fields from frame to frame, since a module keeps only
// numbers: [scale] [dx] [dy] [centreX] [centreY] [distance] [firstId]
// [secondId] [active]. TOUCH: the one-finger drag, [ID] the touch it follows
// (-1 for none), [AT_X] [AT_Y] where it was last frame, [WAIT] 1 after a
// second finger landed, until every finger lifts.
const PINCH = new Float64Array(9)
const TOUCH = new Float64Array(4)
const TOUCH_ID: i32 = 0
const TOUCH_X: i32 = 1
const TOUCH_Y: i32 = 2
const TOUCH_WAIT: i32 = 3

const clamp = (v: f64, lo: f64, hi: f64): f64 => Math.min(Math.max(v, lo), hi)

/** Turns the aim by `dyaw` and `dpitch` radians, as a drag does, and measures its spin. */
const steer = (dyaw: f64, dpitch: f64, dt: f64): void => {
  STATE[AIM_YAW] = STATE[AIM_YAW] + dyaw
  STATE[AIM_PITCH] = clamp(STATE[AIM_PITCH] + dpitch, PITCH_MIN, PITCH_MAX)
  if (dt > 0.0) {
    const follow: f64 = 1.0 - Math.exp(-SPIN_FOLLOW * dt)
    STATE[SPIN_YAW] = clamp(STATE[SPIN_YAW] + (dyaw / dt - STATE[SPIN_YAW]) * follow, -SPIN_MAX, SPIN_MAX)
    STATE[SPIN_PITCH] = clamp(
      STATE[SPIN_PITCH] + (dpitch / dt - STATE[SPIN_PITCH]) * follow,
      -SPIN_MAX,
      SPIN_MAX
    )
  }
}

/** Dollies the aim to `distance`, kept to the kernel's bounds. */
const dolly = (distance: f64): void => {
  STATE[AIM_DIST] = clamp(distance, DIST_MIN, DIST_MAX)
}

/**
 * True once the drive clock has passed `at` seconds this frame. A frame that
 * ends within a microsecond of `at` counts, so a clock summed from 1/60 or
 * 1/120 second steps meets each event on the frame that ends at it.
 */
const crossed = (before: f64, now: f64, at: f64): boolean => before < at - 1e-6 && at - 1e-6 <= now

/** `a` to `b` as the drive clock goes from `t0` to `t1` seconds, held at the ends. */
const along = (now: f64, t0: f64, t1: f64, a: f64, b: f64): i32 =>
  toI32(Math.round(a + (b - a) * clamp((now - t0) / (t1 - t0), 0.0, 1.0)))

/**
 * The `--drive` script's input for the drive clock's frame from `before` to
 * `now` seconds: a mouse drag, two wheel notches, a pinch, a touch drag, an
 * arrow key and `-`, then nothing, so the orbit takes over. It goes by time,
 * not frames, so a 60 and a 120 Hz run see the same input.
 */
const drive = (before: f64, now: f64): void => {
  if (crossed(before, now, 0.1)) {
    gfxPushInput(EVENT_MOUSE, MOUSE_LEFT, 0, 0, ACTION_PRESS, 300, 200)
  } else if (now > 0.1 && before < 0.5) {
    gfxPushInput(
      EVENT_MOUSE,
      MOUSE_LEFT,
      0,
      0,
      ACTION_MOVE,
      along(now, 0.1, 0.4, 300.0, 516.0),
      along(now, 0.1, 0.4, 200.0, 236.0)
    )
  }
  if (crossed(before, now, 0.5)) {
    gfxPushInput(EVENT_MOUSE, MOUSE_LEFT, 0, 0, ACTION_RELEASE, 516, 236)
  }
  if (crossed(before, now, 0.8) || crossed(before, now, 1.0)) {
    gfxPushInput(GFX_EVENT_WHEEL, 0, 0, 0, 0, 0, GFX_WHEEL_NOTCH_PX * GFX_WHEEL_FIXED)
  }
  if (crossed(before, now, 1.3)) {
    gfxPushInput(GFX_EVENT_TOUCH, 1, 0, 0, ACTION_PRESS, 400, 250)
    gfxPushInput(GFX_EVENT_TOUCH, 2, 0, 0, ACTION_PRESS, 500, 250)
  } else if (now > 1.3 && before < 1.7) {
    gfxPushInput(GFX_EVENT_TOUCH, 2, 0, 0, ACTION_MOVE, along(now, 1.3, 1.6, 500.0, 600.0), 250)
  }
  if (crossed(before, now, 1.7)) {
    gfxPushInput(GFX_EVENT_TOUCH, 1, 0, 0, ACTION_RELEASE, 400, 250)
    gfxPushInput(GFX_EVENT_TOUCH, 2, 0, 0, ACTION_RELEASE, 600, 250)
  }
  if (crossed(before, now, 2.0)) {
    gfxPushInput(GFX_EVENT_TOUCH, 3, 0, 0, ACTION_PRESS, 500, 300)
  } else if (now > 2.0 && before < 2.4) {
    gfxPushInput(GFX_EVENT_TOUCH, 3, 0, 0, ACTION_MOVE, along(now, 2.0, 2.3, 500.0, 356.0), 300)
  }
  if (crossed(before, now, 2.4)) {
    gfxPushInput(GFX_EVENT_TOUCH, 3, 0, 0, ACTION_RELEASE, 356, 300)
  }
  if (crossed(before, now, 2.8)) {
    gfxPushInput(EVENT_KEY, KEY_LEFT, 0, 0, ACTION_PRESS, 0, 0)
    gfxPushInput(EVENT_KEY, KEY_LEFT, 0, 0, ACTION_RELEASE, 0, 0)
  }
  if (crossed(before, now, 3.0)) {
    gfxPushInput(EVENT_KEY, KEY_CHAR, 45, 0, ACTION_PRESS, 0, 0)
    gfxPushInput(EVENT_KEY, KEY_CHAR, 45, 0, ACTION_RELEASE, 0, 0)
  }
}

/**
 * The orbit's share of its speed after `dt` more seconds: none until
 * IDLE_AFTER without input, then up over AUTO_FADE, turning for AUTO_TURNS
 * and resting for AUTO_RESTS in turn; down over AUTO_YIELD once input comes.
 * The share moves by a slope, never a step, so the camera never jumps.
 */
const orbit = (dt: f64, touched: boolean): f64 => {
  const auto: f64 = STATE[AUTO]
  if (touched) {
    return Math.max(auto - dt / AUTO_YIELD, 0.0)
  }
  const after: f64 = STATE[IDLE] - IDLE_AFTER
  const cycle: f64 = AUTO_TURNS + AUTO_RESTS
  const turning: boolean = after >= 0.0 && after - Math.floor(after / cycle) * cycle < AUTO_TURNS
  const goal: f64 = turning ? 1.0 : 0.0
  return auto + clamp(goal - auto, -dt / AUTO_FADE, dt / AUTO_FADE)
}

/** `now` moved toward `aim` by the share `ease`, and onto it once the gap is under SNAP. */
const ease = (now: f64, aim: f64, by: f64): f64 => {
  const next: f64 = now + (aim - now) * by
  return Math.abs(aim - next) < SNAP ? aim : next
}

/**
 * The one-finger drag: it follows the first touch down while it is the only
 * one, turning the aim by its motion since the last frame. A second finger
 * (a pinch) ends it, and no finger starts another until every one has lifted,
 * so lifting one finger of a pinch does not turn the camera.
 *
 * @returns true while a drag turns the camera
 */
const follow = (input: GfxInput, pinching: boolean, dt: f64): boolean => {
  let down: i32 = 0
  let first: i32 = -1
  let held: i32 = -1
  let lifted: i32 = -1
  for (let i: i32 = 0; i < toI32(input.touches.length); i++) {
    const t = input.touches[i]
    if (t.down) {
      down++
      if (first < 0) {
        first = i
      }
      if (toF64(t.id) === TOUCH[TOUCH_ID]) {
        held = i
      }
    } else if (toF64(t.id) === TOUCH[TOUCH_ID]) {
      lifted = i
    }
  }
  if (down === 0) {
    // The lift's own frame still turns by its motion and measures its spin,
    // as a mouse release does.
    let lift: boolean = false
    if (TOUCH[TOUCH_WAIT] === 0.0 && lifted >= 0 && lifted < toI32(input.touches.length)) {
      const t = input.touches[lifted]
      steer(-(toF64(t.x) - TOUCH[TOUCH_X]) * TURN, (toF64(t.y) - TOUCH[TOUCH_Y]) * TURN, dt)
      lift = true
    }
    TOUCH[TOUCH_WAIT] = 0.0
    TOUCH[TOUCH_ID] = -1.0
    return lift
  }
  if (down > 1 || pinching) {
    TOUCH[TOUCH_WAIT] = 1.0
    TOUCH[TOUCH_ID] = -1.0
    return false
  }
  if (TOUCH[TOUCH_WAIT] !== 0.0 || first < 0 || first >= toI32(input.touches.length)) {
    return false
  }
  if (held < 0 || held >= toI32(input.touches.length)) {
    const t = input.touches[first]
    TOUCH[TOUCH_ID] = toF64(t.id)
    TOUCH[TOUCH_X] = toF64(t.x)
    TOUCH[TOUCH_Y] = toF64(t.y)
    STATE[SPIN_YAW] = 0.0
    STATE[SPIN_PITCH] = 0.0
    return true
  }
  const t = input.touches[held]
  const x: f64 = toF64(t.x)
  const y: f64 = toF64(t.y)
  steer(-(x - TOUCH[TOUCH_X]) * TURN, (y - TOUCH[TOUCH_Y]) * TURN, dt)
  TOUCH[TOUCH_X] = x
  TOUCH[TOUCH_Y] = y
  return true
}

/**
 * A frame's input and motion, before it draws: the drive script, the
 * harness's and the HUD's input, then the mouse, touch drag, pinch, wheel and
 * keys moving the aim, a released drag's spin, the idle orbit, and the
 * camera eased toward the aim over the frame's time.
 *
 * @param seconds the frame's measured time; `--frame-ms` replaces it
 */
export const raytraceRunUpdate = (seconds: f64): void => {
  let step: f64 = seconds
  if (STATE[FRAME_MS] > 0.0) {
    step = STATE[FRAME_MS] / 1000.0
  } else if (STATE[DRIVE] !== 0.0) {
    step = 1.0 / 60.0
  }
  const dt: f64 = clamp(step, 0.0, DT_MAX)
  STATE[DT] = dt
  if (STATE[DRIVE] !== 0.0) {
    const before: f64 = STATE[DRIVE_CLOCK]
    // The script's input comes in the frame's own time, as a pointer's does, whatever the camera's step is capped to.
    STATE[DRIVE_CLOCK] = before + step
    drive(before, STATE[DRIVE_CLOCK])
  }
  const input = gfxReadInput()
  demoInput(input)
  hudInput(input)
  let touched: boolean = false
  let dragged: boolean = false
  const events = input.step.events
  for (let i: i32 = 0; i < events.length; i++) {
    const e = events[i]
    if (e.type === EVENT_MOUSE && e.button === MOUSE_LEFT) {
      if (e.action === ACTION_PRESS) {
        STATE[HELD] = 1.0
        STATE[LAST_X] = toF64(e.x)
        STATE[LAST_Y] = toF64(e.y)
        STATE[SPIN_YAW] = 0.0
        STATE[SPIN_PITCH] = 0.0
        touched = true
      } else if (e.action === ACTION_RELEASE) {
        // The release's own frame still turns by its motion and measures its
        // spin, so a drag held for the same time spins the same at any rate.
        if (STATE[HELD] !== 0.0) {
          steer(-(toF64(e.x) - STATE[LAST_X]) * TURN, (toF64(e.y) - STATE[LAST_Y]) * TURN, dt)
        }
        STATE[HELD] = 0.0
        touched = true
        dragged = true
      }
    } else if (e.type === EVENT_KEY && (e.action === ACTION_PRESS || e.action === ACTION_REPEAT)) {
      // A key the camera ignores leaves `touched` as the frame's earlier events set it.
      const before: boolean = touched
      touched = true
      if (e.key === KEY_LEFT) {
        STATE[AIM_YAW] = STATE[AIM_YAW] + KEY_TURN
      } else if (e.key === KEY_RIGHT) {
        STATE[AIM_YAW] = STATE[AIM_YAW] - KEY_TURN
      } else if (e.key === KEY_UP) {
        STATE[AIM_PITCH] = clamp(STATE[AIM_PITCH] + KEY_TURN, PITCH_MIN, PITCH_MAX)
      } else if (e.key === KEY_DOWN) {
        STATE[AIM_PITCH] = clamp(STATE[AIM_PITCH] - KEY_TURN, PITCH_MIN, PITCH_MAX)
      } else if (e.key === KEY_CHAR && (e.code === 43 || e.code === 61)) {
        dolly(STATE[AIM_DIST] * KEY_DOLLY)
      } else if (e.key === KEY_CHAR && e.code === 45) {
        dolly(STATE[AIM_DIST] / KEY_DOLLY)
      } else {
        touched = before
      }
    }
  }
  if (STATE[HELD] !== 0.0) {
    const x: f64 = toF64(input.mouseX)
    const y: f64 = toF64(input.mouseY)
    steer(-(x - STATE[LAST_X]) * TURN, (y - STATE[LAST_Y]) * TURN, dt)
    STATE[LAST_X] = x
    STATE[LAST_Y] = y
    touched = true
    dragged = true
  }
  const pinch = new GfxPinch()
  pinch.scale = PINCH[0]
  pinch.dx = PINCH[1]
  pinch.dy = PINCH[2]
  pinch.centreX = PINCH[3]
  pinch.centreY = PINCH[4]
  pinch.distance = PINCH[5]
  pinch.firstId = toI32(PINCH[6])
  pinch.secondId = toI32(PINCH[7])
  pinch.active = PINCH[8] !== 0.0
  pinch.update(input)
  PINCH[0] = pinch.scale
  PINCH[1] = pinch.dx
  PINCH[2] = pinch.dy
  PINCH[3] = pinch.centreX
  PINCH[4] = pinch.centreY
  PINCH[5] = pinch.distance
  PINCH[6] = toF64(pinch.firstId)
  PINCH[7] = toF64(pinch.secondId)
  PINCH[8] = pinch.active ? 1.0 : 0.0
  if (pinch.active) {
    if (pinch.scale > 0.0) {
      dolly(STATE[AIM_DIST] / pinch.scale)
    }
    STATE[SPIN_YAW] = 0.0
    STATE[SPIN_PITCH] = 0.0
    touched = true
  }
  if (follow(input, pinch.active, dt)) {
    touched = true
    dragged = true
  }
  if (input.wheelY !== 0.0) {
    dolly(STATE[AIM_DIST] + input.wheelY * WHEEL_DIST)
    touched = true
  }
  if (!dragged) {
    const fade: f64 = Math.exp(-FRICTION * dt)
    // The spin decays as exp(-FRICTION t), so its exact turn over the frame
    // is its spin at the frame's start times (1 - fade) / FRICTION: the same at any frame rate.
    const glide: f64 = (1.0 - fade) / FRICTION
    STATE[AIM_YAW] = STATE[AIM_YAW] + STATE[SPIN_YAW] * glide
    STATE[AIM_PITCH] = clamp(STATE[AIM_PITCH] + STATE[SPIN_PITCH] * glide, PITCH_MIN, PITCH_MAX)
    STATE[SPIN_YAW] = Math.abs(STATE[SPIN_YAW]) < SPIN_STOP ? 0.0 : STATE[SPIN_YAW] * fade
    STATE[SPIN_PITCH] = Math.abs(STATE[SPIN_PITCH]) < SPIN_STOP ? 0.0 : STATE[SPIN_PITCH] * fade
  }
  const spinning: boolean = STATE[SPIN_YAW] !== 0.0 || STATE[SPIN_PITCH] !== 0.0
  const counting: boolean = STATE[IDLE] > 0.0 || raytraceSamples() >= STILL_SAMPLES
  STATE[IDLE] = touched || spinning || !counting ? 0.0 : STATE[IDLE] + dt
  STATE[AUTO] = orbit(dt, touched)
  STATE[AIM_YAW] = STATE[AIM_YAW] + STATE[AUTO] * AUTO_SPEED * dt
  const by: f64 = 1.0 - Math.exp(-RAYTRACE_EASE * dt)
  STATE[YAW] = ease(STATE[YAW], STATE[AIM_YAW], by)
  STATE[PITCH] = ease(STATE[PITCH], STATE[AIM_PITCH], by)
  STATE[DIST] = ease(STATE[DIST], STATE[AIM_DIST], by)
}

/**
 * The divisor's next value after a moving frame that cost `ms` at divisor
 * `drawn`, against a budget of `budget` milliseconds: at 1, MISS_LIMIT
 * misses in a row drop it to 2; at 2, MEET_LIMIT frames in a row whose
 * full-size cost (four times theirs) fits MEET_SHARE of the budget return it
 * to 1. A switch empties both counts, so it never flips frame to frame.
 */
const divide = (ms: f64, drawn: f64, budget: f64): void => {
  if (!(ms > 0.0) || !(budget > 0.0)) {
    return
  }
  if (drawn === 1.0) {
    STATE[MISSES] = ms > budget ? STATE[MISSES] + 1.0 : 0.0
    if (STATE[MISSES] >= MISS_LIMIT) {
      STATE[DIVISOR] = 2.0
      STATE[MISSES] = 0.0
      STATE[MEETS] = 0.0
      STATE[FLIPS] = STATE[FLIPS] + 1.0
    }
  } else {
    STATE[MEETS] = ms * 4.0 <= budget * MEET_SHARE ? STATE[MEETS] + 1.0 : 0.0
    if (STATE[MEETS] >= MEET_LIMIT) {
      STATE[DIVISOR] = 1.0
      STATE[MISSES] = 0.0
      STATE[MEETS] = 0.0
      STATE[FLIPS] = STATE[FLIPS] + 1.0
    }
  }
}

/** Puts `value` in the trace log's slot `field` of frame `frame`, when both are in range. */
const logAt = (frame: i32, field: i32, value: f64): void => {
  if (frame >= 0 && frame < RAYTRACE_TRACE_FRAMES && field >= 0 && field < RAYTRACE_TRACE_FIELDS) {
    const at: i32 = frame * RAYTRACE_TRACE_FIELDS + field
    if (at < TRACE_LOG.length) {
      TRACE_LOG[at] = value
    }
  }
}

/** Records the frame's dt, pose, aim, divisor and motion under `--trace`. */
const trace = (divisor: f64, moved: boolean): void => {
  const frame: i32 = toI32(STATE[TRACED])
  if (STATE[TRACE] === 0.0 || frame >= RAYTRACE_TRACE_FRAMES) {
    return
  }
  logAt(frame, TRACE_DT, STATE[DT])
  logAt(frame, TRACE_YAW, STATE[YAW])
  logAt(frame, TRACE_PITCH, STATE[PITCH])
  logAt(frame, TRACE_DIST, STATE[DIST])
  logAt(frame, TRACE_AIM_YAW, STATE[AIM_YAW])
  logAt(frame, TRACE_AIM_PITCH, STATE[AIM_PITCH])
  logAt(frame, TRACE_AIM_DIST, STATE[AIM_DIST])
  logAt(frame, TRACE_DIVISOR, divisor)
  logAt(frame, TRACE_MOVED, moved ? 1.0 : 0.0)
  STATE[TRACED] = STATE[TRACED] + 1.0
}

/**
 * Samples a `w` by `h` frame once, or only when `refine` and the image
 * holds none of that size, tone maps it into `target` and presents it: lent
 * as it is when `lend`, else from the framebuffer, which the runner upscales
 * nearest to the window. A frame the tone map or the present refuses (one
 * past `target` or past the window) presents nothing and counts as refused.
 */
const show = (target: Int32Array, w: i32, h: i32, lend: boolean, refine: boolean): void => {
  const kept: boolean = !refine && raytraceTonemap(target, w, h)
  const drawn: boolean = kept || (raytraceSample(w, h) && raytraceTonemap(target, w, h))
  const shown: boolean = drawn && (lend ? gfxPresentPixels(target, w, h) : gfxPresent(w, h))
  if (!shown) {
    gfxPresent(0, 0)
    STATE[REFUSED] = STATE[REFUSED] + 1.0
  }
}

/**
 * A frame: the pose fixed by `--time` or as `raytraceRunUpdate` eased it; a
 * moving camera draws one fresh steady sample, at native size or, while moving
 * frames miss their budget, at half size upscaled nearest; a still one adds
 * a sample to the native-size image until it holds STILL_SAMPLES; then the
 * HUD as the overlay.
 *
 * @param _alpha the step's share, unused: the camera moves by measured time
 */
export const raytraceRunFrame = (_alpha: f64): void => {
  demoFrame()
  const w: f64 = Math.max(demoWidth(), 1.0)
  const h: f64 = Math.max(demoHeight(), 1.0)
  const fixed: f64 = demoTime()
  if (fixed >= 0.0) {
    STATE[YAW] = fixed * AUTO_SPEED
    STATE[PITCH] = PITCH_START
    STATE[DIST] = DIST_START
  }
  const last: f64 = STATE[LAST_DIVISOR]
  if (fixed < 0.0 && last > 0.0) {
    const synthetic: boolean = STATE[FRAME_MS] > 0.0 || STATE[FRAME_COST] > 0.0
    const hz: f64 = !synthetic && frameRefreshHz() > 0.0 ? frameRefreshHz() : HZ_DEFAULT
    const ms: f64 = STATE[FRAME_COST] > 0.0 ? STATE[FRAME_COST] / (last * last) : frameCpuMs()
    divide(ms, last, 1000.0 / hz)
  } else if (last === 0.0) {
    // A still frame breaks the run: misses or meets either side of it are not in a row.
    STATE[MISSES] = 0.0
    STATE[MEETS] = 0.0
  }
  // A `--cost-after` change prices this frame on, after the last one was judged at its own price.
  const index: f64 = STATE[MOVING] + STATE[STILL]
  if (STATE[CHANGES] > 0.0 && index === COSTS[0]) {
    STATE[FRAME_COST] = COSTS[1]
  }
  if (STATE[CHANGES] > 1.0 && index === COSTS[2]) {
    STATE[FRAME_COST] = COSTS[3]
  }
  if (STATE[CHANGES] > 2.0 && index === COSTS[4]) {
    STATE[FRAME_COST] = COSTS[5]
  }
  const first: boolean = STATE[DRAWN_DIST] === 0.0
  const moved: boolean =
    first ||
    STATE[YAW] !== STATE[DRAWN_YAW] ||
    STATE[PITCH] !== STATE[DRAWN_PITCH] ||
    STATE[DIST] !== STATE[DRAWN_DIST]
  STATE[DRAWN_YAW] = STATE[YAW]
  STATE[DRAWN_PITCH] = STATE[PITCH]
  STATE[DRAWN_DIST] = STATE[DIST]
  const fit: f64 = Math.min(Math.min(toF64(RAYTRACE_WIDTH_MAX) / w, toF64(RAYTRACE_HEIGHT_MAX) / h), 1.0)
  const nw: i32 = toI32(Math.max(Math.floor(w * fit), 1.0))
  const nh: i32 = toI32(Math.max(Math.floor(h * fit), 1.0))
  // A moving frame is one steady sample, and so is the first still frame
  // after half-size ones, which starts the native image over: the drawn
  // samples then refine an image that never shows one of them alone. A
  // `--time` frame draws every sample, and so does a run's first frame,
  // which a camera that has not moved yet refines as the page's still
  // frames match the native ones.
  raytraceSetSteady(fixed < 0.0 && !first && (moved || last === 2.0))
  let divisor: f64 = 1.0
  if (moved) {
    raytraceReset()
    divisor = STATE[DIVISOR]
    STATE[MOVING] = STATE[MOVING] + 1.0
  } else {
    STATE[STILL] = STATE[STILL] + 1.0
  }
  if (divisor === 2.0) {
    const hw: i32 = toI32(Math.min(Math.ceil(toF64(nw) / 2.0), toF64(GFX_FRAMEBUFFER_MAX_WIDTH)))
    const hh: i32 = toI32(Math.min(Math.ceil(toF64(nh) / 2.0), toF64(GFX_FRAMEBUFFER_MAX_HEIGHT)))
    raytraceCamera(STATE[YAW], STATE[PITCH], STATE[DIST], hw, hh)
    show(GFX_FRAMEBUFFER, hw, hh, false, true)
  } else {
    raytraceCamera(STATE[YAW], STATE[PITCH], STATE[DIST], nw, nh)
    show(PIXELS, nw, nh, true, moved || raytraceSamples() < STILL_SAMPLES)
  }
  STATE[LAST_DIVISOR] = moved ? divisor : 0.0
  trace(divisor, moved)
  const batch = new SpriteBatch(new Camera2D(w, h))
  const black: f64 = 0.0
  batch.clear(black, black, black)
  batch.overlay()
  hudDraw(batch)
  batch.end()
  demoFrameEnd()
}

/**
 * Times every frame as `ms` milliseconds for the camera's motion (`--frame-ms`).
 *
 * @param ms more than 0 up to 1000
 */
export const raytraceRunFrameMs = (ms: f64): void => {
  STATE[FRAME_MS] = ms
}

/**
 * Prices every moving frame at `ms` milliseconds at full size, and a
 * quarter of that at divisor 2, for the divisor's budget (`--frame-cost`).
 *
 * @param ms more than 0 up to 1000
 */
export const raytraceRunFrameCost = (ms: f64): void => {
  STATE[FRAME_COST] = ms
}

/**
 * Prices every moving frame from frame `frame` on (counting every frame
 * drawn, from 0) at `ms` milliseconds at full size, as `--frame-cost` does
 * (`--cost-after`). It takes three changes, each at a later frame than the
 * one before it.
 *
 * @param frame the frame the price starts at, 0 up to RAYTRACE_TRACE_FRAMES - 1
 * @param ms more than 0 up to 1000
 * @returns false, keeping none of it, for a fourth change or one not later than the last
 */
export const raytraceRunCostAfter = (frame: f64, ms: f64): boolean => {
  if (STATE[CHANGES] === 0.0) {
    COSTS[0] = frame
    COSTS[1] = ms
  } else if (STATE[CHANGES] === 1.0 && frame > COSTS[0]) {
    COSTS[2] = frame
    COSTS[3] = ms
  } else if (STATE[CHANGES] === 2.0 && frame > COSTS[2]) {
    COSTS[4] = frame
    COSTS[5] = ms
  } else {
    return false
  }
  STATE[CHANGES] = STATE[CHANGES] + 1.0
  return true
}

/**
 * Plays the scripted input (`--drive`): a mouse drag, two wheel notches, a
 * pinch, a touch drag and two keys in the first 3 seconds, then none.
 *
 * @param on true to play it
 */
export const raytraceRunDrive = (on: boolean): void => {
  STATE[DRIVE] = on ? 1.0 : 0.0
}

/**
 * Keeps each frame's pose for `raytraceRunTrace` (`--trace`).
 *
 * @param on true to keep them
 */
export const raytraceRunTracing = (on: boolean): void => {
  STATE[TRACE] = on ? 1.0 : 0.0
}

/** Readies the run once its flags are set: the camera's starting pose, at rest on its aim. */
export const raytraceRunBegin = (): void => {
  STATE[PITCH] = PITCH_START
  STATE[AIM_PITCH] = PITCH_START
  STATE[DIST] = DIST_START
  STATE[AIM_DIST] = DIST_START
  STATE[DIVISOR] = 1.0
  PINCH[0] = 1.0
  PINCH[6] = -1.0
  PINCH[7] = -1.0
  TOUCH[TOUCH_ID] = -1.0
}

/**
 * The frames `--trace` kept.
 *
 * @returns the count, at most RAYTRACE_TRACE_FRAMES
 */
export const raytraceRunTraced = (): i32 => toI32(STATE[TRACED])

/**
 * One number of a traced frame.
 *
 * @param frame the frame, from 0
 * @param field TRACE_DT to TRACE_MOVED
 * @returns the number, or 0 outside the trace
 */
export const raytraceRunTrace = (frame: i32, field: i32): f64 => {
  if (frame < 0 || field < 0 || field >= RAYTRACE_TRACE_FIELDS || frame >= RAYTRACE_TRACE_FRAMES) {
    return 0.0
  }
  const at: i32 = frame * RAYTRACE_TRACE_FIELDS + field
  return at >= 0 && at < TRACE_LOG.length ? TRACE_LOG[at] : 0.0
}

/**
 * The run's line: `pose Y P D, samples S, divisor D, flips F, moving M, still T, refused R`.
 *
 * @returns the line
 */
export const raytraceRunReport = (): string =>
  `pose ${STATE[YAW]} ${STATE[PITCH]} ${STATE[DIST]}, samples ${raytraceSamples()}, divisor ${STATE[DIVISOR]}, flips ${STATE[FLIPS]}, moving ${STATE[MOVING]}, still ${STATE[STILL]}, refused ${STATE[REFUSED]}`
