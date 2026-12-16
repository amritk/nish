// The fluid demo's run (WP101 S5): the hooks examples/gfx/demos/fluid.ts and
// web/fluid.ts hand nish/gfx, the stirs the input makes, --drive's script and
// the --held line.
//
// A step, FLUID_STEPS_PER_SECOND of them a second whatever the display's
// rate, reads the input and turns it into stirs: the left button's drag
// pushes the smoke the way the pointer moves, and so does every finger down,
// each followed by its slot. A stir covers the whole segment from the
// pointer's last cell to this one, so a fast stroke leaves one trail, not a
// row of dots; a press starts it at the press's own cell and a release ends
// it at the release's. A drag's push and dye are rates, a second's worth
// scaled to the step, and its speed is capped at POINTER_FAST, so a stroke
// lays the same smoke at any frame rate. With no input for IDLE_SECONDS, a
// stir of its own fades in over IDLE_FADE and wanders along the bottom of
// the frame so the smoke never dies out; input fades it out again over the
// same time, so it never jumps. The idle stir and the solver advance by the
// frame's measured step, clamped to DT_MAX, and their push, dye and fade are
// rates scaled by it.
// The scene then runs one frame of fluid-kernel.ts's solver, a splat a stir
// (STIR_MAX at most, and at least one, which carries the density over), and
// draws the frame's density grid into the scene: STIR_MAX + 5 + FLUID_RELAX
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
  FLUID_DYE,
  FLUID_GROUP,
  FLUID_RELAX,
  FLUID_REACH,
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
/**
 * The most cells the grid `fluidRunFit` picks for a page holds: 256x144,
 * the grid the page stepped at 30 Jacobi steps with the smoke at one dye
 * cell a cell. Fewer pressure steps (FLUID_RELAX now) pay for the
 * FLUID_DYE-times finer smoke, and a 256x144 frame measured no slower than the old one did; a
 * grid of 304x168 with the finer smoke measured slower.
 */
export const FLUID_PAGE_CELLS: i32 = 36864
/** The most stirs a frame splats; a further one in the same frame is dropped. */
export const STIR_MAX: i32 = 8
/** The steps a second the hooks set on the App, at which the input turns into stirs. */
export const FLUID_STEPS_PER_SECOND: f64 = 60.0

// The seconds with no input after which the idle stir fades in.
const IDLE_SECONDS: f64 = 1.5
// The seconds the idle stir takes to fade fully in or out.
const IDLE_FADE: f64 = 0.75
// The longest step the solver takes, in seconds, however long the frame.
const DT_MAX: f64 = 1.0 / 30.0
// The step under --time and --drive, so a run is the same on every device.
const DT_FIXED: f64 = 1.0 / 60.0
// A step's length in seconds.
const STEP: f64 = 1.0 / FLUID_STEPS_PER_SECOND
// A stir's radius, for a grid FLUID_NX along its long side; it scales with it.
const RADIUS: f64 = 5.0
// The dye a press puffs, once.
const PUFF: f64 = 0.55
// The dye a dragging pointer lays, a second.
const DYE_RATE: f64 = 33.0
// The velocity a dragging pointer adds a second, in cells a second for each
// cell a second it moves.
const PUSH: f64 = 72.0
// The fastest pointer speed that counts, in cells a second for a grid
// FLUID_NX along its long side: a faster drag pushes as hard as one this fast.
const POINTER_FAST: f64 = 350.0
// The idle stir's dye a second, and its push, in cells a second a second.
const IDLE_DYE_RATE: f64 = 13.2
const IDLE_PUSH: f64 = 900.0

