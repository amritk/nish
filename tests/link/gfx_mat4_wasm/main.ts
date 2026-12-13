// `nish/gfx/mat4`: every function against values worked out by hand, under
// `--deny-panics`, so the build itself proves the module has no panic site.
// The matrices are column-major: element `column * 4 + row`.
//
// Values that went through `Math.tan`, `Math.sin`, `Math.cos` or a division
// by a square root are compared within 1e-6; the rest are exact.
import {
  mat4Identity,
  mat4LookAt,
  mat4Multiply,
  mat4Perspective,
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
  mat4Multiply(short, a, b)
  ok = check("short: multiply out", short, untouched) && ok
  const kept: f64[] = [7.0, 7.0, 7.0, 7.0, 7.0, 7.0, 7.0, 7.0, 7.0, 7.0, 7.0, 7.0, 7.0, 7.0, 7.0, 7.0]
  fill(m, 7.0)
  mat4Multiply(m, short, b)
  ok = check("short: multiply a", m, kept) && ok
  mat4Multiply(m, a, short)
  ok = check("short: multiply b", m, kept) && ok

  console.log(ok ? "all passed" : "FAILED")
  return ok ? 0 : 1
}
