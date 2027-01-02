// examples/gfx/demos/ballpark-run.ts: the ballpark's run (WP117 S5), which
// ballpark.ts starts in a window and web/ballpark.ts in a page: its input, its
// clock and the numbers on screen. ballpark-game.ts has the ball.
//
// A click, a tap and the space key all do one thing, wherever they land, so
// there is nothing to drag and the press itself hits the ball. A touch screen
// may give a finger as the mouse too: the second of the two finds the ball
// already flying, and does nothing.
// smoke: skip the module has no main; ballpark.ts links it, and tests/gfx.js runs that
import { GFX_EVENT_TOUCH, GfxInput, gfxPushInput, gfxReadInput } from "nish/gfx/input"
import { Camera2D, SpriteBatch } from "nish/gfx/sprite"
import {
  ACTION_PRESS,
  ACTION_RELEASE,
  EVENT_KEY,
  EVENT_MOUSE,
  KEY_SPACE,
  MOUSE_LEFT,
  TermEvent,
} from "nish/term"
import { split } from "nish/text"
import {
  ballparkGameDraw,
  ballparkGameHeld,
  ballparkGameSetup,
  ballparkGameSound,
  ballparkGameStep,
  ballparkHit,
} from "./ballpark-game.ts"
import { demoFrame, demoFrameEnd, demoHeight, demoInput, demoTime, demoWidth } from "./harness.ts"
import { hudDraw, hudInput } from "./hud.ts"

/** The step a frame takes under --time and --play, whatever it measured. */
const STEP: f64 = 1.0 / 60.0

const STATE = new Float64Array(3)
/** The seconds since the start, which the camera swings by. */
const CLOCK: i32 = 0
/** The seconds every frame is read as taking, for tests; 0 measures them. */
const FRAME_TIME: i32 = 1
/** The frames updated. */
const STEPS: i32 = 2

/** What --play can press: the left button, a finger, or the space key. */
const PLAY_CLICK: f64 = 0.0
const PLAY_TAP: f64 = 1.0
const PLAY_SPACE: f64 = 2.0
/** --play's events, each a frame and what is pressed in it. */
const PLAY = new Float64Array(80)
/** [0] how many of PLAY's numbers were given. */
const PLAYED = new Int32Array(1)

/** Makes the ballpark and starts its clock, before the first frame. */
export const ballparkRunSetup = (): void => {
  STATE[CLOCK] = 0.0
  STATE[STEPS] = 0.0
  ballparkGameSetup()
}

/**
 * Reads every frame as taking `ms` (`--frame-ms`), whatever it measured.
 *
 * @param ms the frame's time in milliseconds, more than 0 up to 100
 * @returns false, and nothing set, when it is out of range
 */
export const ballparkRunFrameMs = (ms: f64): boolean => {
  if (!(ms > 0.0 && ms <= 100.0)) {
    return false
  }
  STATE[FRAME_TIME] = ms / 1000.0
  return true
}

/**
 * Takes the presses `--play` makes as the frames go by.
 *
 * @param text pairs of numbers with commas between all of them: the frame,
 * from 1, and what is pressed and let go in it, 0 the left button, 1 a finger
 * and 2 the space key
 * @returns false, and nothing taken, when it is not whole pairs of numbers,
 * one is no such frame or kind, or there are more than 40
 */
export const ballparkRunPlay = (text: string): boolean => {
  const parts = split(text, ",")
  if (parts.length % 2 !== 0 || parts.length > PLAY.length) {
    return false
  }
  for (let i: i32 = 0; i < parts.length && i < PLAY.length; i = i + 1) {
    const part: string = parts[i]
    // `Number` reads nothing and blanks as 0, so a number begins with a digit.
    const first: i32 = part.length > 0 ? part.charCodeAt(0) : 0
    const value: f64 = Number(part)
    if (first < 48 || first > 57 || !(value <= 100000.0 && value === Math.floor(value))) {
      return false
    }
    if (i % 2 === 0 ? value < 1.0 : value > PLAY_SPACE) {
      return false
    }
    PLAY[i] = value
  }
  PLAYED[0] = parts.length
  return true
}