// [0] cells across, [1] down, [2] 1 once setup made every id, [3] the clock,
// [4] seconds since the last input stir, [5] the stirs queued, [6] the mouse
// button down, [7] and [8] its last cell, [9] 1 under --drive, [10] the
// mouse stirs, [11] the touch stirs, [12] the idle stirs, [13] the stirs
// dropped, [14] the drive steps, [15] the dispatches the last scene
// recorded, [16] the most it recorded, [17] the scenes, [18] the longest
// segment a stir covered, in cells, [19] the idle stir's fade, 0 to 1,
// [20] and [21] the idle stir's last cell, [20] below 0 when it has none,
// [22] the bytes setup asked gfxStorage for, all seven together, [23] the
// most it asked for one, [24] 1 when the frame's density is the density storage's second grid.
const STATE = new Float64Array(25)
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
const STORAGE_BYTES: i32 = 22
const STORAGE_MOST: i32 = 23
const PARITY: i32 = 24

// The queued stirs, FLUID_STIR floats each as fluidUniforms takes them: x,
// y, push x, push y, radius, dye, the x and y the stroke started at, and the
// first cell of the box the splat covers, set as it is dispatched.
const STIRS = new Float64Array(STIR_MAX * FLUID_STIR)
// A touch slot's last cell, x then y, and 1 while it is down.
const TOUCHES = new Float64Array(GFX_TOUCHES * 3)
// The stir a dispatch reads.
const STIR = new Float64Array(FLUID_STIR)
// The ids: storages [0] to [6], the solver's computes [7] to [12] and [15],
// the draw [13]; [14] is unused.
const IDS = new Int32Array(16)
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

/**
 * Sets a grid of the frame's shape holding at most FLUID_PAGE_CELLS cells,
 * each side a whole number of FLUID_GROUP-cell workgroups, so a portrait
 * page gets a portrait grid rather than a 16:9 one stretched, and every
 * shape steps no more cells than the budget. The short side is the
 * budget's in proportion, rounded to a workgroup; the long side is as many
 * workgroups as the budget leaves, at most FLUID_SIDE_MAX.
 *
 * @param width the frame's pixels across
 * @param height the frame's pixels down
 * @returns false, and the size unchanged, when either is under one pixel
 */
export const fluidRunFit = (width: f64, height: f64): boolean => {
  if (!(width >= 1.0 && height >= 1.0)) {
    return false
  }
  const cells: f64 = toF64(FLUID_PAGE_CELLS)
  const group: f64 = toF64(FLUID_GROUP)
  const aspect: f64 = Math.max(width, height) / Math.min(width, height)
  const short: f64 = Math.max(Math.round(Math.sqrt(cells / aspect) / group) * group, group)
  const long: f64 = Math.min(Math.floor(cells / short / group) * group, toF64(FLUID_SIDE_MAX))
  const wide: boolean = width >= height
  return fluidRunCells(toI32(wide ? long : short), toI32(wide ? short : long))
}

/** The grid's size, FLUID_NX by FLUID_NY until `fluidRunCells` sets another. */
const cellsX = (): i32 => (STATE[NX] > 0.0 ? toI32(STATE[NX]) : FLUID_NX)
const cellsY = (): i32 => (STATE[NY] > 0.0 ? toI32(STATE[NY]) : FLUID_NY)

/**
 * How much longer the grid's long side is than FLUID_NX, which a stir's size
 * and push scale by: a portrait grid's stirs are as large against its height
 * as a landscape grid's are against its width.
 */
const scale = (): f64 => toF64(Math.max(cellsX(), cellsY())) / toF64(FLUID_NX)

/** Asks gfxStorage for `bytes`, counting them for the --held line, and answers its id. */
const storage = (bytes: i32): i32 => {
  STATE[STORAGE_BYTES] = STATE[STORAGE_BYTES] + toF64(bytes)
  STATE[STORAGE_MOST] = Math.max(STATE[STORAGE_MOST], toF64(bytes))
  return gfxStorage(bytes)
}

