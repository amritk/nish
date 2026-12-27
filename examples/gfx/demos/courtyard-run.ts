// examples/gfx/demos/courtyard-run.ts: the courtyard's run (WP113 S7), which
// courtyard.ts starts in a window and web/courtyard.ts in a page: its input,
// its camera's step, the spheres a click or a tap makes glow, and the numbers
// on screen.
//
// A press that moves is a drag and turns the view; one that stays put and is
// let go is a click, and a sphere under it glows, or stops. One finger does
// the same, and two move in and out. The fingers are followed by the touch
// records waiting in `GFX_INPUT`, in the order they came: `input.touches`
// holds only how a frame ended, which cannot tell a finger that moved from one
// lifted and another put down, nor show a tap shorter than the frame.
// smoke: skip the module has no main; courtyard.ts links it, and tests/gfx.js runs that
import { dampTo } from "nish/gfx/ease"
import {
  GFX_EVENT_TOUCH,
  GFX_EVENT_WHEEL,
  GFX_EVENT_WORDS,
  GFX_INPUT,
  GFX_TOUCHES,
  GFX_WHEEL_FIXED,
  GfxInput,
  gfxPushInput,
  gfxReadInput,
} from "nish/gfx/input"
import { ringSize } from "nish/host/ring"
import { mat4Invert } from "nish/gfx/mat4"
import { rayBox, rayFromScreen, raySphere } from "nish/gfx/ray"
import { Camera2D, SpriteBatch } from "nish/gfx/sprite"
import { ACTION_MOVE, ACTION_PRESS, ACTION_RELEASE, EVENT_FOCUS, EVENT_MOUSE, MOUSE_LEFT } from "nish/term"
import { split } from "nish/text"
import {
  COURTYARD_CAMERA,
  COURTYARD_DIST,
  COURTYARD_DIST_GOAL,
  COURTYARD_PITCH,
  COURTYARD_PITCH_GOAL,
  COURTYARD_YAW,
  COURTYARD_YAW_GOAL,
  courtyardCameraEye,
  courtyardCameraReset,
  courtyardCameraStep,
  courtyardLens,
  courtyardStepOf,
} from "./courtyard-camera.ts"
import {
  COURTYARD_BOXES,
  COURTYARD_FIRST,
  COURTYARD_REACH,
  COURTYARD_RECORDS,
  COURTYARD_ROOM,
  COURTYARD_SHAFTS,
  COURTYARD_SPHERES,
  COURTYARD_STRIDE,
  COURTYARD_X,
  COURTYARD_Y,
  COURTYARD_Z,
  courtyardSphere,
  courtyardTotal,
} from "./courtyard-place.ts"
import {
  COURTYARD_VIEW,
  courtyardDraw,
  courtyardDrawn,
  courtyardFrames,
  courtyardGlow,
  courtyardSetup,
} from "./courtyard-scene.ts"
import { demoFrame, demoFrameEnd, demoHeight, demoInput, demoTime, demoWidth } from "./harness.ts"
import { hudCount, hudDraw, hudInput } from "./hud.ts"

/** The step a frame takes under --time and --play, whatever it measured. */
const STEP: f64 = 1.0 / 60.0
/** What a step of the wheel multiplies the distance by, as a power of e. */
const WHEEL: f64 = 0.0025
/** The window's shorter side a drag's turn is measured against, so a big window turns no faster. */
const SIDE: f64 = 540.0
/** How far a press may move and still be a click, as a share of the shorter side. */
const CLICK_ROOM: f64 = 0.012
/** How far a finger may move and still be a tap, as a share of the shorter side. */
const TAP_ROOM: f64 = 0.03
/** How brightly a chosen sphere glows, and how quickly it comes and goes, a second. */
const BRIGHT: f64 = 2.0
const GLOW_RATE: f64 = 6.0

