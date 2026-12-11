// The fluid demo's run (WP101 S5): the hooks examples/gfx/demos/fluid.ts and
// web/fluid.ts hand nish/gfx, the stirs the input makes, --drive's script and
// the --held line.
//
// A step reads the input and turns it into stirs: the left button's drag
// pushes the smoke the way the pointer moves, and so does every finger down,
// each followed by its slot. A stir covers the whole segment from the
// pointer's last cell to this one, so a fast stroke leaves one trail, not a
// row of dots. With no input for IDLE_SECONDS, a stir of its own fades in
// over IDLE_FADE and wanders along the bottom of the frame so the smoke never
// dies out; input fades it out again over the same time, so it never jumps.
// Everything that moves advances by the frame's measured step, clamped to
// DT_MAX.
// The scene then runs one frame of fluid-kernel.ts's solver, a splat a stir
// (STIR_MAX at most, and at least one, which carries the density over), and
// draws the smoke from density 1 into the scene: STIR_MAX + 4 + FLUID_JACOBI
// dispatches and one draw, inside GFX_MAX_DRAWS.
//
// smoke: skip the module has no main; fluid.ts links it, and tests/gfx.js runs that
import { frameTimeMs } from "nish/gfx"
import { GFX_EVENT_TOUCH, GFX_TOUCHES, GfxInput, gfxPushInput, gfxReadInput } from "nish/gfx/input"
import {
  GFX_FORMAT_SCENE,
  GFX_LOAD_CLEAR,
  GFX_PASS_COMPUTES_AT,
  GFX_PASS_STATE,
  GFX_PASS_STORAGES_AT,
  GFX_TARGET_SCENE,
  gfxCompute,
  gfxDispatch,
  gfxDraw,
  gfxPass,
  gfxShader,
  gfxStorage,
  gfxStorageBind,
  gfxUniform,
} from "nish/gfx/pass"
import { Camera2D, SpriteBatch } from "nish/gfx/sprite"
import { ACTION_MOVE, ACTION_PRESS, ACTION_RELEASE, EVENT_MOUSE, MOUSE_LEFT } from "nish/term"
import { demoFrame, demoFrameEnd, demoHeight, demoInput, demoTime, demoWidth } from "./harness.ts"
import { hudDraw, hudInput } from "./hud.ts"
import {
  FLUID_GROUP,
  FLUID_JACOBI,
  FLUID_STIR,
  fluidDrawUniforms,
  fluidDrawWgsl,
  fluidSolverWgsl,
  fluidUniforms,
} from "./fluid-kernel.ts"

/** The grid's cells across when nothing sets them. */
export const FLUID_NX: i32 = 256
/** The grid's cells down when nothing sets them. */
export const FLUID_NY: i32 = 144
/** The most cells along either side `fluidRunCells` takes. */
export const FLUID_SIDE_MAX: i32 = 512
/** The fewest cells along either side `fluidRunCells` takes. */
export const FLUID_SIDE_MIN: i32 = 8
/** The most stirs a frame splats; a further one in the same frame is dropped. */
export const STIR_MAX: i32 = 8

// The seconds with no input after which the idle stir fades in.
const IDLE_SECONDS: f64 = 1.5
// The seconds the idle stir takes to fade fully in or out.
const IDLE_FADE: f64 = 0.75
// The longest step the solver takes, in seconds, however long the frame.
const DT_MAX: f64 = 1.0 / 30.0
// The step under --time and --drive, so a run is the same on every device.
const DT_FIXED: f64 = 1.0 / 60.0
// A stir's radius and dye, for a grid FLUID_NX across; both scale with it.
const RADIUS: f64 = 5.0
const DYE: f64 = 0.55
// The velocity a pointer's move adds, in cells a second for each cell it moved.
const PUSH: f64 = 72.0
// The most velocity one stir adds, in cells a second, for a grid FLUID_NX across.
const PUSH_MAX: f64 = 420.0
// The idle stir's dye a step, and its push, in cells a second a second.
const IDLE_DYE: f64 = 0.22
const IDLE_PUSH: f64 = 900.0

