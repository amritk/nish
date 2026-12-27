// examples/gfx/demos/courtyard-camera.ts: the courtyard's camera (WP113 S7),
// with no graphics in it. It looks at one point from a yaw, a pitch and a
// distance. A drag, the wheel or a pinch moves where the camera is wanted,
// and `dampTo` brings the camera there, by the same path at 30 frames a second
// as at 60. A frame longer than LONGEST moves it as LONGEST would. Left alone
// for a moment, it goes slowly round by itself.
// smoke: skip the module has no main; courtyard.ts links it, and tests/gfx.js runs that
import { dampTo } from "nish/gfx/ease"

/** The slot of the camera's yaw in COURTYARD_CAMERA, in radians: 0 looks from the front. */
export const COURTYARD_YAW: i32 = 0
/** The slot of its pitch, in radians: how far above the point it looks down from. */
export const COURTYARD_PITCH: i32 = 1
/** The slot of its distance from the point, in metres. */
export const COURTYARD_DIST: i32 = 2
/** The slot of the yaw it is on its way to. */
export const COURTYARD_YAW_GOAL: i32 = 3
/** The slot of the pitch it is on its way to. */
export const COURTYARD_PITCH_GOAL: i32 = 4
/** The slot of the distance it is on its way to. */
export const COURTYARD_DIST_GOAL: i32 = 5
/** The slot of the seconds since anyone last moved it. */
export const COURTYARD_QUIET: i32 = 6
/** The slot of how much of its own slow turn it is making, from 0 to 1. */
export const COURTYARD_DRIFT: i32 = 7

/** The camera's numbers, at the slots named above. */
export const COURTYARD_CAMERA = new Float64Array(8)

/** The nearest the camera comes to the point and the farthest it goes, inside the columns. */
export const COURTYARD_NEAR: f64 = 6.0
/** The farthest the camera goes. */
export const COURTYARD_FAR: f64 = 12.0

const START_YAW: f64 = -0.62
const START_PITCH: f64 = 0.17
const START_DIST: f64 = 10.5
/** How high the point it looks at is. */
const AT_Y: f64 = 1.7
/** The lowest pitch, which keeps the eye above the blocks at every distance. */
const LOWEST: f64 = 0.1
/** The highest pitch, short of straight down. */
const HIGHEST: f64 = 0.95
/** Radians a pixel of a drag turns by. */
const TURN: f64 = 0.006
/** How quickly the camera follows where it is wanted, a second. */
const FOLLOW: f64 = 9.0
/** The seconds it is left alone before it turns by itself, and how fast, in radians a second. */
const IDLE: f64 = 3.0
const ORBIT: f64 = 0.09
const DRIFT_RATE: f64 = 1.5
/** The longest step taken at once: a page that was hidden does not jump. */
const LONGEST: f64 = 0.05

const clamp = (x: f64, lo: f64, hi: f64): f64 => Math.min(Math.max(x, lo), hi)

/** Puts the camera at its first pose, at rest and turning by itself. */
export const courtyardCameraReset = (): void => {
  COURTYARD_CAMERA[COURTYARD_YAW] = START_YAW
  COURTYARD_CAMERA[COURTYARD_PITCH] = START_PITCH
  COURTYARD_CAMERA[COURTYARD_DIST] = START_DIST
  COURTYARD_CAMERA[COURTYARD_YAW_GOAL] = START_YAW
  COURTYARD_CAMERA[COURTYARD_PITCH_GOAL] = START_PITCH
  COURTYARD_CAMERA[COURTYARD_DIST_GOAL] = START_DIST
  COURTYARD_CAMERA[COURTYARD_QUIET] = IDLE + 1.0
  COURTYARD_CAMERA[COURTYARD_DRIFT] = 0.0
}

/**
 * The step the camera takes for a frame of `seconds`.
 *
 * @param seconds the frame's measured time
 * @returns `seconds`, held from 0 to the longest step
 */