const STATE = new Float64Array(20)
const READY: i32 = 0
/** The mouse's press: whether it is down, where it is, and where it began. */
const MOUSE_DOWN: i32 = 1
const MOUSE_X: i32 = 2
const MOUSE_Y: i32 = 3
const MOUSE_FROM_X: i32 = 4
const MOUSE_FROM_Y: i32 = 5
/** Whether the mouse's press may still be a click. */
const MOUSE_CLICK: i32 = 6
/** Whether the fingers down may still be a tap, and where the first began, or was lifted once TAPPED. */
const TAPPING: i32 = 7
const TAP_X: i32 = 8
const TAP_Y: i32 = 9
/** What this frame's input moved: the pixels dragged across and down, and the distance's factor. */
const DRAG_X: i32 = 10
const DRAG_Y: i32 = 11
const ZOOM: i32 = 12
/** The seconds every frame is read as taking, for tests; 0 measures them. */
const FRAME_TIME: i32 = 13
/** The clicks and taps that chose a sphere. */
const CHOSEN: i32 = 14
/** The frames updated. */
const STEPS: i32 = 15
/** Whether the window is not in front, by the last focus record read. */
const AWAY: i32 = 16
/** Whether the mouse was pressed this frame, let go again or not. */
const MOUSE_PRESSED: i32 = 17
/** Whether a tap has ended at TAP_X, TAP_Y and has not chosen yet. */
const TAPPED: i32 = 18
/** Whether the window lost focus this frame, back in front again or not. */
const LOST: i32 = 19

/** Each finger followed: UP, DOWN or IDLE, its touch id, and where it was last. */
const FINGER = new Int32Array(GFX_TOUCHES)
const FINGER_ID = new Int32Array(GFX_TOUCHES)
const FINGER_X = new Float64Array(GFX_TOUCHES)
const FINGER_Y = new Float64Array(GFX_TOUCHES)

const UP: i32 = 0
const DOWN: i32 = 1
/** On the glass, but pressed while the window was not in front: it does nothing. */
const IDLE: i32 = 2

/** Which spheres are to glow, 1 or 0, and how much each does now. */
const WANTED = new Float64Array(COURTYARD_SPHERES)
const GLOWS = new Float64Array(COURTYARD_SPHERES)

const EYE = new Float64Array(3)
const AT = new Float64Array(3)
/** The view turned round: world from clip. */
const BACK = new Float32Array(16)
/** The ray through a pixel, and the same ray as a turned box sees it. */
const RAY = new Float32Array(6)
const TURNED = new Float32Array(6)

/** The words of GFX_INPUT that hold records, after its two counts. */
const RING_SLOTS: i32 = 1792

/** How many numbers an event of --play has, and the most events it takes. */
const PLAY_SIZE: i32 = 5
const PLAY_MOST: i32 = 80
/** --play's events: the frame, the kind, the finger, then x and y. */
const PLAY = new Float64Array(400)
/** [0] how many of PLAY's numbers were given. */
const PLAYED = new Int32Array(1)

/** Lets go of the button and of every finger, without a click, a tap or a drag. */
const letGo = (): void => {
  STATE[MOUSE_DOWN] = 0.0
  STATE[MOUSE_CLICK] = 0.0
  STATE[TAPPING] = 0.0
  STATE[TAPPED] = 0.0
  for (let i: i32 = 0; i < FINGER.length; i = i + 1) {
    FINGER[i] = FINGER[i] === UP ? UP : IDLE
  }
}

/** Makes the scene and puts the camera at its first pose, before the first frame. */
export const courtyardRunSetup = (): void => {
  STATE[READY] = courtyardSetup() ? 1.0 : 0.0
  STATE[STEPS] = 0.0
  STATE[CHOSEN] = 0.0
  STATE[AWAY] = 0.0
  STATE[MOUSE_DOWN] = 0.0
  for (let i: i32 = 0; i < FINGER.length; i = i + 1) {
    FINGER[i] = UP
  }
  for (let i: i32 = 0; i < WANTED.length && i < GLOWS.length; i = i + 1) {
    WANTED[i] = 0.0
    GLOWS[i] = 0.0
  }
  courtyardCameraReset()
}

/**
 * Reads every frame as taking `ms` (`--frame-ms`), whatever it measured.
 *
 * @param ms the frame's time in milliseconds, more than 0 up to 1000
 * @returns false, and nothing set, when it is out of range
 */
