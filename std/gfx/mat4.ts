/**
 * `nish/gfx/mat4` — 4x4 matrices for a 3D camera, in arrays the caller owns.
 *
 * A matrix is 16 `f32` in a `Float32Array`, column by column: element
 * `column * 4 + row`, so the translation is at 12, 13 and 14. That is the
 * memory layout of WGSL's `mat4x4<f32>`, so the array is written into a
 * uniform as it is. The camera is right-handed (it looks down -Z, +Y is up)
 * and `mat4Perspective` answers WebGPU's clip space, where depth runs from 0
 * at the near plane to 1 at the far one.
 *
 * Every function writes its whole answer into `out`. Only `mat4Invert` returns
 * anything, whether there was an inverse to write. None allocates, on any
 * path: each is stores into `out` and float arithmetic, so a frame that builds
 * its camera here leaves the arena where it was. `tests/run.js`'s
 * "nish/gfx/mat4: no function allocates" pins it on the emitted IR.
 *
 * An `out` shorter than 16 is left as it was, and so is any `out` when an array
 * the function reads is too short: that one length test is what proves every
 * index, so the module has no panic site and a `--deny-panics` program can call
 * it.
 */

/**
 * Write the identity matrix, which moves nothing.
 *
 * @param out the 16 floats to write; a shorter array is left as it was
 */
export const mat4Identity = (out: Float32Array): void => {
  mat4Scale(out, 1.0, 1.0, 1.0)
}

/**
 * Write a perspective projection for a right-handed camera looking down -Z,
 * into WebGPU's clip space: x and y from -1 to 1, depth 0 at `near` and 1 at
 * `far`.
 *
 * For reversed depth, hand it the two planes the other way round: `near` the
 * far distance and `far` the near one. Depth then runs from 1 at the near plane
 * to 0 at the far one, which spreads a float depth buffer's precision over the
 * whole view instead of crowding it against the camera. Such a pass clears its
 * depth to 0 and keeps the greater depth.
 *
 * Nothing is checked: an `aspect` of 0, a `fovY` of 0 or `near` equal to `far`
 * divides by zero and writes infinities or NaN, as the arithmetic gives them.
 *
 * @param out the 16 floats to write; a shorter array is left as it was
 * @param fovY the vertical field of view, in radians
 * @param aspect the view's width over its height
 * @param near the distance to the plane drawn at depth 0, above 0: the near plane, or the far one for reversed depth
 * @param far the distance to the plane drawn at depth 1, above 0: the far plane, or the near one for reversed depth
 */
export const mat4Perspective = (out: Float32Array, fovY: f32, aspect: f32, near: f32, far: f32): void => {
  if (out.length < 16) {
    return
  }
  const f = toF32(1.0 / Math.tan(toF64(fovY) / 2.0))
  const range = near - far
  out[0] = f / aspect
  out[1] = 0.0
  out[2] = 0.0
  out[3] = 0.0
  out[4] = 0.0
  out[5] = f
  out[6] = 0.0
  out[7] = 0.0
  out[8] = 0.0
  out[9] = 0.0
  out[10] = far / range
  out[11] = -1.0
  out[12] = 0.0
  out[13] = 0.0
  out[14] = (near * far) / range
  out[15] = 0.0
}

/**
 * Write a projection with no perspective, for a right-handed camera looking
 * down -Z: a box of the given width and height about the view's axis fills
 * WebGPU's clip space, x and y from -1 to 1, depth 0 at `near` and 1 at `far`.
 * A thing is drawn at one size at any distance, which is what a map, a light's
 * shadow view and a flat overlay want.
 *
 * `near` and `far` swapped give reversed depth, as they do for
 * `mat4Perspective`. Nothing is checked: a `width` or `height` of 0, or `near`
 * equal to `far`, divides by zero.
 *
 * @param out the 16 floats to write; a shorter array is left as it was
 * @param width the width of the box in view
 * @param height the height of the box in view
 * @param near the distance to the plane drawn at depth 0; 0 or below is allowed
 * @param far the distance to the plane drawn at depth 1
 */
export const mat4Orthographic = (out: Float32Array, width: f32, height: f32, near: f32, far: f32): void => {
  if (out.length < 16) {
    return
  }
  const range = near - far
  mat4Scale(out, 2.0 / width, 2.0 / height, 1.0 / range)
  out[14] = near / range
}