/** Makes the seven storages, the solver's seven computes and the smoke's draw before the first frame. */
export const fluidRunSetup = (): void => {
  const nx: i32 = cellsX()
  const ny: i32 = cellsY()
  if (nx < 1 || nx > 512 || ny < 1 || ny > 512) {
    return
  }
  STATE[STORAGE_BYTES] = 0.0
  STATE[STORAGE_MOST] = 0.0
  const cells: i32 = nx * ny
  const vec: i32 = cells * 8
  const one: i32 = cells * 4
  IDS[0] = storage(vec)
  IDS[1] = storage(vec)
  // The density holds FLUID_DYE by FLUID_DYE dye cells a cell.
  const dye: i32 = one * FLUID_DYE * FLUID_DYE
  IDS[2] = storage(one)
  IDS[3] = storage(dye * 4)
  IDS[4] = storage(one)
  IDS[5] = storage(dye * 2)
  IDS[6] = storage(dye)
  const wgsl = fluidSolverWgsl()
  IDS[7] = gfxCompute(wgsl, "splat")
  IDS[8] = gfxCompute(wgsl, "advectVel")
  IDS[9] = gfxCompute(wgsl, "divergence")
  IDS[10] = gfxCompute(wgsl, "relax")
  IDS[11] = gfxCompute(wgsl, "project")
  IDS[12] = gfxCompute(wgsl, "advectDens")
  IDS[13] = gfxShader(fluidDrawWgsl(), GFX_FORMAT_SCENE)
  IDS[15] = gfxCompute(wgsl, "correctDens")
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
  const at: i32 = n * FLUID_STIR
  if (at < 0 || at + 9 >= STIRS.length) {
    return
  }
  STIRS[at] = x
  STIRS[at + 1] = y
  STIRS[at + 2] = px
  STIRS[at + 3] = py
  STIRS[at + 4] = Math.max(RADIUS * scale(), 1.5)
  STIRS[at + 5] = dye
  STIRS[at + 6] = x0
  STIRS[at + 7] = y0
  STIRS[at + 8] = 0.0
  STIRS[at + 9] = 0.0
  STATE[QUEUED] = toF64(n + 1)
  const long: f64 = Math.sqrt((x - x0) * (x - x0) + (y - y0) * (y - y0))
  STATE[LONGEST] = Math.max(STATE[LONGEST], long)
}

/** The cell across that pixel `x` falls in, as a fraction. */
const cellOfX = (x: i32): f64 => (toF64(x) / Math.max(demoWidth(), 1.0)) * toF64(cellsX())
/** The cell down that pixel `y` falls in, as a fraction. */
const cellOfY = (y: i32): f64 => (toF64(y) / Math.max(demoHeight(), 1.0)) * toF64(cellsY())

/**
 * Queues a pointer's drag over one step from cell (`x0`, `y0`) to (`x`, `y`),
 * if it moved: its speed, capped at POINTER_FAST, times PUSH, and DYE_RATE,
 * each a step's share of a second's.
 *
 * @returns whether it moved
 */
const drag = (x: f64, y: f64, x0: f64, y0: f64): boolean => {
  const dx: f64 = x - x0
  const dy: f64 = y - y0
  if (dx === 0.0 && dy === 0.0) {
    return false
  }
  const speed: f64 = Math.sqrt(dx * dx + dy * dy) / STEP
  const fast: f64 = POINTER_FAST * scale()
  const cut: f64 = speed > fast ? fast / speed : 1.0
  // The push a second is the speed times PUSH, and a step adds a STEP's share
  // of it: (d / STEP) * PUSH * STEP, which is d * PUSH.
  const gain: f64 = cut * PUSH
  stir(x, y, x0, y0, dx * gain, dy * gain, DYE_RATE * STEP)
  STATE[QUIET] = 0.0
  return true
}

/** Drags the mouse to cell (`x`, `y`) from its last, counting the stir. */
const mouseTo = (x: f64, y: f64): void => {
  if (drag(x, y, STATE[MOUSE_X], STATE[MOUSE_Y])) {
    STATE[MOUSE_STIRS] = STATE[MOUSE_STIRS] + 1.0
  }
  STATE[MOUSE_X] = x
  STATE[MOUSE_Y] = y
}

/**
 * The mouse: a press puffs dye at its own cell, a drag pushes the smoke
 * along the pointer's move, and a release ends the drag at its own cell.
 */
