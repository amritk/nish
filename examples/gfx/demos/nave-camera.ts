// The nave's camera (WP101 S6): an orbit about a point in the nave, moved
// by goals and eased toward them by the frame's measured time, so a frame
// at 120 Hz moves it half as far as one at 60 Hz and both arrive at the
// same pose. Nothing here reads input or draws: nave-run.ts feeds it a
// frame's drag, zoom and time, and nave-motion.ts steps it alone to check
// that the motion is smooth at any rate.
//
// A drag turns the goals' yaw and pitch by the pixels it moved. Its speed,
// smoothed, carries on after release and decays, so a flick keeps turning.
// A zoom multiplies the distance's goal. With no input for IDLE_SECONDS an
// orbit of its own fades in and turns the yaw's goal, and input fades it
// out again: the fade itself is eased, so it never jumps. Every ease is
// `1 - exp(-k dt)` of the gap with dt clamped to NAVE_DT_MAX, so a hitch of
// a frame moves the camera as one frame of NAVE_DT_MAX does.
//
// The eye stays inside the nave: the orbit's sideways offset goes through
// a tanh into SIDE, and the pitch's goal is held where the eye stays below
// the vault and above the floor.
//
// smoke: skip the module has no main; nave.ts links it, and tests/gfx.js runs that

/** The rate the yaw, pitch and distance close their gap to their goals, a second. */
export const NAVE_EASE: f64 = 9.0
/** The longest frame the camera steps by, in seconds, however long the frame took. */
export const NAVE_DT_MAX: f64 = 1.0 / 20.0
/** The radians a dragged pixel turns the yaw and pitch. */
export const NAVE_TURN: f64 = 0.006
/** The nearest the eye comes to the point it looks at. */
export const NAVE_NEAR: f64 = 2.0
/** The farthest the eye goes from the point it looks at. */
export const NAVE_FAR: f64 = 12.0

/** The camera's state; the NAVE_ indexes below name each float. */
export const NAVE_CAMERA = new Float64Array(16)
/** The yaw, in radians: 0 looks down the nave toward -z. */
export const NAVE_YAW: i32 = 0
/** The pitch, in radians: above 0 looks down from above. */
export const NAVE_PITCH: i32 = 1
/** The distance from the point it looks at. */
export const NAVE_DIST: i32 = 2
/** The yaw's goal. */
export const NAVE_YAW_GOAL: i32 = 3
/** The pitch's goal. */
export const NAVE_PITCH_GOAL: i32 = 4
/** The distance's goal. */
export const NAVE_DIST_GOAL: i32 = 5
/** The yaw's speed a drag left, in radians a second. */
export const NAVE_YAW_SPEED: i32 = 6
/** The pitch's speed a drag left, in radians a second. */
export const NAVE_PITCH_SPEED: i32 = 7
/** The seconds since the last input. */
export const NAVE_QUIET: i32 = 8
/** The idle orbit's fade, 0 to 1. */
export const NAVE_FADE: i32 = 9

// The seconds with no input before the idle orbit fades in.
const IDLE_SECONDS: f64 = 3.0
// The rate the idle orbit's fade closes its gap, a second.
const FADE_RATE: f64 = 1.2
// The idle orbit's speed, in radians a second, at full fade.
const ORBIT: f64 = 0.12
// The rate a drag's speed decays after release, a second.
const COAST: f64 = 2.5
// The rate the speed estimate follows a drag, a second.
const FOLLOW: f64 = 18.0
// The fastest speed a drag leaves, in radians a second.
const SPIN_MAX: f64 = 4.0
// The point the eye looks at.
const AT_Y: f64 = 3.2
// The most the eye moves off the nave's middle, sideways.
const SIDE: f64 = 2.3
// The lowest and highest the eye goes.
const LOW: f64 = 0.6
const HIGH: f64 = 7.4

/** `x` within `lo` and `hi`. */
const clamp = (x: f64, lo: f64, hi: f64): f64 => Math.min(Math.max(x, lo), hi)

/** The share of its gap an ease at `rate` closes over `dt` seconds. */
export const naveEaseShare = (rate: f64, dt: f64): f64 => 1.0 - Math.exp(-rate * dt)

