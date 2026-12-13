// The nave demo's run (WP101 S6): the hooks examples/gfx/demos/nave.ts and
// web/nave.ts hand nish/gfx, the input that moves nave-camera.ts's orbit,
// --drive's script, the quality the frame's time picks, and the --held line.
//
// `update`, once a frame, reads the input: the left button's drag and one
// finger's drag turn the orbit by the pixels they moved, the
// wheel backs away or closes in by its pixels, and two fingers' pinch by
// how far apart they moved. The camera then steps by the
// frame's measured time, clamped to NAVE_DT_MAX, or by NAVE_DT_FIXED under
// --time and --drive, so a run is the same on every device.
// The scene is one draw of nave-scene.ts's shader at the target's own size:
// the App pins its scale to 1, and what a slow device gives up is the
// quality, the march's steps and the AO's and shadow's samples. Unless
// --quality sets it, the quality steps down a level after a second whose
// frames ran over SLOW times the display's frame, and up after one under
// FAST times it.
//
// smoke: skip the module has no main; nave.ts links it, and tests/gfx.js runs that
import { frameTimeMs } from "nish/gfx"
import {
  GFX_EVENT_TOUCH,
  GFX_EVENT_WHEEL,
  GFX_TOUCHES,
  GFX_WHEEL_FIXED,
  GfxInput,
  gfxPushInput,
  gfxReadInput,
} from "nish/gfx/input"
import { gfxPassScale } from "nish/gfx/pass"
import { Camera2D, SpriteBatch } from "nish/gfx/sprite"
import { ACTION_MOVE, ACTION_PRESS, ACTION_RELEASE, EVENT_MOUSE, MOUSE_LEFT } from "nish/term"
import { demoFrame, demoFrameEnd, demoHeight, demoInput, demoTime, demoWidth } from "./harness.ts"
import { hudDraw, hudInput } from "./hud.ts"
import {
  NAVE_CAMERA,
  NAVE_DIST,
  NAVE_PITCH,
  NAVE_YAW,
  naveCameraEye,
  naveCameraReset,
  naveCameraStep,
} from "./nave-camera.ts"
import { NAVE_QUALITY_MAX, NAVE_QUALITY_MIN, naveDraw, naveSetup, naveUniforms } from "./nave-scene.ts"

/** The quality a run starts at, and keeps under --time and --drive. */
export const NAVE_QUALITY: i32 = 3

/** The step under --time and --drive, in seconds. */
export const NAVE_DT_FIXED: f64 = 1.0 / 60.0
/** The half-height of the view, as the tangent of half its angle: 60 degrees. */
export const NAVE_LENS: f64 = 0.5773502691896257
// How far a wheel's pixel moves the distance: a notch of 48 pixels, about 13%.
const WHEEL: f64 = 0.0025
// The seconds of frames the quality judges at once.
const JUDGE: f64 = 1.0
// The share of the display's frame above which a second's mean steps the
// quality down, and below which it steps it up.
const SLOW: f64 = 1.15
const FAST: f64 = 0.6
// The display's frame the quality aims at, in milliseconds.
const FRAME_MS: f64 = 1000.0 / 60.0

// [0] the quality, [1] 1 when --quality fixed it, [2] 1 under --drive,
// [3] the drive steps, [4] the clock, [5] the scenes, [6] the mouse down,
// [7] and [8] its last pixel, [9] the lowest scale a scene drew at,
// [10] the seconds of frames judged, [11] their milliseconds, [12] the
// frames judged, [13] the quality's changes, [14] the drags' pixels,
// [15] the zooms, [16] 1 once setup made the shader, [17] the updates,
// [18] the frame time --frame-ms gives in milliseconds, or 0 for the clock's.
const STATE = new Float64Array(19)
const QUALITY: i32 = 0
const FIXED: i32 = 1
const DRIVE: i32 = 2
const DRIVE_STEP: i32 = 3
const CLOCK: i32 = 4
const SCENES: i32 = 5
const MOUSE_DOWN: i32 = 6
const MOUSE_X: i32 = 7
const MOUSE_Y: i32 = 8
const SCALE_LOW: i32 = 9
const JUDGED: i32 = 10
const JUDGED_MS: i32 = 11
const JUDGED_FRAMES: i32 = 12
const CHANGES: i32 = 13
const DRAGGED: i32 = 14
const ZOOMS: i32 = 15
const READY: i32 = 16
const UPDATES: i32 = 17
const FRAME_MS_SET: i32 = 18

// The eye and the point it looks at, written each scene.
const EYE = new Float64Array(3)
const AT = new Float64Array(3)

