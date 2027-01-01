// `nish/gfx/skin`: a three-joint arm and a joint under a parent of uneven size
// against places worked out by hand, every refusal, and the blend of two poses.
// Under `--deny-panics`, so the build itself proves the module has no panic
// site. Matrices are column-major: element `column * 4 + row`.
import {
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
  GFX_SKIN_JOINTS,
  gfxPoseMix,
  gfxSkeleton,
  gfxSkinJoint,
  gfxSkinPose,
} from "nish/gfx/skin"

const HALF: f32 = 0.70710677

const say = (name: string, ok: boolean): boolean => {
  console.log(`${ok ? "PASS" : "FAIL"} ${name}`)
  return ok
}

const near = (got: f32, want: f64): boolean => {
  const delta: f64 = toF64(got) - want
  // A NaN fails: no comparison with it holds.
  return delta <= 0.00001 && delta >= -0.00001
}

// Whether the first `want.length` floats from `at` are the wanted ones.
const same = (name: string, got: Float32Array, at: i32, want: f64[]): boolean => {
  if (at < 0) {
    return say(name, false)
  }
  let i: i32 = at
  for (const value of want) {
    if (i < 0 || i >= toI32(got.length)) {
      return say(name, false)
    }
    if (!near(got[i], value)) {
      console.log(`  ${name}: float ${i - at} is ${toF64(got[i])}, want ${value}`)
      return say(name, false)
    }
    i = i + 1
  }
  return say(name, true)
}

// Writes the joint `joint` of a pose: a place, a turn about z, a size.
const put = (
  pose: Float32Array,
  joint: i32,
  x: f32,
  y: f32,
  sinHalf: f32,
  cosHalf: f32,
  sizeX: f32,
  sizeY: f32
): void => {
  if (joint < 0 || joint > 2000) {
    return
  }
  const p: i32 = joint * 10
  if (p > toI32(pose.length) - 10) {
    return
  }
  pose[p] = x
  pose[p + 1] = y
  pose[p + 2] = 0.0
  pose[p + 3] = 0.0
  pose[p + 4] = 0.0
  pose[p + 5] = sinHalf
  pose[p + 6] = cosHalf
  pose[p + 7] = sizeX
  pose[p + 8] = sizeY
  pose[p + 9] = 1.0
}

// Whether the block's joint `joint` carries the point (x, y, 0) to (toX, toY, 0).
const carries = (name: string, joint: i32, x: f32, y: f32, toX: f64, toY: f64): boolean => {
  if (joint < 0 || joint >= 1024) {
    return say(name, false)
  }
  const b: i32 = joint * 12
  if (b > toI32(GFX_SKIN_JOINTS.length) - 12) {
    return say(name, false)
  }
  const gotX: f32 = GFX_SKIN_JOINTS[b] * x + GFX_SKIN_JOINTS[b + 1] * y + GFX_SKIN_JOINTS[b + 3]
  const gotY: f32 = GFX_SKIN_JOINTS[b + 4] * x + GFX_SKIN_JOINTS[b + 5] * y + GFX_SKIN_JOINTS[b + 7]
  const gotZ: f32 = GFX_SKIN_JOINTS[b + 8] * x + GFX_SKIN_JOINTS[b + 9] * y + GFX_SKIN_JOINTS[b + 11]
  if (near(gotX, toX) && near(gotY, toY) && near(gotZ, 0.0)) {
    return say(name, true)
  }
  console.log(`  ${name}: (${toF64(gotX)}, ${toF64(gotY)}, ${toF64(gotZ)}), want (${toX}, ${toY}, 0)`)
  return say(name, false)
}

const ints = (values: i32[]): Int32Array => {
  const out = new Int32Array(values.length)
  for (let i = 0; i < values.length && i < out.length; i++) {
    out[i] = values[i]
  }
  return out
}

// Whether declaring this is refused and counts nothing.
const refused = (name: string, parents: i32[], rest: Float32Array): boolean => {
  const before: f64 = GFX_PASS_STATE[GFX_PASS_SKELETONS_AT]
  return say(name, gfxSkeleton(ints(parents), rest) === -1 && GFX_PASS_STATE[GFX_PASS_SKELETONS_AT] === before)
}

// Whether posing this is refused, and the frame with it, writing no joint.
const poseRefused = (name: string, skeleton: i32, pose: Float32Array, at: i32, first: i32): boolean => {
  gfxPassBeginFrame(1.0)
  GFX_PASS_STATE[GFX_PASS_SKIN_JOINTS_AT] = 0.0 // as a runner does once it has sent the block
  const posed: boolean = gfxSkinPose(skeleton, pose, at, first)
  return say(name, !posed && !gfxPassesReady() && GFX_PASS_STATE[GFX_PASS_SKIN_JOINTS_AT] === 0.0)
}