// [0] cells across, [1] down, [2] 1 once setup made every id, [3] the clock,
// [4] seconds since the last input stir, [5] the stirs queued, [6] the mouse
// button down, [7] and [8] its last cell, [9] 1 under --drive, [10] the
// mouse stirs, [11] the touch stirs, [12] the idle stirs, [13] the stirs
// dropped, [14] the drive steps, [15] the dispatches the last scene
// recorded, [16] the most it recorded, [17] the scenes, [18] the longest
// segment a stir covered, in cells, [19] the idle stir's fade, 0 to 1,
// [20] and [21] the idle stir's last cell, [20] below 0 when it has none.
const STATE = new Float64Array(22)
const NX: i32 = 0
const NY: i32 = 1
const READY: i32 = 2
const CLOCK: i32 = 3
const QUIET: i32 = 4
const QUEUED: i32 = 5
const MOUSE_DOWN: i32 = 6
const MOUSE_X: i32 = 7
const MOUSE_Y: i32 = 8
const DRIVE: i32 = 9
const MOUSE_STIRS: i32 = 10
const TOUCH_STIRS: i32 = 11
const IDLE_STIRS: i32 = 12
const DROPPED: i32 = 13
const DRIVE_STEP: i32 = 14
const DISPATCHES: i32 = 15
const DISPATCHES_MOST: i32 = 16
const SCENES: i32 = 17
const LONGEST: i32 = 18
const FADE: i32 = 19
const IDLE_X: i32 = 20
const IDLE_Y: i32 = 21

// The queued stirs, FLUID_STIR floats each as fluidUniforms takes them: x,
// y, push x, push y, radius, dye, the copy flag and the x and y the stroke
// started at.
const STIRS = new Float64Array(STIR_MAX * FLUID_STIR)
// A touch slot's last cell, x then y, and 1 while it is down.
const TOUCHES = new Float64Array(GFX_TOUCHES * 3)
// The stir a dispatch reads.
const STIR = new Float64Array(FLUID_STIR)
// The ids: storages [0] to [6], the solver's six computes [7] to [12], the draw [13].
const IDS = new Int32Array(14)
// The 16 floats a dispatch or the draw reads, written before each.
const U = new Float32Array(16)

/**
 * Sets the grid's size, before setup makes the storages.
 *
 * @param nx the cells across, FLUID_SIDE_MIN to FLUID_SIDE_MAX
 * @param ny the cells down, FLUID_SIDE_MIN to FLUID_SIDE_MAX
 * @returns false, and the size unchanged, when either is out of range
 */
export const fluidRunCells = (nx: i32, ny: i32): boolean => {
  if (nx < FLUID_SIDE_MIN || nx > FLUID_SIDE_MAX || ny < FLUID_SIDE_MIN || ny > FLUID_SIDE_MAX) {
    return false
  }
  STATE[NX] = toF64(nx)
  STATE[NY] = toF64(ny)
  return true
}

/** The grid's size, FLUID_NX by FLUID_NY until `fluidRunCells` sets another. */
const cellsX = (): i32 => (STATE[NX] > 0.0 ? toI32(STATE[NX]) : FLUID_NX)
const cellsY = (): i32 => (STATE[NY] > 0.0 ? toI32(STATE[NY]) : FLUID_NY)

/** How much larger the grid is than FLUID_NX across, which a stir's size and push scale by. */
const scale = (): f64 => toF64(cellsX()) / toF64(FLUID_NX)

