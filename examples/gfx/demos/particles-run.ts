// The particles demo's run (WP89 S15): its state, the setup, the scene, the
// step and the frame, shared by the native entry (particles.ts) and the
// page's (web/particles.ts). particles.ts says what the demo does; this
// module holds all of it but the flags, which an entry gives through the
// setters at the end.
import { frameRefreshHz, frameTimeMs } from "nish/gfx"
import { gfxReadInput } from "nish/gfx/input"
import {
  GFX_BLEND_ADD,
  GFX_FORMAT_SCENE,
  GFX_LOAD_CLEAR,
  GFX_TARGET_SCENE,
  gfxCompute,
  gfxDispatch,
  gfxDraw,
  gfxDrawInstanced,
  gfxPass,
  gfxShader,
  gfxShaderBlend,
  gfxStorage,
  gfxStorageBind,
  gfxUniform,
} from "nish/gfx/pass"
import { Camera2D, SpriteBatch } from "nish/gfx/sprite"
import {
  ACTION_PRESS,
  ACTION_RELEASE,
  EVENT_KEY,
  EVENT_MOUSE,
  KEY_CHAR,
  KEY_SPACE,
  MOUSE_LEFT,
} from "nish/term"
import { demoFrame, demoFrameEnd, demoHeight, demoInput, demoTime, demoWidth } from "./harness.ts"
import { hudDraw, hudInput } from "./hud.ts"
import {
  PARTICLE_BYTES,
  PARTICLE_GROUP,
  SPLAT_BYTES,
  SPLAT_PIXELS,
  SPLAT_WORDS,
  attractUniforms,
  particleComputeWgsl,
  particleDrawWgsl,
  particleResolveWgsl,
  particleSplatWgsl,
  seedUniforms,
  splatScale,
  splatUniforms,
  stepUniforms,
} from "./particles-kernel.ts"

// The fewest particles `-` or the automatic count leaves, and the most the
// storage holds: GFX_MAX_STORAGE_BYTES over PARTICLE_BYTES, which is also
// GFX_MAX_INSTANCES.
const COUNT_MIN: i32 = 1024
export const COUNT_MAX: i32 = 4194304
// The automatic count's start and its storage (64 MiB of particles); the
// frame time it aims for, as a share of the refresh period, and the band
// around that it leaves alone; how long it measures before each move, the
// frames it skips after one (the move's own frame), and the most one move
// scales the count down or up.
export const AUTO_START: i32 = 262144
export const AUTO_CAP: i32 = 2097152
const AUTO_AIM: f64 = 0.85
const AUTO_HIGH: f64 = 1.1
const AUTO_LOW: f64 = 0.7
const AUTO_WINDOW_MS: f64 = 250.0
const AUTO_SETTLE: f64 = 2.0
const AUTO_DOWN: f64 = 0.25
const AUTO_UP: f64 = 2.0
// The most frames a window keeps: a window this long closes short of
// AUTO_WINDOW_MS.
const AUTO_WINDOW_MAX: i32 = 1024
// A drop helped when the next slow window's median is under AUTO_HELPED of
// the one that made it; a frame past AUTO_WORSE of that one is a worse load
// and lowers it again. The count holds only while its frame stays within a
// quarter of the drop's either way.
const AUTO_HELPED: f64 = 0.75
const AUTO_WORSE: f64 = 1.25
// The refresh rate assumed when the display reports none.
const HZ_DEFAULT: f64 = 60.0
// The seed every particle's start is hashed from.
const SEED: i32 = 7
// The steps each frame takes under `--time`, and their dt: with the seed,
// the clear and the splat, 43 of a frame's 64 draws, and the particles'
// draw.
const TIME_STEPS: i32 = 40
const TIME_DT: f64 = 0.016666666666666666
// The longest dt a frame steps by, so a stall does not throw the particles.
const DT_MAX: f64 = 0.03333333333333333
// The pointer's pull in flow mode, and how far its offset bends the map's
// a and b in attract mode.
const PULL: f64 = 0.4
const BEND: f64 = 0.35
// How fast the bend follows the pointer, per second.
const EASE: f64 = 4.0
// A dot's radius in pixels.
const DOT: f64 = 1.6
// The light a frame's particles add over the frame, spread over the dots:
// a particle's intensity is this times the pixels over the particles,
// clamped to INTENSITY_MIN and INTENSITY_MAX.
const EXPOSURE: f64 = 0.08
const INTENSITY_MIN: f64 = 0.002
const INTENSITY_MAX: f64 = 0.6
// The field's extent across the shorter side of the frame.
const FIT: f64 = 0.92
// The splat's tone: the light of a pixel the mean density hits, in the
// resolve's 1 - exp(-sqrt(m k)), comes from k = SPLAT_TONE times the pixels
// over the particles.
const SPLAT_TONE: f64 = 0.35
const SPLAT_BRIGHTNESS: f64 = 1.0
// The draw's speed gain in each mode: a jump of 1 / gain is the brightest.
const GAIN_ATTRACT: f64 = 1.6
const GAIN_FLOW: f64 = 2.5
// The hue's drift, in turns a second.
const HUE_DRIFT: f64 = 0.02

