/**
 * `nish/gfx/skin` — characters that move on a skeleton: one mesh drawn many
 * times in one draw, each copy in a pose of its own.
 *
 *     import { WGSL_SKIN, gfxPoseMix, gfxSkeleton, gfxSkinPose } from "nish/gfx/skin"
 *
 *     app.setup = (): void => {
 *       IDS[0] = gfxSkeleton(PARENTS, REST) // a parent a joint, and the resting pose
 *       const s = new GfxShaderDesc(WGSL_SKIN + HERO_WGSL)
 *       s.attribute(GFX_VERTEX_F32X4, 32, 3) // which joints move the vertex
 *       s.attribute(GFX_VERTEX_F32X4, 48, 4) // and how much of each
 *     }
 *     app.scene = (alpha: f64): void => {
 *       gfxPoseMix(POSE, WALK, RUN, 0.3) // into an array the caller owns
 *       gfxSkinPose(IDS[0], POSE, 0, 0) // its joints go to 0 and up in the block
 *       gfxSkinPose(IDS[0], GUARD, 0, 17) // a second character, same skeleton
 *       // each instance carries the first joint of its own character
 *       gfxDrawMesh(shader, body, 0, 2)
 *     }
 *
 * A pose is `GFX_POSE_FLOATS` floats a joint: its place, its turn as a
 * quaternion of `nish/gfx/quat`, and its size along each axis, all three
 * relative to the joint's parent, or to the model for a root. A program makes
 * its poses however it likes, in code or from data.
 *
 * The vertices of the mesh are where the resting pose puts them. Each one
 * names up to four joints and how much it follows each, and the shader moves
 * it with the block of joints at binding 15, which `gfxSkinPose` fills and the
 * runner sends once a frame, as far as the highest joint posed in it.
 *
 * The skeletons and the block are module storage of a fixed size, so nothing
 * here allocates. A page carries that storage only when its program imports
 * this module. A native program that runs a game has it either way, because
 * the runner of `nish/gfx` reads the block.
 */
import { mat4Compose, mat4Invert } from "nish/gfx/mat4"
import {
  GFX_PASS_SKELETONS_AT,
  GFX_PASS_SKELETON_JOINTS_AT,
  GFX_PASS_SKIN_JOINTS_AT,
  GFX_PASS_STATE,
  gfxPassRefuse,
} from "nish/gfx/pass"
import { quatSlerp } from "nish/gfx/quat"

/** The skeletons a game declares at most. */
export const GFX_MAX_SKELETONS: i32 = 64

/** The joints the skeletons hold together at most, and the joints one frame poses at most. */
export const GFX_MAX_JOINTS: i32 = 1024

/** The floats a pose takes for a joint: place x, y, z, turn x, y, z, w, size x, y, z. */
export const GFX_POSE_FLOATS: i32 = 10

/** The floats a joint takes in `GFX_SKIN_JOINTS`: the top three rows of its matrix. */
export const GFX_SKIN_JOINT_FLOATS: i32 = 12

/**
 * The joints the frame's characters are drawn with, three rows of four floats
 * each: `gfxSkinPose` writes it, and `WGSL_SKIN` reads it at binding 15. A
 * joint keeps what it holds until it is posed again.
 */
export const GFX_SKIN_JOINTS = new Float32Array(12288) // GFX_MAX_JOINTS * GFX_SKIN_JOINT_FLOATS

/** Two ints a skeleton: its first joint in the tables below, and how many it has. */
const GFX_SKIN_SKELETONS = new Int32Array(128) // GFX_MAX_SKELETONS * 2

/** The parent of each joint of each skeleton, counted from the skeleton's first, -1 for a root. */
const GFX_SKIN_PARENTS = new Int32Array(1024) // GFX_MAX_JOINTS

/** The inverse of each resting joint in the model's space, as rows. */
const GFX_SKIN_INVERSES = new Float32Array(12288) // GFX_MAX_JOINTS * GFX_SKIN_JOINT_FLOATS

/** One matrix being worked on, as `nish/gfx/mat4` lays it out. */
const GFX_SKIN_MATRIX = new Float32Array(16)

/** One joint being worked on, as rows. */
const GFX_SKIN_ROWS = new Float32Array(12)

