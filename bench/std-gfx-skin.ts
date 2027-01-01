// What a crowd's poses cost a program: `n` frames of 18 characters of 17 joints
// each on a skeleton of its own. A frame swings two poses, a slow one and a quick
// one, mixes them by a different amount for each character, writes every
// character's joints into the block a shader reads, and asks each one where its
// last hand is, as a program that puts a sword in it does. Nothing is drawn. It
// prints a sum (mod 2^32) over the hands and the joints of each frame.
import {
  GFX_POSE_FLOATS,
  GFX_SKIN_JOINTS,
  GFX_SKIN_JOINT_FLOATS,
  gfxPoseMix,
  gfxSkeleton,
  gfxSkinJoint,
  gfxSkinPose,
} from "nish/gfx/skin"
import { quatFromAxis } from "nish/gfx/quat"
import { wrappingAdd } from "nish:unsafe"

const CHARACTERS: i32 = 18
const JOINTS: i32 = 17

// Hips, a spine of three, a head, two arms of three and two legs of three.
const PARENTS = new Int32Array(JOINTS)
const IDS = new Int32Array(CHARACTERS)
const REST = new Float32Array(170) // JOINTS * GFX_POSE_FLOATS
const SLOW = new Float32Array(170)
const QUICK = new Float32Array(170)
const POSE = new Float32Array(170)
const HAND = new Float32Array(16)

// Every limb hangs from the joint before it, and starts at the hips (0) or the
// chest (3).
const parentOf = (j: i32): i32 => {
  if (j === 5 || j === 8) {
    return 3
  }
  if (j === 11 || j === 14) {
    return 0
  }
  return j - 1
}

// A joint a third of a unit from its parent, turned by `angle`.
const placeJoint = (pose: Float32Array, j: i32, angle: f32): void => {
  if (j < 0 || j >= JOINTS) {
    return
  }
  const at: i32 = j * GFX_POSE_FLOATS
  if (at > toI32(pose.length) - 10) {
    return
  }
  pose[at] = j === 0 ? 0.0 : 0.125
  pose[at + 1] = j < 5 ? 0.375 : -0.375
  pose[at + 2] = 0.0
  quatFromAxis(pose, at + 3, 1.0, toF32(j & 1), 0.25, angle)
  pose[at + 7] = 1.0
  pose[at + 8] = 1.0
  pose[at + 9] = 1.0
}

const placeAll = (pose: Float32Array, swing: f32): void => {
  for (let j: i32 = 0; j < JOINTS; j++) {
    placeJoint(pose, j, swing * toF32((j % 5) - 2))
  }
}

export const main = (): i32 => {
  const n: i32 = 2000 // bench:n
  for (let j: i32 = 0; j < JOINTS; j++) {
    PARENTS[j] = parentOf(j)
  }
  placeAll(REST, 0.0)
  for (let c: i32 = 0; c < CHARACTERS; c++) {
    IDS[c] = gfxSkeleton(PARENTS, REST)
    if (IDS[c] !== c) {
      return 1
    }
  }
  let check: i32 = 0
  for (let frame: i32 = 0; frame < n; frame++) {
    const phase = toF64(frame & 255) * 0.0245436926061702597
    placeAll(SLOW, toF32(Math.sin(phase) * 0.25))
    placeAll(QUICK, toF32(Math.sin(phase * 3.0) * 0.5))
    for (let c: i32 = 0; c < CHARACTERS; c++) {
      gfxPoseMix(POSE, SLOW, QUICK, toF32(c) * 0.0625)
      const first: i32 = c * JOINTS
      if (!gfxSkinPose(IDS[c], POSE, 0, first) || !gfxSkinJoint(HAND, IDS[c], JOINTS - 1, first)) {
        return 1
      }
      check = wrappingAdd(check, toI32((HAND[12] + HAND[13] + HAND[14]) * 1024.0))
      check = wrappingAdd(check, toI32(GFX_SKIN_JOINTS[first * GFX_SKIN_JOINT_FLOATS + 3] * 1024.0))
    }
  }
  console.log(`${check}`)
  return 0
}
