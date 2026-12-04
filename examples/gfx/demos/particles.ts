// The particles demo (WP89 S15): a million particles simulated and drawn on
// the GPU, restyled by chain.ts (it starts on neon). Two modes, M or Space
// to swap them:
//
//   attract  every particle mapped through a Clifford map each frame, the
//            map's four parameters morphing through particles-kernel.ts's
//            presets; holding the left button bends the map toward the
//            pointer, and it eases back on release
//   flow     the particles ride the curl of a drifting noise and three
//            orbiting attractors; holding the left button adds a fourth at
//            the pointer
//
// With no `--count` the count is automatic: it starts at AUTO_START and,
// every AUTO_WINDOW_MS, moves toward the count whose frame fits the
// display's refresh (60 Hz when the display reports none), judged by the
// window's median frame so a stall does not lower it, and lowers it again
// only while lowering speeds the frame, so the demo
// stays smooth on a software rasterizer and fills a fast GPU, up to
// AUTO_CAP. Frame time is the measure, so under `--vsync` it only lowers
// the count. `+` (or `=`) doubles the particles drawn and `-` halves them,
// which ends the automatic count, from 1,024 up to the storage setup made:
// AUTO_CAP, or four times `--count` (at most 2^22).
//
// Two ways to draw them, D to swap:
//
//   splat    each particle adds its colour, in fixed point, to the pixel it
//            falls in with an integer atomicAdd, and one full-screen draw
//            tone-maps the sums: a pixel's cost is one add, however many
//            particles share it
//   sprites  one soft additive quad a particle, an instanced draw: rounder
//            dots, and a cost that grows with the pixels they cover
//
// Setup makes the two storages (the particles and the splat's sums), the
// five compute shaders, the two draws and the chain before the first frame.
// A splat frame then dispatches the clear of the sums, one step over the
// particles and the splat, and draws the full-screen resolve; a sprites
// frame dispatches the step and draws the instanced quads. Either writes one
// uniform block a dispatch or draw, so it allocates nothing and its CPU time
// does not grow with the count.
//
//   --count N        the particles drawn at the start, fixed (default: automatic)
//   --mode M         attract or flow (default attract)
//   --draw D         splat or sprites (default splat)
//   --grid           after the run, print the last frame as a 16 by 9 grid
//                    of each cell's mean `r,g,b`, a row a line (offscreen only)
//
// Under `--bench` with no `--grid`, a line after the bench line gives the
// count the run ended at, the least it drew, the most, and the frame it last
// moved at and how many moves it made:
// `count 262144, least 65536, most 524288, moved 40, moves 2`.
//
// Under `--time T` every frame seeds the particles again and steps them
// TIME_STEPS times at the clock T, so every frame is the same picture.
//
// `--frame-ms MS`, for tests, reads every frame as taking MS against the
// 60 Hz default, in place of the clock and the display, so the automatic
// count moves the same on every device. `--frame-stall MS/EVERY` then reads
// every EVERY-th frame as taking MS instead, a stall the count must ride out.
// `--frame-cost MS` reads each frame as MS for every AUTO_START particles
// drawn, a frame the particles' count sets, as on a machine whose only
// device is its CPU: the count must settle where that frame fits.
// `--frame-rise FRAME/TIMES` multiplies that frame or that cost by TIMES
// from frame FRAME on, a load that worsens after the count settles or holds:
// it must lower again.
//
//   NISH_GFX_PREFIX=$PWD/build/gfx/linux-x86_64 nish examples/gfx/demos/particles.ts --link build/particles
//   ./build/particles --windowed
//   ./build/particles --offscreen --size 320x180 --time 2 --frames 3 --count 65536 --grid
// smoke: skip links SDL3 and wgpu-native, which the examples job does not install; tests/gfx.js runs it
import { App, frameRefreshHz, frameTimeMs, runApp } from "nish/gfx"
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
import { argv } from "nish:process"
import {
  ACTION_PRESS,
  ACTION_RELEASE,
  EVENT_KEY,
  EVENT_MOUSE,
  KEY_CHAR,
  KEY_SPACE,
  MOUSE_LEFT,
} from "nish/term"
import { chainPost, chainSetup } from "./chain.ts"
import {
  demoArgs,
  demoDefaultStyle,
  demoFrame,
  demoFrameEnd,
  demoFrames,
  demoFullscreen,
  demoHeight,
  demoHud,
  demoInput,
  demoOffscreen,
  demoReport,
  demoStart,
  demoTime,
  demoVsync,
  demoWidth,
} from "./harness.ts"
import { hudDraw, hudInput, hudSetup } from "./hud.ts"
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

