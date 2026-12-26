// `nish/gfx/quat`, `nish/gfx/cull`, `nish/gfx/ray` and `nish/gfx/ease`: every
// function against values worked out by hand, under `--deny-panics`, so the
// build itself proves the modules have no panic site. It calls `nish/gfx/mat4`
// too, where the two have to agree.
//
// Values that went through a sine, a square root or a division are compared
// within 1e-6; the rest are exact.
import { frustumPlanes, frustumSphere, frustumSpheres4 } from "nish/gfx/cull"
import { dampAngle, dampTo, smoothstep } from "nish/gfx/ease"
import {
  mat4Compose,
  mat4Identity,
  mat4Invert,
  mat4LookAt,
  mat4Multiply,
  mat4Orthographic,
  mat4Perspective,
  mat4Rotate,
  mat4RotateY,
  mat4Scale,
  mat4Translate,
} from "nish/gfx/mat4"
import {
  quatFromAngles,
  quatFromAxis,
  quatIdentity,
  quatMultiply,
  quatNormalize,
  quatRotate,
  quatSlerp,
} from "nish/gfx/quat"
import { rayBox, rayFromScreen, rayPlane, raySphere, rayTriangle } from "nish/gfx/ray"

const HALF_PI: f32 = 1.5707964
const ROOT_HALF: f64 = 0.7071067811865476
const NOT_A_NUMBER: f32 = toF32(0.0 / 0.0)
const I32_MAX: i32 = 2147483647
const I32_MIN: i32 = -2147483648

// How many checks failed.
const failures = new Float64Array(1)

// Arrays of the module, which a program may only lend to a function that no more
// than indexes them.
const HELD_A = new Float32Array(16)
const HELD_B = new Float32Array(16)
const HELD_C = new Float32Array(16)
const HELD_PLANES = new Float32Array(24)
const HELD_RAY = new Float32Array(6)
const HELD_SPOTS = new Float32Array(4)
const HELD_RADII = new Float32Array(4)

const verdict = (name: string, ok: boolean): void => {
  if (!ok) {
    failures[0] = failures[0] + 1.0
  }
  console.log(`${ok ? "PASS" : "FAIL"} ${name}`)
}

// A NaN is near nothing: no comparison with it holds.
const near = (got: f64, want: f64): boolean => Math.abs(got - want) <= 0.000001

const checkValue = (name: string, got: f64, want: f64): void => {
  const ok = near(got, want)
  verdict(ok ? name : `${name}: ${got}, want ${want}`, ok)
}

// How far along a ray a thing is met.
const checkHit = (name: string, got: f32, want: f64): void => checkValue(name, toF64(got), want)

const checkArray = (name: string, got: Float32Array, want: f64[]): void => {
  let ok = got.length === want.length
  for (let i = 0; i < got.length && i < want.length; i++) {
    if (!near(toF64(got[i]), want[i])) {
      console.log(`${name}: element ${i} is ${toF64(got[i])}, want ${want[i]}`)
      ok = false
    }
  }
  verdict(name, ok)
}

// Whether two arrays hold the same floats, with no room for rounding.
const same = (a: Float32Array, b: Float32Array): boolean => {
  for (let i = 0; i < a.length && i < b.length; i++) {
    if (a[i] !== b[i]) {
      return false
    }
  }
  return a.length === b.length
}

const fill = (m: Float32Array, v: f32): void => {
  for (let i = 0; i < m.length; i++) {
    m[i] = v
  }
}

const all = (m: Float32Array, v: f32): boolean => {
  for (let i = 0; i < m.length; i++) {
    if (m[i] !== v) {
      return false
    }
  }
  return true
}

const widened = (m: Float32Array): f64[] => {
  const wide: f64[] = []
  for (let i = 0; i < m.length; i++) {
    wide.push(toF64(m[i]))
  }
  return wide
}

// An index that a test has proved, for the arrays whose length is out of sight.
const nth = (m: Float32Array, i: i32): f32 => (i >= 0 && i < m.length ? m[i] : 0.0 / 0.0)

const put = (m: Float32Array, i: i32, v: f32): void => {
  if (i >= 0 && i < m.length) {
    m[i] = v
  }
}

const four = (x: f32, y: f32, z: f32, w: f32): Float32Array => {
  const q = new Float32Array(4)
  q[0] = x
  q[1] = y
  q[2] = z
  q[3] = w
  return q
}

