// What jolt.h promises at its limits. Each export plays one of them out and says
// whether it held.
import {
  JOLT_MOST,
  JOLT_NO_BODY,
  joltAwake,
  joltBall,
  joltBox,
  joltCentre,
  joltFloor,
  joltStep,
  joltWorld,
} from "../../examples/jolt-page/jolt"

/** Before any world there is nothing to move and nothing awake. */
export const beforeAWorld = (): boolean => !joltStep(1 / 60) && !joltAwake(0)

/** A count that is 0 or past the most is refused, whichever it is, and the world before it goes on. */
export const refusesACount = (): boolean => {
  if (!joltWorld(16, 16, 16)) {
    return false
  }
  const ball = joltBall(0.5, 0, 5, 0)
  const past: u32 = JOLT_MOST + 1
  const refused =
    !joltWorld(0, 16, 16) &&
    !joltWorld(16, 0, 16) &&
    !joltWorld(16, 16, 0) &&
    !joltWorld(past, 16, 16) &&
    !joltWorld(16, past, 16) &&
    !joltWorld(16, 16, past)
  return refused && joltStep(1 / 60) && joltAwake(ball)
}

/** Whether a ball, a box and a floor this far across are all refused. */
const refusesAcross = (size: f32): boolean =>
  joltBall(size / 2, 0, 5, 0) === JOLT_NO_BODY &&
  joltBox(size, 0, 5, 0) === JOLT_NO_BODY &&
  joltFloor(size) === JOLT_NO_BODY

/** The smallest and the largest go in, and what is just past them or is no size does not. */
export const refusesASize = (): boolean => {
  if (!joltWorld(16, 16, 16)) {
    return false
  }
  return (
    refusesAcross(0 / 0) &&
    refusesAcross(1 / 0) &&
    refusesAcross(-1 / 0) &&
    refusesAcross(0) &&
    refusesAcross(-1) &&
    refusesAcross(0.099) &&
    refusesAcross(2001) &&
    joltBox(0.1, 0, 5, 0) !== JOLT_NO_BODY &&
    joltFloor(2000) !== JOLT_NO_BODY
  )
}

/** Whether a ball and a box are refused with `far` in the place of x, of y and of z. */
const refusesFar = (far: f32): boolean =>
  joltBall(0.5, far, 0, 0) === JOLT_NO_BODY &&
  joltBall(0.5, 0, far, 0) === JOLT_NO_BODY &&
  joltBall(0.5, 0, 0, far) === JOLT_NO_BODY &&
  joltBox(1, far, 0, 0) === JOLT_NO_BODY &&
  joltBox(1, 0, far, 0) === JOLT_NO_BODY &&
  joltBox(1, 0, 0, far) === JOLT_NO_BODY

/** The farthest corner is a place, and what is just past it either way is not. */
export const refusesAPlace = (): boolean => {
  if (!joltWorld(16, 16, 16)) {
    return false
  }
  return (
    refusesFar(0 / 0) &&
    refusesFar(1 / 0) &&
    refusesFar(-1 / 0) &&
    refusesFar(5001) &&
    refusesFar(-5001) &&
    joltBall(0.5, 5000, -5000, 5000) !== JOLT_NO_BODY
  )
}

/** How high a body's centre is. */
const height = (id: u32): f32 => {
  const centre: f32[] = [0, 0, 0]
  joltCentre(id, centre, toU32(centre.length))
  return centre.length > 1 ? centre[1] : 0
}

/** A refused step leaves a falling ball where it was, and the longest one moves it down. */
export const refusesAStep = (): boolean => {
  if (!joltWorld(16, 16, 16)) {
    return false
  }
  const ball = joltBall(0.5, 0, 5, 0)
  return (
    !joltStep(0 / 0) &&
    !joltStep(1 / 0) &&
    !joltStep(0) &&
    !joltStep(-1) &&
    !joltStep(1.01) &&
    height(ball) === 5 &&
    joltStep(1) &&
    height(ball) < 5
  )
}

/** A world for two bodies takes two, and says that the third did not go in. */
export const saysWhenFull = (): boolean =>
  joltWorld(2, 16, 16) &&
  joltFloor(40) !== JOLT_NO_BODY &&
  joltBall(0.5, 0, 5, 0) !== JOLT_NO_BODY &&
  joltBox(1, 3, 5, 0) === JOLT_NO_BODY &&
  !joltAwake(JOLT_NO_BODY)

/** Puts a floor and `count` boxes just above it, and moves on for a second. False when any of it fails. */
const drop = (count: i32): boolean => {
  if (joltFloor(400) === JOLT_NO_BODY) {
    return false
  }
  for (let i = 0; i < count; i++) {
    if (joltBox(1, toF32(i % 64) * 2, 1, toF32(i / 64) * 2) === JOLT_NO_BODY) {
      return false
    }
  }
  for (let i = 0; i < 60; i++) {
    if (!joltStep(1 / 60)) {
      return false
    }
  }
  return true
}

/** A world made for one contact says so when a hundred boxes land. */
export const saysWhenTooManyTouch = (): boolean => joltWorld(128, 128, 1) && !drop(100)

/** Makes the largest world, and drops four thousand boxes on its floor. */
const fillsTheLargest = (): boolean => joltWorld(JOLT_MOST, JOLT_MOST, JOLT_MOST) && drop(4000)

/** The largest world holds four thousand boxes, and can be made again. */
export const runsTheLargest = (): boolean => fillsTheLargest() && fillsTheLargest()