const mouse = (input: GfxInput): void => {
  const events = input.step.events
  for (let i: i32 = 0; i < events.length; i++) {
    const e = events[i]
    if (e.type === EVENT_MOUSE && e.button === MOUSE_LEFT) {
      const ex: f64 = cellOfX(e.x)
      const ey: f64 = cellOfY(e.y)
      if (e.action === ACTION_PRESS) {
        STATE[MOUSE_DOWN] = 1.0
        STATE[MOUSE_X] = ex
        STATE[MOUSE_Y] = ey
        stir(ex, ey, ex, ey, 0.0, 0.0, PUFF)
        STATE[MOUSE_STIRS] = STATE[MOUSE_STIRS] + 1.0
        STATE[QUIET] = 0.0
      } else if (e.action === ACTION_RELEASE && STATE[MOUSE_DOWN] !== 0.0) {
        mouseTo(ex, ey)
        STATE[MOUSE_DOWN] = 0.0
      }
    }
  }
  if (STATE[MOUSE_DOWN] !== 0.0) {
    mouseTo(cellOfX(input.mouseX), cellOfY(input.mouseY))
  }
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
        stir(x, y, x, y, 0.0, 0.0, PUFF)
        STATE[TOUCH_STIRS] = STATE[TOUCH_STIRS] + 1.0
        STATE[QUIET] = 0.0
      } else if (drag(x, y, TOUCHES[at], TOUCHES[at + 1])) {
        STATE[TOUCH_STIRS] = STATE[TOUCH_STIRS] + 1.0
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
 * rates scaled by the step and its fade, along the segment from where it was
 * the step before.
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
  stir(x, y, x0, y0, px * dt * fade, py * dt * fade, IDLE_DYE_RATE * dt * fade)
  STATE[IDLE_X] = x
  STATE[IDLE_Y] = y
  STATE[IDLE_STIRS] = STATE[IDLE_STIRS] + 1.0
}

/** Records one dispatch of compute `id` over the grid, with the floats in U. */
const dispatch = (id: i32, nx: i32, ny: i32): void => {
  const most: i32 = FLUID_SIDE_MAX * FLUID_DYE
  if (nx < 1 || nx > most || ny < 1 || ny > most) {
    return
  }
  send(U)
  gfxDispatch(id, (nx + FLUID_GROUP - 1) / FLUID_GROUP, (ny + FLUID_GROUP - 1) / FLUID_GROUP, 1)
  STATE[DISPATCHES] = STATE[DISPATCHES] + 1.0
}

/** Cell `v` rounded down, clamped to [0, n]. */
const boxEdge = (v: f64, n: i32): i32 => toI32(Math.min(Math.max(Math.floor(v), 0.0), toF64(n)))

/** The cells of one colour along a row of `n`, for a red-black sweep. */
const halfSide = (n: i32): i32 => (n >= 1 && n <= FLUID_SIDE_MAX ? (n + 1) / 2 : 0)

/** The dye cells across a box from velocity cell `lo` to `hi`. */
const boxSide = (lo: i32, hi: i32): i32 =>
  toI32(Math.min((toF64(hi) - toF64(lo)) * toF64(FLUID_DYE), 65535.0))