const MODE_FLOW: f64 = 0.0
const MODE_ATTRACT: f64 = 1.0
const DRAW_SPLAT: f64 = 0.0
const DRAW_SPRITES: f64 = 1.0

// [0] the particles' storage, [1] seed, [2] step, [3] attract, [4] the
// sprites' draw, [5] the splat's sums, [6] clear, [7] splat, [8] the resolve.
const IDS = new Int32Array(9)

// The run's state, by the indices below.
const STATE = new Float64Array(27)
const COUNT: i32 = 0
const CAP: i32 = 1
const MODE: i32 = 2
const CLOCK: i32 = 3
const FRAME: i32 = 4
const SEEDED: i32 = 5
const HELD: i32 = 6
const POINTER_X: i32 = 7
const POINTER_Y: i32 = 8
const BEND_X: i32 = 9
const BEND_Y: i32 = 10
// 1 while the count is automatic; the frames and their ms summed since its
// last move, the first AUTO_SETTLE of them skipped.
const AUTO: i32 = 11
const AUTO_FRAMES: i32 = 12
const AUTO_SUM: i32 = 13
// DRAW_SPLAT or DRAW_SPRITES.
const DRAW: i32 = 14
// The least count the automatic count has drawn, for the line after --bench.
const LEAST: i32 = 15
// The frame time `--frame-ms` gives, or 0 for the clock's.
const FRAME_MS: i32 = 16
// The frame time and the period of `--frame-stall`, or 0 for none.
const STALL_MS: i32 = 17
const STALL_EVERY: i32 = 18
// The median frame of the window that last lowered the automatic count, or 0
// since a raise or a window in the band.
const DROP_MS: i32 = 19
// The most particles the automatic count drew, for `--bench`'s count line.
const MOST: i32 = 20
// The frame time `--frame-cost` gives each AUTO_START particles, or 0 for none.
const FRAME_COST: i32 = 21
// The frame the automatic count last moved at, for `--bench`'s count line.
const MOVED: i32 = 22
// The frame `--frame-rise` starts at and its multiple of `--frame-cost`, or 0
// for none.
const RISE_FRAME: i32 = 23
const RISE_TIMES: i32 = 24
// The automatic count's moves, for `--bench`'s count line.
const MOVES: i32 = 25
// The least count the automatic count lowers to, or 0 for COUNT_MIN.
const FLOOR: i32 = 26

// The frame times of the automatic count's window, its settled frames in
// order from 0.
const WINDOW = new Float64Array(AUTO_WINDOW_MAX)

// The 16 floats a dispatch reads, written before each.
const U = new Float32Array(16)

/**
 * Declares the particles' storage and the splat's sums (bindings 0 and 1 of
 * every compute shader), the compute shaders and the draws, before the
 * first frame.
 */
export const particlesSetup = (): void => {
  const cap: i32 = toI32(STATE[CAP])
  if (cap > 0 && cap <= COUNT_MAX) {
    IDS[0] = gfxStorage(cap * PARTICLE_BYTES)
  }
  IDS[5] = gfxStorage(SPLAT_BYTES)
  const wgsl = particleComputeWgsl()
  IDS[1] = gfxCompute(wgsl, "seed")
  IDS[2] = gfxCompute(wgsl, "step")
  IDS[3] = gfxCompute(wgsl, "attract")
  IDS[4] = gfxShaderBlend(particleDrawWgsl(), GFX_FORMAT_SCENE, GFX_BLEND_ADD)
  const splat = particleSplatWgsl()
  IDS[6] = gfxCompute(splat, "clear")
  IDS[7] = gfxCompute(splat, "splat")
  IDS[8] = gfxShader(particleResolveWgsl(), GFX_FORMAT_SCENE)
}

