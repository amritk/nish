// The refusals of nish/gfx/skin (WP114 S3), without a device: what
// tests/gfx/checks/skin.js reads. It poses into module storage alone, so it
// runs wherever a native program does. Every line is one rule: what the calls
// the rule allows answered, then what each call it refuses did. A pose's answer
// is two digits, whether it answered true and whether the frame was still ready
// after it. A carried joint's is one, 1 for true and 0 for false with the
// matrix left alone. The program prints and compares nothing.
import {
  GFX_PASS_SKELETON_JOINTS_AT,
  GFX_PASS_SKELETONS_AT,
  GFX_PASS_SKIN_JOINTS_AT,
  GFX_PASS_STATE,
  gfxPassBeginFrame,
  gfxPassReset,
  gfxPassesReady,
} from "nish/gfx/pass"
import {
  GFX_MAX_JOINTS,
  GFX_MAX_SKELETONS,
  gfxPoseMix,
  gfxSkeleton,
  gfxSkinJoint,
  gfxSkinPose,
} from "nish/gfx/skin"

const MARKED: f32 = 7.0
const INT_MAX: i32 = 2147483647

// An array of `floats` floats that are all 0, and none for a length below 0.
const zeros = (floats: i32): Float32Array => {
  if (floats >= 0) {
    return new Float32Array(floats)
  }
  return new Float32Array(0)
}

const put = (floats: Float32Array, at: i32, value: f32): void => {
  if (at >= 0 && at < toI32(floats.length)) {
    floats[at] = value
  }
}

const read = (floats: Float32Array, at: i32): f32 => {
  if (at >= 0 && at < toI32(floats.length)) {
    return floats[at]
  }
  return toF32(-1)
}

// `joints` joints at (1, 0, 0) of their parents, unturned and of size 1.
const poseOf = (joints: i32): Float32Array => {
  if (joints < 0 || joints > 2000) {
    return zeros(0)
  }
  const pose = zeros(joints * 10)
  for (let p: i32 = 0; p < toI32(pose.length) - 9; p += 10) {
    put(pose, p, toF32(1))
    put(pose, p + 6, toF32(1))
    put(pose, p + 7, toF32(1))
    put(pose, p + 8, toF32(1))
    put(pose, p + 9, toF32(1))
  }
  return pose
}

// `joints` joints, each the child of the one before it.
const chainOf = (joints: i32): Int32Array => {
  if (joints < 0) {
    return new Int32Array(0)
  }
  const parents = new Int32Array(joints)
  for (let j: i32 = 0; j < toI32(parents.length); j++) {
    parents[j] = j - 1
  }
  return parents
}

const declare = (joints: i32): i32 => gfxSkeleton(chainOf(joints), poseOf(joints))

// One pose, in a frame of its own.
const posed = (skeleton: i32, pose: Float32Array, at: i32, first: i32): string => {
  gfxPassBeginFrame(1.0)
  const answer = gfxSkinPose(skeleton, pose, at, first)
  return `${answer ? 1 : 0}${gfxPassesReady() ? 1 : 0}`
}

// One carried joint, into `floats` floats.
const carried = (floats: i32, skeleton: i32, joint: i32, first: i32): string => {
  const out = zeros(floats)
  put(out, 0, MARKED)
  if (gfxSkinJoint(out, skeleton, joint, first)) {
    return "1"
  }
  return read(out, 0) === MARKED ? "0" : "written"
}