/**
 * The WGSL a skinned shader joins in front of its own: the block of joints at
 * binding 15, and two functions for the vertex stage.
 *
 * - `gfxSkinPlace(place: vec3<f32>, joints: vec4<f32>, weights: vec4<f32>, first: f32) -> vec3<f32>`:
 *   where the posed joints carry a vertex, in the model's space.
 * - `gfxSkinTurn(normal: vec3<f32>, joints: vec4<f32>, weights: vec4<f32>, first: f32) -> vec3<f32>`:
 *   the vertex's normal turned with it, of length 1. It stays square to the
 *   surface under a joint of uneven size and under a mirrored one. Where a pose
 *   gives a joint a size of 0, or all four weights are 0, there may be no
 *   direction to keep, and WGSL does not say what the answer is then.
 *
 * `joints` are four joints of the skeleton and `weights` how much of each, which
 * add up to 1. `first` is the joint `gfxSkinPose` was told to start the
 * character at. All are floats, since that is what a vertex layout carries. A
 * joint past the block reads some joint of it or zeros, never other memory.
 *
 * It declares a binding, so a shader joins it once and uses binding 15 for
 * nothing else.
 */
export const WGSL_SKIN: string = `
@group(0) @binding(15) var<uniform> gfxJoints: array<vec4<f32>, 3072>;
fn gfxSkinRows(joint: f32) -> mat3x4<f32> {
  let at = u32(joint) * 3u;
  return mat3x4<f32>(gfxJoints[at], gfxJoints[at + 1u], gfxJoints[at + 2u]);
}
fn gfxSkinBlend(joints: vec4<f32>, weights: vec4<f32>, first: f32) -> mat3x4<f32> {
  let at = joints + first;
  return gfxSkinRows(at.x) * weights.x + gfxSkinRows(at.y) * weights.y + gfxSkinRows(at.z) * weights.z + gfxSkinRows(at.w) * weights.w;
}
fn gfxSkinPlace(place: vec3<f32>, joints: vec4<f32>, weights: vec4<f32>, first: f32) -> vec3<f32> {
  return vec4<f32>(place, 1.0) * gfxSkinBlend(joints, weights, first);
}
fn gfxSkinTurn(normal: vec3<f32>, joints: vec4<f32>, weights: vec4<f32>, first: f32) -> vec3<f32> {
  let m = gfxSkinBlend(joints, weights, first);
  let x = cross(m[1].xyz, m[2].xyz);
  let y = cross(m[2].xyz, m[0].xyz);
  let z = cross(m[0].xyz, m[1].xyz);
  let side = select(-1.0, 1.0, dot(m[0].xyz, x) >= 0.0);
  return normalize(vec3<f32>(dot(x, normal), dot(y, normal), dot(z, normal)) * side);
}
`

/** Writes the top three rows of the matrix `m` at joint `joint` of `out`. */
const writeRows = (out: Float32Array, joint: i32, m: Float32Array): void => {
  if (joint < 0 || joint >= GFX_MAX_JOINTS) {
    return
  }
  const at: i32 = joint * GFX_SKIN_JOINT_FLOATS
  if (at > toI32(out.length) - 12 || m.length < 16) {
    return
  }
  out[at] = m[0]
  out[at + 1] = m[4]
  out[at + 2] = m[8]
  out[at + 3] = m[12]
  out[at + 4] = m[1]
  out[at + 5] = m[5]
  out[at + 6] = m[9]
  out[at + 7] = m[13]
  out[at + 8] = m[2]
  out[at + 9] = m[6]
  out[at + 10] = m[10]
  out[at + 11] = m[14]
}

/** Writes the matrix whose top three rows are at joint `joint` of `rows`. */
const readRows = (out: Float32Array, rows: Float32Array, joint: i32): void => {
  if (joint < 0 || joint >= GFX_MAX_JOINTS) {
    return
  }
  const at: i32 = joint * GFX_SKIN_JOINT_FLOATS
  if (at > toI32(rows.length) - 12 || out.length < 16) {
    return
  }
  out[0] = rows[at]
  out[1] = rows[at + 4]
  out[2] = rows[at + 8]
  out[3] = 0.0
  out[4] = rows[at + 1]
  out[5] = rows[at + 5]
  out[6] = rows[at + 9]
  out[7] = 0.0
  out[8] = rows[at + 2]
  out[9] = rows[at + 6]
  out[10] = rows[at + 10]
  out[11] = 0.0
  out[12] = rows[at + 3]
  out[13] = rows[at + 7]
  out[14] = rows[at + 11]
  out[15] = 1.0
}

/**
 * Writes the joint that does what `b` does and then what `a` does, each of the
 * three at a joint of its array. `out` may be either, at the same joint.
 */
