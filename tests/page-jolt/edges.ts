// What jolt.h promises at its limits. Each export plays one of them out and says
// whether it held.
import {
  JOLT_MOST,
  JOLT_NO_BODY,
  joltAwake,
  joltBall,
  joltBox,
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