const turns = (): void => {
  const q = new Float32Array(4)
  fill(q, 9.0)
  quatIdentity(q, 0)
  checkArray("quat: identity", q, [0.0, 0.0, 0.0, 1.0])

  // Half of a quarter turn is 45 degrees, whose sine and cosine are both the
  // root of a half. The axis is of length 2.
  quatFromAxis(q, 0, 0.0, 0.0, 2.0, HALF_PI)
  checkArray("quat: a quarter turn about +Z", q, [0.0, 0.0, ROOT_HALF, ROOT_HALF])
  // The square of 1e-30 is 0 in an f32.
  quatFromAxis(q, 0, toF32(1e-30), 0.0, 0.0, HALF_PI)
  checkArray("quat: tiny axis", q, [ROOT_HALF, 0.0, 0.0, ROOT_HALF])
  quatFromAxis(q, 0, 0.0, 0.0, 0.0, HALF_PI)
  checkArray("quat: no axis", q, [0.0, 0.0, 0.0, 1.0])
  quatFromAxis(q, 0, 0.0, NOT_A_NUMBER, 0.0, HALF_PI)
  checkArray("quat: an axis that is not a number", q, [0.0, 0.0, 0.0, 1.0])

  quatFromAngles(q, 0, HALF_PI, 0.0, 0.0)
  checkArray("quat: yaw is about +Y", q, [0.0, ROOT_HALF, 0.0, ROOT_HALF])
  quatFromAngles(q, 0, 0.0, HALF_PI, 0.0)
  checkArray("quat: pitch is about +X", q, [ROOT_HALF, 0.0, 0.0, ROOT_HALF])
  quatFromAngles(q, 0, 0.0, 0.0, HALF_PI)
  checkArray("quat: roll is about +Z", q, [0.0, 0.0, ROOT_HALF, ROOT_HALF])

  // Roll first, pitch second, yaw last: the product of the three, in reverse.
  const yaw = new Float32Array(4)
  const pitch = new Float32Array(4)
  const roll = new Float32Array(4)
  quatFromAxis(yaw, 0, 0.0, 1.0, 0.0, 0.5)
  quatFromAxis(pitch, 0, 1.0, 0.0, 0.0, -0.3)
  quatFromAxis(roll, 0, 0.0, 0.0, 1.0, 1.1)
  quatMultiply(roll, 0, pitch, 0, roll, 0)
  quatMultiply(roll, 0, yaw, 0, roll, 0)
  quatFromAngles(q, 0, 0.5, -0.3, 1.1)
  checkArray("quat: yaw * pitch * roll", q, widened(roll))

  // i * j = k, and j * i = -k.
  const i = four(1.0, 0.0, 0.0, 0.0)
  const j = four(0.0, 1.0, 0.0, 0.0)
  quatMultiply(q, 0, i, 0, j, 0)
  checkArray("quat: i * j", q, [0.0, 0.0, 1.0, 0.0])
  quatMultiply(q, 0, j, 0, i, 0)
  checkArray("quat: j * i", q, [0.0, 0.0, -1.0, 0.0])
  // (1i + 2j + 3k + 4) * (5i + 6j + 7k + 8), term by term.
  const a = four(1.0, 2.0, 3.0, 4.0)
  const b = four(5.0, 6.0, 7.0, 8.0)
  quatMultiply(q, 0, a, 0, b, 0)
  checkArray("quat: multiply, every element", q, [24.0, 48.0, 48.0, -6.0])
  quatMultiply(b, 0, a, 0, b, 0)
  checkArray("quat: multiply, in place of b", b, [24.0, 48.0, 48.0, -6.0])

  const long = four(0.0, 3.0, 0.0, 4.0)
  quatNormalize(long, 0)
  checkArray("quat: normalize", long, [0.0, 0.6, 0.0, 0.8])
  const tiny = four(0.0, toF32(3e-30), 0.0, toF32(4e-30))
  quatNormalize(tiny, 0)
  checkArray("quat: normalize, tiny", tiny, [0.0, 0.6, 0.0, 0.8])
  // Four unlike parts, of length 9.
  const uneven = four(2.0, -4.0, 5.0, 6.0)
  quatNormalize(uneven, 0)
  checkArray("quat: normalize, four unlike parts", uneven, [2.0 / 9.0, -4.0 / 9.0, 5.0 / 9.0, 6.0 / 9.0])
  const small = four(toF32(2e-30), toF32(-4e-30), toF32(5e-30), toF32(6e-30))
  quatNormalize(small, 0)
  checkArray("quat: normalize, four unlike parts, tiny", small, [2.0 / 9.0, -4.0 / 9.0, 5.0 / 9.0, 6.0 / 9.0])
  // The axis is of length 7.
  quatFromAxis(q, 0, 2.0, -3.0, 6.0, HALF_PI)
  checkArray("quat: about an axis with three unlike parts", q, [0.20203050891044216, -0.30304576336566325, 0.6060915267313265, ROOT_HALF])
  const none = four(0.0, 0.0, 0.0, 0.0)
  quatNormalize(none, 0)
  checkArray("quat: normalize, no length", none, [0.0, 0.0, 0.0, 1.0])
  const lost = four(0.0, NOT_A_NUMBER, 0.0, 1.0)
  quatNormalize(lost, 0)
  checkArray("quat: normalize, not a number", lost, [0.0, 0.0, 0.0, 1.0])

  // A quarter turn about +Z takes +X to +Y.
  const v = new Float32Array(3)
  quatFromAxis(q, 0, 0.0, 0.0, 1.0, HALF_PI)
  quatRotate(v, 0, q, 0, 1.0, 0.0, 0.0)
  checkArray("quat: rotate +X about +Z", v, [0.0, 1.0, 0.0])

  // The same turn as a matrix: column 0 is where +X goes, and so on. A point
  // with three unlike parts reads all nine.
  const m = new Float32Array(16)
  mat4Rotate(m, 1.0, 2.0, 3.0, 0.7)
  quatFromAxis(q, 0, 1.0, 2.0, 3.0, 0.7)
  quatRotate(v, 0, q, 0, 2.0, -3.0, 5.0)
  const moved: f64[] = []
  for (let row = 0; row < 3 && row + 8 < m.length; row++) {
    moved.push(2.0 * toF64(m[row]) - 3.0 * toF64(m[row + 4]) + 5.0 * toF64(m[row + 8]))
  }
  checkArray("quat: rotate agrees with mat4Rotate", v, moved)
  const composed = new Float32Array(16)
  mat4Compose(composed, 0.0, 0.0, 0.0, q, 0, 1.0, 1.0, 1.0)
  checkArray("quat: mat4Compose agrees with mat4Rotate", composed, widened(m))
}

// A place, a yaw and a size as one matrix, and as the three it stands for.
const placed = (): void => {
  const whole = new Float32Array(16)
  const move = new Float32Array(16)
  const turn = new Float32Array(16)
  const size = new Float32Array(16)
  const sized = new Float32Array(16)
  const product = new Float32Array(16)
  const q = new Float32Array(4)
  quatFromAngles(q, 0, 0.7, 0.0, 0.0)
  mat4Compose(whole, 5.0, -6.0, 7.0, q, 0, 2.0, 3.0, 4.0)
  mat4Translate(move, 5.0, -6.0, 7.0)
  mat4RotateY(turn, 0.7)
  mat4Scale(size, 2.0, 3.0, 4.0)
  mat4Multiply(sized, turn, size)
  mat4Multiply(product, move, sized)
  checkArray("quat: mat4Compose is a move, a yaw and a size", whole, widened(product))

  // A size of its own along each axis, and a turn that mixes all three.
  quatFromAxis(q, 0, 1.0, 2.0, 3.0, 0.7)
  mat4Compose(whole, 5.0, -6.0, 7.0, q, 0, 2.0, 3.0, 4.0)
  mat4Rotate(turn, 1.0, 2.0, 3.0, 0.7)
  mat4Multiply(sized, turn, size)
  mat4Multiply(product, move, sized)
  checkArray("quat: mat4Compose is a move, a turn and a size", whole, widened(product))
}

// The part `t` of the way from `a` to `b` is the turn by `angle` about the axis
// 1, 2, 3: as the quaternion of that turn, and as its matrix.
const checkBlend = (name: string, a: Float32Array, b: Float32Array, t: f32, angle: f32): void => {
  const q = new Float32Array(4)
  const want = new Float32Array(4)
  const m = new Float32Array(16)
  const turn = new Float32Array(16)
  quatSlerp(q, 0, a, 0, b, 0, t)
  quatFromAxis(want, 0, 1.0, 2.0, 3.0, angle)
  checkArray(name, q, widened(want))
  mat4Compose(m, 0.0, 0.0, 0.0, q, 0, 1.0, 1.0, 1.0)
  mat4Rotate(turn, 1.0, 2.0, 3.0, angle)
  checkArray(`${name}, as mat4Rotate`, m, widened(turn))
}