/** Sends the 16 floats in `u` as the uniform block the next dispatch or draw reads. */
const send = (u: Float32Array): void => {
  for (let k: i32 = 0; k < 16 && k < u.length; k++) {
    gfxUniform(k, toF64(u[k]))
  }
}

/** The workgroups that cover `count` particles. */
const groupsOf = (count: i32): i32 => {
  if (count <= 0 || count > COUNT_MAX) {
    return 0
  }
  return (count + PARTICLE_GROUP - 1) / PARTICLE_GROUP
}

/** Dispatches `seed` over the first `count` particles, its block written into `u`. */
const seed = (u: Float32Array, count: i32): void => {
  seedUniforms(u, 0, count, SEED)
  send(u)
  gfxDispatch(IDS[1], groupsOf(count), 1, 1)
}

/** Dispatches one step of the mode at `time` by `dt` over `count` particles, the `index`th, its block written into `u`. */
const advance = (u: Float32Array, count: i32, time: f64, dt: f64, index: i32): void => {
  if (STATE[MODE] === MODE_ATTRACT) {
    attractUniforms(u, 0, time, count, index)
    if (u.length >= 16) {
      u[4] = toF32(toF64(u[4]) + STATE[BEND_X] * BEND)
      u[5] = toF32(toF64(u[5]) + STATE[BEND_Y] * BEND)
    }
    send(u)
    gfxDispatch(IDS[3], groupsOf(count), 1, 1)
  } else {
    const pull: f64 = STATE[HELD] > 0.0 ? PULL : 0.0
    stepUniforms(u, 0, time, dt, count, STATE[POINTER_X], STATE[POINTER_Y], pull)
    send(u)
    gfxDispatch(IDS[2], groupsOf(count), 1, 1)
  }
}

/** The splat's width and height: the frame's, scaled down to fit SPLAT_PIXELS. */
const splatWidth = (): i32 => toI32(Math.max(Math.floor(demoWidth() * splatFit()), 1.0))
const splatHeight = (): i32 => toI32(Math.max(Math.floor(demoHeight() * splatFit()), 1.0))
const splatFit = (): f64 => {
  const pixels: f64 = Math.max(demoWidth(), 1.0) * Math.max(demoHeight(), 1.0)
  const one: f64 = 1.0
  return pixels <= toF64(SPLAT_PIXELS) ? one : Math.sqrt(toF64(SPLAT_PIXELS) / pixels) * 0.999
}

/** The workgroups that cover the splat's `words` sums. */
const clearGroupsOf = (words: f64): i32 => {
  const most: f64 = toF64(SPLAT_PIXELS) * toF64(SPLAT_WORDS)
  if (!(words > 0.0) || words > most) {
    return 0
  }
  return toI32(Math.ceil(words / toF64(PARTICLE_GROUP)))
}

/** The hue's shift at the clock, in turns from 0 to 1. */
const hueShift = (): f64 => {
  const turns: f64 = STATE[CLOCK] * HUE_DRIFT
  return turns - Math.floor(turns)
}

/** The draw's speed gain in the current mode. */
const speedGain = (): f64 => (STATE[MODE] === MODE_ATTRACT ? GAIN_ATTRACT : GAIN_FLOW)

/** The x and y scales from the field to clip space, which keep the field round in a frame of any shape. */
const scaleX = (): f64 => (FIT * Math.min(demoWidth(), demoHeight())) / Math.max(demoWidth(), 1.0)
const scaleY = (): f64 => (FIT * Math.min(demoWidth(), demoHeight())) / Math.max(demoHeight(), 1.0)

/**
 * Seeds the particles on the first frame (all of them, so a count `+`
 * doubles to starts from the seed too), or every frame under `--time`, then
 * steps them and draws them additively into the scene. U holds each
 * dispatch's block as it is written.
 */