export const courtyardRunFrameMs = (ms: f64): boolean => {
  if (!(ms > 0.0 && ms <= 1000.0)) {
    return false
  }
  STATE[FRAME_TIME] = ms / 1000.0
  return true
}

/**
 * Takes the input `--play` pushes as the frames go by.
 *
 * @param text events of five numbers with commas between all of them: the
 * frame, from 1; what happens (0 to 2 the left button pressed, moved, let go;
 * 3 the wheel, by y pixels; 4 to 6 a finger pressed, moved, let go; 7 the
 * window's focus); the finger's id, or 1 for focus gained and 0 for lost; then x and y in pixels
 * @returns false, and nothing taken, when it is not whole events of numbers,
 * one is of no such kind, or there are more than 80
 */
export const courtyardRunPlay = (text: string): boolean => {
  const parts = split(text, ",")
  if (parts.length % PLAY_SIZE !== 0 || parts.length > PLAY.length) {
    return false
  }
  for (let i: i32 = 0; i < parts.length && i < PLAY.length; i = i + 1) {
    const part: string = parts[i]
    // `Number` reads nothing and blanks as 0, so a number begins with a
    // digit, "-" or ".".
    const first: i32 = part.length > 0 ? part.charCodeAt(0) : 0
    const value: f64 = Number(part)
    if (first < 45 || first > 57 || !(value >= -100000.0 && value <= 100000.0)) {
      return false
    }
    if (i % PLAY_SIZE === 1 && !(value >= 0.0 && value <= 7.0 && value === Math.floor(value))) {
      return false
    }
    PLAY[i] = value
  }
  PLAYED[0] = parts.length
  return true
}

/** What a mouse or finger event of `kind` does: 0 and 4 press, 1 and 5 move, the others let go. */
const stepOf = (kind: i32): i32 => {
  if (kind % 4 === 0) {
    return ACTION_PRESS
  }
  return kind % 4 === 1 ? ACTION_MOVE : ACTION_RELEASE
}

/** Pushes --play's events for this frame. */
const play = (): void => {
  for (let n: i32 = 0; n < PLAY_MOST; n = n + 1) {
    const i: i32 = n * PLAY_SIZE
    if (i < PLAYED[0] && i + 4 < PLAY.length && PLAY[i] === STATE[STEPS]) {
      const kind: i32 = toI32(PLAY[i + 1])
      const id: i32 = toI32(PLAY[i + 2])
      const x: i32 = toI32(PLAY[i + 3])
      const y: i32 = toI32(PLAY[i + 4])
      const step: i32 = stepOf(kind)
      if (kind === 3) {
        gfxPushInput(GFX_EVENT_WHEEL, 0, 0, 0, 0, 0, toI32(PLAY[i + 4] * toF64(GFX_WHEEL_FIXED)))
      } else if (kind === 7) {
        gfxPushInput(EVENT_FOCUS, id, 0, 0, 0, 0, 0)
      } else if (kind < 3) {
        gfxPushInput(EVENT_MOUSE, MOUSE_LEFT, 0, 0, step, x, y)
      } else {
        gfxPushInput(GFX_EVENT_TOUCH, id, 0, 0, step, x, y)
      }
    }
  }
}

/** This frame's time in seconds: --frame-ms's, the fixed step's, or what was measured. */
const stepNow = (seconds: f64): f64 => {
  if (STATE[FRAME_TIME] > 0.0) {
    return STATE[FRAME_TIME]
  }
  return demoTime() >= 0.0 || PLAYED[0] > 0 ? STEP : seconds
}

/** The window's shorter side, in pixels. */
const side = (): f64 => Math.max(Math.min(demoWidth(), demoHeight()), 1.0)