/** Makes the seven storages, the solver's six computes and the smoke's draw before the first frame. */
export const fluidRunSetup = (): void => {
  const nx: i32 = cellsX()
  const ny: i32 = cellsY()
  if (nx < 1 || nx > 512 || ny < 1 || ny > 512) {
    return
  }
  const cells: i32 = nx * ny
  const vec: i32 = cells * 8
  const one: i32 = cells * 4
  IDS[0] = gfxStorage(vec)
  IDS[1] = gfxStorage(vec)
  IDS[2] = gfxStorage(one)
  IDS[3] = gfxStorage(one)
  IDS[4] = gfxStorage(one)
  IDS[5] = gfxStorage(one)
  IDS[6] = gfxStorage(one)
  const wgsl = fluidSolverWgsl()
  IDS[7] = gfxCompute(wgsl, "splat")
  IDS[8] = gfxCompute(wgsl, "advectVel")
  IDS[9] = gfxCompute(wgsl, "divergence")
  IDS[10] = gfxCompute(wgsl, "jacobi")
  IDS[11] = gfxCompute(wgsl, "project")
  IDS[12] = gfxCompute(wgsl, "advectDens")
  IDS[13] = gfxShader(fluidDrawWgsl(), GFX_FORMAT_SCENE)
  let ready: boolean = true
  for (let i: i32 = 0; i < IDS.length; i++) {
    if (IDS[i] < 0) {
      ready = false
    }
  }
  STATE[READY] = ready ? 1.0 : 0.0
}

/** Sends the 16 floats in `u` as the uniform block the next dispatch or draw reads. */
const send = (u: Float32Array): void => {
  for (let k: i32 = 0; k < 16 && k < u.length; k++) {
    gfxUniform(k, toF64(u[k]))
  }
}

/**
 * Queues a stir along the segment from cell (`x0`, `y0`) to (`x`, `y`) that
 * adds (`px`, `py`) cells a second and `dye`; counts it as dropped once
 * STIR_MAX are queued.
 */
const stir = (x: f64, y: f64, x0: f64, y0: f64, px: f64, py: f64, dye: f64): void => {
  const n: i32 = toI32(STATE[QUEUED])
  if (n < 0 || n >= STIR_MAX) {
    STATE[DROPPED] = STATE[DROPPED] + 1.0
    return
  }
  const most: f64 = PUSH_MAX * scale()
  const speed: f64 = Math.sqrt(px * px + py * py)
  const cut: f64 = speed > most ? most / speed : 1.0
  const at: i32 = n * FLUID_STIR
  if (at < 0 || at + 8 >= STIRS.length) {
    return
  }
  STIRS[at] = x
  STIRS[at + 1] = y
  STIRS[at + 2] = px * cut
  STIRS[at + 3] = py * cut
  STIRS[at + 4] = Math.max(RADIUS * scale(), 1.5)
  STIRS[at + 5] = dye
  STIRS[at + 6] = 0.0
  STIRS[at + 7] = x0
  STIRS[at + 8] = y0
  STATE[QUEUED] = toF64(n + 1)
  const long: f64 = Math.sqrt((x - x0) * (x - x0) + (y - y0) * (y - y0))
  STATE[LONGEST] = Math.max(STATE[LONGEST], long)
}

/** The cell across that pixel `x` falls in, as a fraction. */
const cellOfX = (x: i32): f64 => (toF64(x) / Math.max(demoWidth(), 1.0)) * toF64(cellsX())
/** The cell down that pixel `y` falls in, as a fraction. */
const cellOfY = (y: i32): f64 => (toF64(y) / Math.max(demoHeight(), 1.0)) * toF64(cellsY())

/** The mouse: a press puffs dye, a drag pushes the smoke along the pointer's move. */
const mouse = (input: GfxInput): void => {
  const events = input.step.events
  const x: f64 = cellOfX(input.mouseX)
  const y: f64 = cellOfY(input.mouseY)
  for (let i: i32 = 0; i < events.length; i++) {
    const e = events[i]
    if (e.type === EVENT_MOUSE && e.button === MOUSE_LEFT) {
      if (e.action === ACTION_PRESS) {
        STATE[MOUSE_DOWN] = 1.0
        STATE[MOUSE_X] = x
        STATE[MOUSE_Y] = y
        stir(x, y, x, y, 0.0, 0.0, DYE)
        STATE[MOUSE_STIRS] = STATE[MOUSE_STIRS] + 1.0
        STATE[QUIET] = 0.0
      } else if (e.action === ACTION_RELEASE) {
        STATE[MOUSE_DOWN] = 0.0
      }
    }
  }
  if (STATE[MOUSE_DOWN] === 0.0) {
    return
  }
  const dx: f64 = x - STATE[MOUSE_X]
  const dy: f64 = y - STATE[MOUSE_Y]
  if (dx !== 0.0 || dy !== 0.0) {
    stir(x, y, STATE[MOUSE_X], STATE[MOUSE_Y], dx * PUSH, dy * PUSH, DYE)
    STATE[MOUSE_STIRS] = STATE[MOUSE_STIRS] + 1.0
    STATE[QUIET] = 0.0
  }
  STATE[MOUSE_X] = x
  STATE[MOUSE_Y] = y
}

