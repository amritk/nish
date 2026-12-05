// The terrain demo's run (WP89 S17): the automatic scale, the camera, the
// step and the frame, shared by the native entry (terrain.ts) and the page's
// (web/terrain.ts, docs/wp89-gfx.md §21). terrain.ts says what the demo does;
// this module holds all of it but the flags, which an entry gives through the
// setters at the end.
import { frameCpuMs, frameRefreshHz, frameTimeMs } from "nish/gfx"
import {
  GFX_FRAMEBUFFER,
  GFX_FRAMEBUFFER_MAX_HEIGHT,
  GFX_FRAMEBUFFER_MAX_WIDTH,
  gfxPresent,
} from "nish/gfx/framebuffer"
import { gfxReadInput } from "nish/gfx/input"
import { Camera2D, SpriteBatch } from "nish/gfx/sprite"
import { ACTION_PRESS, ACTION_RELEASE, EVENT_KEY, EVENT_MOUSE, KEY_CHAR, MOUSE_LEFT } from "nish/term"
import { chainSetup } from "./chain.ts"
import { demoFrame, demoFrameEnd, demoHeight, demoInput, demoTime, demoVsync, demoWidth } from "./harness.ts"
import { hudDraw, hudInput } from "./hud.ts"
import { terrainRender } from "./terrain-sim.ts"

/** The scale a run starts at, a share of the window's side. */
export const SCALE_START: f64 = 0.5
/** The least scale: an eighth of the window's side. */
export const SCALE_MIN: f64 = 0.125
/** The scale moves in whole steps of this: 64ths. */
const SCALE_STEP: f64 = 1.0 / 64.0
/** What `+` and `-` move the scale by: an eighth. */
const KEY_STEP: f64 = 1.0 / 8.0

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
export const terrainSetup = (): void => {
  chainSetup()
}

/** `scale` held to SCALE_MIN..1 in whole SCALE_STEPs. */
export const terrainStepped = (scale: f64): f64 => {
  const s: f64 = Math.round(scale / SCALE_STEP) * SCALE_STEP
  return Math.min(Math.max(s, SCALE_MIN), 1.0)
}

/** A step: the harness's and the HUD's input, then `+`, `-` and where the pointer steers. */
export const terrainTick = (): void => {
  const input = gfxReadInput()
  demoInput(input)
  hudInput(input)
  const events = input.step.events
  for (let i: i32 = 0; i < events.length; i++) {
    const e = events[i]
    if (e.type === EVENT_KEY && e.action === ACTION_PRESS && e.key === KEY_CHAR) {
      if (e.code === 43 || e.code === 61) {
        STATE[AUTO] = 0.0
        STATE[SCALE] = terrainStepped(STATE[SCALE] + KEY_STEP)
      } else if (e.code === 45) {
        STATE[AUTO] = 0.0
        STATE[SCALE] = terrainStepped(STATE[SCALE] - KEY_STEP)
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
  return terrainStepped(scale * by)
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
export const terrainFrame = (alpha: f64): void => {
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

/**
 * Sets the scale a run starts at.
 *
 * @param scale a share of the window, SCALE_MIN to 1
 * @param auto whether the automatic scale moves it
 */
export const terrainScale = (scale: f64, auto: boolean): void => {
  STATE[SCALE] = terrainStepped(scale)
  STATE[AUTO] = auto ? 1.0 : 0.0
}

/**
 * Times every frame as `ms` milliseconds for the automatic scale (`--frame-ms`).
 *
 * @param ms more than 0 up to 1000
 */
export const terrainFrameMs = (ms: f64): void => {
  STATE[FRAME_MS] = ms
}

/**
 * Times every frame's work as `ms` milliseconds (`--frame-work`).
 *
 * @param ms more than 0 up to 1000
 */
export const terrainFrameWork = (ms: f64): void => {
  STATE[FRAME_WORK] = ms
}

/**
 * Times every `every`th frame as `ms` milliseconds (`--frame-stall`).
 *
 * @param ms more than 0 up to 1000
 * @param every a whole 2 to 1000
 */
export const terrainFrameStall = (ms: f64, every: f64): void => {
  STATE[STALL_MS] = ms
  STATE[STALL_EVERY] = every
}

/**
 * Times every frame as `full` milliseconds times the drawn share squared, and
 * from frame `at` as `later` (`--frame-cost`).
 *
 * @param full more than 0 up to 1000
 * @param at the frame `later` starts at, or 0 for none
 * @param later the cost from frame `at`
 */
export const terrainFrameCost = (full: f64, at: f64, later: f64): void => {
  STATE[COST_FULL] = full
  STATE[COST_AT] = at
  STATE[COST_LATER] = later
}

/** Readies the run once its flags are set: the least scale and the camera's tilt. */
export const terrainBegin = (): void => {
  STATE[LEAST] = STATE[SCALE]
  STATE[PITCH] = PITCH_BASE
  STATE[AIM_PITCH] = PITCH_BASE
}

/**
 * The run's scale line, `scale S, least L, moves M`, the scales in 64ths.
 *
 * @returns the line
 */
export const terrainReport = (): string =>
  `scale ${Math.round(STATE[SCALE] * 64.0)}, least ${Math.round(STATE[LEAST] * 64.0)}, moves ${STATE[MOVES]}`
