// smoke: skip — a check program for tests/gfx/checks/nave.js, run with its flags
//
// The nave's camera (nave-camera.ts) stepped with no GPU for six seconds
// under scripted input: a mouse drag across for a quarter second, a wheel
// step at half a second, a two-finger pinch from 0.7 to 0.9 seconds, then
// nothing to the end, so the drag's momentum decays and the idle orbit fades in.
// The script is written in seconds, never in frames, so a run at 60 frames a
// second and one at 120 see the same input. One frame at 1.2 seconds takes
// 300 ms, a hitch the camera's step clamps to NAVE_DT_MAX.
//
//   nish examples/gfx/demos/nave-motion.ts --link build/nave-motion
//   build/nave-motion --fps 60
//
// It prints one JSON line: the frames stepped, the worst share of its goal
// any frame moved the pose by against the eased bound naveEaseShare(NAVE_EASE,
// dt) allows (at most 1 when every frame eases), the most the eye moved in
// one frame, the pose at one second, and the idle fade at the end. Status 2
// answers a bad --fps.
import { argv } from "nish:process"
import {
  NAVE_CAMERA,
  NAVE_DIST,
  NAVE_DIST_GOAL,
  NAVE_EASE,
  NAVE_DT_MAX,
  NAVE_FADE,
  NAVE_PITCH,
  NAVE_PITCH_GOAL,
  NAVE_TURN,
  NAVE_YAW,
  NAVE_YAW_GOAL,
  naveCameraEye,
  naveCameraReset,
  naveCameraStep,
  naveEaseShare,
} from "./nave-camera.ts"

// The script, in seconds: the drag's span and speed in pixels a second, the
// wheel's moment and factor, the pinch's span and the scale it reaches.
const DRAG_END: f64 = 0.25
const DRAG_SPEED: f64 = 900.0
const WHEEL_AT: f64 = 0.5
const WHEEL_ZOOM: f64 = 0.8
const PINCH_FROM: f64 = 0.7
const PINCH_TO: f64 = 0.9
const PINCH_SCALE: f64 = 1.5
const HITCH_AT: f64 = 1.2
const HITCH: f64 = 0.3
const POSE_AT: f64 = 1.0
const END: f64 = 6.0
// More frames than END seconds at 1000 a second, so the count fits i32.
const MAX_FRAMES: i32 = 10000

const EYE = new Float64Array(3)
const AT = new Float64Array(3)
const WAS = new Float64Array(3)

/** The pinch's scale at `t` seconds: 1 before it, PINCH_SCALE after, straight between. */
const pinchAt = (t: f64): f64 => {
  const share: f64 = Math.min(Math.max((t - PINCH_FROM) / (PINCH_TO - PINCH_FROM), 0.0), 1.0)
  return 1.0 + (PINCH_SCALE - 1.0) * share
}

/** The share of the gap to its goal `before` to `after` closed, 0 when there was none. */
const closed = (before: f64, after: f64, goal: f64): f64 => {
  const gap: f64 = Math.abs(goal - before)
  return gap > 1e-9 ? Math.abs(after - before) / gap : 0.0
}

/**
 * Steps the camera at `fps` frames a second to END and prints its line.
 *
 * @param fps the frames a second, 1 to 1000
 */
const motion = (fps: f64): void => {
  naveCameraReset()
  const frame: f64 = 1.0 / fps
  let t: f64 = 0.0
  let frames: i32 = 0
  let worst: f64 = 0.0
  let farthest: f64 = 0.0
  let yaw1: f64 = 0.0
  let pitch1: f64 = 0.0
  let dist1: f64 = 0.0
  let posed: boolean = false
  let hitched: boolean = false
  naveCameraEye(WAS, AT)
  while (t < END && frames < MAX_FRAMES) {
    let dt: f64 = frame
    if (!hitched && t + frame > HITCH_AT) {
      dt = HITCH
      hitched = true
    }
    const held: boolean = t < DRAG_END - 1e-9
    const dx: f64 = held ? DRAG_SPEED * dt : 0.0
    let zoom: f64 = pinchAt(t) / pinchAt(t + dt)
    if (t < WHEEL_AT && t + dt >= WHEEL_AT) {
      zoom = zoom * WHEEL_ZOOM
    }
    const input: boolean = held || zoom !== 1.0
    const yaw: f64 = NAVE_CAMERA[NAVE_YAW]
    const pitch: f64 = NAVE_CAMERA[NAVE_PITCH]
    const dist: f64 = NAVE_CAMERA[NAVE_DIST]
    naveCameraStep(dt, held, dx, 0.0, zoom, input)
    // The goals are moved before the pose eases toward them, so each share
    // is read against the goal this frame set. The bound clamps the frame's
    // time itself, not through naveStepOf, so a camera that drops the clamp
    // moves past it on the hitch.
    const bound: f64 = naveEaseShare(NAVE_EASE, Math.min(Math.max(dt, 0.0), NAVE_DT_MAX))
    const share: f64 = Math.max(
      closed(yaw, NAVE_CAMERA[NAVE_YAW], NAVE_CAMERA[NAVE_YAW_GOAL]),
      Math.max(
        closed(pitch, NAVE_CAMERA[NAVE_PITCH], NAVE_CAMERA[NAVE_PITCH_GOAL]),
        closed(dist, NAVE_CAMERA[NAVE_DIST], NAVE_CAMERA[NAVE_DIST_GOAL])
      )
    )
    worst = Math.max(worst, share / bound)
    naveCameraEye(EYE, AT)
    const moved: f64 = Math.hypot(EYE[0] - WAS[0], Math.hypot(EYE[1] - WAS[1], EYE[2] - WAS[2]))
    farthest = Math.max(farthest, moved)
    WAS[0] = EYE[0]
    WAS[1] = EYE[1]
    WAS[2] = EYE[2]
    t = t + dt
    frames++
    if (!posed && t >= POSE_AT - 1e-9) {
      posed = true
      yaw1 = NAVE_CAMERA[NAVE_YAW]
      pitch1 = NAVE_CAMERA[NAVE_PITCH]
      dist1 = NAVE_CAMERA[NAVE_DIST]
    }
  }
  const fade: f64 = NAVE_CAMERA[NAVE_FADE]
  console.log(
    `{"fps":${fps},"frames":${frames},"worstShare":${worst},"farthestStep":${farthest},"turn":${NAVE_TURN},"yaw1":${yaw1},"pitch1":${pitch1},"dist1":${dist1},"fade":${fade}}`
  )
}

/**
 * Reads --fps and steps the camera.
 *
 * @returns 0, or 2 for a bad --fps
 */
export const main = (): i32 => {
  const args: string[] = argv
  let fps: f64 = 60.0
  let skip: boolean = false
  for (let i: i32 = 1; i < args.length; i++) {
    if (skip) {
      skip = false
    } else if (args[i] === "--fps") {
      const value: string = i + 1 < args.length ? args[i + 1] : ""
      const n: f64 = Number(value)
      if (!(n >= 1.0 && n <= 1000.0) || Math.floor(n) !== n) {
        console.error(`--fps wants a whole 1 to 1000, not \`${value}\``)
        return 2
      }
      fps = n
      skip = true
    }
  }
  motion(fps)
  return 0
}