/** Every finger down: a new one puffs dye, a moving one pushes the smoke along its move. */
const touches = (input: GfxInput): void => {
  const list = input.touches
  for (let i: i32 = 0; i < GFX_TOUCHES && i < list.length; i++) {
    const t = list[i]
    const at: i32 = i * 3
    if (at < 0 || at + 2 >= TOUCHES.length) {
      return
    }
    if (!t.down) {
      TOUCHES[at + 2] = 0.0
    } else {
      const x: f64 = cellOfX(t.x)
      const y: f64 = cellOfY(t.y)
      if (TOUCHES[at + 2] === 0.0) {
        stir(x, y, x, y, 0.0, 0.0, DYE)
        STATE[TOUCH_STIRS] = STATE[TOUCH_STIRS] + 1.0
        STATE[QUIET] = 0.0
      } else {
        const dx: f64 = x - TOUCHES[at]
        const dy: f64 = y - TOUCHES[at + 1]
        if (dx !== 0.0 || dy !== 0.0) {
          stir(x, y, TOUCHES[at], TOUCHES[at + 1], dx * PUSH, dy * PUSH, DYE)
          STATE[TOUCH_STIRS] = STATE[TOUCH_STIRS] + 1.0
          STATE[QUIET] = 0.0
        }
      }
      TOUCHES[at] = x
      TOUCHES[at + 1] = y
      TOUCHES[at + 2] = 1.0
    }
  }
}

// --drive's script: DRIVE_ROUND steps a round, a mouse drag up and to the right,
// then a finger's drag up and to the left, then one fast stroke: the mouse
// moved half the frame across in a single step.
const DRIVE_ROUND: i32 = 40

/** The pixel `share` of the way across the frame. */
const across = (share: f64): i32 => toI32(Math.floor(demoWidth() * share))
/** The pixel `share` of the way down the frame. */
const down = (share: f64): i32 => toI32(Math.floor(demoHeight() * share))

/** --drive's input for this step: the round's next mouse or touch event, if it has one. */
const drive = (): void => {
  const step: i32 = toI32(STATE[DRIVE_STEP])
  STATE[DRIVE_STEP] = STATE[DRIVE_STEP] + 1.0
  const k: i32 = step % DRIVE_ROUND
  const t: f64 = toF64(k)
  if (k === 0) {
    gfxPushInput(EVENT_MOUSE, MOUSE_LEFT, 0, 0, ACTION_PRESS, across(0.25), down(0.8))
  } else if (k <= 10) {
    gfxPushInput(EVENT_MOUSE, MOUSE_LEFT, 0, 0, ACTION_MOVE, across(0.25 + t * 0.03), down(0.8 - t * 0.03))
  } else if (k === 11) {
    gfxPushInput(EVENT_MOUSE, MOUSE_LEFT, 0, 0, ACTION_RELEASE, across(0.55), down(0.5))
  } else if (k === 16) {
    gfxPushInput(GFX_EVENT_TOUCH, 1, 0, 0, ACTION_PRESS, across(0.75), down(0.85))
  } else if (k > 16 && k <= 26) {
    const s: f64 = t - 16.0
    gfxPushInput(GFX_EVENT_TOUCH, 1, 0, 0, ACTION_MOVE, across(0.75 - s * 0.025), down(0.85 - s * 0.035))
  } else if (k === 27) {
    gfxPushInput(GFX_EVENT_TOUCH, 1, 0, 0, ACTION_RELEASE, across(0.5), down(0.5))
  } else if (k === 30) {
    gfxPushInput(EVENT_MOUSE, MOUSE_LEFT, 0, 0, ACTION_PRESS, across(0.2), down(0.35))
  } else if (k === 31) {
    gfxPushInput(EVENT_MOUSE, MOUSE_LEFT, 0, 0, ACTION_MOVE, across(0.7), down(0.35))
  } else if (k === 32) {
    gfxPushInput(EVENT_MOUSE, MOUSE_LEFT, 0, 0, ACTION_RELEASE, across(0.7), down(0.35))
  }
}