/** The step the camera takes for a frame of `seconds`: at least 0, at most NAVE_DT_MAX. */
export const naveStepOf = (seconds: f64): f64 => clamp(seconds, 0.0, NAVE_DT_MAX)

/** Puts the camera at its first pose, at rest, with no idle orbit. */
export const naveCameraReset = (): void => {
  for (let i: i32 = 0; i < NAVE_CAMERA.length; i++) {
    NAVE_CAMERA[i] = 0.0
  }
  NAVE_CAMERA[NAVE_YAW] = 2.55
  NAVE_CAMERA[NAVE_PITCH] = 0.12
  NAVE_CAMERA[NAVE_DIST] = 9.0
  NAVE_CAMERA[NAVE_YAW_GOAL] = NAVE_CAMERA[NAVE_YAW]
  NAVE_CAMERA[NAVE_PITCH_GOAL] = NAVE_CAMERA[NAVE_PITCH]
  NAVE_CAMERA[NAVE_DIST_GOAL] = NAVE_CAMERA[NAVE_DIST]
}

/** The arcsine of `x`, for x in -1 to 1. */
const asin = (x: f64): f64 => Math.atan2(x, Math.sqrt(Math.max(1.0 - x * x, 0.0)))

/** The hyperbolic tangent of `x`: x near 0, and toward 1 or -1 far from it. */
const tanh = (x: f64): f64 => {
  const e: f64 = Math.exp(-2.0 * Math.abs(x))
  return (Math.sign(x) * (1.0 - e)) / (1.0 + e)
}

/** The pitch's goal held where an eye `dist` from the point stays above LOW and below HIGH. */
const pitchHeld = (pitch: f64, dist: f64): f64 => {
  const d: f64 = Math.max(dist, NAVE_NEAR)
  const lo: f64 = -asin(Math.min((AT_Y - LOW) / d, 0.95))
  const hi: f64 = asin(Math.min((HIGH - AT_Y) / d, 0.95))
  return clamp(pitch, lo, hi)
}

/**
 * Steps the camera by one frame.
 *
 * @param seconds the frame's measured time; clamped by naveStepOf
 * @param held whether a drag is down this frame
 * @param dx the pixels the drag moved across this frame, right positive
 * @param dy the pixels it moved down
 * @param zoom what the distance's goal is multiplied by: above 1 backs away
 * @param input whether any input came this frame, which holds the idle orbit off
 */
