// `nish/gfx/mat4`: every function against values worked out by hand, under
// `--deny-panics`, so the build itself proves the module has no panic site.
// The matrices are column-major: element `column * 4 + row`.
//
// Values that went through `Math.tan`, `Math.sin`, `Math.cos` or a division
// by a square root are compared within 1e-6; the rest are exact.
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

// Prints the verdict and answers whether the matrix matched.
const check = (name: string, got: Float32Array, want: f64[]): boolean => {
  if (got.length !== want.length) {
    console.log(`FAIL ${name}: ${got.length} elements, want ${want.length}`)
    return false
  }
  for (let i = 0; i < got.length && i < want.length; i++) {
    let delta: f64 = toF64(got[i]) - want[i]
    if (delta < 0.0) {
      delta = -delta
    }
    // A NaN fails: no comparison with it holds.
    if (!(delta <= 0.000001)) {
      console.log(`FAIL ${name}: element ${i} is ${toF64(got[i])}, want ${want[i]}`)
      return false
    }
  }
  console.log(`PASS ${name}`)
  return true
}

const fill = (m: Float32Array, v: f32): void => {
  for (let i = 0; i < m.length; i++) {
    m[i] = v
  }
}

export const main = (): number => {
  const m: Float32Array = new Float32Array(16)
  const a: Float32Array = new Float32Array(16)
  const b: Float32Array = new Float32Array(16)
  const halfPi: f32 = 1.5707964
  let ok = true

  fill(m, 9.0)
  mat4Identity(m)
  ok = check("identity", m, [1.0, 0.0, 0.0, 0.0, 0.0, 1.0, 0.0, 0.0, 0.0, 0.0, 1.0, 0.0, 0.0, 0.0, 0.0, 1.0]) && ok

  // fovY 90 degrees: f = 1 / tan(45 degrees) = 1. Aspect 2, near 1, far 3:
  // [0] = f / 2, [10] = 3 / (1 - 3), [14] = 1 * 3 / (1 - 3).
  fill(m, 9.0)
  mat4Perspective(m, halfPi, 2.0, 1.0, 3.0)
  ok = check("perspective", m, [0.5, 0.0, 0.0, 0.0, 0.0, 1.0, 0.0, 0.0, 0.0, 0.0, -1.5, -1.0, 0.0, 0.0, -1.5, 0.0]) && ok
  // WebGPU depth: z = -near lands on 0 and z = -far on 1, after the divide by
  // w = -z. The third row is [10] * z + [14].
  const zNear: f64 = toF64(m[10]) * -1.0 + toF64(m[14])
  const zFar: f64 = (toF64(m[10]) * -3.0 + toF64(m[14])) / 3.0
  console.log(`perspective depth: near ${zNear}, far ${zFar}`)

  // Reversed depth is the same call with the planes swapped: [10] = 1 / (3 - 1)
  // and [14] = 3 * 1 / (3 - 1). The near plane, still at z = -1, lands on 1 and
  // the far one on 0.
  fill(m, 9.0)
  mat4Perspective(m, halfPi, 2.0, 3.0, 1.0)
  ok = check("perspective: reversed", m, [0.5, 0.0, 0.0, 0.0, 0.0, 1.0, 0.0, 0.0, 0.0, 0.0, 0.5, -1.0, 0.0, 0.0, 1.5, 0.0]) && ok
  const rNear: f64 = toF64(m[10]) * -1.0 + toF64(m[14])
  const rFar: f64 = (toF64(m[10]) * -3.0 + toF64(m[14])) / 3.0
  console.log(`reversed depth: near ${rNear}, far ${rFar}`)

  // A box 4 wide and 8 high, from 1 to 5 away: 2 / 4, 2 / 8, 1 / (1 - 5) and
  // 1 / (1 - 5), so z = -1 gives 0 and z = -5 gives 1, with no divide.
  fill(m, 9.0)
  mat4Orthographic(m, 4.0, 8.0, 1.0, 5.0)
  ok = check("orthographic", m, [0.5, 0.0, 0.0, 0.0, 0.0, 0.25, 0.0, 0.0, 0.0, 0.0, -0.25, 0.0, 0.0, 0.0, -0.25, 1.0]) && ok
  // Swapped: 1 / (5 - 1) and 5 / (5 - 1), so z = -1 gives 1 and z = -5 gives 0.
  fill(m, 9.0)
  mat4Orthographic(m, 4.0, 8.0, 5.0, 1.0)
  ok = check("orthographic: reversed", m, [0.5, 0.0, 0.0, 0.0, 0.0, 0.25, 0.0, 0.0, 0.0, 0.0, 0.25, 0.0, 0.0, 0.0, 1.25, 1.0]) && ok

  // From (0, 0, 5) at the origin: the axes stay, and the world moves 5 away.
  fill(m, 9.0)
  mat4LookAt(m, 0.0, 0.0, 5.0, 0.0, 0.0, 0.0)
  ok = check("lookAt: down -Z", m, [1.0, 0.0, 0.0, 0.0, 0.0, 1.0, 0.0, 0.0, 0.0, 0.0, 1.0, 0.0, 0.0, 0.0, -5.0, 1.0]) && ok

  // From (0, 3, 4) at the origin, a 3-4-5 triangle: forward (0, -0.6, -0.8),
  // right (1, 0, 0), up (0, 0.8, -0.6). The eye is 5 along forward.
  fill(m, 9.0)
  mat4LookAt(m, 0.0, 3.0, 4.0, 0.0, 0.0, 0.0)
  ok = check("lookAt: tilted", m, [1.0, 0.0, 0.0, 0.0, 0.0, 0.8, 0.6, 0.0, 0.0, -0.6, 0.8, 0.0, 0.0, 0.0, -5.0, 1.0]) && ok

  // From (4, 0, 3) at the origin: forward (-0.8, 0, -0.6), right (0.6, 0, -0.8),
  // up (0, 1, 0). Right dot eye is 0, forward dot eye is -5.
  fill(m, 9.0)
  mat4LookAt(m, 4.0, 0.0, 3.0, 0.0, 0.0, 0.0)
  ok = check("lookAt: turned", m, [0.6, 0.0, 0.8, 0.0, 0.0, 1.0, 0.0, 0.0, -0.8, 0.0, 0.6, 0.0, 0.0, 0.0, -5.0, 1.0]) && ok

  // An eye at its target looks down -Z: only the move by -eye is left.
  fill(m, 9.0)
  mat4LookAt(m, 1.0, 2.0, 3.0, 1.0, 2.0, 3.0)
  ok = check("lookAt: eye at target", m, [1.0, 0.0, 0.0, 0.0, 0.0, 1.0, 0.0, 0.0, 0.0, 0.0, 1.0, 0.0, -1.0, -2.0, -3.0, 1.0]) && ok

  // Straight down from (0, 5, 0): forward (0, -1, 0), right falls back to +X,
  // up is right cross forward, (0, 0, -1).
  fill(m, 9.0)
  mat4LookAt(m, 0.0, 5.0, 0.0, 0.0, 0.0, 0.0)
  ok = check("lookAt: straight down", m, [1.0, 0.0, 0.0, 0.0, 0.0, 0.0, 1.0, 0.0, 0.0, -1.0, 0.0, 0.0, 0.0, 0.0, -5.0, 1.0]) && ok

  fill(m, 9.0)
  mat4Translate(m, 1.0, 2.0, 3.0)
  ok = check("translate", m, [1.0, 0.0, 0.0, 0.0, 0.0, 1.0, 0.0, 0.0, 0.0, 0.0, 1.0, 0.0, 1.0, 2.0, 3.0, 1.0]) && ok

  fill(m, 9.0)
  mat4Scale(m, 2.0, 3.0, 4.0)
  ok = check("scale", m, [2.0, 0.0, 0.0, 0.0, 0.0, 3.0, 0.0, 0.0, 0.0, 0.0, 4.0, 0.0, 0.0, 0.0, 0.0, 1.0]) && ok

  fill(m, 9.0)
  mat4RotateY(m, 0.0)
  ok = check("rotateY: 0", m, [1.0, 0.0, 0.0, 0.0, 0.0, 1.0, 0.0, 0.0, 0.0, 0.0, 1.0, 0.0, 0.0, 0.0, 0.0, 1.0]) && ok

  // A quarter turn takes +Z, the third column, to +X, and +X to -Z.
  fill(m, 9.0)
  mat4RotateY(m, halfPi)
  ok = check("rotateY: quarter turn", m, [0.0, 0.0, -1.0, 0.0, 0.0, 1.0, 0.0, 0.0, 1.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 1.0]) && ok

  // 30 degrees: cos is sqrt(3) / 2, sin is 1 / 2.
  fill(m, 9.0)
  mat4RotateY(m, 0.5235988)
  ok = check("rotateY: 30 degrees", m, [
    0.8660254, 0.0, -0.5, 0.0, 0.0, 1.0, 0.0, 0.0, 0.5, 0.0, 0.8660254, 0.0, 0.0, 0.0, 0.0, 1.0,
  ]) && ok

  // A third of a turn about (1, 1, 1) takes +X to +Y, +Y to +Z and +Z to +X.
  // The axis is not of length 1, so this also shows it is made so.
  fill(m, 9.0)
  mat4Rotate(m, 1.0, 1.0, 1.0, 2.0943952)
  ok = check("rotate: third of a turn", m, [0.0, 1.0, 0.0, 0.0, 0.0, 0.0, 1.0, 0.0, 1.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 1.0]) && ok

  // 90 degrees about (0, 3, 4), a 3-4-5 triangle: the unit axis u is
  // (0, 0.6, 0.8) and cos is 0, so the matrix is u u^T plus the cross matrix.
  fill(m, 9.0)
  mat4Rotate(m, 0.0, 3.0, 4.0, halfPi)
  ok = check("rotate: tilted axis", m, [
    0.0, 0.8, -0.6, 0.0, -0.8, 0.36, 0.48, 0.0, 0.6, 0.48, 0.64, 0.0, 0.0, 0.0, 0.0, 1.0,
  ]) && ok

  // An axis of length 7 with a part below zero, a quarter turn: u u^T + [u].
  fill(m, 9.0)
  mat4Rotate(m, 2.0, -3.0, 6.0, halfPi)
  ok = check("rotate: an axis with three unlike parts", m, [
    4.0 / 49.0, 36.0 / 49.0, 33.0 / 49.0, 0.0, -48.0 / 49.0, 9.0 / 49.0, -4.0 / 49.0, 0.0, -9.0 / 49.0, -32.0 / 49.0, 36.0 / 49.0, 0.0, 0.0, 0.0, 0.0, 1.0,
  ]) && ok

  // About +Y it is mat4RotateY.
  fill(m, 9.0)
  mat4Rotate(m, 0.0, 2.0, 0.0, 0.5235988)
  ok = check("rotate: about +Y", m, [
    0.8660254, 0.0, -0.5, 0.0, 0.0, 1.0, 0.0, 0.0, 0.5, 0.0, 0.8660254, 0.0, 0.0, 0.0, 0.0, 1.0,
  ]) && ok

  // An axis so short that its square is 0 in 32 bits still turns.
  fill(m, 9.0)
  mat4Rotate(m, 0.0, 1.0e-30, 0.0, halfPi)
  ok = check("rotate: tiny axis", m, [0.0, 0.0, -1.0, 0.0, 0.0, 1.0, 0.0, 0.0, 1.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 1.0]) && ok

  fill(m, 9.0)
  mat4Rotate(m, 0.0, 0.0, 0.0, 1.0)
  ok = check("rotate: no axis", m, [1.0, 0.0, 0.0, 0.0, 0.0, 1.0, 0.0, 0.0, 0.0, 0.0, 1.0, 0.0, 0.0, 0.0, 0.0, 1.0]) && ok

  fill(m, 9.0)
  mat4Rotate(m, toF32(0.0 / 0.0), 1.0, 0.0, 1.0)
  ok = check("rotate: an axis that is not a number", m, [
    1.0, 0.0, 0.0, 0.0, 0.0, 1.0, 0.0, 0.0, 0.0, 0.0, 1.0, 0.0, 0.0, 0.0, 0.0, 1.0,
  ]) && ok

  // The turn (0.5, 0.5, 0.5, 0.5) is the third of a turn above. It is the
  // second in its array, so the offset is read. Column c is the turned axis
  // times its own scale.
  const poses: Float32Array = new Float32Array(8)
  fill(poses, 0.5)
  poses[0] = 9.0
  fill(m, 9.0)
  mat4Compose(m, 1.0, 2.0, 3.0, poses, 4, 5.0, 6.0, 7.0)
  ok = check("compose", m, [0.0, 5.0, 0.0, 0.0, 0.0, 0.0, 6.0, 0.0, 7.0, 0.0, 0.0, 0.0, 1.0, 2.0, 3.0, 1.0]) && ok

  // A turn about (0, 0.6, 0.8) whose half angle has sine 0.6 and cosine 0.8, so
  // the whole angle has cosine 0.28 and sine 0.96. Every term of the matrix is
  // in play: 0.28 I + 0.72 u u^T + 0.96 [u].
  const tilted: Float32Array = new Float32Array(4)
  tilted[0] = 0.0
  tilted[1] = 0.36
  tilted[2] = 0.48
  tilted[3] = 0.8
  fill(m, 9.0)
  mat4Compose(m, 0.0, 0.0, 0.0, tilted, 0, 1.0, 1.0, 1.0)
  ok = check("compose: tilted", m, [
    0.28, 0.768, -0.576, 0.0, -0.768, 0.5392, 0.3456, 0.0, 0.576, 0.3456, 0.7408, 0.0, 0.0, 0.0, 0.0, 1.0,
  ]) && ok

  // A turn with four unlike parts, 2, -4, 5 and 6 over 9, of a thing with a
  // size of its own along each axis: each column is times its own scale, off
  // the diagonal too. The matrix is in units of 1 / 81.
  tilted[0] = 2.0 / 9.0
  tilted[1] = -4.0 / 9.0
  tilted[2] = 5.0 / 9.0
  tilted[3] = 6.0 / 9.0
  fill(m, 9.0)
  mat4Compose(m, 1.0, 2.0, 3.0, tilted, 0, 2.0, 3.0, 5.0)
  ok = check("compose: tilted and unevenly scaled", m, [
    -2.0 / 81.0, 88.0 / 81.0, 136.0 / 81.0, 0.0, -228.0 / 81.0, 69.0 / 81.0, -48.0 / 81.0, 0.0, -140.0 / 81.0, -320.0 / 81.0, 205.0 / 81.0, 0.0, 1.0, 2.0, 3.0, 1.0,
  ]) && ok

  // The inverse of a scale and a move: 1 / scale, and the move undone first.
  mat4Scale(b, 2.0, 4.0, 8.0)
  b[12] = 2.0
  b[13] = 4.0
  b[14] = 16.0
  fill(m, 9.0)
  let had = mat4Invert(m, b)
  ok = check(`invert: scale and move, ${had}`, m, [
    0.5, 0.0, 0.0, 0.0, 0.0, 0.25, 0.0, 0.0, 0.0, 0.0, 0.125, 0.0, -1.0, -1.0, -2.0, 1.0,
  ]) && ok

  // A matrix with no zero element, of determinant 1: the product of the lower
  // triangle (1; 1 1; 1 1 1; 1 1 1 1) and its transpose, element (r, c) being
  // min(r, c) + 1. Its inverse is the second difference.
  for (let i = 0; i < b.length; i++) {
    const row: i32 = i % 4
    const col: i32 = i / 4
    b[i] = toF32((row < col ? row : col) + 1)
  }
  fill(m, 9.0)
  had = mat4Invert(m, b)
  ok = check(`invert: every element, ${had}`, m, [
    2.0, -1.0, 0.0, 0.0, -1.0, 2.0, -1.0, 0.0, 0.0, -1.0, 2.0, -1.0, 0.0, 0.0, -1.0, 1.0,
  ]) && ok

  // Neither this matrix nor its inverse has a zero or is symmetric, and none of
  // the twelve 2x2 determinants the inverse is made of is zero, so a wrong sign
  // or a wrong element anywhere shows. Its determinant is 16.
  const dense: f64[] = [2.0, 6.0, -2.0, 2.0, 4.0, -2.0, 6.0, -2.0, -2.0, 2.0, -6.0, 4.0, 6.0, 4.0, 6.0, -2.0]
  for (let i = 0; i < b.length && i < dense.length; i++) {
    b[i] = toF32(dense[i])
  }
  fill(m, 9.0)
  had = mat4Invert(m, b)
  ok = check(`invert: no zero in the answer, ${had}`, m, [
    4.5, 2.5, -3.0, -4.0, -1.5, -1.0, 1.0, 1.5, -5.0, -2.5, 3.5, 4.5, -4.5, -2.0, 3.5, 4.0,
  ]) && ok

  // The inverse of 1e-39 is past the greatest f32, so it is written as infinity.
  mat4Scale(b, 1e-39, 1.0, 1.0)
  had = mat4Invert(m, b)
  if (had && m[0] === 1.0 / 0.0 && m[5] === 1.0) {
    console.log("PASS invert: past the greatest f32 is infinity")
  } else {
    console.log(`FAIL invert: past the greatest f32 is ${toF64(m[0])}, ${had}`)
    ok = false
  }

  // A matrix that is not symmetric, so a transposed answer fails, and into the
  // array it reads. Columns (1 0 0 0), (2 1 0 0), (3 4 1 0) and (5 6 7 1).
  mat4Identity(m)
  m[4] = 2.0
  m[8] = 3.0
  m[9] = 4.0
  m[12] = 5.0
  m[13] = 6.0
  m[14] = 7.0
  had = mat4Invert(m, m)
  ok = check(`invert: in place, ${had}`, m, [
    1.0, 0.0, 0.0, 0.0, -2.0, 1.0, 0.0, 0.0, 5.0, -4.0, 1.0, 0.0, -28.0, 22.0, -7.0, 1.0,
  ]) && ok

  // A perspective camera times its inverse is the identity.
  mat4Perspective(a, halfPi, 2.0, 1.0, 3.0)
  had = mat4Invert(b, a)
  fill(m, 9.0)
  mat4Multiply(m, a, b)
  ok = check(`invert: perspective, ${had}`, m, [
    1.0, 0.0, 0.0, 0.0, 0.0, 1.0, 0.0, 0.0, 0.0, 0.0, 1.0, 0.0, 0.0, 0.0, 0.0, 1.0,
  ]) && ok

  // No inverse: a scale of 0 along y, and one that is not a number.
  const nines: f64[] = [9.0, 9.0, 9.0, 9.0, 9.0, 9.0, 9.0, 9.0, 9.0, 9.0, 9.0, 9.0, 9.0, 9.0, 9.0, 9.0]
  fill(m, 9.0)
  mat4Scale(a, 1.0, 0.0, 1.0)
  had = mat4Invert(m, a)
  ok = check(`invert: flat, ${had}`, m, nines) && ok
  const zero: f32 = a[5]
  mat4Scale(a, 1.0, zero / zero, 1.0)
  had = mat4Invert(m, a)
  ok = check(`invert: not a number, ${had}`, m, nines) && ok
  mat4Scale(a, 1.0, toF32(1.0) / zero, 1.0)
  had = mat4Invert(m, a)
  ok = check(`invert: infinite, ${had}`, m, nines) && ok

  // translate * scale scales first, so the offset is not scaled; scale *
  // translate moves first, so it is.
  mat4Translate(a, 1.0, 2.0, 3.0)
  mat4Scale(b, 2.0, 3.0, 4.0)
  fill(m, 9.0)
  mat4Multiply(m, a, b)
  ok = check("multiply: translate * scale", m, [2.0, 0.0, 0.0, 0.0, 0.0, 3.0, 0.0, 0.0, 0.0, 0.0, 4.0, 0.0, 1.0, 2.0, 3.0, 1.0]) && ok
  fill(m, 9.0)
  mat4Multiply(m, b, a)
  ok = check("multiply: scale * translate", m, [2.0, 0.0, 0.0, 0.0, 0.0, 3.0, 0.0, 0.0, 0.0, 0.0, 4.0, 0.0, 2.0, 6.0, 12.0, 1.0]) && ok

  // The matrix whose element k is k + 1, squared. Row r, column c of the
  // product is the sum over k of (4k + r + 1)(4c + k + 1): 90 at r = c = 0.
  for (let i = 0; i < a.length; i++) {
    a[i] = toF32(i + 1)
  }
  fill(m, 9.0)
  mat4Multiply(m, a, a)
  ok = check("multiply: every element", m, [
    90.0, 100.0, 110.0, 120.0, 202.0, 228.0, 254.0, 280.0, 314.0, 356.0, 398.0, 440.0, 426.0, 484.0, 542.0, 600.0,
  ]) && ok

  // An array shorter than 16 is left as it was, by every function.
  const short: Float32Array = new Float32Array(15)
  const untouched: f64[] = [7.0, 7.0, 7.0, 7.0, 7.0, 7.0, 7.0, 7.0, 7.0, 7.0, 7.0, 7.0, 7.0, 7.0, 7.0]
  fill(short, 7.0)
  mat4Identity(short)
  ok = check("short: identity", short, untouched) && ok
  mat4Perspective(short, halfPi, 2.0, 1.0, 3.0)
  ok = check("short: perspective", short, untouched) && ok
  mat4LookAt(short, 0.0, 0.0, 5.0, 0.0, 0.0, 0.0)
  ok = check("short: lookAt", short, untouched) && ok
  mat4Translate(short, 1.0, 2.0, 3.0)
  ok = check("short: translate", short, untouched) && ok
  mat4Scale(short, 2.0, 3.0, 4.0)
  ok = check("short: scale", short, untouched) && ok
  mat4RotateY(short, halfPi)
  ok = check("short: rotateY", short, untouched) && ok
  mat4Orthographic(short, 4.0, 8.0, 1.0, 5.0)
  ok = check("short: orthographic", short, untouched) && ok
  mat4Rotate(short, 1.0, 1.0, 1.0, 1.0)
  ok = check("short: rotate", short, untouched) && ok
  mat4Compose(short, 1.0, 2.0, 3.0, poses, 4, 5.0, 6.0, 7.0)
  ok = check("short: compose", short, untouched) && ok
  mat4Identity(b)
  had = mat4Invert(short, b)
  ok = check(`short: invert out, ${had}`, short, untouched) && ok
  mat4Multiply(short, a, b)
  ok = check("short: multiply out", short, untouched) && ok
  const kept: f64[] = [7.0, 7.0, 7.0, 7.0, 7.0, 7.0, 7.0, 7.0, 7.0, 7.0, 7.0, 7.0, 7.0, 7.0, 7.0, 7.0]
  fill(m, 7.0)
  mat4Multiply(m, short, b)
  ok = check("short: multiply a", m, kept) && ok
  mat4Multiply(m, a, short)
  ok = check("short: multiply b", m, kept) && ok
  had = mat4Invert(m, short)
  ok = check(`short: invert m, ${had}`, m, kept) && ok
  // Four floats at 5 run past the end of 8, and none lie before 0. The two
  // greatest offsets are where a test that adds to `at` would wrap.
  mat4Compose(m, 1.0, 2.0, 3.0, poses, 5, 5.0, 6.0, 7.0)
  ok = check("short: compose past the end", m, kept) && ok
  mat4Compose(m, 1.0, 2.0, 3.0, poses, -1, 5.0, 6.0, 7.0)
  ok = check("short: compose before the start", m, kept) && ok
  mat4Compose(m, 1.0, 2.0, 3.0, poses, 2147483647, 5.0, 6.0, 7.0)
  mat4Compose(m, 1.0, 2.0, 3.0, tilted, -2147483648, 5.0, 6.0, 7.0)
  ok = check("short: compose at the ends of i32", m, kept) && ok

  console.log(ok ? "all passed" : "FAILED")
  return ok ? 0 : 1
}