// Whether asking for this joint is refused with `out` left as it was.
const jointRefused = (name: string, skeleton: i32, joint: i32, first: i32, out: Float32Array): boolean => {
  for (let i = 0; i < out.length; i++) {
    out[i] = 7.0
  }
  let kept = !gfxSkinJoint(out, skeleton, joint, first)
  for (const value of out) {
    kept = kept && value === 7.0
  }
  return say(name, kept)
}

const arm = (): boolean => {
  // A shoulder at (0, 1), an elbow 2 above it, a wrist 1 above that.
  const rest = new Float32Array(30)
  put(rest, 0, 0.0, 1.0, 0.0, 1.0, 1.0, 1.0)
  put(rest, 1, 0.0, 2.0, 0.0, 1.0, 1.0, 1.0)
  put(rest, 2, 0.0, 1.0, 0.0, 1.0, 1.0, 1.0)
  const id: i32 = gfxSkeleton(ints([-1, 0, 1]), rest)
  let ok = say("the first skeleton is 0", id === 0)

  // The shoulder turns a quarter to the left: the arm lies along -x at y = 1.
  const pose = new Float32Array(30)
  put(pose, 0, 0.0, 1.0, HALF, HALF, 1.0, 1.0)
  put(pose, 1, 0.0, 2.0, 0.0, 1.0, 1.0, 1.0)
  put(pose, 2, 0.0, 1.0, 0.0, 1.0, 1.0, 1.0)
  gfxPassBeginFrame(1.0)
  ok = say("a pose is taken", gfxSkinPose(id, pose, 0, 0)) && ok
  ok = carries("the shoulder stays", 0, 0.0, 1.0, 0.0, 1.0) && ok
  ok = carries("the elbow swings", 1, 0.0, 3.0, -2.0, 1.0) && ok
  ok = carries("the wrist swings", 2, 0.0, 4.0, -3.0, 1.0) && ok
  ok = carries("a finger past the wrist swings", 2, 0.5, 4.5, -3.5, 1.5) && ok

  // The elbow turns a quarter too, so the forearm hangs down from (-2, 1). The
  // pose starts at float 30 of its array and its joints at 5 of the block.
  const both = new Float32Array(60)
  put(both, 3, 0.0, 1.0, HALF, HALF, 1.0, 1.0)
  put(both, 4, 0.0, 2.0, HALF, HALF, 1.0, 1.0)
  put(both, 5, 0.0, 1.0, 0.0, 1.0, 1.0, 1.0)
  ok = say("a pose from the middle of an array is taken", gfxSkinPose(id, both, 30, 5)) && ok
  ok = carries("the elbow swings as before", 6, 0.0, 3.0, -2.0, 1.0) && ok
  ok = carries("the wrist hangs", 7, 0.0, 4.0, -2.0, 0.0) && ok
  ok = carries("the first character keeps its pose", 2, 0.0, 4.0, -3.0, 1.0) && ok
  ok = say("the frame reaches joint 8", GFX_PASS_STATE[GFX_PASS_SKIN_JOINTS_AT] === 8.0) && ok
  gfxPassBeginFrame(1.0)
  ok = say("a frame that was not sent keeps its reach", GFX_PASS_STATE[GFX_PASS_SKIN_JOINTS_AT] === 8.0) && ok
  ok = say("a lower pose leaves the reach", gfxSkinPose(id, pose, 0, 0) && GFX_PASS_STATE[GFX_PASS_SKIN_JOINTS_AT] === 8.0) && ok

  const m = new Float32Array(16)
  ok = say("a joint is found", gfxSkinJoint(m, id, 2, 5)) && ok
  // Half a turn: x goes to -x, y to -y, and the wrist is at (-2, 0).
  ok = same("the wrist's own matrix", m, 0, [-1.0, 0.0, 0.0, 0.0, 0.0, -1.0, 0.0, 0.0, 0.0, 0.0, 1.0, 0.0, -2.0, 0.0, 0.0, 1.0]) && ok

  // The resting pose moves nothing.
  ok = gfxSkinPose(id, rest, 0, 20) && ok
  ok = same("the resting pose is the identity", GFX_SKIN_JOINTS, 22 * 12, [1.0, 0.0, 0.0, 0.0, 0.0, 1.0, 0.0, 0.0, 0.0, 0.0, 1.0, 0.0]) && ok
  ok = say("the last joints of the block are posed", gfxSkinPose(id, pose, 0, 1021)) && ok
  ok = carries("the wrist swings there too", 1023, 0.0, 4.0, -3.0, 1.0) && ok
  return say("the frame is still ready", gfxPassesReady()) && ok
}