/** Whether a box stands on RAY nearer than `near`. */
const hidden = (near: f64): boolean => {
  for (let i: i32 = 0; i < COURTYARD_ROOM; i = i + 1) {
    const at: i32 = i * COURTYARD_STRIDE
    const box: boolean = i >= COURTYARD_FIRST[COURTYARD_BOXES] && i < COURTYARD_FIRST[COURTYARD_SHAFTS]
    if (box && at + 6 < COURTYARD_RECORDS.length) {
      // The box is turned by its yaw, so the ray is turned back by it.
      const c: f64 = Math.cos(toF64(COURTYARD_RECORDS[at + 3]))
      const s: f64 = Math.sin(toF64(COURTYARD_RECORDS[at + 3]))
      const x: f64 = toF64(RAY[0] - COURTYARD_RECORDS[at])
      const z: f64 = toF64(RAY[2] - COURTYARD_RECORDS[at + 2])
      TURNED[0] = toF32(x * c - z * s)
      TURNED[1] = RAY[1] - COURTYARD_RECORDS[at + 1]
      TURNED[2] = toF32(z * c + x * s)
      TURNED[3] = toF32(toF64(RAY[3]) * c - toF64(RAY[5]) * s)
      TURNED[4] = RAY[4]
      TURNED[5] = toF32(toF64(RAY[5]) * c + toF64(RAY[3]) * s)
      const w: f32 = COURTYARD_RECORDS[at + 4] * toF32(0.5)
      const h: f32 = COURTYARD_RECORDS[at + 5] * toF32(0.5)
      const d: f32 = COURTYARD_RECORDS[at + 6] * toF32(0.5)
      const met: f64 = toF64(rayBox(TURNED, -w, -h, -d, w, h, d))
      if (met >= 0.0 && met < near) {
        return true
      }
    }
  }
  return false
}

/** The polished sphere the last frame showed at a pixel, or -1. */
const sphereAt = (x: f64, y: f64): i32 => {
  if (!mat4Invert(BACK, COURTYARD_VIEW)) {
    return -1
  }
  const across: f64 = ((x + 0.5) / Math.max(demoWidth(), 1.0)) * 2.0 - 1.0
  const up: f64 = 1.0 - ((y + 0.5) / Math.max(demoHeight(), 1.0)) * 2.0
  if (!rayFromScreen(RAY, BACK, toF32(across), toF32(up), false)) {
    return -1
  }
  let found: i32 = -1
  let near: f64 = 1000000.0
  for (let i: i32 = 0; i < COURTYARD_SPHERES; i = i + 1) {
    const at: i32 = courtyardSphere(i)
    if (
      at >= 0 &&
      at < COURTYARD_X.length &&
      at < COURTYARD_Y.length &&
      at < COURTYARD_Z.length &&
      at < COURTYARD_REACH.length
    ) {
      const met: f64 = toF64(
        raySphere(RAY, COURTYARD_X[at], COURTYARD_Y[at], COURTYARD_Z[at], COURTYARD_REACH[at])
      )
      if (met >= 0.0 && met < near) {
        near = met
        found = i
      }
    }
  }
  // The columns stand outside the ring the camera keeps to, so of the rest
  // only a box can be in the way.
  return found >= 0 && hidden(near) ? -1 : found
}

/** A click or a tap: the sphere under it starts to glow, or stops. */
const choose = (x: f64, y: f64): void => {
  const i: i32 = sphereAt(x, y)
  if (i >= 0 && i < WANTED.length) {
    WANTED[i] = 1.0 - WANTED[i]
    STATE[CHOSEN] = STATE[CHOSEN] + 1.0
  }
}

/**
 * The tap that ended, if one did, chooses. A window losing focus lets every
 * finger go just before it says so, and that is no tap: only the next press,
 * or the end of the frame's records, shows that a tap was one.
 */
const tapEnded = (): void => {
  if (STATE[TAPPED] !== 0.0) {
    STATE[TAPPED] = 0.0
    choose(STATE[TAP_X], STATE[TAP_Y])
  }
}

/** How many fingers are down. */
const fingersDown = (): i32 => {
  let count: i32 = 0
  for (let i: i32 = 0; i < FINGER_ID.length; i = i + 1) {
    count = count + (FINGER[i] === DOWN && count <= i ? 1 : 0)
  }
  return count
}

/** How far apart the fingers down are, when there are two; 0 otherwise. */
const apart = (): f64 => {
  let first: i32 = -1
  for (let i: i32 = 0; i < FINGER.length && i < FINGER_X.length && i < FINGER_Y.length; i = i + 1) {
    if (FINGER[i] === DOWN) {
      if (first < 0 || first >= FINGER_X.length || first >= FINGER_Y.length) {
        first = i
      } else {
        return Math.hypot(FINGER_X[i] - FINGER_X[first], FINGER_Y[i] - FINGER_Y[first])
      }
    }
  }
  return 0.0
}