export const naveCameraStep = (
  seconds: f64,
  held: boolean,
  dx: f64,
  dy: f64,
  zoom: f64,
  input: boolean
): void => {
  const dt: f64 = naveStepOf(seconds)
  if (input || held) {
    NAVE_CAMERA[NAVE_QUIET] = 0.0
  } else {
    NAVE_CAMERA[NAVE_QUIET] = NAVE_CAMERA[NAVE_QUIET] + dt
  }
  const turnX: f64 = -dx * NAVE_TURN
  const turnY: f64 = dy * NAVE_TURN
  if (held) {
    NAVE_CAMERA[NAVE_YAW_GOAL] = NAVE_CAMERA[NAVE_YAW_GOAL] + turnX
    NAVE_CAMERA[NAVE_PITCH_GOAL] = NAVE_CAMERA[NAVE_PITCH_GOAL] + turnY
    if (dt > 0.0) {
      const follow: f64 = naveEaseShare(FOLLOW, dt)
      const sx: f64 = clamp(turnX / dt, -SPIN_MAX, SPIN_MAX)
      const sy: f64 = clamp(turnY / dt, -SPIN_MAX, SPIN_MAX)
      NAVE_CAMERA[NAVE_YAW_SPEED] = NAVE_CAMERA[NAVE_YAW_SPEED] + (sx - NAVE_CAMERA[NAVE_YAW_SPEED]) * follow
      NAVE_CAMERA[NAVE_PITCH_SPEED] =
        NAVE_CAMERA[NAVE_PITCH_SPEED] + (sy - NAVE_CAMERA[NAVE_PITCH_SPEED]) * follow
    }
  } else {
    // The coast: the speed decays as exp(-COAST t), so the goal moves by its
    // integral over the step, whatever the step's length.
    const kept: f64 = Math.exp(-COAST * dt)
    const moved: f64 = (1.0 - kept) / COAST
    NAVE_CAMERA[NAVE_YAW_GOAL] = NAVE_CAMERA[NAVE_YAW_GOAL] + NAVE_CAMERA[NAVE_YAW_SPEED] * moved
    NAVE_CAMERA[NAVE_PITCH_GOAL] = NAVE_CAMERA[NAVE_PITCH_GOAL] + NAVE_CAMERA[NAVE_PITCH_SPEED] * moved
    NAVE_CAMERA[NAVE_YAW_SPEED] = NAVE_CAMERA[NAVE_YAW_SPEED] * kept
    NAVE_CAMERA[NAVE_PITCH_SPEED] = NAVE_CAMERA[NAVE_PITCH_SPEED] * kept
  }
  if (zoom > 0.0) {
    NAVE_CAMERA[NAVE_DIST_GOAL] = clamp(NAVE_CAMERA[NAVE_DIST_GOAL] * zoom, NAVE_NEAR, NAVE_FAR)
  }
  const toward: f64 = NAVE_CAMERA[NAVE_QUIET] > IDLE_SECONDS ? 1.0 : 0.0
  NAVE_CAMERA[NAVE_FADE] =
    NAVE_CAMERA[NAVE_FADE] + (toward - NAVE_CAMERA[NAVE_FADE]) * naveEaseShare(FADE_RATE, dt)
  NAVE_CAMERA[NAVE_YAW_GOAL] = NAVE_CAMERA[NAVE_YAW_GOAL] + ORBIT * NAVE_CAMERA[NAVE_FADE] * dt
  const held2: f64 = pitchHeld(NAVE_CAMERA[NAVE_PITCH_GOAL], NAVE_CAMERA[NAVE_DIST_GOAL])
  if (held2 !== NAVE_CAMERA[NAVE_PITCH_GOAL]) {
    NAVE_CAMERA[NAVE_PITCH_GOAL] = held2
    NAVE_CAMERA[NAVE_PITCH_SPEED] = 0.0
  }
  const share: f64 = naveEaseShare(NAVE_EASE, dt)
  NAVE_CAMERA[NAVE_YAW] = NAVE_CAMERA[NAVE_YAW] + (NAVE_CAMERA[NAVE_YAW_GOAL] - NAVE_CAMERA[NAVE_YAW]) * share
  NAVE_CAMERA[NAVE_PITCH] =
    NAVE_CAMERA[NAVE_PITCH] + (NAVE_CAMERA[NAVE_PITCH_GOAL] - NAVE_CAMERA[NAVE_PITCH]) * share
  NAVE_CAMERA[NAVE_DIST] =
    NAVE_CAMERA[NAVE_DIST] + (NAVE_CAMERA[NAVE_DIST_GOAL] - NAVE_CAMERA[NAVE_DIST]) * share
}

/**
 * Writes the eye and the point it looks at for the camera's pose.
 *
 * @param eye the eye's x, y and z, written at 0, 1 and 2
 * @param at the point it looks at, written at 0, 1 and 2
 */
export const naveCameraEye = (eye: Float64Array, at: Float64Array): void => {
  if (eye.length < 3 || at.length < 3) {
    return
  }
  const flat: f64 = NAVE_CAMERA[NAVE_DIST] * Math.cos(NAVE_CAMERA[NAVE_PITCH])
  const side: f64 = flat * Math.sin(NAVE_CAMERA[NAVE_YAW])
  at[0] = 0.0
  at[1] = AT_Y
  at[2] = 0.0
  eye[0] = SIDE * tanh(side / SIDE)
  eye[1] = clamp(AT_Y + NAVE_CAMERA[NAVE_DIST] * Math.sin(NAVE_CAMERA[NAVE_PITCH]), LOW, HIGH)
  eye[2] = flat * Math.cos(NAVE_CAMERA[NAVE_YAW])
}