const WIDTH: i32 = 960
const HEIGHT: i32 = 540
const COLUMNS: i32 = 16
const ROWS: i32 = 9
// The fewest particles `-` or the automatic count leaves, and the most the
// storage holds: GFX_MAX_STORAGE_BYTES over PARTICLE_BYTES, which is also
// GFX_MAX_INSTANCES.
const COUNT_MIN: i32 = 1024
const COUNT_MAX: i32 = 4194304
// The automatic count's start and its storage (64 MiB of particles); the
// frame time it aims for, as a share of the refresh period, and the band
// around that it leaves alone; how long it measures before each move, the
// frames it skips after one (the move's own frame), and the most one move
// scales the count down or up.
const AUTO_START: i32 = 262144
const AUTO_CAP: i32 = 2097152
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
// the clear and the splat, 43 of a frame's 64 draws, and the chain's at most
// 6 and the particles' draw.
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
const STATE = new Float64Array(26)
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

// The frame times of the automatic count's window, its settled frames in
// order from 0.
const WINDOW = new Float64Array(AUTO_WINDOW_MAX)

// The 16 floats a dispatch reads, written before each.
const U = new Float32Array(16)

/**
 * Declares the particles' storage and the splat's sums (bindings 0 and 1 of
 * every compute shader), the compute shaders and the draws, then the
 * chain's, before the first frame.
 */