/**
 * Write the view matrix of a camera at the eye, looking at a point, with +Y
 * up. It takes the world into the camera's space, where the camera sits at the
 * origin and looks down -Z.
 *
 * Two cases have no direction to take, and each gets a fixed one rather than
 * NaN: an eye at the point it looks at looks down -Z, and a camera looking
 * straight up or down takes +X as its right.
 *
 * @param out the 16 floats to write; a shorter array is left as it was
 * @param eyeX the camera's x
 * @param eyeY the camera's y
 * @param eyeZ the camera's z
 * @param atX the x of the point it looks at
 * @param atY the y of the point it looks at
 * @param atZ the z of the point it looks at
 */
export const mat4LookAt = (
  out: Float32Array,
  eyeX: f32,
  eyeY: f32,
  eyeZ: f32,
  atX: f32,
  atY: f32,
  atZ: f32
): void => {
  if (out.length < 16) {
    return
  }
  // Forward: from the eye to the point, at length 1.
  let fx = atX - eyeX
  let fy = atY - eyeY
  let fz = atZ - eyeZ
  const fLen = toF32(Math.sqrt(toF64(fx * fx + fy * fy + fz * fz)))
  if (fLen > 0.0) {
    fx = fx / fLen
    fy = fy / fLen
    fz = fz / fLen
  } else {
    fx = 0.0
    fy = 0.0
    fz = -1.0
  }
  // Right: forward cross +Y, which has no y of its own.
  let sx = -fz
  let sz = fx
  const sLen = toF32(Math.sqrt(toF64(sx * sx + sz * sz)))
  if (sLen > 0.0) {
    sx = sx / sLen
    sz = sz / sLen
  } else {
    sx = 1.0
    sz = 0.0
  }
  // The camera's own up: right cross forward.
  const ux = -sz * fy
  const uy = sz * fx - sx * fz
  const uz = sx * fy
  out[0] = sx
  out[1] = ux
  out[2] = -fx
  out[3] = 0.0
  out[4] = 0.0
  out[5] = uy
  out[6] = -fy
  out[7] = 0.0
  out[8] = sz
  out[9] = uz
  out[10] = -fz
  out[11] = 0.0
  out[12] = -(sx * eyeX + sz * eyeZ)
  out[13] = -(ux * eyeX + uy * eyeY + uz * eyeZ)
  out[14] = fx * eyeX + fy * eyeY + fz * eyeZ
  out[15] = 1.0
}

/**
 * Write the product `a * b`: the matrix that applies `b` first and `a` second,
 * so `mat4Multiply(viewProjection, projection, view)` is the one a vertex
 * shader multiplies a world position by.
 *
 * `out` may not be the same array as `a` or `b`: the product is written as it
 * is computed, so an aliased call can read elements it has already overwritten
 * and answer a wrong matrix. It is not detected.
 *
 * @param out the 16 floats to write; left as it was when it, `a` or `b` is shorter than 16
 * @param a the left matrix, applied second
 * @param b the right matrix, applied first
 */
export const mat4Multiply = (out: Float32Array, a: Float32Array, b: Float32Array): void => {
  if (out.length < 16 || a.length < 16 || b.length < 16) {
    return
  }
  for (let col = 0; col < 4; col++) {
    const c = col * 4
    const b0 = b[c]
    const b1 = b[c + 1]
    const b2 = b[c + 2]
    const b3 = b[c + 3]
    out[c] = a[0] * b0 + a[4] * b1 + a[8] * b2 + a[12] * b3
    out[c + 1] = a[1] * b0 + a[5] * b1 + a[9] * b2 + a[13] * b3
    out[c + 2] = a[2] * b0 + a[6] * b1 + a[10] * b2 + a[14] * b3
    out[c + 3] = a[3] * b0 + a[7] * b1 + a[11] * b2 + a[15] * b3
  }
}

/**
 * Write the matrix that moves a point by an offset. It replaces `out`; to move
 * an existing matrix, multiply the two with `mat4Multiply`.
 *
 * @param out the 16 floats to write; a shorter array is left as it was
 * @param x the offset along x
 * @param y the offset along y
 * @param z the offset along z
 */
export const mat4Translate = (out: Float32Array, x: f32, y: f32, z: f32): void => {
  if (out.length < 16) {
    return
  }
  mat4Scale(out, 1.0, 1.0, 1.0)
  out[12] = x
  out[13] = y
  out[14] = z
}

/**
 * Write the matrix that scales each axis about the origin. It replaces `out`;
 * to scale an existing matrix, multiply the two with `mat4Multiply`.
 *
 * @param out the 16 floats to write; a shorter array is left as it was
 * @param x the factor along x
 * @param y the factor along y
 * @param z the factor along z
 */
