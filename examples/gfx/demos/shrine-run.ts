// The shrine demo's run: the hooks, the clock, --drive's script and --held's
// measures, shared by shrine.ts, the native entry that reads the flags and
// prints the reports, and web/shrine.ts, the gallery's page entry.
// smoke: skip the module has no main; shrine.ts links it, and tests/gfx.js runs that
import { gfxPushInput, gfxReadInput } from "nish/gfx/input"
import { GFX_PASS_COMPUTES_AT, GFX_PASS_STATE, GFX_PASS_STORAGES_AT } from "nish/gfx/pass"
import { Camera2D, SpriteBatch } from "nish/gfx/sprite"
import {
  ACTION_MOVE,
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
  shrineCamera,
  shrineClickError,
  shrineDashed,
  shrineDraw,
  shrineHeroX,
  shrineHeroZ,
  shrineInput,
  shrineLead,
  shrineSetup,
  shrineStep,
  shrineWalked,
} from "./shrine-scene.ts"

// [0] the clock in steps; [1] the steps a second.
const CLOCK = new Float64Array(2)

// What --held reports: [0] the scene hooks run; the most [1] a step held
// after gfxReadInput, [2] the scene hook and [3] gfxReadInput itself; [4] the
// input events the steps read, [5] 1 under --drive, [6] its steps; [7] the
// most one walking step moved, [8] the most one dashing step moved, [9] the
// distance from the click when the last round ended (-1 before one), [10]
// the WGSL bytes the shaders hold, [11]/[12] where the wanderer stood
// when W was let go, [13] the longest the camera's lead grew before
// --drive's far cursor (over the whole run without --drive), and [14] the
// longest it grew while that cursor sat in the window's corner.
// Each arena figure is the mark at the hook's end less the one at its start:
// a hook that reads Arena.mark gets no arena scope of its own, so what its
// body allocates is still held at its end.
const HELD = new Float64Array(15)
const HELD_SCENES: i32 = 0
const HELD_STEP: i32 = 1
const HELD_SCENE: i32 = 2
const HELD_READ: i32 = 3
const HELD_EVENTS: i32 = 4
const DRIVE: i32 = 5
const DRIVE_STEP: i32 = 6
const WALK_MOST: i32 = 7
const DASH_MOST: i32 = 8
const CLICK_ERROR: i32 = 9
const WGSL_BYTES: i32 = 10
const W_X: i32 = 11
const W_Z: i32 = 12
const LEAD_MOST: i32 = 13
const LEAD_FAR: i32 = 14

// The steps --drive's round takes: W held, D held, a dash, then a click and
// the walk to it. `main` refuses --drive faster than DRIVE_WAIT steps a
// second, so the walk to the click has time to land.
export const DRIVE_WAIT: i32 = 80
const DRIVE_ROUND: i32 = 240

// The step of --drive's round that moves the cursor to the window's top
// right corner, past the most the camera may lead, once the walk to the click
// is under way: the click's target is set, so the move leaves it.
const DRIVE_FAR: i32 = 150

/** A key's press (or release with `action`) as the platform pushes it. */
const key = (special: i32, code: i32, action: i32): void => {
  gfxPushInput(EVENT_KEY, special, code, 0, action, 0, 0)
}

/**
 * --drive's input for this step, a round of DRIVE_ROUND steps: W held for
 * 30 steps, D for 20, Space, then the cursor moved to a ground point and
 * clicked, and the rest of the round to walk there, with the cursor moved to
 * the window's corner at DRIVE_FAR. It pushes into std/gfx's
 * input ring, as the platform does, and allocates nothing.
 */
const drive = (): void => {
  const t: i32 = toI32(HELD[DRIVE_STEP] % toF64(DRIVE_ROUND))
  HELD[DRIVE_STEP] = HELD[DRIVE_STEP] + 1.0
  const x: i32 = toI32(demoWidth() * 0.62)
  const y: i32 = toI32(demoHeight() * 0.42)
  if (t === 0) {
    key(KEY_CHAR, 119, ACTION_PRESS)
  } else if (t === 30) {
    key(KEY_CHAR, 119, ACTION_RELEASE)
  } else if (t === 31) {
    key(KEY_CHAR, 100, ACTION_PRESS)
  } else if (t === 51) {
    key(KEY_CHAR, 100, ACTION_RELEASE)
  } else if (t === 52) {
    key(KEY_SPACE, 0, ACTION_PRESS)
    key(KEY_SPACE, 0, ACTION_RELEASE)
  } else if (t === 80) {
    gfxPushInput(EVENT_MOUSE, MOUSE_LEFT, 0, 0, ACTION_MOVE, x, y)
  } else if (t === 81) {
    gfxPushInput(EVENT_MOUSE, MOUSE_LEFT, 0, 0, ACTION_PRESS, x, y)
  } else if (t === 82) {
    gfxPushInput(EVENT_MOUSE, MOUSE_LEFT, 0, 0, ACTION_RELEASE, x, y)
  } else if (t === DRIVE_FAR) {
    gfxPushInput(EVENT_MOUSE, MOUSE_LEFT, 0, 0, ACTION_MOVE, toI32(demoWidth() - 1.0), 0)
  }
}

/** Records where W left the wanderer, and the click's miss as a round ends. */
const marking = (): void => {
  const t: i32 = toI32((HELD[DRIVE_STEP] - 1.0) % toF64(DRIVE_ROUND))
  if (t === 30) {
    HELD[W_X] = shrineHeroX()
    HELD[W_Z] = shrineHeroZ()
  } else if (t === DRIVE_ROUND - 1) {
    HELD[CLICK_ERROR] = shrineClickError()
  }
}