/** The finger in slot `at` went down, moved or was let go. */
const finger = (at: i32, action: i32, x: f64, y: f64): void => {
  if (at < 0 || at >= FINGER.length || at >= FINGER_X.length || at >= FINGER_Y.length) {
    return
  }
  const count: i32 = fingersDown()
  if (action === ACTION_PRESS) {
    tapEnded()
    STATE[TAPPING] = count === 0 ? 1.0 : 0.0
    STATE[TAP_X] = x
    STATE[TAP_Y] = y
    FINGER[at] = DOWN
    FINGER_X[at] = x
    FINGER_Y[at] = y
    return
  }
  const before: f64 = count === 2 ? apart() : 0.0
  if (count === 1) {
    STATE[DRAG_X] = STATE[DRAG_X] + x - FINGER_X[at]
    STATE[DRAG_Y] = STATE[DRAG_Y] + y - FINGER_Y[at]
  }
  FINGER_X[at] = x
  FINGER_Y[at] = y
  const now: f64 = count === 2 ? apart() : 0.0
  if (before > 1.0 && now > 1.0) {
    STATE[ZOOM] = STATE[ZOOM] * (before / now)
  }
  if (Math.hypot(x - STATE[TAP_X], y - STATE[TAP_Y]) > side() * TAP_ROOM) {
    STATE[TAPPING] = 0.0
  }
  if (action === ACTION_RELEASE) {
    FINGER[at] = UP
    if (STATE[TAPPING] !== 0.0) {
      STATE[TAPPING] = 0.0
      STATE[TAPPED] = 1.0
      STATE[TAP_X] = x
      STATE[TAP_Y] = y
    }
  }
}

/** The slot of FINGER that follows the touch `id`, or the first free one when none does; -1 when all are taken. */
const slotOf = (id: i32): i32 => {
  let free: i32 = -1
  for (let i: i32 = 0; i < FINGER.length && i < FINGER_ID.length; i = i + 1) {
    if (FINGER[i] !== UP && FINGER_ID[i] === id) {
      return i
    }
    if (FINGER[i] === UP && free < 0) {
      free = i
    }
  }
  return free
}

/** A touch record: the finger `id` went down, moved or was lifted. */
const touch = (id: i32, action: i32, x: f64, y: f64): void => {
  const at: i32 = slotOf(id)
  if (at < 0 || at >= FINGER.length || at >= FINGER_ID.length) {
    return
  }
  if (action === ACTION_PRESS) {
    FINGER_ID[at] = id
    // What was pressed before the first frame was not pressed on this picture.
    if (STATE[AWAY] !== 0.0 || STATE[STEPS] === 1.0) {
      FINGER[at] = IDLE
    } else {
      finger(at, action, x, y)
    }
  } else if (FINGER[at] === DOWN) {
    finger(at, action, x, y)
  } else if (action === ACTION_RELEASE) {
    FINGER[at] = UP
  }
}

/**
 * Follows the touches waiting in the ring. `gfxReadInput` empties it, so this
 * comes first; it takes nothing out, and the records are read there too.
 *
 * @returns whether a finger was down at any time in the frame
 */
const fingers = (): boolean => {
  let any: boolean = fingersDown() > 0
  const waiting: i32 = ringSize(GFX_INPUT)
  // The head's slot, found as `gfxLateLook` finds it: the ring is a whole
  // number of records, so none wraps round its end.
  const count: i32 = GFX_INPUT[0] % RING_SLOTS
  let slot: i32 = count < 0 ? count + RING_SLOTS : count
  for (let i: i32 = 0; i < RING_SLOTS && i + 6 < waiting; i = i + GFX_EVENT_WORDS) {
    if (slot < 0 || slot >= RING_SLOTS) {
      slot = 0
    }
    if (slot + 8 < GFX_INPUT.length) {
      const type: i32 = GFX_INPUT[slot + 2]
      const what: i32 = GFX_INPUT[slot + 3]
      const action: i32 = GFX_INPUT[slot + 6]
      const x: f64 = toF64(GFX_INPUT[slot + 7])
      const y: f64 = toF64(GFX_INPUT[slot + 8])
      if (type === EVENT_FOCUS) {
        STATE[AWAY] = what === 0 ? 1.0 : 0.0
        if (what === 0) {
          STATE[LOST] = 1.0
          letGo()
        }
      } else if (type === GFX_EVENT_TOUCH) {
        touch(what, action, x, y)
        any = any || fingersDown() > 0
      }
    }
    slot = slot + GFX_EVENT_WORDS
  }
  tapEnded()
  return any
}