const blends = (): void => {
  const q = new Float32Array(4)
  const a = new Float32Array(4)
  const b = new Float32Array(4)
  quatFromAxis(a, 0, 1.0, 2.0, 3.0, 0.3)
  quatFromAxis(b, 0, -2.0, 1.0, 0.5, 2.1)
  quatSlerp(q, 0, a, 0, b, 0, 0.0)
  verdict("slerp: 0 is a, exactly", same(q, a))
  quatSlerp(q, 0, a, 0, b, 0, 1.0)
  verdict("slerp: 1 is b, exactly", same(q, b))
  quatSlerp(q, 0, a, 0, b, 0, -0.5)
  verdict("slerp: below 0 is a, exactly", same(q, a))
  quatSlerp(q, 0, a, 0, b, 0, 1.5)
  verdict("slerp: above 1 is b, exactly", same(q, b))
  // Half way between two turns about unlike axes is their sum, made of length 1.
  const sum = four(a[0] + b[0], a[1] + b[1], a[2] + b[2], a[3] + b[3])
  quatNormalize(sum, 0)
  quatSlerp(q, 0, a, 0, b, 0, 0.5)
  checkArray("slerp: half way between unlike axes", q, widened(sum))

  // Two turns about one axis, with an x, a y and a z part each.
  quatFromAxis(a, 0, 1.0, 2.0, 3.0, 0.4)
  quatFromAxis(b, 0, 1.0, 2.0, 3.0, 2.0)
  checkBlend("slerp: half way about a tilted axis", a, b, 0.5, 1.2)
  checkBlend("slerp: a quarter of the way about a tilted axis", a, b, 0.25, 0.8)
  // 2.8 one way and 2.8 the other are 0.683 apart, through half a turn. Both
  // have a w above 0, so only the whole dot product says which way is short.
  quatFromAxis(a, 0, 1.0, 2.0, 3.0, 2.8)
  quatFromAxis(b, 0, -1.0, -2.0, -3.0, 2.8)
  checkBlend("slerp: half way through half a turn", a, b, 0.5, 3.141592653589793)
  checkBlend("slerp: a quarter of the way through half a turn", a, b, 0.25, 2.9707963267948966)

  // Half way is the sum of the two, or their difference when their dot product
  // is below 0. It is 9 / 81 here, and below 0 with the y or the z part taken
  // away instead of added. Then it is -31 / 81, and above 0 with the z parts
  // divided.
  const from = four(2.0 / 9.0, -4.0 / 9.0, 5.0 / 9.0, 6.0 / 9.0)
  const near = four(4.0, -8.0, 10.0, 0.0)
  quatNormalize(near, 0)
  quatSlerp(q, 0, from, 0, four(2.0 / 9.0, -4.0 / 9.0, 5.0 / 9.0, -6.0 / 9.0), 0, 0.5)
  checkArray("slerp: the short way is the sum", q, widened(near))
  const apart = four(4.0, -8.0, 0.0, 12.0)
  quatNormalize(apart, 0)
  quatSlerp(q, 0, from, 0, four(-2.0 / 9.0, 4.0 / 9.0, 5.0 / 9.0, -6.0 / 9.0), 0, 0.5)
  checkArray("slerp: the short way is the difference", q, widened(apart))

  // From no turn to a quarter turn about +Z. Half of the way is 45 degrees,
  // whose quaternion holds the sine and cosine of 22.5; a quarter of it is 22.5
  // degrees, which holds those of 11.25.
  quatIdentity(a, 0)
  quatFromAxis(b, 0, 0.0, 0.0, 1.0, HALF_PI)
  quatSlerp(q, 0, a, 0, b, 0, 0.5)
  checkArray("slerp: half way", q, [0.0, 0.0, 0.3826834323650898, 0.9238795325112867])
  quatSlerp(q, 0, a, 0, b, 0, 0.25)
  checkArray("slerp: a quarter of the way", q, [0.0, 0.0, 0.19509032201612825, 0.9807852804032304])

  // The negative of a quaternion is the same turn, written the long way round.
  const far = four(0.0, 0.0, -nth(b, 2), -nth(b, 3))
  quatSlerp(q, 0, a, 0, far, 0, 0.5)
  checkArray("slerp: the short way round", q, [0.0, 0.0, 0.3826834323650898, 0.9238795325112867])
  quatSlerp(q, 0, a, 0, far, 0, 1.0)
  verdict("slerp: the short way ends at b, exactly", same(q, far))

  quatSlerp(q, 0, b, 0, b, 0, 0.5)
  checkArray("slerp: from a turn to itself", q, [0.0, 0.0, ROOT_HALF, ROOT_HALF])
  // An arccosine of the dot product, which rounds to 1, would lose this turn.
  quatFromAxis(b, 0, 0.0, 0.0, 1.0, toF32(0.00002))
  quatSlerp(q, 0, a, 0, b, 0, 0.5)
  checkValue("slerp: a very small turn", toF64(nth(q, 2)) * 200000.0, 1.0)

  quatFromAxis(b, 0, 0.0, 0.0, 1.0, HALF_PI)
  quatSlerp(b, 0, a, 0, b, 0, 0.5)
  checkArray("slerp: in place of b", b, [0.0, 0.0, 0.3826834323650898, 0.9238795325112867])
}

// Whether every function of `nish/gfx/quat` leaves its output alone at `at`,
// with `bad` as each array it takes in turn.
const quatRefuses = (bad: Float32Array, at: i32): boolean => {
  const q = four(0.0, 0.0, 0.0, 1.0)
  const out = new Float32Array(4)
  fill(bad, 9.0)
  fill(out, 9.0)
  quatIdentity(bad, at)
  quatFromAxis(bad, at, 0.0, 0.0, 1.0, 1.0)
  quatFromAngles(bad, at, 1.0, 1.0, 1.0)
  quatNormalize(bad, at)
  quatMultiply(bad, at, q, 0, q, 0)
  quatMultiply(out, 0, bad, at, q, 0)
  quatMultiply(out, 0, q, 0, bad, at)
  quatSlerp(bad, at, q, 0, q, 0, 0.5)
  quatSlerp(out, 0, bad, at, q, 0, 0.5)
  quatSlerp(out, 0, q, 0, bad, at, 0.5)
  quatRotate(out, 0, bad, at, 1.0, 2.0, 3.0)
  return all(bad, 9.0) && all(out, 9.0)
}

const offsets = (): void => {
  // Three poses in one array: a write to the middle one leaves the others.
  const poses = new Float32Array(12)
  fill(poses, 9.0)
  quatFromAxis(poses, 4, 0.0, 0.0, 1.0, HALF_PI)
  checkArray("offsets: the middle pose", poses, [
    9.0,
    9.0,
    9.0,
    9.0,
    0.0,
    0.0,
    ROOT_HALF,
    ROOT_HALF,
    9.0,
    9.0,
    9.0,
    9.0,
  ])
  quatIdentity(poses, 0)
  quatSlerp(poses, 8, poses, 0, poses, 4, 0.5)
  quatMultiply(poses, 0, poses, 8, poses, 8)
  // Two halves of a turn are the whole of it.
  checkArray("offsets: every pose", poses, [
    0.0,
    0.0,
    ROOT_HALF,
    ROOT_HALF,
    0.0,
    0.0,
    ROOT_HALF,
    ROOT_HALF,
    0.0,
    0.0,
    0.3826834323650898,
    0.9238795325112867,
  ])
  const v = new Float32Array(5)
  quatRotate(v, 2, poses, 4, 1.0, 0.0, 0.0)
  checkArray("offsets: a vector at the end", v, [0.0, 0.0, 0.0, 1.0, 0.0])

  verdict("short: a quaternion of three floats", quatRefuses(new Float32Array(3), 0))
  verdict("short: an empty array", quatRefuses(new Float32Array(0), 0))
  verdict("short: one past the last quaternion", quatRefuses(new Float32Array(8), 5))
  verdict("short: before the start", quatRefuses(new Float32Array(8), -1))
  verdict("short: the greatest offset", quatRefuses(new Float32Array(8), I32_MAX))
  verdict("short: the least offset", quatRefuses(new Float32Array(8), I32_MIN))
  fill(v, 9.0)
  quatRotate(v, 3, poses, 0, 1.0, 2.0, 3.0)
  quatRotate(v, -1, poses, 0, 1.0, 2.0, 3.0)
  quatRotate(v, I32_MAX, poses, 0, 1.0, 2.0, 3.0)
  verdict("short: a vector past the end", all(v, 9.0))
}