/** A step: --drive's event, then the input the harness, the HUD and the stirs read. */
export const fluidRunTick = (): void => {
  if (STATE[DRIVE] !== 0.0) {
    drive()
  }
  const input = gfxReadInput()
  demoInput(input)
  hudInput(input)
  mouse(input)
  touches(input)
}

/**
 * `--drive`'s step: one a frame, whatever the frame took, so a run of N frames steps N times.
 *
 * @param _seconds the frame's time, which goes unread
 */
export const fluidRunTickOnce = (_seconds: f64): void => {
  fluidRunTick()
}

/**
 * The idle stir at the clock `t`, a step of `dt` seconds: a source that
 * wanders along the bottom, pushing up and side to side, its push and dye
 * scaled by its fade, along the segment from where it was the step before.
 */
const idle = (t: f64, dt: f64): void => {
  const nx: f64 = toF64(cellsX())
  const ny: f64 = toF64(cellsY())
  const x: f64 = nx * (0.5 + 0.3 * Math.sin(t * 0.37) * Math.cos(t * 0.11))
  const y: f64 = ny * (0.86 + 0.04 * Math.sin(t * 1.3))
  const px: f64 = IDLE_PUSH * scale() * 0.6 * Math.sin(t * 0.83)
  const py: f64 = -IDLE_PUSH * scale() * (0.7 + 0.3 * Math.sin(t * 0.51))
  const fade: f64 = STATE[FADE]
  const fresh: boolean = STATE[IDLE_X] < 0.0
  const x0: f64 = fresh ? x : STATE[IDLE_X]
  const y0: f64 = fresh ? y : STATE[IDLE_Y]
  stir(x, y, x0, y0, px * dt * fade, py * dt * fade, IDLE_DYE * fade)
  STATE[IDLE_X] = x
  STATE[IDLE_Y] = y
  STATE[IDLE_STIRS] = STATE[IDLE_STIRS] + 1.0
}

/** Records one dispatch of compute `id` over the grid, with the floats in U. */
const dispatch = (id: i32, nx: i32, ny: i32): void => {
  if (nx < 1 || nx > 512 || ny < 1 || ny > 512) {
    return
  }
  send(U)
  gfxDispatch(id, (nx + FLUID_GROUP - 1) / FLUID_GROUP, (ny + FLUID_GROUP - 1) / FLUID_GROUP, 1)
  STATE[DISPATCHES] = STATE[DISPATCHES] + 1.0
}

/** Records one dispatch of the solver's kernel `which` (0 splat to 5 advectDens). */
const kernel = (which: i32, nx: i32, ny: i32): void => {
  const at: i32 = 7 + which
  if (at >= 7 && at < 13) {
    dispatch(IDS[at], nx, ny)
  }
}

/**
 * The scene: the stirs, a frame of the solver, then the smoke.
 *
 * @param alpha how far the clock is into the next step
 */