/** Follows the mouse to a pixel while its button is down. */
const mouseTo = (x: f64, y: f64): void => {
  STATE[DRAG_X] = STATE[DRAG_X] + x - STATE[MOUSE_X]
  STATE[DRAG_Y] = STATE[DRAG_Y] + y - STATE[MOUSE_Y]
  STATE[MOUSE_X] = x
  STATE[MOUSE_Y] = y
  if (Math.hypot(x - STATE[MOUSE_FROM_X], y - STATE[MOUSE_FROM_Y]) > side() * CLICK_ROOM) {
    STATE[MOUSE_CLICK] = 0.0
  }
}

/** The left button went down, moved or was let go. */
const mouse = (action: i32, x: f64, y: f64): void => {
  if (action === ACTION_PRESS) {
    STATE[MOUSE_DOWN] = 1.0
    STATE[MOUSE_PRESSED] = 1.0
    STATE[MOUSE_CLICK] = 1.0
    STATE[MOUSE_X] = x
    STATE[MOUSE_Y] = y
    STATE[MOUSE_FROM_X] = x
    STATE[MOUSE_FROM_Y] = y
  } else if (STATE[MOUSE_DOWN] !== 0.0) {
    mouseTo(x, y)
    if (action === ACTION_RELEASE) {
      STATE[MOUSE_DOWN] = 0.0
      if (STATE[MOUSE_CLICK] !== 0.0) {
        choose(x, y)
      }
    }
  }
}

/** Adds the wheel and the mouse to STATE's drag and zoom, choosing the sphere clicked. */
const follow = (input: GfxInput, touched: boolean): void => {
  STATE[ZOOM] = STATE[ZOOM] * Math.exp(input.wheelY * WHEEL)
  // The button's release in a frame that lost focus may be the window's own.
  if (!input.focused || STATE[LOST] !== 0.0 || STATE[STEPS] === 1.0) {
    return
  }
  if (touched) {
    // A window gives a touch screen's first finger as the mouse too.
    STATE[MOUSE_DOWN] = 0.0
    return
  }
  const events = input.step.events
  for (const e of events) {
    if (e.type === EVENT_MOUSE && (e.button === MOUSE_LEFT || e.action === ACTION_MOVE)) {
      mouse(e.action, toF64(e.x), toF64(e.y))
    }
  }
  if (STATE[MOUSE_DOWN] !== 0.0) {
    mouseTo(toF64(input.mouseX), toF64(input.mouseY))
  }
}

/**
 * A frame's update: the input, the eased camera and the eased glows.
 *
 * @param seconds the frame's measured time
 */
export const courtyardRunUpdate = (seconds: f64): void => {
  if (PLAYED[0] > 0) {
    play()
  }
  STATE[STEPS] = STATE[STEPS] + 1.0
  STATE[DRAG_X] = 0.0
  STATE[DRAG_Y] = 0.0
  STATE[ZOOM] = 1.0
  STATE[MOUSE_PRESSED] = 0.0
  STATE[LOST] = 0.0
  const touched: boolean = fingers()
  const input = gfxReadInput()
  demoInput(input)
  hudInput(input)
  follow(input, touched)
  const dt: f64 = stepNow(seconds)
  const zoom: f64 = STATE[ZOOM]
  // A click or a tap may begin and end within one frame, and stops the orbit too.
  const held: boolean = STATE[MOUSE_DOWN] !== 0.0 || STATE[MOUSE_PRESSED] !== 0.0 || touched || zoom !== 1.0
  const share: f64 = SIDE / side()
  courtyardCameraStep(dt, held, STATE[DRAG_X] * share, STATE[DRAG_Y] * share, zoom)
  for (let i: i32 = 0; i < WANTED.length && i < GLOWS.length; i = i + 1) {
    GLOWS[i] = dampTo(GLOWS[i], WANTED[i] * BRIGHT, GLOW_RATE, courtyardStepOf(dt))
    courtyardGlow(i, GLOWS[i])
  }
}