// The planes of a camera at the origin that looks down -Z with a view of 90
// degrees each way. Its four sides are x = z, x = -z, y = z and y = -z.
const cullPlanes = (planes: Float32Array, near: f32, far: f32): void => {
  const projection = new Float32Array(16)
  mat4Perspective(projection, HALF_PI, 1.0, near, far)
  frustumPlanes(planes, projection)
}

// A camera is seven numbers: its turn, then the place of its eye.
const cameraAt = (x: f32, y: f32, z: f32, yaw: f32, pitch: f32, roll: f32): Float32Array => {
  const camera = new Float32Array(7)
  quatFromAngles(camera, 0, yaw, pitch, roll)
  camera[4] = x
  camera[5] = y
  camera[6] = z
  return camera
}

// The planes of `projection` seen from `camera`.
const cameraPlanes = (planes: Float32Array, projection: Float32Array, camera: Float32Array): void => {
  const both = new Float32Array(16)
  mat4Compose(both, nth(camera, 4), nth(camera, 5), nth(camera, 6), camera, 0, 1.0, 1.0, 1.0)
  mat4Invert(both, both)
  mat4Multiply(both, projection, both)
  frustumPlanes(planes, both)
}

// Whether a sphere is seen whose centre is x, y, z to the camera: the planes are
// in the world, so the centre is put there first.
const seen = (planes: Float32Array, camera: Float32Array, x: f32, y: f32, z: f32, radius: f32): boolean => {
  const at = new Float32Array(3)
  quatRotate(at, 0, camera, 0, x, y, z)
  return frustumSphere(planes, at[0] + nth(camera, 4), at[1] + nth(camera, 5), at[2] + nth(camera, 6), radius)
}

// Each of the six planes has a sphere of radius 1 that only just touches the
// view across it, and one that only just does not. Across a side, a centre may
// be the root of 2 past the edge.
const cullEdges = (name: string, planes: Float32Array, camera: Float32Array): void => {
  verdict(`${name}: the middle`, seen(planes, camera, 0.0, 0.0, -10.0, 1.0))
  verdict(
    `${name}: left`,
    seen(planes, camera, -11.41, 0.0, -10.0, 1.0) && !seen(planes, camera, -11.42, 0.0, -10.0, 1.0)
  )
  verdict(
    `${name}: right`,
    seen(planes, camera, 11.41, 0.0, -10.0, 1.0) && !seen(planes, camera, 11.42, 0.0, -10.0, 1.0)
  )
  verdict(
    `${name}: bottom`,
    seen(planes, camera, 0.0, -11.41, -10.0, 1.0) && !seen(planes, camera, 0.0, -11.42, -10.0, 1.0)
  )
  verdict(
    `${name}: top`,
    seen(planes, camera, 0.0, 11.41, -10.0, 1.0) && !seen(planes, camera, 0.0, 11.42, -10.0, 1.0)
  )
  // The near plane is at 1: a sphere of radius 3 there still touches the sides.
  verdict(
    `${name}: near`,
    seen(planes, camera, 0.0, 0.0, 1.99, 3.0) && !seen(planes, camera, 0.0, 0.0, 2.01, 3.0)
  )
}

// The far plane is at 100.
const cullFar = (name: string, planes: Float32Array, camera: Float32Array): void =>
  verdict(
    `${name}: far`,
    seen(planes, camera, 0.0, 0.0, -100.9, 1.0) && !seen(planes, camera, 0.0, 0.0, -101.1, 1.0)
  )

// Whether `frustumSpheres4` answers what `frustumSphere` does for 400 spheres
// in and around the view, and sees some of them and not others.
const cullsAgree = (planes: Float32Array): boolean => {
  const xs = new Float32Array(400)
  const ys = new Float32Array(400)
  const zs = new Float32Array(400)
  const radii = new Float32Array(400)
  let seed: u32 = 1
  for (let i = 0; i < xs.length && i < ys.length && i < zs.length && i < radii.length; i++) {
    seed = seed * 1664525 + 1013904223
    xs[i] = toF32(toF64((seed >> 8) & 255) * 0.5 - 64.0)
    ys[i] = toF32(toF64((seed >> 16) & 255) * 0.5 - 64.0)
    zs[i] = toF32(toF64(seed >> 24) * -0.5 + 10.0)
    radii[i] = toF32(toF64((seed >> 4) & 15) * 0.25)
  }
  let count: f64 = 0.0
  for (let at: i32 = 0; at < 400; at += 4) {
    let one: i32 = 0
    for (let lane: i32 = 0; lane < 4; lane++) {
      const i: i32 = at + lane
      if (i < 0 || i >= xs.length || i >= ys.length || i >= zs.length || i >= radii.length) {
        return false
      }
      if (frustumSphere(planes, xs[i], ys[i], zs[i], radii[i])) {
        one = one | (1 << lane)
        count = count + 1.0
      }
    }
    if (one !== frustumSpheres4(planes, xs, ys, zs, radii, at)) {
      return false
    }
  }
  return count > 40.0 && count < 360.0
}