const uneven = (): boolean => {
  // A root twice as wide as it is high, and a child a quarter turned at (1, 0)
  // of it, so at (2, 0) of the model. The child's x is the model's y at size 1
  // and its y is the model's -x at size 2.
  const rest = new Float32Array(20)
  put(rest, 0, 0.0, 0.0, 0.0, 1.0, 2.0, 1.0)
  put(rest, 1, 1.0, 0.0, HALF, HALF, 1.0, 1.0)
  const id: i32 = gfxSkeleton(ints([-1, 0]), rest)
  let ok = say("the second skeleton is 1", id === 1)
  ok = gfxSkinPose(id, rest, 0, 40) && ok
  ok = same("an uneven resting pose is the identity", GFX_SKIN_JOINTS, 41 * 12, [1.0, 0.0, 0.0, 0.0, 0.0, 1.0, 0.0, 0.0, 0.0, 0.0, 1.0, 0.0]) && ok
  const m = new Float32Array(16)
  ok = gfxSkinJoint(m, id, 1, 40) && ok
  ok = same("a joint under an uneven parent", m, 0, [0.0, 1.0, 0.0, 0.0, -2.0, 0.0, 0.0, 0.0, 0.0, 0.0, 1.0, 0.0, 2.0, 0.0, 0.0, 1.0]) && ok
  // The child turns back upright: (2, 0) stays, and the point (0, 0) of the
  // model, which was the child's (0, 1), is now (2, 1).
  const pose = new Float32Array(20)
  put(pose, 0, 0.0, 0.0, 0.0, 1.0, 2.0, 1.0)
  put(pose, 1, 1.0, 0.0, 0.0, 1.0, 1.0, 1.0)
  ok = gfxSkinPose(id, pose, 0, 40) && ok
  ok = carries("the child stays in place", 41, 2.0, 0.0, 2.0, 0.0) && ok
  return carries("a point on it turns and keeps the parent's size", 41, 0.0, 0.0, 2.0, 1.0) && ok
}

const mixes = (): boolean => {
  const a = new Float32Array(20)
  const b = new Float32Array(20)
  put(a, 0, 0.1, 0.0, 0.0, 1.0, 1.0, 1.0)
  put(a, 1, 1.0, 2.0, 0.0, 1.0, 1.0, 1.0)
  put(b, 0, 0.7, 4.0, HALF, HALF, 3.0, 1.0)
  put(b, 1, 2.0, 4.0, HALF, HALF, 1.0, 3.0)
  const out = new Float32Array(20)
  let ok = true
  gfxPoseMix(out, a, b, 0.5)
  // Halfway to a quarter turn is an eighth: sin and cos of 22.5 degrees.
  ok = same("halfway", out, 0, [0.4, 2.0, 0.0, 0.0, 0.0, 0.3826834, 0.9238795, 2.0, 1.0, 1.0]) && ok
  ok = same("halfway, the second joint", out, 10, [1.5, 3.0, 0.0, 0.0, 0.0, 0.3826834, 0.9238795, 1.0, 2.0, 1.0]) && ok
  let first = true
  let last = true
  gfxPoseMix(out, a, b, -1.0)
  for (let i = 0; i < out.length && i < a.length; i++) {
    first = first && out[i] === a[i]
  }
  gfxPoseMix(out, a, b, 7.0)
  for (let i = 0; i < out.length && i < b.length; i++) {
    last = last && out[i] === b[i]
  }
  ok = say("below 0 is the first pose", first) && ok
  ok = say("above 1 is the second pose", last) && ok
  gfxPoseMix(a, a, b, 0.5)
  ok = same("into the first pose", a, 10, [1.5, 3.0, 0.0, 0.0, 0.0, 0.3826834, 0.9238795, 1.0, 2.0, 1.0]) && ok
  // Only the joints all three hold whole.
  const short = new Float32Array(19)
  gfxPoseMix(short, b, b, 0.0)
  ok = say("a part of a joint is left alone", toF64(short[1]) === 4.0 && short[10] === 0.0) && ok
  const wide = new Float32Array(20)
  gfxPoseMix(wide, short, b, 0.0)
  ok = say("the first pose's length is kept to", toF64(wide[1]) === 4.0 && wide[11] === 0.0) && ok
  const other = new Float32Array(20)
  gfxPoseMix(other, b, short, 0.0)
  return say("the second pose's length is kept to", toF64(other[1]) === 4.0 && other[11] === 0.0) && ok
}

