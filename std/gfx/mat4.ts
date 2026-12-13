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
 * Every function writes its whole answer into `out` and returns nothing. None
 * of the seven allocates, on any path: each is stores into `out` and float
 * arithmetic, so a frame that builds its camera here leaves the arena where it
 * was. `tests/run.js`'s "nish/gfx/mat4: no function allocates" pins it on the
 * emitted IR.
 *
 * An `out` shorter than 16 is left as it was, and `mat4Multiply` also leaves
 * it when `a` or `b` is shorter than 16: that one length test is what proves
 * every index, so the module has no panic site and a `--deny-panics` program
 * can call it.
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
 * Nothing is checked: an `aspect` of 0, a `fovY` of 0 or `near` equal to `far`
 * divides by zero and writes infinities or NaN, as the arithmetic gives them.
 *
 * @param out the 16 floats to write; a shorter array is left as it was
 * @param fovY the vertical field of view, in radians
 * @param aspect the view's width over its height
 * @param near the distance to the near plane, above 0
 * @param far the distance to the far plane, above `near`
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
 * is computed, so an aliased call reads elements it has already overwritten
 * and answers a wrong matrix. It is not detected.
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