const join = (
  out: Float32Array,
  joint: i32,
  a: Float32Array,
  aJoint: i32,
  b: Float32Array,
  bJoint: i32
): void => {
  if (joint < 0 || joint >= GFX_MAX_JOINTS || aJoint < 0 || aJoint >= GFX_MAX_JOINTS) {
    return
  }
  if (bJoint < 0 || bJoint >= GFX_MAX_JOINTS) {
    return
  }
  const at: i32 = joint * GFX_SKIN_JOINT_FLOATS
  const aAt: i32 = aJoint * GFX_SKIN_JOINT_FLOATS
  const bAt: i32 = bJoint * GFX_SKIN_JOINT_FLOATS
  if (at > toI32(out.length) - 12 || aAt > toI32(a.length) - 12 || bAt > toI32(b.length) - 12) {
    return
  }
  const b0 = b[bAt]
  const b1 = b[bAt + 1]
  const b2 = b[bAt + 2]
  const b3 = b[bAt + 3]
  const b4 = b[bAt + 4]
  const b5 = b[bAt + 5]
  const b6 = b[bAt + 6]
  const b7 = b[bAt + 7]
  const b8 = b[bAt + 8]
  const b9 = b[bAt + 9]
  const b10 = b[bAt + 10]
  const b11 = b[bAt + 11]
  const a0 = a[aAt]
  const a1 = a[aAt + 1]
  const a2 = a[aAt + 2]
  const a3 = a[aAt + 3]
  const a4 = a[aAt + 4]
  const a5 = a[aAt + 5]
  const a6 = a[aAt + 6]
  const a7 = a[aAt + 7]
  const a8 = a[aAt + 8]
  const a9 = a[aAt + 9]
  const a10 = a[aAt + 10]
  const a11 = a[aAt + 11]
  out[at] = a0 * b0 + a1 * b4 + a2 * b8
  out[at + 1] = a0 * b1 + a1 * b5 + a2 * b9
  out[at + 2] = a0 * b2 + a1 * b6 + a2 * b10
  out[at + 3] = a0 * b3 + a1 * b7 + a2 * b11 + a3
  out[at + 4] = a4 * b0 + a5 * b4 + a6 * b8
  out[at + 5] = a4 * b1 + a5 * b5 + a6 * b9
  out[at + 6] = a4 * b2 + a5 * b6 + a6 * b10
  out[at + 7] = a4 * b3 + a5 * b7 + a6 * b11 + a7
  out[at + 8] = a8 * b0 + a9 * b4 + a10 * b8
  out[at + 9] = a8 * b1 + a9 * b5 + a10 * b9
  out[at + 10] = a8 * b2 + a9 * b6 + a10 * b10
  out[at + 11] = a8 * b3 + a9 * b7 + a10 * b11 + a11
}

/** Writes the joint at float `p` of a pose, in its parent's space, at joint `to` of `out`. */
const placeJoint = (out: Float32Array, to: i32, pose: Float32Array, p: i32): void => {
  if (to < 0 || to >= GFX_MAX_JOINTS || p < 0 || p > toI32(pose.length) - 10) {
    return
  }
  mat4Compose(
    GFX_SKIN_MATRIX,
    pose[p],
    pose[p + 1],
    pose[p + 2],
    pose,
    p + 3,
    pose[p + 7],
    pose[p + 8],
    pose[p + 9]
  )
  writeRows(out, to, GFX_SKIN_MATRIX)
}

/**
 * Writes the joints of a pose in the model's space at joint `to` and up of
 * `out`. A parent is before its children, so its own matrix is there by the
 * time a child asks for it.
 */
const placeJoints = (
  out: Float32Array,
  to: i32,
  start: i32,
  count: i32,
  pose: Float32Array,
  at: i32
): void => {
  // No pose is long enough for an `at` near the top of an `i32`.
  if (to < 0 || to > GFX_MAX_JOINTS || start < 0 || start > GFX_MAX_JOINTS || at < 0 || at > 1073741823) {
    return
  }
  for (let j: i32 = 0; j < count && j < GFX_MAX_JOINTS; j++) {
    const k: i32 = start + j
    if (k < 0 || k >= GFX_MAX_JOINTS) {
      return
    }
    const parent: i32 = GFX_SKIN_PARENTS[k]
    placeJoint(out, to + j, pose, at + j * GFX_POSE_FLOATS)
    if (parent >= 0 && parent < j) {
      join(out, to + j, out, to + parent, out, to + j)
    }
  }
}

/**
 * Turns the resting joints at joint `start` and up of `GFX_SKIN_INVERSES` into their
 * inverses, and answers whether each one has an inverse that an `f32` holds.
 */