const refusals = (): boolean => {
  const rest = new Float32Array(20)
  put(rest, 0, 0.0, 0.0, 0.0, 1.0, 1.0, 1.0)
  put(rest, 1, 0.0, 1.0, 0.0, 1.0, 1.0, 1.0)
  let ok = refused("no joints", [], rest)
  ok = refused("a root that is its own parent", [0, 0], rest) && ok
  ok = refused("a parent after its child", [1, -1], rest) && ok
  ok = refused("a parent below -1", [-2, 0], rest) && ok
  ok = refused("a resting pose too short", [-1, 0, 1], rest) && ok
  const flat = new Float32Array(20)
  put(flat, 0, 0.0, 0.0, 0.0, 1.0, 1.0, 0.0)
  put(flat, 1, 0.0, 1.0, 0.0, 1.0, 1.0, 1.0)
  ok = refused("a joint of size 0", [-1, 0], flat) && ok
  const tiny = new Float32Array(10)
  put(tiny, 0, 0.0, 0.0, 0.0, 1.0, 1e-39, 1.0)
  ok = refused("a joint whose inverse an f32 cannot hold", [-1], tiny) && ok

  ok = poseRefused("pose: a skeleton below 0", -1, rest, 0, 0) && ok
  ok = poseRefused("pose: a skeleton no one declared", 2, rest, 0, 0) && ok
  ok = poseRefused("pose: a skeleton past the table", GFX_MAX_SKELETONS, rest, 0, 0) && ok
  ok = poseRefused("pose: too few floats", 0, rest, 0, 0) && ok
  ok = poseRefused("pose: too few floats from where it starts", 1, rest, 1, 0) && ok
  ok = poseRefused("pose: a start below 0", 1, rest, -1, 0) && ok
  ok = poseRefused("pose: a first joint below 0", 1, rest, 0, -1) && ok
  ok = poseRefused("pose: joints past the block", 1, rest, 0, GFX_MAX_JOINTS - 1) && ok
  ok = poseRefused("pose: a first joint past the block", 1, rest, 0, 2147483647) && ok

  ok = jointRefused("joint: a skeleton below 0", -1, 0, 0, new Float32Array(16)) && ok
  ok = jointRefused("joint: a skeleton no one declared", 2, 0, 0, new Float32Array(16)) && ok
  ok = jointRefused("joint: below 0", 1, -1, 0, new Float32Array(16)) && ok
  ok = jointRefused("joint: one it does not have", 1, 2, 0, new Float32Array(16)) && ok
  ok = jointRefused("joint: an out too short", 1, 0, 0, new Float32Array(15)) && ok
  ok = jointRefused("joint: a first joint below 0", 1, 0, -1, new Float32Array(16)) && ok
  return jointRefused("joint: a character past the block", 1, 0, GFX_MAX_JOINTS - 1, new Float32Array(16)) && ok
}

const limits = (): boolean => {
  gfxPassReset()
  const one = new Float32Array(10)
  put(one, 0, 0.0, 0.0, 0.0, 1.0, 1.0, 1.0)
  let ok = true
  for (let i: i32 = 0; i < GFX_MAX_SKELETONS; i++) {
    ok = gfxSkeleton(ints([-1]), one) === i && ok
  }
  ok = say("64 skeletons are taken", ok)
  ok = refused("a skeleton too many", [-1], one) && ok
  gfxPassReset()
  const parents = new Int32Array(1023)
  const rest = new Float32Array(10240)
  for (let i = 0; i < parents.length; i++) {
    parents[i] = -1
  }
  for (let j: i32 = 0; j < 1024; j++) {
    put(rest, j, 0.0, 0.0, 0.0, 1.0, 1.0, 1.0)
  }
  ok = say("1,023 joints are taken", gfxSkeleton(parents, rest) === 0) && ok
  ok = refused("a joint too many", [-1, 0], rest) && ok
  ok = say("the last joint is taken", gfxSkeleton(ints([-1]), rest) === 1) && ok
  return refused("a joint past the last", [-1], rest) && ok
}

export const main = (): i32 => {
  gfxPassReset()
  let ok = arm()
  ok = uneven() && ok
  ok = mixes() && ok
  ok = refusals() && ok
  ok = limits() && ok
  console.log(ok ? "all passed" : "FAILED")
  return ok ? 0 : 1
}