/** Presses `key` of `type` at `x`, `y` and lets go of it. */
const tap = (type: i32, key: i32, x: i32, y: i32): void => {
  gfxPushInput(type, key, 0, 0, ACTION_PRESS, x, y)
  gfxPushInput(type, key, 0, 0, ACTION_RELEASE, x, y)
}

/** Presses what `kind` names and lets go of it, in the middle of the picture. */
const press = (kind: f64): void => {
  const x: i32 = toI32(demoWidth() * 0.5)
  const y: i32 = toI32(demoHeight() * 0.5)
  if (kind === PLAY_CLICK) {
    tap(EVENT_MOUSE, MOUSE_LEFT, x, y)
  } else if (kind === PLAY_TAP) {
    tap(GFX_EVENT_TOUCH, 1, x, y)
  } else {
    tap(EVENT_KEY, KEY_SPACE, 0, 0)
  }
}

/** Presses what --play has for this frame. */
const play = (): void => {
  for (let n: i32 = 0; n < 40; n = n + 1) {
    const i: i32 = n * 2
    if (i < PLAYED[0] && i + 1 < PLAY.length && PLAY[i] === STATE[STEPS]) {
      press(PLAY[i + 1])
    }
  }
}

/** Whether `e` is the space key or the left button going down; a key held down repeats, and a repeat is not that. */
const hits = (e: TermEvent): boolean => {
  const isSpace: boolean = e.type === EVENT_KEY && e.key === KEY_SPACE
  const isClick: boolean = e.type === EVENT_MOUSE && e.button === MOUSE_LEFT
  return e.action === ACTION_PRESS && (isSpace || isClick)
}

/** Whether this frame's input has a click, a tap or the space key in it. */
const pressed = (input: GfxInput): boolean => {
  const isTapped: boolean = input.touches.some((touch) => touch.pressed)
  return isTapped || input.step.events.some(hits)
}

/** This frame's time in seconds: --frame-ms's, the fixed step's, or what was measured. */
const stepNow = (seconds: f64): f64 => {
  if (STATE[FRAME_TIME] > 0.0) {
    return STATE[FRAME_TIME]
  }
  return demoTime() >= 0.0 || PLAYED[0] > 0 ? STEP : seconds
}

/**
 * A frame's update: the input, and the ball moved on.
 *
 * @param seconds the frame's measured time
 */
export const ballparkRunUpdate = (seconds: f64): void => {
  STATE[STEPS] = STATE[STEPS] + 1.0
  if (PLAYED[0] > 0) {
    play()
  }
  const input = gfxReadInput()
  demoInput(input)
  hudInput(input)
  if (pressed(input)) {
    ballparkHit()
  }
  const dt: f64 = stepNow(seconds)
  STATE[CLOCK] = STATE[CLOCK] + dt
  ballparkGameStep(dt)
}

/**
 * The scene, from where the camera is. Under --time the camera stands still,
 * and only the ball moves.
 *
 * @param alpha how far the clock is into the next step, which goes unread
 */
export const ballparkRunScene = (alpha: f64): void => {
  const fixed: f64 = demoTime()
  ballparkGameDraw(fixed >= 0.0 ? fixed : STATE[CLOCK], demoWidth(), demoHeight())
}

/**
 * A frame: the numbers on screen, the only sprites, over the ballpark.
 *
 * @param alpha how far the clock is into the next step
 */
export const ballparkRunFrame = (alpha: f64): void => {
  demoFrame()
  const batch = new SpriteBatch(new Camera2D(demoWidth(), demoHeight()))
  hudDraw(batch)
  batch.end()
  demoFrameEnd()
}

/**
 * The `--held` line: the game's fields and the frames drawn.
 *
 * @returns one line of JSON
 */
export const ballparkRunHeldLine = (): string => ballparkGameHeld()

/**
 * Whether the picture can be trusted.
 *
 * @returns false when the scene was not made, or a home run is not on the board
 */
export const ballparkRunSound = (): boolean => ballparkGameSound()