export const particlesScene = (alpha: f64): void => {
  const splatting: boolean = STATE[DRAW] === DRAW_SPLAT
  const sw: i32 = splatWidth()
  const sh: i32 = splatHeight()
  if (splatting) {
    splatUniforms(U, 0, toI32(STATE[COUNT]), sw, sh, scaleX(), scaleY(), 0.0, 0.0)
    send(U)
    gfxDispatch(IDS[6], clearGroupsOf(toF64(sw) * toF64(sh) * toF64(SPLAT_WORDS)), 1, 1)
  }
  const fixed: f64 = demoTime()
  if (fixed >= 0.0) {
    const fixedCount: i32 = toI32(STATE[COUNT])
    seed(U, fixedCount)
    for (let k: i32 = 0; k < TIME_STEPS; k++) {
      advance(U, fixedCount, fixed, TIME_DT, k)
    }
    STATE[CLOCK] = fixed
  } else {
    if (STATE[SEEDED] === 0.0) {
      seed(U, toI32(STATE[CAP]))
      STATE[SEEDED] = 1.0
    }
    const stalled: boolean =
      STATE[STALL_EVERY] > 0.0 &&
      Math.floor((STATE[FRAME] + 1.0) / STATE[STALL_EVERY]) * STATE[STALL_EVERY] === STATE[FRAME] + 1.0
    let ms: f64 = frameTimeMs()
    const rise: f64 = STATE[RISE_TIMES] > 0.0 && STATE[FRAME] >= STATE[RISE_FRAME] ? STATE[RISE_TIMES] : 1.0
    if (STATE[FRAME_MS] > 0.0) {
      ms = STATE[FRAME_MS] * rise
    } else if (STATE[FRAME_COST] > 0.0) {
      ms = (STATE[FRAME_COST] * rise * STATE[COUNT]) / toF64(AUTO_START)
    }
    if (stalled) {
      ms = STATE[STALL_MS]
    }
    if (STATE[AUTO] !== 0.0) {
      autoStep(ms)
    }
    const dt: f64 = Math.min(Math.max(ms / 1000.0, 0.0), DT_MAX)
    STATE[CLOCK] = STATE[CLOCK] + dt
    const target: f64 = STATE[HELD] > 0.0 ? 1.0 : 0.0
    const ease: f64 = Math.min(dt * EASE, 1.0)
    STATE[BEND_X] = STATE[BEND_X] + (STATE[POINTER_X] * target - STATE[BEND_X]) * ease
    STATE[BEND_Y] = STATE[BEND_Y] + (STATE[POINTER_Y] * target - STATE[BEND_Y]) * ease
    advance(U, toI32(STATE[COUNT]), STATE[CLOCK], dt, toI32(STATE[FRAME]))
    STATE[FRAME] = STATE[FRAME] >= 1048575.0 ? 0.0 : STATE[FRAME] + 1.0
  }
  const count: i32 = toI32(STATE[COUNT])
  if (splatting) {
    splatUniforms(U, 0, count, sw, sh, scaleX(), scaleY(), hueShift(), speedGain())
    send(U)
    gfxDispatch(IDS[7], groupsOf(count), 1, 1)
  }
  gfxPass(GFX_TARGET_SCENE, GFX_LOAD_CLEAR, 0.0, 0.0, 0.0, 1.0)
  if (splatting) {
    gfxUniform(0, toF64(sw))
    gfxUniform(1, toF64(sh))
    gfxUniform(2, 1.0 / splatScale(count))
    gfxUniform(3, (SPLAT_TONE * toF64(sw) * toF64(sh)) / Math.max(toF64(count), 1.0))
    gfxUniform(4, SPLAT_BRIGHTNESS)
    gfxStorageBind(IDS[5])
    gfxDraw(IDS[8], 3)
    return
  }
  const w: f64 = Math.max(demoWidth(), 1.0)
  const h: f64 = Math.max(demoHeight(), 1.0)
  const intensity: f64 = Math.min(Math.max((EXPOSURE * w * h) / toF64(count), INTENSITY_MIN), INTENSITY_MAX)
  gfxUniform(0, (DOT * 2.0) / w)
  gfxUniform(1, (DOT * 2.0) / h)
  gfxUniform(2, intensity)
  gfxUniform(3, 0.0)
  gfxUniform(4, scaleX())
  gfxUniform(5, scaleY())
  gfxUniform(6, hueShift())
  gfxUniform(7, speedGain())
  gfxStorageBind(IDS[0])
  gfxDrawInstanced(IDS[4], 6, count)
}

/**
 * The middle of the window's first `n` frame times, the lower of the two for
 * an even `n`. A stall moves a window's mean by its whole length over the
 * window's frames, and its median not at all while fewer than half of the
 * frames stall: a window of 5 ms frames and one of 200 ms has a mean of
 * 24.5 ms in ten frames, which would lower the count, and a median of 5.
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
 * The automatic count after a window whose median frame took `frameMs`, against
 * a refresh period of `periodMs`: unchanged inside the band, else scaled by
 * the aimed time over that frame (its cost is mostly the particles'),
 * by at most AUTO_DOWN and AUTO_UP, in whole 1,024s from COUNT_MIN, or
 * `floor` where it is higher, to `cap`.
 */