const culls = (): void => {
  const planes = new Float32Array(24)
  const still = cameraAt(0.0, 0.0, 0.0, 0.0, 0.0, 0.0)
  cullPlanes(planes, 1.0, 100.0)
  checkArray("cull: planes", planes, [ROOT_HALF, 0.0, -ROOT_HALF, 0.0, -ROOT_HALF, 0.0, -ROOT_HALF, 0.0, 0.0, ROOT_HALF, -ROOT_HALF, 0.0, 0.0, -ROOT_HALF, -ROOT_HALF, 0.0, 0.0, 0.0, -1.0, -1.0, 0.0, 0.0, 1.0, toF64(planes[23])])
  // The far plane's distance goes through 1 / 99 in 32 bits, so it is as near
  // to 100 as that leaves it.
  verdict("cull: the far plane is at 100", Math.abs(toF64(planes[23]) - 100.0) < 0.001)
  cullEdges("cull", planes, still)
  // The near plane is 1 away, so a sphere of 1 about the eye just reaches it.
  const ones = new Float32Array(4)
  const zeros = new Float32Array(4)
  fill(ones, 1.0)
  verdict("cull: a sphere that only touches", frustumSphere(planes, 0.0, 0.0, 0.0, 1.0))
  verdict("cull: four that only touch", frustumSpheres4(planes, zeros, zeros, zeros, ones, 0) === 15)
  cullFar("cull", planes, still)
  verdict("cull: four agree with one", cullsAgree(planes))

  const reversed = new Float32Array(24)
  cullPlanes(reversed, 100.0, 1.0)
  cullEdges("cull reversed", reversed, still)
  cullFar("cull reversed", reversed, still)
  verdict("cull reversed: four agree with one", cullsAgree(reversed))

  // Reversed depth with no far plane: depth is near / distance. The plane that
  // would be the far one has no normal, and hides nothing.
  const endless = new Float32Array(16)
  endless[0] = 1.0
  endless[5] = 1.0
  endless[11] = -1.0
  endless[14] = 1.0
  frustumPlanes(reversed, endless)
  cullEdges("cull endless", reversed, still)
  verdict("cull endless: far", frustumSphere(reversed, 0.0, 0.0, -1000000.0, 1.0))

  // A camera that is turned about every axis and is away from the origin, so
  // that no plane has a part that is 0.
  const turned = cameraAt(3.0, -5.0, 7.0, 0.7, -0.4, 0.3)
  const projection = new Float32Array(16)
  const slanted = new Float32Array(24)
  mat4Perspective(projection, HALF_PI, 1.0, 1.0, 100.0)
  cameraPlanes(slanted, projection, turned)
  cullEdges("cull turned", slanted, turned)
  cullFar("cull turned", slanted, turned)
  verdict("cull turned: four agree with one", cullsAgree(slanted))
  mat4Perspective(projection, HALF_PI, 1.0, 100.0, 1.0)
  cameraPlanes(slanted, projection, turned)
  cullEdges("cull turned, reversed", slanted, turned)
  cullFar("cull turned, reversed", slanted, turned)
  verdict("cull turned, reversed: four agree with one", cullsAgree(slanted))
  cameraPlanes(slanted, endless, turned)
  cullEdges("cull turned, endless", slanted, turned)

  // Five things in arrays rounded up to eight, the three places past the last
  // one never seen. Things 0, 2 and 4 are in the view.
  const xs = new Float32Array(8)
  const zs = new Float32Array(8)
  const radii = new Float32Array(8)
  const ys = new Float32Array(8)
  fill(zs, -10.0)
  fill(radii, toF32(-1e30))
  for (let i = 0; i < 5; i++) {
    xs[i] = (i & 1) === 0 ? 0.0 : 50.0
    radii[i] = 1.0
  }
  verdict("cull: the first four", frustumSpheres4(planes, xs, ys, zs, radii, 0) === 5)
  verdict("cull: a padded last four", frustumSpheres4(planes, xs, ys, zs, radii, 4) === 1)
  verdict("cull: from any place", frustumSpheres4(planes, xs, ys, zs, radii, 1) === 10)
  verdict("cull: padding, with no far plane", frustumSpheres4(reversed, xs, ys, zs, radii, 4) === 1)

  verdict(
    "cull: not a number",
    !frustumSphere(planes, NOT_A_NUMBER, 0.0, -10.0, 1.0) && !frustumSphere(planes, 0.0, 0.0, -10.0, NOT_A_NUMBER)
  )
  radii[0] = NOT_A_NUMBER
  verdict("cull: not a number, of four", frustumSpheres4(planes, xs, ys, zs, radii, 0) === 4)
  fill(radii, 1.0)
  fill(xs, 0.0)
  const short = new Float32Array(7)
  fill(short, 1.0)
  verdict(
    "short: a group past an end",
    frustumSpheres4(planes, xs, ys, zs, radii, 4) === 15 &&
      frustumSpheres4(planes, xs, ys, zs, radii, 5) === 0 &&
      frustumSpheres4(planes, short, ys, zs, radii, 4) === 0 &&
      frustumSpheres4(planes, xs, short, zs, radii, 4) === 0 &&
      frustumSpheres4(planes, xs, ys, short, radii, 4) === 0 &&
      frustumSpheres4(planes, xs, ys, zs, short, 4) === 0
  )
  verdict(
    "short: a group off the ends of i32",
    frustumSpheres4(planes, xs, ys, zs, radii, -1) === 0 &&
      frustumSpheres4(planes, xs, ys, zs, radii, I32_MIN) === 0 &&
      frustumSpheres4(planes, xs, ys, zs, radii, I32_MAX) === 0
  )
  const few = new Float32Array(23)
  fill(few, 9.0)
  verdict(
    "short: planes",
    !frustumSphere(few, 0.0, 0.0, -10.0, 1.0) && frustumSpheres4(few, xs, ys, zs, radii, 0) === 0
  )
  frustumPlanes(few, endless)
  verdict("short: planes to write", all(few, 9.0))
  fill(planes, 9.0)
  frustumPlanes(planes, new Float32Array(15))
  verdict("short: the matrix of the planes", all(planes, 9.0))
}

const ray = (x: f32, y: f32, z: f32, dx: f32, dy: f32, dz: f32): Float32Array => {
  const r = new Float32Array(6)
  r[0] = x
  r[1] = y
  r[2] = z
  r[3] = dx
  r[4] = dy
  r[5] = dz
  return r
}

// The view of a 5 by 5 screen, from 0, 0, 5 at the origin, 90 degrees high.
// Pixel 3, 1 has its middle at 3.5 / 5 * 2 - 1 = 0.4 across and
// 1 - 1.5 / 5 * 2 = 0.4 up. The near plane is 1 away, so the ray starts at
// 0.4, 0.4, 4. It meets z = 0 at 2, 2, 0, which is 4 * sqrt(1.32) further on.
const clicks = (name: string, projection: Float32Array, reversed: boolean): void => {
  const view = new Float32Array(16)
  const both = new Float32Array(16)
  const r = new Float32Array(6)
  mat4LookAt(view, 0.0, 0.0, 5.0, 0.0, 0.0, 0.0)
  mat4Multiply(both, projection, view)
  const could = mat4Invert(both, both)
  const x: f32 = (3.5 / 5.0) * 2.0 - 1.0
  const y: f32 = 1.0 - (1.5 / 5.0) * 2.0
  const met = rayFromScreen(r, both, x, y, reversed)
  const root = Math.sqrt(1.32)
  verdict(`${name}: there is a ray`, could && met)
  checkArray(`${name}: the ray of a pixel`, r, [0.4, 0.4, 4.0, 0.4 / root, 0.4 / root, -1.0 / root])
  const far = 4.0 * root
  checkHit(`${name}: plane`, rayPlane(r, 0.0, 0.0, 1.0, 0.0), far)
  checkHit(`${name}: box`, rayBox(r, 1.5, 1.5, -1.0, 2.5, 2.5, 0.0), far)
  checkHit(`${name}: sphere`, raySphere(r, 2.0, 2.0, 0.0, 1.0), far - 1.0)
  checkHit(
    `${name}: triangle`,
    rayTriangle(r, 1.0, 1.0, 0.0, 4.0, 1.0, 0.0, 1.0, 4.0, 0.0),
    far
  )
  // The pixel across the middle from it meets none of them but the plane.
  rayFromScreen(r, both, -x, -y, reversed)
  verdict(
    `${name}: another pixel`,
    rayBox(r, 1.5, 1.5, -1.0, 2.5, 2.5, 0.0) === -1.0 &&
      raySphere(r, 2.0, 2.0, 0.0, 1.0) === -1.0 &&
      rayTriangle(r, 1.0, 1.0, 0.0, 4.0, 1.0, 0.0, 1.0, 4.0, 0.0) === -1.0
  )
}