export const fluidRunScene = (alpha: f64): void => {
  STATE[SCENES] = STATE[SCENES] + 1.0
  STATE[DISPATCHES] = 0.0
  const nx: i32 = cellsX()
  const ny: i32 = cellsY()
  const fixed: boolean = demoTime() >= 0.0 || STATE[DRIVE] !== 0.0
  const dt: f64 = fixed ? DT_FIXED : Math.min(Math.max(frameTimeMs() / 1000.0, 0.0), DT_MAX)
  if (STATE[SCENES] === 1.0 && demoTime() >= 0.0) {
    STATE[CLOCK] = demoTime()
  }
  STATE[CLOCK] = STATE[CLOCK] + dt
  STATE[QUIET] = STATE[QUIET] + dt
  const toward: f64 = STATE[QUIET] > IDLE_SECONDS ? 1.0 : 0.0
  const most: f64 = dt / IDLE_FADE
  STATE[FADE] = STATE[FADE] + Math.min(Math.max(toward - STATE[FADE], -most), most)
  if (STATE[FADE] > 0.0) {
    idle(STATE[CLOCK], dt)
  } else {
    // Faded out: the next fade in starts a fresh stroke where it is then.
    STATE[IDLE_X] = -1.0
  }
  if (STATE[READY] !== 0.0) {
    const n: i32 = toI32(STATE[QUEUED])
    for (let s: i32 = 0; s < STIR_MAX; s++) {
      if (s > 0 && s >= n) {
        break
      }
      const at: i32 = s * FLUID_STIR
      for (let k: i32 = 0; k < FLUID_STIR; k++) {
        const i: i32 = at + k
        STIR[k] = s < n && i >= 0 && i < STIRS.length ? STIRS[i] : 0.0
      }
      STIR[4] = Math.max(STIR[4], 1.0)
      STIR[6] = s === 0 ? 1.0 : 0.0
      fluidUniforms(U, 0, nx, ny, dt, 0.0, STIR)
      kernel(0, nx, ny)
    }
    fluidUniforms(U, 0, nx, ny, dt, 0.0, STIR)
    kernel(1, nx, ny)
    kernel(2, nx, ny)
    for (let j: i32 = 0; j < FLUID_JACOBI; j++) {
      fluidUniforms(U, 0, nx, ny, dt, toF64(j % 2), STIR)
      kernel(3, nx, ny)
    }
    fluidUniforms(U, 0, nx, ny, dt, 0.0, STIR)
    kernel(4, nx, ny)
    kernel(5, nx, ny)
  }
  STATE[QUEUED] = 0.0
  STATE[DISPATCHES_MOST] = Math.max(STATE[DISPATCHES_MOST], STATE[DISPATCHES])
  gfxPass(GFX_TARGET_SCENE, GFX_LOAD_CLEAR, 0.0, 0.0, 0.0, 1.0)
  if (STATE[READY] !== 0.0) {
    fluidDrawUniforms(U, 0, nx, ny, demoWidth(), demoHeight())
    send(U)
    gfxStorageBind(IDS[6])
    gfxDraw(IDS[13], 3)
  }
}

/**
 * A frame: the HUD, the only sprites, over the smoke.
 *
 * @param alpha how far the clock is into the next step
 */
export const fluidRunFrame = (alpha: f64): void => {
  demoFrame()
  const batch = new SpriteBatch(new Camera2D(demoWidth(), demoHeight()))
  hudDraw(batch)
  batch.end()
  demoFrameEnd()
}

/** Turns on `--drive`: each step pushes the script's next input. */
export const fluidRunDrive = (): void => {
  STATE[DRIVE] = 1.0
}

/**
 * The `--held` line: the scenes, the stirs by kind, the longest segment a
 * stir covered, the dispatches, and the storages and computes the frame
 * declared.
 *
 * @returns one line of JSON
 */
export const fluidRunHeldLine = (): string =>
  `{"cellsX":${cellsX()},"cellsY":${cellsY()},"scenes":${STATE[SCENES]},"driveSteps":${STATE[DRIVE_STEP]},"mouseStirs":${STATE[MOUSE_STIRS]},"touchStirs":${STATE[TOUCH_STIRS]},"idleStirs":${STATE[IDLE_STIRS]},"dropped":${STATE[DROPPED]},"longestStroke":${STATE[LONGEST]},"dispatches":${STATE[DISPATCHES]},"mostDispatches":${STATE[DISPATCHES_MOST]},"storages":${GFX_PASS_STATE[GFX_PASS_STORAGES_AT]},"computes":${GFX_PASS_STATE[GFX_PASS_COMPUTES_AT]}}`