const autoCount = (count: f64, frameMs: f64, periodMs: f64, cap: f64, floor: f64): f64 => {
  if (!(frameMs > 0.0) || !(periodMs > 0.0)) {
    return count
  }
  if (frameMs <= periodMs * AUTO_HIGH && frameMs >= periodMs * AUTO_LOW) {
    return count
  }
  const scale: f64 = Math.min(Math.max((periodMs * AUTO_AIM) / frameMs, AUTO_DOWN), AUTO_UP)
  const next: f64 = Math.floor((count * scale) / 1024.0) * 1024.0
  return Math.min(Math.max(next, Math.max(toF64(COUNT_MIN), floor)), cap)
}

/**
 * Adds the last frame's `ms` to the automatic count's window and, once the
 * window is full, moves the count by the window's median frame, not its
 * mean, so a few stalls in a window of fast frames do not lower it.
 */
const autoStep = (ms: f64): void => {
  const frames: f64 = STATE[AUTO_FRAMES] + 1.0
  STATE[AUTO_FRAMES] = frames
  if (frames <= AUTO_SETTLE || !(ms > 0.0)) {
    return
  }
  const sum: f64 = STATE[AUTO_SUM] + ms
  STATE[AUTO_SUM] = sum
  const measured: f64 = frames - AUTO_SETTLE
  const at: i32 = toI32(measured - 1.0)
  if (at >= 0 && at < WINDOW.length) {
    WINDOW[at] = ms
  }
  if ((sum < AUTO_WINDOW_MS && measured < toF64(AUTO_WINDOW_MAX)) || measured < 3.0) {
    return
  }
  const synthetic: boolean = STATE[FRAME_MS] > 0.0 || STATE[FRAME_COST] > 0.0
  const hz: f64 = !synthetic && frameRefreshHz() > 0.0 ? frameRefreshHz() : HZ_DEFAULT
  const typical: f64 = windowMedian(toI32(measured))
  const next: f64 = held(
    STATE[COUNT],
    autoCount(STATE[COUNT], typical, 1000.0 / hz, STATE[CAP], STATE[FLOOR]),
    typical
  )
  STATE[AUTO_SUM] = 0.0
  STATE[AUTO_FRAMES] = next === STATE[COUNT] ? AUTO_SETTLE : 0.0
  if (next !== STATE[COUNT]) {
    STATE[MOVED] = STATE[FRAME]
    STATE[MOVES] = STATE[MOVES] + 1.0
  }
  STATE[COUNT] = next
  STATE[LEAST] = Math.min(STATE[LEAST], next)
  STATE[MOST] = Math.max(STATE[MOST], next)
}

/**
 * The automatic count's `next` from `count` after a window whose median frame
 * took `frameMs`, held at `count` when the last drop did not speed the frame:
 * then the frame's cost is not the particles (a stalled device), and lowering again only empties the screen. A frame past
 * AUTO_WORSE of the last drop's lowers it anyway. Records the drop it makes,
 * and forgets it once a window lands in the band (or at the floor or the
 * cap): a later slowdown is a new load, judged afresh, not the old drop's.
 */
const held = (count: f64, next: f64, frameMs: f64): f64 => {
  const last: f64 = STATE[DROP_MS]
  if (next >= count) {
    STATE[DROP_MS] = 0.0
    return next
  }
  if (last > 0.0 && frameMs >= last * AUTO_HELPED && frameMs <= last * AUTO_WORSE) {
    return count
  }
  STATE[DROP_MS] = frameMs
  return next
}

/** The count after `+` (`up`) or `-`: doubled up to the storage, halved down to COUNT_MIN. */
const resized = (count: f64, up: boolean): f64 => {
  if (up) {
    return Math.min(count * 2.0, STATE[CAP])
  }
  return Math.max(Math.floor(count / 2.0), Math.min(toF64(COUNT_MIN), count))
}