export const courtyardStepOf = (seconds: f64): f64 => clamp(seconds, 0.0, LONGEST)

/**
 * Moves the camera by one frame.
 *
 * @param seconds the frame's measured time
 * @param held whether the button or a finger was down in this frame, or the frame's zoom is not 1
 * @param dx the pixels a drag moved across this frame, right positive
 * @param dy the pixels it moved down
 * @param zoom what the distance is multiplied by: above 1 backs away
 */
export const courtyardCameraStep = (seconds: f64, held: boolean, dx: f64, dy: f64, zoom: f64): void => {
  const dt: f64 = courtyardStepOf(seconds)
  const quiet: f64 = held ? 0.0 : COURTYARD_CAMERA[COURTYARD_QUIET] + dt
  COURTYARD_CAMERA[COURTYARD_QUIET] = quiet
  const drift: f64 = held
    ? 0.0
    : dampTo(COURTYARD_CAMERA[COURTYARD_DRIFT], quiet > IDLE ? 1.0 : 0.0, DRIFT_RATE, dt)
  COURTYARD_CAMERA[COURTYARD_DRIFT] = drift
  const yaw: f64 = COURTYARD_CAMERA[COURTYARD_YAW_GOAL] - dx * TURN + ORBIT * drift * dt
  const pitch: f64 = clamp(COURTYARD_CAMERA[COURTYARD_PITCH_GOAL] + dy * TURN, LOWEST, HIGHEST)
  const dist: f64 = clamp(COURTYARD_CAMERA[COURTYARD_DIST_GOAL] * zoom, COURTYARD_NEAR, COURTYARD_FAR)
  COURTYARD_CAMERA[COURTYARD_YAW_GOAL] = yaw
  COURTYARD_CAMERA[COURTYARD_PITCH_GOAL] = pitch
  COURTYARD_CAMERA[COURTYARD_DIST_GOAL] = dist
  COURTYARD_CAMERA[COURTYARD_YAW] = dampTo(COURTYARD_CAMERA[COURTYARD_YAW], yaw, FOLLOW, dt)
  COURTYARD_CAMERA[COURTYARD_PITCH] = dampTo(COURTYARD_CAMERA[COURTYARD_PITCH], pitch, FOLLOW, dt)
  COURTYARD_CAMERA[COURTYARD_DIST] = dampTo(COURTYARD_CAMERA[COURTYARD_DIST], dist, FOLLOW, dt)
}

/**
 * Where the camera is and what it looks at.
 *
 * @param eye the eye's x, y and z, written at 0, 1 and 2
 * @param at the point's x, y and z, written the same way
 */
export const courtyardCameraEye = (eye: Float64Array, at: Float64Array): void => {
  if (eye.length < 3 || at.length < 3) {
    return
  }
  const dist: f64 = COURTYARD_CAMERA[COURTYARD_DIST]
  const flat: f64 = dist * Math.cos(COURTYARD_CAMERA[COURTYARD_PITCH])
  at[0] = 0.0
  at[1] = AT_Y
  at[2] = 0.0
  eye[0] = flat * Math.sin(COURTYARD_CAMERA[COURTYARD_YAW])
  eye[1] = AT_Y + dist * Math.sin(COURTYARD_CAMERA[COURTYARD_PITCH])
  eye[2] = flat * Math.cos(COURTYARD_CAMERA[COURTYARD_YAW])
}

/**
 * How much the camera sees from the bottom of the picture to the top.
 *
 * @param width the picture's width in pixels
 * @param height its height
 * @returns the angle in radians: wider in a window taller than it is wide, up to 1.9
 */
export const courtyardLens = (width: f64, height: f64): f64 => {
  const tall: f64 = height / Math.max(width, 1.0)
  return clamp(2.0 * Math.atan2(0.44 * Math.max(tall, 1.0), 1.0), 0.8, 1.9)
}