// A pixel of a view twice as wide as it is high, from a camera that is turned
// about every axis. To the camera the pixel at 0.4, -0.2 is at 0.8, -0.2, -1.
const slantedClick = (name: string, projection: Float32Array, near: f32, reversed: boolean): void => {
  const camera = cameraAt(1.0, -2.0, 3.0, 0.7, -0.4, 0.3)
  const both = new Float32Array(16)
  const r = new Float32Array(6)
  const want = new Float32Array(6)
  mat4Compose(both, nth(camera, 4), nth(camera, 5), nth(camera, 6), camera, 0, 1.0, 1.0, 1.0)
  mat4Invert(both, both)
  mat4Multiply(both, projection, both)
  mat4Invert(both, both)
  rayFromScreen(r, both, 0.4, -0.2, reversed)
  quatRotate(want, 0, camera, 0, 0.8 * near, -0.2 * near, -near)
  want[0] = want[0] + nth(camera, 4)
  want[1] = want[1] + nth(camera, 5)
  want[2] = want[2] + nth(camera, 6)
  const root = Math.sqrt(1.68)
  quatRotate(want, 3, camera, 0, toF32(0.8 / root), toF32(-0.2 / root), toF32(-1.0 / root))
  checkArray(name, r, widened(want))
}

const screens = (): void => {
  const projection = new Float32Array(16)
  mat4Perspective(projection, HALF_PI, 1.0, 1.0, 100.0)
  clicks("ray", projection, false)
  mat4Perspective(projection, HALF_PI, 1.0, 100.0, 1.0)
  clicks("ray reversed", projection, true)
  fill(projection, 0.0)
  projection[0] = 1.0
  projection[5] = 1.0
  projection[11] = -1.0
  projection[14] = 1.0
  clicks("ray endless", projection, true)
  // A near plane 2 away: at 1, dividing by the last part of a point is the same
  // as multiplying by it.
  projection[0] = 0.5
  projection[14] = 2.0
  slantedClick("ray endless: from a turned camera", projection, 2.0, true)
  mat4Perspective(projection, HALF_PI, 2.0, 2.0, 100.0)
  slantedClick("ray: from a turned camera", projection, 2.0, false)
  mat4Perspective(projection, HALF_PI, 2.0, 100.0, 2.0)
  slantedClick("ray reversed: from a turned camera", projection, 2.0, true)

  // With no perspective every ray goes straight ahead, from its own place on
  // the near plane: a view 10 by 4, at 0.4 across and 0.5 up.
  const r = new Float32Array(6)
  mat4Orthographic(projection, 10.0, 4.0, 1.0, 100.0)
  mat4Invert(projection, projection)
  rayFromScreen(r, projection, 0.4, 0.5, false)
  checkArray("ray orthographic: the ray", r, [2.0, 1.0, -1.0, 0.0, 0.0, -1.0])

  const five = new Float32Array(5)
  fill(five, 9.0)
  verdict("short: a ray to write", !rayFromScreen(five, projection, 0.0, 0.0, false) && all(five, 9.0))
  fill(r, 9.0)
  verdict(
    "short: the matrix of a ray",
    !rayFromScreen(r, new Float32Array(15), 0.0, 0.0, false) && all(r, 9.0)
  )
  fill(projection, 0.0)
  verdict("ray: a matrix of zeros", !rayFromScreen(r, projection, 0.0, 0.0, false) && all(r, 9.0))
  mat4Identity(projection)
  put(projection, 10, 0.0)
  verdict("ray: a matrix with no depth", !rayFromScreen(r, projection, 0.0, 0.0, false) && all(r, 9.0))
  // The near plane is at infinity here, on every axis.
  fill(projection, 1.0)
  put(projection, 15, 0.0)
  verdict("ray: no near plane", !rayFromScreen(r, projection, 0.0, 0.0, false) && all(r, 9.0))
}

// A ray with three unlike parts in its place and in its direction, which is 2,
// -3, 6 over 7. After 14 it is at 5, -8, 15.
const slantedHits = (): void => {
  const r = ray(1.0, -2.0, 3.0, 2.0 / 7.0, -3.0 / 7.0, 6.0 / 7.0)
  // The centre is 3, 4, 1 from that place, which is at right angles to the ray.
  checkHit("slanted: sphere", raySphere(r, 8.0, -4.0, 16.0, 6.0), 14.0 - Math.sqrt(10.0))
  checkHit("slanted: sphere, past its edge", raySphere(r, 8.0, -4.0, 16.0, 5.0), -1.0)
  checkHit("slanted: plane", rayPlane(r, 1.0, -2.0, 4.0, -81.0), 14.0)

  // A quarter of one side and half of the other from the first corner.
  checkHit("slanted: triangle", rayTriangle(r, 1.0, -9.0, 15.0, 5.0, -1.0, 11.0, 7.0, -11.0, 17.0), 14.0)
  // The same triangle moved so that the ray passes each of its sides.
  checkHit("slanted: triangle, past the first side", rayTriangle(r, 7.0, -11.0, 17.0, 11.0, -3.0, 13.0, 13.0, -13.0, 19.0), -1.0)
  checkHit("slanted: triangle, past the second side", rayTriangle(r, 3.0, -5.0, 13.0, 7.0, 3.0, 9.0, 9.0, -7.0, 15.0), -1.0)
  checkHit("slanted: triangle, past the third side", rayTriangle(r, -1.0, -13.0, 17.0, 3.0, -5.0, 13.0, 5.0, -15.0, 19.0), -1.0)

  // The side of a box that the ray meets last is where it goes in.
  checkHit("slanted: box, in by x", rayBox(r, 5.0, -13.0, 14.0, 9.0, -7.0, 30.0), 14.0)
  checkHit("slanted: box, in by y", rayBox(r, 4.0, -13.0, 14.0, 9.0, -8.0, 30.0), 14.0)
  checkHit("slanted: box, in by z", rayBox(r, 4.0, -13.0, 15.0, 9.0, -7.0, 30.0), 14.0)
  // And the side it meets first is where it comes out.
  checkHit("slanted: box, out by x", rayBox(r, 0.0, -9.0, 2.0, 5.0, 0.0, 16.0), 14.0)
  checkHit("slanted: box, out by y", rayBox(r, 0.0, -8.0, 2.0, 6.0, 0.0, 16.0), 14.0)
  checkHit("slanted: box, out by z", rayBox(r, 0.0, -9.0, 2.0, 6.0, 0.0, 15.0), 14.0)
}

