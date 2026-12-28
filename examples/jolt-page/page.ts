// A ball and sixteen boxes dropped on a floor, simulated by Jolt. The page calls
// `start` once and `step` once a frame, then reads where everything is from
// `places`.
import {
  JOLT_NO_BODY,
  joltAwake,
  joltBall,
  joltBox,
  joltCentre,
  joltFloor,
  joltOptimize,
  joltStep,
  joltWorld,
} from "./jolt"

/**
 * The ball and its sixteen boxes. The two arrays below repeat the count as plain
 * numbers, from which the compiler can prove that no index is past their ends.
 */
const BODIES: i32 = 17

/** Where each body's centre is: x, y and z, the ball's first. */
export const places = new Float32Array(51)

/** Jolt's name for each body, in the order of `places`. */
const ids: u32[] = new Array<u32>(17)

/** Copies every body's centre out of Jolt, where the page can read it. */
const read = (): void => {
  // Module storage is not lent to C, so each centre comes through an array of
  // this call's own.
  const centre: f32[] = [0, 0, 0]
  for (let i = 0; i < BODIES; i++) {
    joltCentre(ids[i], centre, toU32(centre.length))
    for (let axis = 0; axis < 3 && axis < centre.length; axis++) {
      places[i * 3 + axis] = centre[axis]
    }
  }
}

/** Makes the world, or makes it again. False when not everything went in. */
export const start = (): boolean => {
  if (!joltWorld(64, 1024, 1024)) {
    return false
  }
  // Four rows of four boxes fall on the floor, and the ball on them, near where
  // four corners meet. It rolls along the gap and settles where the next four do.
  let whole = joltFloor(40) !== JOLT_NO_BODY
  ids[0] = joltBall(0.5, 0.2, 10, 0.1)
  whole = whole && ids[0] !== JOLT_NO_BODY
  for (let i = 0; i < 16; i++) {
    const across = toF32(i % 4) * 1.2 - 1.8
    const along = toF32(i / 4) * 1.2 - 1.8
    ids[i + 1] = joltBox(1, across, 2, along)
    whole = whole && ids[i + 1] !== JOLT_NO_BODY
  }
  joltOptimize()
  read()
  return whole
}

/** Moves the world on by a sixtieth of a second. False when Jolt could not. */
export const step = (): boolean => {
  if (!joltStep(1 / 60)) {
    return false
  }
  read()
  return true
}

/** Whether the ball still moves. */
export const rolling = (): boolean => joltAwake(ids[0])