const invertJoints = (start: i32, count: i32): boolean => {
  if (start < 0 || start > GFX_MAX_JOINTS) {
    return false
  }
  for (let j: i32 = 0; j < count && j < GFX_MAX_JOINTS; j++) {
    readRows(GFX_SKIN_MATRIX, GFX_SKIN_INVERSES, start + j)
    if (!mat4Invert(GFX_SKIN_MATRIX, GFX_SKIN_MATRIX)) {
      return false
    }
    for (let i: i32 = 0; i < 16; i++) {
      // An infinity less itself is NaN, which is equal to nothing.
      if (GFX_SKIN_MATRIX[i] - GFX_SKIN_MATRIX[i] !== 0.0) {
        return false
      }
    }
    writeRows(GFX_SKIN_INVERSES, start + j, GFX_SKIN_MATRIX)
  }
  return true
}

/** The first joint of `skeleton` in the tables, or -1 for a skeleton no one declared. */
const startOf = (skeleton: i32): i32 =>
  skeleton >= 0 && skeleton < GFX_MAX_SKELETONS && toF64(skeleton) < GFX_PASS_STATE[GFX_PASS_SKELETONS_AT]
    ? GFX_SKIN_SKELETONS[skeleton * 2]
    : -1

/**
 * Declares a skeleton: a tree of joints and the pose the mesh was made in.
 * Call it from `App.setup`. Both arrays are copied.
 *
 * @param parents the parent of each joint, -1 for a root; a parent comes before its children
 * @param rest the resting pose, `GFX_POSE_FLOATS` floats a joint; what is past them is not read
 * @returns the skeleton's id, or -1, declaring nothing, for no joints, a
 * parent that does not come before its child, a `rest` too short, a joint whose
 * resting matrix has no inverse, such as one of size 0, or a skeleton or a
 * joint more than `GFX_MAX_SKELETONS` or `GFX_MAX_JOINTS`
 */
export const gfxSkeleton = (parents: Int32Array, rest: Float32Array): i32 => {
  const id: i32 = toI32(GFX_PASS_STATE[GFX_PASS_SKELETONS_AT])
  const start: i32 = toI32(GFX_PASS_STATE[GFX_PASS_SKELETON_JOINTS_AT])
  const count: i32 = toI32(parents.length)
  if (id < 0 || id >= GFX_MAX_SKELETONS || start < 0 || start > GFX_MAX_JOINTS) {
    return -1
  }
  if (count < 1 || count > GFX_MAX_JOINTS) {
    return -1
  }
  if (start + count > GFX_MAX_JOINTS || count * GFX_POSE_FLOATS > toI32(rest.length)) {
    return -1
  }
  for (let j: i32 = 0; j < count; j++) {
    const k: i32 = start + j
    const parent: i32 = parents[j]
    if (parent < -1 || parent >= j || k < 0 || k >= GFX_MAX_JOINTS) {
      return -1
    }
    GFX_SKIN_PARENTS[k] = parent
  }
  placeJoints(GFX_SKIN_INVERSES, start, start, count, rest, 0)
  if (!invertJoints(start, count)) {
    return -1
  }
  GFX_SKIN_SKELETONS[id * 2] = start
  GFX_SKIN_SKELETONS[id * 2 + 1] = count
  GFX_PASS_STATE[GFX_PASS_SKELETONS_AT] = toF64(id + 1)
  GFX_PASS_STATE[GFX_PASS_SKELETON_JOINTS_AT] = toF64(start + count)
  return id
}

/**
 * Poses a character: works out its joints and writes them at joint `first` and
 * up of `GFX_SKIN_JOINTS`. Call it from `App.scene` or `App.post`, before or after
 * the draw that reads it: the runner sends the block once, before the frame's
 * passes, so of two poses at the same joints every draw reads the later one.
 *
 * @param skeleton a skeleton of `gfxSkeleton`
 * @param pose the pose, `GFX_POSE_FLOATS` floats a joint
 * @param at the float of `pose` it starts at, so one array holds a whole crowd
 * @param first the joint of the block to start at, which the character's instance carries
 * @returns false, and the frame is not ready, for a skeleton no one declared,
 * a pose with too few floats from `at`, or joints past `GFX_MAX_JOINTS`
 */