// The fingers, by touch slot: the last x and y, and 1 while it is down. The
// module holds no objects, so the drag and the pinch are read from these.
const FINGER_X = new Float64Array(GFX_TOUCHES)
const FINGER_Y = new Float64Array(GFX_TOUCHES)
const FINGER_DOWN = new Float64Array(GFX_TOUCHES)
// What the fingers did this step: the one finger's move x and y, the pinch's
// spread (the distance now over the distance at the last step), and 1 while
// a finger is down.
const FELT = new Float64Array(4)

/** The distance between the fingers in slots `a` and `b`; 0 for a slot out of range. */
const apart = (a: i32, b: i32): f64 => {
  if (
    a < 0 ||
    b < 0 ||
    a >= FINGER_X.length ||
    b >= FINGER_X.length ||
    a >= FINGER_Y.length ||
    b >= FINGER_Y.length
  ) {
    return 0.0
  }
  return Math.hypot(FINGER_X[a] - FINGER_X[b], FINGER_Y[a] - FINGER_Y[b])
}

/**
 * Reads the fingers into FELT: one finger down drags by its move, two pinch
 * by how their distance changed. A finger's first step moves nothing, and a
 * pinch's first step spreads by 1.
 */
const fingers = (input: GfxInput): void => {
  FELT[0] = 0.0
  FELT[1] = 0.0
  FELT[2] = 1.0
  FELT[3] = 0.0
  const list = input.touches
  let first: i32 = -1
  let second: i32 = -1
  let held: i32 = 0
  // Which slots were held at the last step, and the pair's distance then.
  let wasFirst: i32 = -1
  let wasSecond: i32 = -1
  for (let i: i32 = 0; i < FINGER_DOWN.length; i++) {
    if (FINGER_DOWN[i] !== 0.0) {
      if (wasFirst < 0) {
        wasFirst = i
      } else if (wasSecond < 0) {
        wasSecond = i
      }
    }
  }
  const before: f64 = wasSecond >= 0 ? apart(wasFirst, wasSecond) : 0.0
  for (
    let i: i32 = 0;
    i < list.length && i < FINGER_DOWN.length && i < FINGER_X.length && i < FINGER_Y.length;
    i++
  ) {
    const t = list[i]
    if (!t.down) {
      FINGER_DOWN[i] = 0.0
    } else {
      const x: f64 = toF64(t.x)
      const y: f64 = toF64(t.y)
      if (FINGER_DOWN[i] !== 0.0) {
        FELT[0] = FELT[0] + x - FINGER_X[i]
        FELT[1] = FELT[1] + y - FINGER_Y[i]
      }
      FINGER_X[i] = x
      FINGER_Y[i] = y
      FINGER_DOWN[i] = 1.0
      if (held < 2) {
        held = held + 1
      }
      if (first < 0) {
        first = i
      } else if (second < 0) {
        second = i
      }
    }
  }
  if (held > 0) {
    FELT[3] = 1.0
  }
  if (held !== 1) {
    FELT[0] = 0.0
    FELT[1] = 0.0
  }
  if (held >= 2 && first === wasFirst && second === wasSecond && before > 0.0) {
    const now: f64 = apart(first, second)
    if (now > 0.0) {
      FELT[2] = now / before
    }
  }
}

/**
 * Fixes the quality, before the run, so the frame's time never moves it.
 *
 * @param quality NAVE_QUALITY_MIN to NAVE_QUALITY_MAX
 * @returns false, and nothing fixed, when it is out of range
 */
export const naveRunQuality = (quality: i32): boolean => {
  if (quality < NAVE_QUALITY_MIN || quality > NAVE_QUALITY_MAX) {
    return false
  }
  STATE[QUALITY] = toF64(quality)
  STATE[FIXED] = 1.0
  return true
}

/** The quality this frame draws at. */
const qualityNow = (): i32 => (STATE[QUALITY] > 0.0 ? toI32(STATE[QUALITY]) : NAVE_QUALITY)

/** Makes the shader and puts the camera at its first pose, before the first frame. */
export const naveRunSetup = (): void => {
  STATE[READY] = naveSetup() >= 0 ? 1.0 : 0.0
  STATE[SCALE_LOW] = -1.0
  naveCameraReset()
}

/** Turns on `--drive`: each frame pushes the script's next input. */
export const naveRunDrive = (): void => {
  STATE[DRIVE] = 1.0
}

/** Whether the run steps by NAVE_DT_FIXED: under --time or --drive. */
const fixedStep = (): boolean => demoTime() >= 0.0 || STATE[DRIVE] !== 0.0

// --drive's script: DRIVE_ROUND frames a round. A mouse drag to the right
// and up, then let go to coast; two wheel notches toward the screen; a
// finger's drag to the left; then two fingers pinching apart.
const DRIVE_ROUND: i32 = 150

/** The pixel `share` of the way across the frame. */
const across = (share: f64): i32 => toI32(Math.floor(demoWidth() * share))
/** The pixel `share` of the way down the frame. */
const down = (share: f64): i32 => toI32(Math.floor(demoHeight() * share))