/** The dye cells along a side of `n` cells, 0 for a side outside [1, FLUID_SIDE_MAX]. */
const dyeSide = (n: i32): i32 => (n >= 1 && n <= FLUID_SIDE_MAX ? n * FLUID_DYE : 0)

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
    const parity: f64 = STATE[PARITY]
    for (let s: i32 = 0; s < STIR_MAX && s < n; s++) {
      const at: i32 = s * FLUID_STIR
      for (let k: i32 = 0; k < FLUID_STIR; k++) {
        const i: i32 = at + k
        STIR[k] = i >= 0 && i < STIRS.length ? STIRS[i] : 0.0
      }
      STIR[4] = Math.max(STIR[4], 1.0)
      // The box of velocity cells within FLUID_REACH radii of the stroke,
      // and a cell more each way for the dye cells' centres.
      const far: f64 = FLUID_REACH * STIR[4] + 1.0
      const x0: i32 = boxEdge(Math.min(STIR[0], STIR[6]) - far, nx)
      const y0: i32 = boxEdge(Math.min(STIR[1], STIR[7]) - far, ny)
      const x1: i32 = boxEdge(Math.max(STIR[0], STIR[6]) + far + 1.0, nx)
      const y1: i32 = boxEdge(Math.max(STIR[1], STIR[7]) + far + 1.0, ny)
      STIR[8] = toF64(x0)
      STIR[9] = toF64(y0)
      fluidUniforms(U, 0, nx, ny, dt, parity, STIR)
      if (x1 > x0 && y1 > y0) {
        kernel(0, boxSide(x0, x1), boxSide(y0, y1))
      }
    }
    fluidUniforms(U, 0, nx, ny, dt, parity, STIR)
    kernel(1, nx, ny)
    kernel(2, nx, ny)
    // Red then black, FLUID_RELAX / 2 times; each half-sweep covers half
    // the cells, so it is dispatched half the grid across.
    for (let j: i32 = 0; j < FLUID_RELAX; j++) {
      fluidUniforms(U, 0, nx, ny, dt, toF64(j % 2), STIR)
      kernel(3, halfSide(nx), ny)
    }
    fluidUniforms(U, 0, nx, ny, dt, 0.0, STIR)
    kernel(4, nx, ny)
    fluidUniforms(U, 0, nx, ny, dt, parity, STIR)
    kernel(5, dyeSide(nx), dyeSide(ny))
    dispatch(IDS[15], dyeSide(nx), dyeSide(ny))
    STATE[PARITY] = 1.0 - parity
  }
  STATE[QUEUED] = 0.0
  STATE[DISPATCHES_MOST] = Math.max(STATE[DISPATCHES_MOST], STATE[DISPATCHES])
  gfxPass(GFX_TARGET_SCENE, GFX_LOAD_CLEAR, 0.0, 0.0, 0.0, 1.0)
  if (STATE[READY] !== 0.0) {
    fluidDrawUniforms(U, 0, dyeSide(nx), dyeSide(ny), demoWidth(), demoHeight(), STATE[PARITY])
    send(U)
    gfxStorageBind(IDS[5])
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
 * The grids for a page's stats display, as "label: value" lines: the
 * velocity grid's cells and the dye grid's, FLUID_DYE times finer a side.
 *
 * @returns two lines
 */
export const fluidRunGridLines = (): string =>
  `velocity grid: ${cellsX()}x${cellsY()}\ndye grid: ${dyeSide(cellsX())}x${dyeSide(cellsY())}`

/**
 * The `--held` line: the scenes, the stirs by kind, the longest segment a
 * stir covered, the dispatches the demo counted, the bytes setup asked
 * gfxStorage for, all together and the most for one, and the storages and
 * computes GFX_PASS_STATE counted the frame declaring.
 *
 * @returns one line of JSON
 */
export const fluidRunHeldLine = (): string =>
  `{"cellsX":${cellsX()},"cellsY":${cellsY()},"scenes":${STATE[SCENES]},"driveSteps":${STATE[DRIVE_STEP]},"mouseStirs":${STATE[MOUSE_STIRS]},"touchStirs":${STATE[TOUCH_STIRS]},"idleStirs":${STATE[IDLE_STIRS]},"dropped":${STATE[DROPPED]},"longestStroke":${STATE[LONGEST]},"dispatches":${STATE[DISPATCHES]},"mostDispatches":${STATE[DISPATCHES_MOST]},"storageBytes":${STATE[STORAGE_BYTES]},"largestStorage":${STATE[STORAGE_MOST]},"storages":${GFX_PASS_STATE[GFX_PASS_STORAGES_AT]},"computes":${GFX_PASS_STATE[GFX_PASS_COMPUTES_AT]}}`