export const gfxSkinPose = (skeleton: i32, pose: Float32Array, at: i32, first: i32): boolean => {
  const start: i32 = startOf(skeleton)
  if (start < 0 || start > GFX_MAX_JOINTS || skeleton < 0 || skeleton >= GFX_MAX_SKELETONS) {
    return gfxPassRefuse()
  }
  const count: i32 = GFX_SKIN_SKELETONS[skeleton * 2 + 1]
  if (count < 1 || count > GFX_MAX_JOINTS || first < 0 || first > GFX_MAX_JOINTS) {
    return gfxPassRefuse()
  }
  if (first + count > GFX_MAX_JOINTS) {
    return gfxPassRefuse()
  }
  if (at < 0 || at > toI32(pose.length) - count * GFX_POSE_FLOATS) {
    return gfxPassRefuse()
  }
  placeJoints(GFX_SKIN_JOINTS, first, start, count, pose, at)
  for (let j: i32 = 0; j < count; j++) {
    join(GFX_SKIN_JOINTS, first + j, GFX_SKIN_JOINTS, first + j, GFX_SKIN_INVERSES, start + j)
  }
  const reach: f64 = toF64(first + count)
  if (reach > GFX_PASS_STATE[GFX_PASS_SKIN_JOINTS_AT]) {
    GFX_PASS_STATE[GFX_PASS_SKIN_JOINTS_AT] = reach
  }
  return true
}

/**
 * Blends two poses joint by joint: a straight line for the place and the size,
 * and `quatSlerp`, the short way round, for the turn. It blends the joints that
 * all three arrays hold whole.
 *
 * @param out the pose to write; it may be `a` or `b`
 * @param a the pose at an `amount` of 0 or below, exactly
 * @param b the pose at an `amount` of 1 or above, exactly
 * @param amount how far along, from 0 to 1
 */
export const gfxPoseMix = (out: Float32Array, a: Float32Array, b: Float32Array, amount: f32): void => {
  let t: f32 = amount
  if (amount <= 0.0) {
    t = 0.0
  } else if (amount >= 1.0) {
    t = 1.0
  }
  const s: f32 = 1.0 - t
  for (let p: i32 = 0; p < toI32(out.length) - 9; p += GFX_POSE_FLOATS) {
    if (p < 0 || p >= toI32(a.length) - 9 || p >= toI32(b.length) - 9) {
      return
    }
    out[p] = a[p] * s + b[p] * t
    out[p + 1] = a[p + 1] * s + b[p + 1] * t
    out[p + 2] = a[p + 2] * s + b[p + 2] * t
    out[p + 7] = a[p + 7] * s + b[p + 7] * t
    out[p + 8] = a[p + 8] * s + b[p + 8] * t
    out[p + 9] = a[p + 9] * s + b[p + 9] * t
    quatSlerp(out, p + 3, a, p + 3, b, p + 3, t)
  }
}

/**
 * Writes where a posed joint is in the model's space, as a matrix of
 * `nish/gfx/mat4`: what a sword in a hand or a lamp on a hat is drawn with. It
 * reads what `gfxSkinPose` wrote for the same skeleton at the same `first`.
 *
 * @param out the 16 floats to write
 * @param skeleton a skeleton of `gfxSkeleton`
 * @param joint the joint, counted from the skeleton's first
 * @param first the joint of the block the character was posed at
 * @returns false, with `out` left as it was, for a skeleton no one declared, a
 * joint it does not have, an `out` under 16 floats, or a character past
 * `GFX_MAX_JOINTS`
 */
export const gfxSkinJoint = (out: Float32Array, skeleton: i32, joint: i32, first: i32): boolean => {
  const start: i32 = startOf(skeleton)
  if (
    start < 0 ||
    start > GFX_MAX_JOINTS ||
    skeleton < 0 ||
    skeleton >= GFX_MAX_SKELETONS ||
    out.length < 16
  ) {
    return false
  }
  const count: i32 = GFX_SKIN_SKELETONS[skeleton * 2 + 1]
  if (joint < 0 || joint >= count || joint >= GFX_MAX_JOINTS) {
    return false
  }
  if (count > GFX_MAX_JOINTS || first < 0 || first > GFX_MAX_JOINTS) {
    return false
  }
  if (first + count > GFX_MAX_JOINTS) {
    return false
  }
  // The block holds the joint already joined to its inverse. Undoing the
  // inverse gives the resting joint, which takes it back out.
  readRows(GFX_SKIN_MATRIX, GFX_SKIN_INVERSES, start + joint)
  if (!mat4Invert(GFX_SKIN_MATRIX, GFX_SKIN_MATRIX)) {
    return false
  }
  writeRows(GFX_SKIN_ROWS, 0, GFX_SKIN_MATRIX)
  join(GFX_SKIN_ROWS, 0, GFX_SKIN_JOINTS, first + joint, GFX_SKIN_ROWS, 0)
  readRows(out, GFX_SKIN_ROWS, 0)
  return true
}