const setup = (): void => {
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
  chainSetup()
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
const scene = (alpha: f64): void => {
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
 * by at most AUTO_DOWN and AUTO_UP, in whole 1,024s from COUNT_MIN to `cap`.
 */
const autoCount = (count: f64, frameMs: f64, periodMs: f64, cap: f64): f64 => {
  if (!(frameMs > 0.0) || !(periodMs > 0.0)) {
    return count
  }
  if (frameMs <= periodMs * AUTO_HIGH && frameMs >= periodMs * AUTO_LOW) {
    return count
  }
  const scale: f64 = Math.min(Math.max((periodMs * AUTO_AIM) / frameMs, AUTO_DOWN), AUTO_UP)
  const next: f64 = Math.floor((count * scale) / 1024.0) * 1024.0
  return Math.min(Math.max(next, toF64(COUNT_MIN)), cap)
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
  const next: f64 = held(STATE[COUNT], autoCount(STATE[COUNT], typical, 1000.0 / hz, STATE[CAP]), typical)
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
 * then the frame's cost is not the particles (a stalled device, a slow
 * chain), and lowering again only empties the screen. A frame past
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
const tick = (): void => {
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

/** A frame: the HUD, the only sprites, over the styled particles. */
const frame = (alpha: f64): void => {
  demoFrame()
  const batch = new SpriteBatch(new Camera2D(demoWidth(), demoHeight()))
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

/** The value after `flag` in `args`, or "" when it is not there. */
const flagValue = (args: string[], flag: string): string => {
  for (let i: i32 = 1; i < args.length - 1; i++) {
    if (args[i] === flag) {
      return args[i + 1]
    }
  }
  return ""
}

/** Whether `flag` is one of this demo's flags that take a value. */
const valued = (flag: string): boolean =>
  flag === "--count" ||
  flag === "--mode" ||
  flag === "--draw" ||
  flag === "--frame-ms" ||
  flag === "--frame-cost" ||
  flag === "--frame-stall" ||
  flag === "--frame-rise"

/** The first of `args` that is a flag of this demo's that takes a value with none after it, or an empty one, or "". */
const valueless = (args: string[]): string => {
  for (let i: i32 = 1; i < args.length - 1; i++) {
    if (valued(args[i]) && args[i + 1] === "") {
      return args[i]
    }
  }
  const at: i32 = args.length - 1
  if (at < 1) {
    return ""
  }
  const last: string = args[at]
  return valued(last) ? last : ""
}

/** Runs the particles on the harness: its flags and this demo's, the loop, then the --bench line and then, with --grid, the grid or, without it, the count line. */
export const main = (): i32 => {
  const args = argv
  const bad = demoArgs(args)
  if (bad !== "") {
    console.error(bad)
    return 2
  }
  const bare = valueless(args)
  if (bare !== "") {
    console.error(`${bare} takes a value`)
    return 2
  }
  let grid: boolean = false
  for (let i: i32 = 1; i < args.length; i++) {
    if (args[i] === "--grid") {
      grid = true
    }
  }
  let count: f64 = toF64(AUTO_START)
  let cap: f64 = toF64(AUTO_CAP)
  STATE[AUTO] = 1.0
  const countText = flagValue(args, "--count")
  if (countText !== "") {
    const n = Number(countText)
    if (!(n >= 1.0 && n <= toF64(COUNT_MAX) && Math.floor(n) === n)) {
      console.error(`--count takes a whole number from 1 to ${COUNT_MAX}, not ${countText}`)
      return 2
    }
    count = n
    cap = Math.min(count * 4.0, toF64(COUNT_MAX))
    STATE[AUTO] = 0.0
  }
  const mode = flagValue(args, "--mode")
  if (mode === "flow") {
    STATE[MODE] = MODE_FLOW
  } else if (mode === "attract" || mode === "") {
    STATE[MODE] = MODE_ATTRACT
  } else {
    console.error(`--mode takes attract or flow, not ${mode}`)
    return 2
  }
  const draw = flagValue(args, "--draw")
  if (draw === "sprites") {
    STATE[DRAW] = DRAW_SPRITES
  } else if (draw === "splat" || draw === "") {
    STATE[DRAW] = DRAW_SPLAT
  } else {
    console.error(`--draw takes splat or sprites, not ${draw}`)
    return 2
  }
  const frameMsText = flagValue(args, "--frame-ms")
  if (frameMsText !== "") {
    const ms = Number(frameMsText)
    if (!(ms > 0.0 && ms <= 1000.0)) {
      console.error(`--frame-ms takes milliseconds, more than 0 up to 1000, not ${frameMsText}`)
      return 2
    }
    STATE[FRAME_MS] = ms
  }
  const costText = flagValue(args, "--frame-cost")
  if (costText !== "") {
    const cost = Number(costText)
    if (!(cost > 0.0 && cost <= 1000.0)) {
      console.error(`--frame-cost takes milliseconds, more than 0 up to 1000, not ${costText}`)
      return 2
    }
    STATE[FRAME_COST] = cost
  }
  const stallText = flagValue(args, "--frame-stall")
  if (stallText !== "") {
    const slash: i32 = stallText.indexOf("/")
    let stallMs: f64 = 0.0
    let every: f64 = 0.0
    if (slash > 0 && slash < 1000) {
      stallMs = Number(stallText.substring(0, slash))
      every = Number(stallText.substring(slash + 1, stallText.length))
    }
    if (
      !(stallMs > 0.0 && stallMs <= 1000.0 && every >= 2.0 && every <= 1000.0 && Math.floor(every) === every)
    ) {
      console.error(
        `--frame-stall takes MS/EVERY, MS more than 0 up to 1000 and EVERY a whole 2 to 1000, not ${stallText}`
      )
      return 2
    }
    STATE[STALL_MS] = stallMs
    STATE[STALL_EVERY] = every
  }
  const riseText = flagValue(args, "--frame-rise")
  if (riseText !== "") {
    const slash: i32 = riseText.indexOf("/")
    let at: f64 = 0.0
    let times: f64 = 0.0
    if (slash > 0 && slash < 1000) {
      at = Number(riseText.substring(0, slash))
      times = Number(riseText.substring(slash + 1, riseText.length))
    }
    if (!(at >= 1.0 && at <= 100000.0 && Math.floor(at) === at && times > 1.0 && times <= 16.0)) {
      console.error(
        `--frame-rise takes FRAME/TIMES, FRAME a whole 1 to 100000 and TIMES more than 1 up to 16, not ${riseText}`
      )
      return 2
    }
    if (!(STATE[FRAME_COST] > 0.0 || STATE[FRAME_MS] > 0.0)) {
      console.error("--frame-rise needs --frame-cost or --frame-ms")
      return 2
    }
    STATE[RISE_FRAME] = at
    STATE[RISE_TIMES] = times
  }
  STATE[COUNT] = count
  STATE[LEAST] = count
  STATE[MOST] = count
  STATE[CAP] = cap
  demoDefaultStyle("neon")
  hudSetup(demoHud())
  const app = new App(frame)
  app.step = tick
  app.setup = setup
  app.scene = scene
  app.post = chainPost
  app.title = "particles"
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
  demoReport("particles")
  if (grid && app.offscreen) {
    console.log(gridOf(app.pixels, toF64(app.width), toF64(app.height)))
  } else if (flagValue(args, "--bench") !== "") {
    console.log(
      `count ${STATE[COUNT]}, least ${STATE[LEAST]}, most ${STATE[MOST]}, moved ${STATE[MOVED]}, moves ${STATE[MOVES]}`
    )
  }
  return 0
}