const skeletons = (): void => {
  gfxPassReset()
  console.log(`empty ${declare(0)}`)

  // A refused declaration leaves the inverses it worked out before the
  // refusal, so a guard that is gone finds joints it can turn round.
  gfxPassReset()
  const flat = poseOf(2)
  put(flat, 17, toF32(0))
  const second = gfxSkeleton([-1, 0], flat)
  put(flat, 7, toF32(0))
  const both = gfxSkeleton([-1, 0], flat)
  const roomy = declare(2)
  console.log(`size ${roomy} ${second} ${both}`)

  gfxPassReset()
  console.log(`rest ${gfxSkeleton([-1], new Float32Array(9))} ${gfxSkeleton([-1, 0], poseOf(1))}`)

  const forest = gfxSkeleton([-1, -1], poseOf(2))
  gfxPassReset()
  const over = gfxSkeleton([-2, 0], poseOf(2))
  const own = gfxSkeleton([-1, 1], poseOf(2))
  const later = gfxSkeleton([1, -1], poseOf(2))
  console.log(`parent ${forest} ${over} ${own} ${later}`)

  // The inverse moves by the place over the size, 1e41.
  gfxPassReset()
  const far = poseOf(1)
  put(far, 0, toF32(1e38))
  const near = gfxSkeleton([-1], far)
  put(far, 7, toF32(0.001))
  gfxPassReset()
  console.log(`inverse ${near} ${gfxSkeleton([-1], far)}`)

  gfxPassReset()
  console.log(`joints ${declare(1000)} ${declare(25)} ${declare(24)} ${declare(1)}`)
  gfxPassReset()
  console.log(`joints at once ${declare(GFX_MAX_JOINTS + 1)} ${declare(GFX_MAX_JOINTS)}`)
  gfxPassReset()
  let last: i32 = -1
  for (let s: i32 = 0; s < GFX_MAX_SKELETONS; s++) {
    last = declare(1)
  }
  console.log(`skeletons ${last} ${declare(1)}`)
}

const poses = (): void => {
  gfxPassReset()
  const one = declare(1)
  const three = declare(3)
  const pose = poseOf(3)
  console.log(
    `undeclared ${posed(three, pose, 0, 0)} ${posed(2, pose, 0, 0)} ${posed(-1, pose, 0, 0)} ${posed(GFX_MAX_SKELETONS, pose, 0, 0)}`
  )
  console.log(
    `first ${posed(one, pose, 0, 1023)} ${posed(three, pose, 0, 1021)} ${posed(one, pose, 0, 1024)} ${posed(three, pose, 0, 1022)} ${posed(one, pose, 0, INT_MAX)}`
  )
  console.log(`first below 0 ${posed(one, pose, 0, -1)}`)
  console.log(
    `floats ${posed(one, pose, 20, 0)} ${posed(one, pose, 21, 0)} ${posed(three, pose, 1, 0)} ${posed(one, pose, INT_MAX, 0)}`
  )
  console.log(`floats below 0 ${posed(one, pose, -1, 0)}`)

  console.log(`joint ${carried(16, one, 0, 0)} ${carried(16, one, 1, 0)}`)
  console.log(`joint below 0 ${carried(16, three, -1, 0)}`)
  console.log(
    `carried first ${carried(16, three, 2, 1021)} ${carried(16, three, 0, 1022)} ${carried(16, one, 0, INT_MAX)}`
  )
  console.log(`carried first below 0 ${carried(16, one, 0, -1)}`)
  console.log(`matrix ${carried(15, one, 0, 0)}`)

  gfxPassReset()
  declare(1)
  gfxPassBeginFrame(1.0)
  gfxSkinPose(0, pose, 0, 5)
  const high = GFX_PASS_STATE[GFX_PASS_SKIN_JOINTS_AT]
  gfxSkinPose(0, pose, 0, 0)
  console.log(`reach ${high} ${GFX_PASS_STATE[GFX_PASS_SKIN_JOINTS_AT]}`)
  gfxPassBeginFrame(1.0)
  console.log(`kept ${GFX_PASS_STATE[GFX_PASS_SKIN_JOINTS_AT]}`)
  gfxPassReset()
  console.log(
    `reset ${GFX_PASS_STATE[GFX_PASS_SKELETONS_AT]} ${GFX_PASS_STATE[GFX_PASS_SKELETON_JOINTS_AT]} ${GFX_PASS_STATE[GFX_PASS_SKIN_JOINTS_AT]}`
  )
  // Skeleton 0 was declared before the reset, and its row is still there.
  console.log(`before the reset ${posed(0, pose, 0, 0)} ${carried(16, 0, 0, 0)}`)
}

const mixes = (): void => {
  const a = poseOf(1)
  const b = poseOf(1)
  const out = poseOf(1)
  put(a, 0, toF32(2))
  put(b, 0, toF32(6))
  gfxPoseMix(out, a, b, toF32(0.5))
  const half: f64 = toF64(read(out, 0))
  gfxPoseMix(out, a, b, toF32(-1))
  const below: f64 = toF64(read(out, 0))
  gfxPoseMix(out, a, b, toF32(2))
  console.log(`mix ${half} ${below} ${toF64(read(out, 0))}`)
}

export const main = (): void => {
  skeletons()
  poses()
  mixes()
}