/** --drive's input for this frame: the round's next events, if it has any. */
const drive = (): void => {
  const step: i32 = toI32(STATE[DRIVE_STEP])
  STATE[DRIVE_STEP] = STATE[DRIVE_STEP] + 1.0
  const k: i32 = step % DRIVE_ROUND
  const t: f64 = toF64(k)
  if (k === 0) {
    gfxPushInput(EVENT_MOUSE, MOUSE_LEFT, 0, 0, ACTION_PRESS, across(0.3), down(0.6))
  } else if (k <= 12) {
    gfxPushInput(EVENT_MOUSE, MOUSE_LEFT, 0, 0, ACTION_MOVE, across(0.3 + t * 0.02), down(0.6 - t * 0.008))
  } else if (k === 13) {
    gfxPushInput(EVENT_MOUSE, MOUSE_LEFT, 0, 0, ACTION_RELEASE, across(0.56), down(0.5))
  } else if (k === 50 || k === 54) {
    gfxPushInput(GFX_EVENT_WHEEL, 0, 0, 0, 0, 0, -48 * GFX_WHEEL_FIXED)
  } else if (k === 70) {
    gfxPushInput(GFX_EVENT_TOUCH, 1, 0, 0, ACTION_PRESS, across(0.7), down(0.5))
  } else if (k > 70 && k <= 85) {
    gfxPushInput(GFX_EVENT_TOUCH, 1, 0, 0, ACTION_MOVE, across(0.7 - (t - 70.0) * 0.015), down(0.5))
  } else if (k === 86) {
    gfxPushInput(GFX_EVENT_TOUCH, 1, 0, 0, ACTION_RELEASE, across(0.475), down(0.5))
  } else if (k === 100) {
    gfxPushInput(GFX_EVENT_TOUCH, 2, 0, 0, ACTION_PRESS, across(0.45), down(0.5))
    gfxPushInput(GFX_EVENT_TOUCH, 3, 0, 0, ACTION_PRESS, across(0.55), down(0.5))
  } else if (k > 100 && k <= 112) {
    const s: f64 = (t - 100.0) * 0.01
    gfxPushInput(GFX_EVENT_TOUCH, 2, 0, 0, ACTION_MOVE, across(0.45 - s), down(0.5))
    gfxPushInput(GFX_EVENT_TOUCH, 3, 0, 0, ACTION_MOVE, across(0.55 + s), down(0.5))
  } else if (k === 113) {
    gfxPushInput(GFX_EVENT_TOUCH, 2, 0, 0, ACTION_RELEASE, across(0.33), down(0.5))
    gfxPushInput(GFX_EVENT_TOUCH, 3, 0, 0, ACTION_RELEASE, across(0.67), down(0.5))
  }
}

/**
 * Reads every frame as taking `ms` (`--frame-ms`), for the quality's judge
 * only: the camera and the clock keep the measured time.
 *
 * @param ms the frame's time in milliseconds, more than 0 up to 1000
 * @returns false, and nothing set, when it is out of range
 */
export const naveRunFrameMs = (ms: f64): boolean => {
  if (!(ms > 0.0 && ms <= 1000.0)) {
    return false
  }
  STATE[FRAME_MS_SET] = ms
  return true
}

/**
 * Steps the quality by the frames' time: once JUDGE seconds of frames are
 * in, a mean over SLOW display frames steps it down and one under FAST
 * steps it up, a level at a time.
 */
const judge = (seconds: f64): void => {
  if (STATE[FIXED] !== 0.0 || fixedStep() || seconds <= 0.0) {
    return
  }
  STATE[JUDGED] = STATE[JUDGED] + seconds
  STATE[JUDGED_MS] = STATE[JUDGED_MS] + seconds * 1000.0
  STATE[JUDGED_FRAMES] = STATE[JUDGED_FRAMES] + 1.0
  if (STATE[JUDGED] < JUDGE) {
    return
  }
  const mean: f64 = STATE[JUDGED_MS] / Math.max(STATE[JUDGED_FRAMES], 1.0)
  const q: i32 = qualityNow()
  let next: i32 = q
  if (mean > FRAME_MS * SLOW && q > NAVE_QUALITY_MIN) {
    next = q - 1
  } else if (mean < FRAME_MS * FAST && q < NAVE_QUALITY_MAX) {
    next = q + 1
  }
  if (next !== q) {
    STATE[QUALITY] = toF64(next)
    STATE[CHANGES] = STATE[CHANGES] + 1.0
  }
  STATE[JUDGED] = 0.0
  STATE[JUDGED_MS] = 0.0
  STATE[JUDGED_FRAMES] = 0.0
}