export const mat4Scale = (out: Float32Array, x: f32, y: f32, z: f32): void => {
  if (out.length < 16) {
    return
  }
  out[0] = x
  out[1] = 0.0
  out[2] = 0.0
  out[3] = 0.0
  out[4] = 0.0
  out[5] = y
  out[6] = 0.0
  out[7] = 0.0
  out[8] = 0.0
  out[9] = 0.0
  out[10] = z
  out[11] = 0.0
  out[12] = 0.0
  out[13] = 0.0
  out[14] = 0.0
  out[15] = 1.0
}

/**
 * Write the rotation about the Y axis: a positive angle turns +Z toward +X,
 * counter-clockwise seen from above (from +Y, looking down). It replaces
 * `out`; to turn an existing matrix, multiply the two with `mat4Multiply`.
 *
 * @param out the 16 floats to write; a shorter array is left as it was
 * @param radians the angle, in radians
 */
export const mat4RotateY = (out: Float32Array, radians: f32): void => {
  if (out.length < 16) {
    return
  }
  const c = toF32(Math.cos(toF64(radians)))
  const s = toF32(Math.sin(toF64(radians)))
  mat4Scale(out, c, 1.0, c)
  out[2] = -s
  out[8] = s
}

/**
 * Write the rotation about any axis through the origin: a positive angle turns
 * counter-clockwise seen from the axis's tip, looking back at the origin. It
 * replaces `out`; to turn an existing matrix, multiply the two with
 * `mat4Multiply`. Rodrigues' rotation formula, as a matrix.
 *
 * The axis may have any finite length. One of no length names no direction, and
 * gets the identity rather than NaN.
 *
 * @param out the 16 floats to write; a shorter array is left as it was
 * @param x the axis's x
 * @param y the axis's y
 * @param z the axis's z
 * @param radians the angle, in radians
 */
export const mat4Rotate = (out: Float32Array, x: f32, y: f32, z: f32, radians: f32): void => {
  if (out.length < 16) {
    return
  }
  // In 64 bits: an f32 squared there neither overflows nor falls to zero.
  const length = Math.sqrt(toF64(x) * toF64(x) + toF64(y) * toF64(y) + toF64(z) * toF64(z))
  if (!(length > 0.0)) {
    mat4Identity(out)
    return
  }
  const ax = toF32(toF64(x) / length)
  const ay = toF32(toF64(y) / length)
  const az = toF32(toF64(z) / length)
  const c = toF32(Math.cos(toF64(radians)))
  const s = toF32(Math.sin(toF64(radians)))
  const k = 1.0 - c
  out[0] = c + ax * ax * k
  out[1] = ax * ay * k + az * s
  out[2] = ax * az * k - ay * s
  out[3] = 0.0
  out[4] = ax * ay * k - az * s
  out[5] = c + ay * ay * k
  out[6] = ay * az * k + ax * s
  out[7] = 0.0
  out[8] = ax * az * k + ay * s
  out[9] = ay * az * k - ax * s
  out[10] = c + az * az * k
  out[11] = 0.0
  out[12] = 0.0
  out[13] = 0.0
  out[14] = 0.0
  out[15] = 1.0
}

/**
 * Write the matrix that places a thing: it scales first, turns second and moves
 * last, in one call and with none of the products a chain of `mat4Multiply`
 * would work out.
 *
 * The turn is a quaternion of `nish/gfx/quat`, x, y, z and w, at an offset, so
 * one array holds a whole set of poses. It is taken to have length 1: one that
 * has drifted turns and stretches what it places by the wrong amounts, and
 * `quatNormalize` puts it right.
 *
 * @param out the 16 floats to write; left as it was when it is shorter than 16 or `q` has no four floats at `at`
 * @param x where the thing goes, along x
 * @param y where it goes, along y
 * @param z where it goes, along z
 * @param q the array that holds the turn
 * @param at the index in `q` of the turn's x
 * @param sx the factor along the thing's own x
 * @param sy the factor along its own y
 * @param sz the factor along its own z
 */
export const mat4Compose = (
  out: Float32Array,
  x: f32,
  y: f32,
  z: f32,
  q: Float32Array,
  at: i32,
  sx: f32,
  sy: f32,
  sz: f32
): void => {
  if (out.length < 16 || at < 0 || at > toI32(q.length) - 4) {
    return
  }
  const qx = q[at]
  const qy = q[at + 1]
  const qz = q[at + 2]
  const qw = q[at + 3]
  out[0] = (1.0 - 2.0 * (qy * qy + qz * qz)) * sx
  out[1] = 2.0 * (qx * qy + qw * qz) * sx
  out[2] = 2.0 * (qx * qz - qw * qy) * sx
  out[3] = 0.0
  out[4] = 2.0 * (qx * qy - qw * qz) * sy
  out[5] = (1.0 - 2.0 * (qx * qx + qz * qz)) * sy
  out[6] = 2.0 * (qy * qz + qw * qx) * sy
  out[7] = 0.0
  out[8] = 2.0 * (qx * qz + qw * qy) * sz
  out[9] = 2.0 * (qy * qz - qw * qx) * sz
  out[10] = (1.0 - 2.0 * (qx * qx + qy * qy)) * sz
  out[11] = 0.0
  out[12] = x
  out[13] = y
  out[14] = z
  out[15] = 1.0
}