const hits = (): void => {
  const r = ray(0.0, 0.0, 10.0, 0.0, 0.0, -1.0)
  const back = ray(0.0, 0.0, 10.0, 0.0, 0.0, 1.0)
  const middle = ray(0.0, 0.0, 0.0, 1.0, 0.0, 0.0)

  checkHit("sphere: ahead", raySphere(r, 0.0, 0.0, 0.0, 2.0), 8.0)
  // 0.6 off the middle of a sphere of 1 is 0.8 before the nearest point.
  checkHit("sphere: off the middle", raySphere(r, 0.6, 0.0, 0.0, 1.0), 9.2)
  checkHit("sphere: its edge", raySphere(r, 2.0, 0.0, 0.0, 2.0), 10.0)
  checkHit("sphere: past its edge", raySphere(r, 2.001, 0.0, 0.0, 2.0), -1.0)
  checkHit("sphere: from inside", raySphere(r, 0.0, 0.0, 9.0, 2.0), 3.0)
  checkHit("sphere: from its surface, inwards", raySphere(r, 0.0, 0.0, 8.0, 2.0), 0.0)
  checkHit("sphere: from its surface, outwards", raySphere(r, 0.0, 0.0, 12.0, 2.0), 0.0)
  checkHit("sphere: a radius of 0", raySphere(r, 0.0, 0.0, 0.0, 0.0), 10.0)
  checkHit("sphere: behind", raySphere(back, 0.0, 0.0, 0.0, 2.0), -1.0)
  checkHit("sphere: a radius below 0", raySphere(r, 0.0, 0.0, 0.0, -2.0), -1.0)
  checkHit("sphere: not a number", raySphere(r, 0.0, 0.0, 0.0, NOT_A_NUMBER), -1.0)

  checkHit("box: ahead", rayBox(r, -1.0, -1.0, -1.0, 1.0, 1.0, 1.0), 9.0)
  checkHit("box: its edge", rayBox(r, 0.0, -1.0, -1.0, 1.0, 1.0, 1.0), 9.0)
  checkHit("box: beside, along x", rayBox(r, 0.5, -1.0, -1.0, 1.0, 1.0, 1.0), -1.0)
  checkHit("box: beside, along y", rayBox(r, -1.0, -1.0, -1.0, 1.0, -0.5, 1.0), -1.0)
  checkHit("box: beside, along z", rayBox(middle, 1.0, -1.0, 1.0, 2.0, 1.0, 2.0), -1.0)
  checkHit("box: along +x", rayBox(middle, 3.0, -1.0, -1.0, 4.0, 1.0, 1.0), 3.0)
  checkHit("box: from inside", rayBox(middle, -1.0, -1.0, -1.0, 4.0, 1.0, 1.0), 4.0)
  checkHit("box: from a face, inwards", rayBox(middle, 0.0, -1.0, -1.0, 4.0, 1.0, 1.0), 0.0)
  checkHit("box: from a face, outwards", rayBox(middle, -4.0, -1.0, -1.0, 0.0, 1.0, 1.0), 0.0)
  checkHit("box: behind", rayBox(back, -1.0, -1.0, -1.0, 1.0, 1.0, 1.0), -1.0)
  // A slope of 3 up for 4 along: it is at x = 4 after 5, where y is 3.
  const slope = ray(0.0, 0.0, 0.0, 0.8, 0.6, 0.0)
  checkHit("box: along its greatest y", rayBox(middle, 3.0, -1.0, -1.0, 4.0, 0.0, 1.0), 3.0)
  // At 45 degrees it is at x = 1, where the box starts, just as y reaches 1,
  // where it ends: one point of the box, sqrt(2) away.
  const edge = ray(0.0, 0.0, 0.0, 0.70710678, 0.70710678, 0.0)
  checkHit("box: one edge of it", rayBox(edge, 1.0, -1.0, -1.0, 2.0, 1.0, 1.0), 1.4142135623730951)
  checkHit("box: on a slope", rayBox(slope, 4.0, 2.0, -1.0, 5.0, 4.0, 1.0), 5.0)
  checkHit("box: over a slope", rayBox(slope, 4.0, 4.0, -1.0, 5.0, 5.0, 1.0), -1.0)
  checkHit("box: not a number", rayBox(r, -1.0, -1.0, NOT_A_NUMBER, 1.0, 1.0, 1.0), -1.0)

  // The ground at a height of 3, from 10 above it on a slope and from below.
  const down = ray(0.0, 13.0, 0.0, 0.6, -0.8, 0.0)
  checkHit("plane: on a slope", rayPlane(down, 0.0, 1.0, 0.0, -3.0), 12.5)
  checkHit("plane: a normal of any length", rayPlane(down, 0.0, 4.0, 0.0, -12.0), 12.5)
  const up = ray(0.0, 0.0, 0.0, 0.0, 1.0, 0.0)
  checkHit("plane: from below", rayPlane(up, 0.0, 1.0, 0.0, -3.0), 3.0)
  checkHit("plane: behind", rayPlane(up, 0.0, 1.0, 0.0, 3.0), -1.0)
  checkHit("plane: from on it", rayPlane(up, 0.0, 1.0, 0.0, 0.0), 0.0)
  checkHit("plane: along it", rayPlane(middle, 0.0, 1.0, 0.0, -3.0), -1.0)

  checkHit(
    "triangle: ahead",
    rayTriangle(r, -1.0, -1.0, 2.0, 1.0, -1.0, 2.0, 0.0, 2.0, 2.0),
    8.0
  )
  checkHit(
    "triangle: from its other side",
    rayTriangle(r, 1.0, -1.0, 2.0, -1.0, -1.0, 2.0, 0.0, 2.0, 2.0),
    8.0
  )
  // A slanted one: x from 0 to 4 as z goes from 4 to 0, so z is 3 at x = 1.
  const slant = ray(1.0, 0.0, 10.0, 0.0, 0.0, -1.0)
  checkHit(
    "triangle: slanted",
    rayTriangle(slant, 0.0, -9.0, 4.0, 4.0, 0.0, 0.0, 0.0, 9.0, 4.0),
    7.0
  )
  checkHit(
    "triangle: past the first edge",
    rayTriangle(r, -1.0, 0.5, 2.0, 1.0, 0.5, 2.0, 0.0, 2.0, 2.0),
    -1.0
  )
  checkHit(
    "triangle: past the second edge",
    rayTriangle(r, -3.0, -1.0, 2.0, -0.5, -1.0, 2.0, -0.5, 2.0, 2.0),
    -1.0
  )
  checkHit(
    "triangle: past the third edge",
    rayTriangle(r, 0.5, -1.0, 2.0, 3.0, -1.0, 2.0, 0.5, 2.0, 2.0),
    -1.0
  )
  checkHit(
    "triangle: past a corner",
    rayTriangle(r, -3.0, -1.0, 2.0, -1.0, -1.0, 2.0, -2.0, 2.0, 2.0),
    -1.0
  )
  checkHit(
    "triangle: its corner",
    rayTriangle(r, 0.0, 0.0, 2.0, 1.0, 0.0, 2.0, 0.0, 1.0, 2.0),
    8.0
  )
  checkHit(
    "triangle: its second corner",
    rayTriangle(r, -1.0, 0.0, 2.0, 0.0, 0.0, 2.0, -1.0, 1.0, 2.0),
    8.0
  )
  checkHit(
    "triangle: from on it",
    rayTriangle(r, -1.0, -1.0, 10.0, 1.0, -1.0, 10.0, 0.0, 2.0, 10.0),
    0.0
  )
  // The middle of the side between the second corner and the third.
  checkHit(
    "triangle: its far side",
    rayTriangle(r, -1.0, -1.0, 2.0, 1.0, -1.0, 2.0, -1.0, 1.0, 2.0),
    8.0
  )
  checkHit(
    "triangle: behind",
    rayTriangle(back, -1.0, -1.0, 2.0, 1.0, -1.0, 2.0, 0.0, 2.0, 2.0),
    -1.0
  )
  checkHit(
    "triangle: along it",
    rayTriangle(middle, 1.0, 0.0, -1.0, 2.0, 0.0, -1.0, 1.0, 0.0, 2.0),
    -1.0
  )
  checkHit(
    "triangle: no area",
    rayTriangle(r, 0.0, 0.0, 2.0, 0.0, 0.0, 2.0, 0.0, 0.0, 2.0),
    -1.0
  )

  const five = new Float32Array(5)
  verdict(
    "short: a ray",
    raySphere(five, 0.0, 0.0, 0.0, 2.0) === -1.0 &&
      rayBox(five, -1.0, -1.0, -1.0, 1.0, 1.0, 1.0) === -1.0 &&
      rayPlane(five, 0.0, 0.0, 1.0, 0.0) === -1.0 &&
      rayTriangle(five, -1.0, -1.0, 2.0, 1.0, -1.0, 2.0, 0.0, 2.0, 2.0) === -1.0
  )
}