/** A step: the harness's and the HUD's input, then the count, the mode and the pointer. */
export const particlesTick = (): void => {
  const input = gfxReadInput()
  demoInput(input)
  hudInput(input)
  const events = input.step.events
  for (let i: i32 = 0; i < events.length; i++) {
    const e = events[i]
    if (e.type === EVENT_KEY && e.action === ACTION_PRESS) {
      if (e.key === KEY_CHAR && (e.code === 43 || e.code === 61)) {
        STATE[AUTO] = 0.0
        STATE[COUNT] = resized(STATE[COUNT], true)
      } else if (e.key === KEY_CHAR && e.code === 45) {
        STATE[AUTO] = 0.0
        STATE[COUNT] = resized(STATE[COUNT], false)
      } else if (e.key === KEY_SPACE || (e.key === KEY_CHAR && (e.code === 109 || e.code === 77))) {
        STATE[MODE] = STATE[MODE] === MODE_ATTRACT ? MODE_FLOW : MODE_ATTRACT
      } else if (e.key === KEY_CHAR && (e.code === 100 || e.code === 68)) {
        STATE[DRAW] = STATE[DRAW] === DRAW_SPLAT ? DRAW_SPRITES : DRAW_SPLAT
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
  STATE[POINTER_X] = ((toF64(input.mouseX) / w) * 2.0 - 1.0) / scaleX()
  const one: f64 = 1.0
  STATE[POINTER_Y] = (one - (toF64(input.mouseY) / h) * 2.0) / scaleY()
}

/** A frame: the HUD, the only sprites, over the particles. */
export const particlesFrame = (alpha: f64): void => {
  demoFrame()
  const batch = new SpriteBatch(new Camera2D(demoWidth(), demoHeight()))
  hudDraw(batch)
  batch.end()
  demoFrameEnd()
}

/**
 * Starts the run at `count` particles in storage for `cap`, the count
 * automatic when `auto`.
 * @param count the particles drawn at the start
 * @param cap the most particles the storage holds
 * @param auto whether the count moves with the frame time
 */
export const particlesCount = (count: f64, cap: f64, auto: boolean): void => {
  STATE[COUNT] = count
  STATE[LEAST] = count
  STATE[MOST] = count
  STATE[CAP] = cap
  STATE[AUTO] = auto ? 1.0 : 0.0
}

/**
 * Keeps the automatic count at `floor` particles or more: a slow adapter's
 * frame otherwise thins to COUNT_MIN dots, which leave a frame of the
 * gallery's size almost black. `-` still lowers it below.
 * @param floor the least count the automatic count lowers to
 */
export const particlesFloor = (floor: f64): void => {
  STATE[FLOOR] = floor
}

/**
 * Sets the mode.
 * @param attract attract when true, flow when false
 */
export const particlesMode = (attract: boolean): void => {
  STATE[MODE] = attract ? MODE_ATTRACT : MODE_FLOW
}

/**
 * Sets the draw.
 * @param sprites sprites when true, splat when false
 */
export const particlesDraw = (sprites: boolean): void => {
  STATE[DRAW] = sprites ? DRAW_SPRITES : DRAW_SPLAT
}

/**
 * Reads every frame as taking `ms` (`--frame-ms`).
 * @param ms the frame time
 */
export const particlesFrameMs = (ms: f64): void => {
  STATE[FRAME_MS] = ms
}

/**
 * Reads each frame as `ms` for every AUTO_START particles (`--frame-cost`).
 * @param ms the frame time of AUTO_START particles
 */
export const particlesFrameCost = (ms: f64): void => {
  STATE[FRAME_COST] = ms
}

/**
 * Reads every `every`-th frame as taking `ms` (`--frame-stall`).
 * @param ms the stalled frame's time
 * @param every the stall's period in frames
 */
export const particlesStall = (ms: f64, every: f64): void => {
  STATE[STALL_MS] = ms
  STATE[STALL_EVERY] = every
}

/**
 * Multiplies the synthetic frame by `times` from frame `frame` on (`--frame-rise`).
 * @param frame the frame the rise starts at
 * @param times the multiple
 */
export const particlesRise = (frame: f64, times: f64): void => {
  STATE[RISE_FRAME] = frame
  STATE[RISE_TIMES] = times
}

/**
 * Whether `--frame-ms` or `--frame-cost` set a synthetic frame time.
 * @returns true when either is set
 */
export const particlesSynthetic = (): boolean => STATE[FRAME_COST] > 0.0 || STATE[FRAME_MS] > 0.0

/**
 * The line after `--bench`: the count the run ended at, the least, the most,
 * the frame it last moved at and its moves.
 * @returns the count line
 */
export const particlesCountLine = (): string =>
  `count ${STATE[COUNT]}, least ${STATE[LEAST]}, most ${STATE[MOST]}, moved ${STATE[MOVED]}, moves ${STATE[MOVES]}`