/**
 * A frame's input and camera step: --drive's events, then the input the
 * harness, the HUD and the camera read.
 *
 * @param seconds the frame's measured time
 */
export const naveRunUpdate = (seconds: f64): void => {
  STATE[UPDATES] = STATE[UPDATES] + 1.0
  if (STATE[DRIVE] !== 0.0) {
    drive()
  }
  const dt: f64 = fixedStep() ? NAVE_DT_FIXED : seconds
  const input = gfxReadInput()
  demoInput(input)
  hudInput(input)
  let any: boolean = input.step.events.length > 0 || input.wheelY !== 0.0
  let dx: f64 = 0.0
  let dy: f64 = 0.0
  const events = input.step.events
  for (let i: i32 = 0; i < events.length; i++) {
    const e = events[i]
    if (e.type === EVENT_MOUSE && e.button === MOUSE_LEFT) {
      if (e.action === ACTION_PRESS) {
        STATE[MOUSE_DOWN] = 1.0
        STATE[MOUSE_X] = toF64(e.x)
        STATE[MOUSE_Y] = toF64(e.y)
      } else if (e.action === ACTION_RELEASE && STATE[MOUSE_DOWN] !== 0.0) {
        dx = dx + toF64(e.x) - STATE[MOUSE_X]
        dy = dy + toF64(e.y) - STATE[MOUSE_Y]
        STATE[MOUSE_DOWN] = 0.0
      }
    }
  }
  if (STATE[MOUSE_DOWN] !== 0.0) {
    dx = dx + toF64(input.mouseX) - STATE[MOUSE_X]
    dy = dy + toF64(input.mouseY) - STATE[MOUSE_Y]
    STATE[MOUSE_X] = toF64(input.mouseX)
    STATE[MOUSE_Y] = toF64(input.mouseY)
  }
  fingers(input)
  const touching: boolean = FELT[3] !== 0.0
  if (touching) {
    dx = dx + FELT[0]
    dy = dy + FELT[1]
    any = true
  }
  const zoom: f64 = Math.exp(input.wheelY * WHEEL) / FELT[2]
  if (zoom !== 1.0) {
    STATE[ZOOMS] = STATE[ZOOMS] + 1.0
  }
  STATE[DRAGGED] = STATE[DRAGGED] + Math.abs(dx) + Math.abs(dy)
  const held: boolean = STATE[MOUSE_DOWN] !== 0.0 || touching
  naveCameraStep(dt, held, dx, dy, zoom, any)
  judge(STATE[FRAME_MS_SET] > 0.0 ? STATE[FRAME_MS_SET] / 1000.0 : seconds)
}

/**
 * The scene: the camera's eye, then one draw of the nave.
 *
 * @param alpha how far the clock is into the next step, which goes unread
 */
export const naveRunScene = (alpha: f64): void => {
  STATE[SCENES] = STATE[SCENES] + 1.0
  if (STATE[SCENES] === 1.0 && demoTime() >= 0.0) {
    STATE[CLOCK] = demoTime()
  }
  const dt: f64 = fixedStep() ? NAVE_DT_FIXED : Math.min(Math.max(frameTimeMs() / 1000.0, 0.0), 0.25)
  STATE[CLOCK] = STATE[CLOCK] + dt
  const scale: f64 = gfxPassScale()
  STATE[SCALE_LOW] = STATE[SCALE_LOW] < 0.0 ? scale : Math.min(STATE[SCALE_LOW], scale)
  naveCameraEye(EYE, AT)
  naveUniforms(EYE, AT, STATE[CLOCK], NAVE_LENS, qualityNow())
  naveDraw()
}

/**
 * A frame: the HUD, the only sprites, over the nave.
 *
 * @param alpha how far the clock is into the next step
 */
export const naveRunFrame = (alpha: f64): void => {
  demoFrame()
  const batch = new SpriteBatch(new Camera2D(demoWidth(), demoHeight()))
  hudDraw(batch)
  batch.end()
  demoFrameEnd()
}

/**
 * The `--held` line: the scenes, the lowest scale one drew at, the quality
 * and its changes, the drive's steps, the pixels dragged, the zooms, and
 * the camera's pose.
 *
 * @returns one line of JSON
 */
export const naveRunHeldLine = (): string =>
  `{"ready":${STATE[READY]},"scenes":${STATE[SCENES]},"updates":${STATE[UPDATES]},"scaleLow":${STATE[SCALE_LOW]},"quality":${qualityNow()},"qualityChanges":${STATE[CHANGES]},"driveSteps":${STATE[DRIVE_STEP]},"dragged":${STATE[DRAGGED]},"zooms":${STATE[ZOOMS]},"yaw":${NAVE_CAMERA[NAVE_YAW]},"pitch":${NAVE_CAMERA[NAVE_PITCH]},"dist":${NAVE_CAMERA[NAVE_DIST]}}`