// A second in `steps` frames: from 0 to 10 at a rate of 2, and the angle of 350
// degrees to that of 10 at the same rate.
const eased = (steps: i32): void => {
  const dt: f64 = 1.0 / toF64(steps)
  let value: f64 = 0.0
  let angle: f64 = 6.108652381980153
  for (let i: i32 = 0; i < steps; i++) {
    value = dampTo(value, 10.0, 2.0, dt)
    angle = dampAngle(angle, 0.17453292519943295, 2.0, dt)
  }
  // What is left of a gap after a second at a rate of 2 is e^-2, 0.1353352832.
  checkValue(`ease: ${steps} steps a second`, value, 8.646647167633873)
  checkValue(`ease: an angle in ${steps} steps`, angle, 6.457718232379019 - 0.3490658503988659 * 0.1353352832366127)
}

const eases = (): void => {
  // One step is an odd count: a value sent to the wrong side of its target comes
  // back after two.
  eased(1)
  eased(30)
  eased(60)
  eased(144)
  checkValue("ease: one step", dampTo(3.0, 10.0, 2.0, 0.5), 7.424843911799904)
  checkValue("ease: one step of an angle", dampAngle(3.0, 2.0, 2.0, 0.5), 2.367879441171442)
  checkValue("ease: no time", dampTo(3.0, 10.0, 2.0, 0.0), 3.0)
  checkValue("ease: time that runs back", dampTo(3.0, 10.0, 2.0, -1.0), 3.0)
  checkValue("ease: a rate below 0", dampTo(3.0, 10.0, -2.0, 1.0), 3.0)
  checkValue("ease: time and rate both below 0", dampTo(3.0, 10.0, -2.0, -1.0), 3.0)
  verdict("ease: no time, over a wide gap, exactly", dampTo(0.1, 100000000000000000.0, 2.0, 0.0) === 0.1)
  checkValue("ease: a long time", dampTo(3.0, 10.0, 2.0, 1000.0), 10.0)

  // 350 to 10 degrees goes up through 360, and 10 to 350 down through 0.
  checkValue("ease: an angle up through a turn", dampAngle(6.108652381980153, 0.17453292519943295, 2.0, 1000.0), 6.457718232379019)
  checkValue("ease: an angle down through 0", dampAngle(0.17453292519943295, 6.108652381980153, 2.0, 1000.0), -0.17453292519943295)
  checkValue("ease: an angle in another turn", dampAngle(0.0, 13.566370614359172, 2.0, 1000.0), 1.0)
  checkValue("ease: an angle, no time", dampAngle(1.0, 2.0, 2.0, 0.0), 1.0)

  checkValue("smoothstep: before", smoothstep(10.0, 20.0, 9.0), 0.0)
  checkValue("smoothstep: a quarter", smoothstep(10.0, 20.0, 12.5), 0.15625)
  checkValue("smoothstep: half", smoothstep(10.0, 20.0, 15.0), 0.5)
  checkValue("smoothstep: after", smoothstep(10.0, 20.0, 21.0), 1.0)
  checkValue("smoothstep: downward", smoothstep(20.0, 10.0, 12.5), 0.84375)
  checkValue("smoothstep: below equal edges", smoothstep(1.0, 1.0, 0.5), 0.0)
  checkValue("smoothstep: on equal edges", smoothstep(1.0, 1.0, 1.0), 1.0)
}

// Every function that takes an array takes one the module holds. The build is
// the check: a parameter bound to a second name is refused there.
const held = (): void => {
  mat4Translate(HELD_A, 1.0, 2.0, 3.0)
  mat4Scale(HELD_A, 1.0, 2.0, 3.0)
  mat4RotateY(HELD_A, 1.0)
  mat4Rotate(HELD_A, 0.0, 1.0, 0.0, 1.0)
  mat4Orthographic(HELD_A, 2.0, 2.0, 1.0, 3.0)
  mat4Perspective(HELD_A, HALF_PI, 1.0, 1.0, 101.0)
  mat4LookAt(HELD_B, 0.0, 0.0, 5.0, 0.0, 0.0, 0.0)
  mat4Multiply(HELD_C, HELD_A, HELD_B)
  frustumPlanes(HELD_PLANES, HELD_C)
  fill(HELD_RADII, 1.0)
  verdict("held: one sphere", frustumSphere(HELD_PLANES, 0.0, 0.0, 0.0, 1.0))
  verdict("held: four spheres", frustumSpheres4(HELD_PLANES, HELD_SPOTS, HELD_SPOTS, HELD_SPOTS, HELD_RADII, 0) === 15)
  verdict("held: an inverse", mat4Invert(HELD_A, HELD_C))
  verdict("held: a ray", rayFromScreen(HELD_RAY, HELD_A, 0.0, 0.0, false))
  // The eye is at 5 and the near plane 1 ahead of it, so rays start at 4.
  checkHit("held: a sphere", raySphere(HELD_RAY, 0.0, 0.0, 0.0, 1.0), 3.0)
  checkHit("held: a box", rayBox(HELD_RAY, -1.0, -1.0, -1.0, 1.0, 1.0, 1.0), 3.0)
  checkHit("held: a plane", rayPlane(HELD_RAY, 0.0, 0.0, 1.0, 0.0), 4.0)
  checkHit("held: a triangle", rayTriangle(HELD_RAY, -1.0, -1.0, 0.0, 1.0, -1.0, 0.0, 0.0, 2.0, 0.0), 4.0)

  quatIdentity(HELD_A, 0)
  quatFromAxis(HELD_A, 0, 0.0, 1.0, 0.0, HALF_PI)
  quatFromAngles(HELD_B, 0, HALF_PI, 0.0, 0.0)
  quatNormalize(HELD_B, 0)
  quatSlerp(HELD_C, 0, HELD_A, 0, HELD_B, 0, 0.5)
  quatMultiply(HELD_C, 4, HELD_C, 0, HELD_A, 0)
  mat4Identity(HELD_B)
  mat4Compose(HELD_B, 1.0, 2.0, 3.0, HELD_C, 4, 1.0, 1.0, 1.0)
  quatRotate(HELD_SPOTS, 0, HELD_C, 4, 1.0, 1.0, 1.0)
  // Two quarter turns about y make x and z change sign.
  verdict("held: quaternions", near(toF64(HELD_SPOTS[0]), -1.0) && near(toF64(HELD_SPOTS[1]), 1.0))
}

export const main = (): number => {
  turns()
  placed()
  blends()
  offsets()
  culls()
  screens()
  hits()
  slantedHits()
  eases()
  held()
  if (failures[0] > 0.0) {
    console.log(`${failures[0]} failed`)
    return 1
  }
  console.log("all passed")
  return 0
}