/**
 * The scene, from where the camera is.
 *
 * @param alpha how far the clock is into the next step, which goes unread
 */
export const courtyardRunScene = (alpha: f64): void => {
  if (STATE[READY] !== 0.0) {
    courtyardCameraEye(EYE, AT)
    courtyardDraw(EYE, AT, courtyardLens(demoWidth(), demoHeight()))
    hudCount(toF64(courtyardDrawn()), toF64(courtyardTotal()))
  }
}

/**
 * A frame: the numbers on screen, the only sprites, over the courtyard.
 *
 * @param alpha how far the clock is into the next step
 */
export const courtyardRunFrame = (alpha: f64): void => {
  demoFrame()
  const batch = new SpriteBatch(new Camera2D(demoWidth(), demoHeight()))
  hudDraw(batch)
  batch.end()
  demoFrameEnd()
}

/** Row `row` of the camera's matrix, from 0, times the point (x, y, z). */
const viewRow = (row: i32, x: f64, y: f64, z: f64): f64 =>
  row < 0 || row > 3
    ? 0.0
    : toF64(COURTYARD_VIEW[row]) * x +
      toF64(COURTYARD_VIEW[row + 4]) * y +
      toF64(COURTYARD_VIEW[row + 8]) * z +
      toF64(COURTYARD_VIEW[row + 12])

/** Where polished sphere `i` is in the picture, as `[x,y]` in pixels. */
const shownAt = (i: i32): string => {
  const at: i32 = courtyardSphere(i)
  if (at < 0 || at >= COURTYARD_X.length || at >= COURTYARD_Y.length || at >= COURTYARD_Z.length) {
    return "[-1,-1]"
  }
  const x: f64 = toF64(COURTYARD_X[at])
  const y: f64 = toF64(COURTYARD_Y[at])
  const z: f64 = toF64(COURTYARD_Z[at])
  const w: f64 = viewRow(3, x, y, z)
  if (w <= 0.0) {
    return "[-1,-1]"
  }
  const across: f64 = viewRow(0, x, y, z) / w
  const up: f64 = viewRow(1, x, y, z) / w
  return `[${Math.floor((across * 0.5 + 0.5) * demoWidth())},${Math.floor((0.5 - up * 0.5) * demoHeight())}]`
}

/**
 * The `--held` line: whether the scene was made, the frames drawn, the
 * objects drawn and how many there are, the camera's pose and the one it is
 * on its way to, the spheres chosen, how much each glows and where each is.
 *
 * @returns one line of JSON
 */
export const courtyardRunHeldLine = (): string => {
  const glows: string[] = []
  const places: string[] = []
  for (let i: i32 = 0; i < GLOWS.length; i = i + 1) {
    glows.push(`${GLOWS[i]}`)
    places.push(shownAt(i))
  }
  const pose: string = `[${COURTYARD_CAMERA[COURTYARD_YAW]},${COURTYARD_CAMERA[COURTYARD_PITCH]},${COURTYARD_CAMERA[COURTYARD_DIST]}]`
  const goal: string = `[${COURTYARD_CAMERA[COURTYARD_YAW_GOAL]},${COURTYARD_CAMERA[COURTYARD_PITCH_GOAL]},${COURTYARD_CAMERA[COURTYARD_DIST_GOAL]}]`
  return `{"ready":${STATE[READY]},"scenes":${courtyardFrames()},"drawn":${courtyardDrawn()},"total":${courtyardTotal()},"pose":${pose},"goal":${goal},"chosen":${STATE[CHOSEN]},"glows":[${glows.join(",")}],"spheres":[${places.join(",")}]}`
}