/**
 * Write the inverse of any matrix: the one that undoes it, so the product of
 * the two is the identity. A view matrix's inverse places the camera, and a
 * view-projection's takes a point on the screen back into the world, which is
 * what `rayFromScreen` in `nish/gfx/ray` asks for.
 *
 * The answer is false, with `out` left as it was, when the determinant comes out
 * as exactly 0 or is not a finite number. It is no test for a matrix that
 * flattens space: rounding can leave the determinant of one a hair away from 0,
 * and then `out` gets very large numbers. One too large for an `f32` is written
 * as infinity.
 *
 * `out` may be the same array as `m`: all of `m` is read first. The method is
 * Laplace's expansion of the determinant by pairs of rows, worked in 64 bits.
 *
 * @param out the 16 floats to write; left as it was when the answer is false
 * @param m the matrix to undo
 * @returns true when `out` was written, false when the determinant is 0 or not finite or either array is shorter than 16
 */
export const mat4Invert = (out: Float32Array, m: Float32Array): boolean => {
  if (out.length < 16 || m.length < 16) {
    return false
  }
  const m0 = toF64(m[0])
  const m1 = toF64(m[1])
  const m2 = toF64(m[2])
  const m3 = toF64(m[3])
  const m4 = toF64(m[4])
  const m5 = toF64(m[5])
  const m6 = toF64(m[6])
  const m7 = toF64(m[7])
  const m8 = toF64(m[8])
  const m9 = toF64(m[9])
  const m10 = toF64(m[10])
  const m11 = toF64(m[11])
  const m12 = toF64(m[12])
  const m13 = toF64(m[13])
  const m14 = toF64(m[14])
  const m15 = toF64(m[15])
  // The 2x2 determinants of the first two columns, and of the last two.
  const a0 = m0 * m5 - m1 * m4
  const a1 = m0 * m6 - m2 * m4
  const a2 = m0 * m7 - m3 * m4
  const a3 = m1 * m6 - m2 * m5
  const a4 = m1 * m7 - m3 * m5
  const a5 = m2 * m7 - m3 * m6
  const b0 = m8 * m13 - m9 * m12
  const b1 = m8 * m14 - m10 * m12
  const b2 = m8 * m15 - m11 * m12
  const b3 = m9 * m14 - m10 * m13
  const b4 = m9 * m15 - m11 * m13
  const b5 = m10 * m15 - m11 * m14
  const det = a0 * b5 - a1 * b4 + a2 * b3 + a3 * b2 - a4 * b1 + a5 * b0
  // An infinity less itself is NaN, which is equal to nothing.
  if (det === 0.0 || det - det !== 0.0) {
    return false
  }
  const k = 1.0 / det
  out[0] = toF32((m5 * b5 - m6 * b4 + m7 * b3) * k)
  out[1] = toF32((m2 * b4 - m1 * b5 - m3 * b3) * k)
  out[2] = toF32((m13 * a5 - m14 * a4 + m15 * a3) * k)
  out[3] = toF32((m10 * a4 - m9 * a5 - m11 * a3) * k)
  out[4] = toF32((m6 * b2 - m4 * b5 - m7 * b1) * k)
  out[5] = toF32((m0 * b5 - m2 * b2 + m3 * b1) * k)
  out[6] = toF32((m14 * a2 - m12 * a5 - m15 * a1) * k)
  out[7] = toF32((m8 * a5 - m10 * a2 + m11 * a1) * k)
  out[8] = toF32((m4 * b4 - m5 * b2 + m7 * b0) * k)
  out[9] = toF32((m1 * b2 - m0 * b4 - m3 * b0) * k)
  out[10] = toF32((m12 * a4 - m13 * a2 + m15 * a0) * k)
  out[11] = toF32((m9 * a2 - m8 * a4 - m11 * a0) * k)
  out[12] = toF32((m5 * b1 - m4 * b3 - m6 * b0) * k)
  out[13] = toF32((m0 * b3 - m1 * b1 + m2 * b0) * k)
  out[14] = toF32((m13 * a1 - m12 * a3 - m14 * a0) * k)
  out[15] = toF32((m8 * a3 - m9 * a1 + m10 * a0) * k)
  return true
}