/** Records the bytes held since `start` as hook `at`'s, once two frames have drawn: the first two hold the pipelines' first use, as the harness's own measure skips them. */
const holding = (at: i32, start: i64): void => {
  const bytes: f64 = toF64(Arena.mark()) - toF64(start)
  if (HELD[HELD_SCENES] > 2.0 && at >= 1 && at <= 3 && bytes > HELD[at]) {
    HELD[at] = bytes
  }
}

/** Makes the scene's shaders, targets, storage and compute before the first frame. */
export const shrineRunSetup = (): void => {
  HELD[CLICK_ERROR] = -1.0
  HELD[WGSL_BYTES] = toF64(shrineSetup())
}

/**
 * The scene: the camera at the clock, then the ranking, the set, the cards and the grade.
 *
 * @param alpha how far the clock is into the next step
 */
export const shrineRunScene = (alpha: f64): void => {
  const start = Arena.mark()
  HELD[HELD_SCENES] = HELD[HELD_SCENES] + 1.0
  shrineCamera(CLOCK[0] / CLOCK[1])
  shrineDraw()
  holding(HELD_SCENE, start)
}

/** A step: the input the harness, the HUD and the scene read, the wanderer a step on, and the clock unless `--time` fixed it. */
export const shrineRunTick = (): void => {
  if (HELD[DRIVE] !== 0.0) {
    drive()
  }
  const read = Arena.mark()
  const input = gfxReadInput()
  holding(HELD_READ, read)
  HELD[HELD_EVENTS] = HELD[HELD_EVENTS] + toF64(input.step.events.length)
  const start = Arena.mark()
  demoInput(input)
  hudInput(input)
  shrineInput(input)
  const walked: f64 = shrineWalked()
  const dashed: f64 = shrineDashed()
  shrineStep(1.0 / CLOCK[1])
  HELD[WALK_MOST] = Math.max(HELD[WALK_MOST], shrineWalked() - walked)
  HELD[DASH_MOST] = Math.max(HELD[DASH_MOST], shrineDashed() - dashed)
  if (HELD[DRIVE] !== 0.0 && toI32((HELD[DRIVE_STEP] - 1.0) % toF64(DRIVE_ROUND)) >= DRIVE_FAR) {
    HELD[LEAD_FAR] = Math.max(HELD[LEAD_FAR], shrineLead())
  } else {
    HELD[LEAD_MOST] = Math.max(HELD[LEAD_MOST], shrineLead())
  }
  if (HELD[DRIVE] !== 0.0) {
    marking()
  }
  if (demoTime() < 0.0) {
    CLOCK[0] = CLOCK[0] + 1.0
  }
  holding(HELD_STEP, start)
}

/**
 * `--drive`'s step: one a frame, whatever the frame took, so a run of N frames steps N times.
 *
 * @param _seconds the frame's time, which goes unread
 */
export const shrineRunTickOnce = (_seconds: f64): void => {
  shrineRunTick()
}

/**
 * A frame: the HUD, the only sprites, over the scene.
 *
 * @param alpha how far the clock is into the next step
 */
export const shrineRunFrame = (alpha: f64): void => {
  demoFrame()
  const batch = new SpriteBatch(new Camera2D(demoWidth(), demoHeight()))
  hudDraw(batch)
  batch.end()
  demoFrameEnd()
}

/** Turns on `--drive`: each step pushes the script's next input. */
export const shrineRunDrive = (): void => {
  HELD[DRIVE] = 1.0
}

/**
 * Whether `--drive` is on.
 *
 * @returns true once shrineRunDrive ran
 */
export const shrineRunDriving = (): boolean => HELD[DRIVE] !== 0.0

/**
 * Sets the clock: the steps a second, and with `time` at 0 or more, the steps it stands at.
 *
 * @param stepsPerSecond the app's steps a second
 * @param time `--time`'s seconds, or less than 0 for a running clock
 */
export const shrineRunClock = (stepsPerSecond: f64, time: f64): void => {
  CLOCK[1] = stepsPerSecond
  if (time >= 0.0) {
    CLOCK[0] = Math.floor(time * stepsPerSecond)
  }
}

/**
 * `--held`'s JSON line.
 *
 * @returns the arena bytes each hook held, the events and steps the run read, the wanderer's moves, the camera's longest lead and the storages and computes made
 */
export const shrineRunHeldLine = (): string =>
  `{"stepArenaBytes":${HELD[HELD_STEP]},"sceneArenaBytes":${HELD[HELD_SCENE]},"readArenaBytes":${HELD[HELD_READ]},"events":${HELD[HELD_EVENTS]},"driveSteps":${HELD[DRIVE_STEP]},"scenes":${HELD[HELD_SCENES]},"walkDistance":${shrineWalked()},"dashDistance":${shrineDashed()},"walkStepMost":${HELD[WALK_MOST]},"dashStepMost":${HELD[DASH_MOST]},"wReleaseX":${HELD[W_X]},"wReleaseZ":${HELD[W_Z]},"clickError":${HELD[CLICK_ERROR]},"leadMost":${HELD[LEAD_MOST]},"leadFar":${HELD[LEAD_FAR]},"wgslBytes":${HELD[WGSL_BYTES]},"stepsPerSecond":${CLOCK[1]},"storages":${GFX_PASS_STATE[GFX_PASS_STORAGES_AT]},"computes":${GFX_PASS_STATE[GFX_PASS_COMPUTES_AT]}}`
