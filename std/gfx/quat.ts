/**
 * `nish/gfx/quat` — turns in 3D as quaternions, in arrays the caller owns.
 *
 * A quaternion is four `f32`: x, y, z and w, at an offset into a
 * `Float32Array`, so one array holds a whole set of poses, the turn of thing
 * `i` at `i * 4`. Two of them blend with no gimbal lock and no shear, which is
 * what a matrix cannot do. `mat4Compose` in `nish/gfx/mat4` makes a matrix of
 * one, together with a place and a scale.
 *
 * A turn is a quaternion of length 1. `quatIdentity`, `quatFromAxis` and
 * `quatFromAngles` write one, and the rest take one and do not check. A long
 * run of products drifts from length 1 by rounding, and `quatNormalize` puts it
 * back. A quaternion and its negative are the same turn.
 *
 * Every function writes its whole answer into an array it is given and returns
 * nothing. It reads what it needs before it writes, so the answer may go where
 * an input was. None allocates, on any path, which `tests/run.js`'s
 * "nish/gfx/quat: no function allocates" pins on the emitted IR.
 *
 * An offset below 0, or one with no four floats after it, leaves the output as
 * it was. That test is what proves every index, so the module has no panic
 * site and a `--deny-panics` program can call it.
 */

/**
 * Write the turn that turns nothing.
 *
 * @param out the array to write into
 * @param at the index of the quaternion's x in it
 */
export const quatIdentity = (out: Float32Array, at: i32): void => {
  if (at < 0 || at > toI32(out.length) - 4) {
    return
  }
  out[at] = 0.0
  out[at + 1] = 0.0
  out[at + 2] = 0.0
  out[at + 3] = 1.0
}

/**
 * Write the turn by an angle about an axis: counter-clockwise for a positive
 * angle, seen from the axis's tip looking back at the origin, as `mat4Rotate`
 * turns.
 *
 * The axis may have any finite length. One of no length, or with a NaN in it,
 * names no direction, and gets the turn that turns nothing rather than NaN.
 *
 * @param out the array to write into
 * @param at the index of the quaternion's x in it
 * @param x the axis's x
 * @param y the axis's y
 * @param z the axis's z
 * @param radians the angle, in radians
 */
export const quatFromAxis = (out: Float32Array, at: i32, x: f32, y: f32, z: f32, radians: f32): void => {
  if (at < 0 || at > toI32(out.length) - 4) {
    return
  }
  // In 64 bits: an f32 squared there neither overflows nor falls to zero.
  const length = Math.sqrt(toF64(x) * toF64(x) + toF64(y) * toF64(y) + toF64(z) * toF64(z))
  if (!(length > 0.0)) {
    quatIdentity(out, at)
    return
  }
  const half = toF64(radians) * 0.5
  const s = Math.sin(half) / length
  out[at] = toF32(toF64(x) * s)
  out[at + 1] = toF32(toF64(y) * s)
  out[at + 2] = toF32(toF64(z) * s)
  out[at + 3] = toF32(Math.cos(half))
}

/**
 * Write the turn of a camera or a craft from its three angles. Roll is applied
 * first, pitch second and yaw last, so yaw is always about the world's own
 * vertical. All three at 0 looks down -Z.
 *
 * @param out the array to write into
 * @param at the index of the quaternion's x in it
 * @param yaw the turn about +Y, in radians: a positive one looks left
 * @param pitch the turn about +X, in radians: a positive one looks up
 * @param roll the turn about +Z, in radians: a positive one tips to the left
 */
export const quatFromAngles = (out: Float32Array, at: i32, yaw: f32, pitch: f32, roll: f32): void => {
  if (at < 0 || at > toI32(out.length) - 4) {
    return
  }
  const cy = Math.cos(toF64(yaw) * 0.5)
  const sy = Math.sin(toF64(yaw) * 0.5)
  const cx = Math.cos(toF64(pitch) * 0.5)
  const sx = Math.sin(toF64(pitch) * 0.5)
  const cz = Math.cos(toF64(roll) * 0.5)
  const sz = Math.sin(toF64(roll) * 0.5)
  // The product yaw * pitch * roll, multiplied out.
  out[at] = toF32(cy * sx * cz + sy * cx * sz)
  out[at + 1] = toF32(sy * cx * cz - cy * sx * sz)
  out[at + 2] = toF32(cy * cx * sz - sy * sx * cz)
  out[at + 3] = toF32(cy * cx * cz + sy * sx * sz)
}

/**
 * Write the product `a * b`: the turn that applies `b` first and `a` second, in
 * the order `mat4Multiply` applies two matrices. Hamilton's product.
 *
 * @param out the array to write into; it may be `a` or `b`
 * @param at the index of the answer's x in it
 * @param a the array that holds the turn applied second
 * @param aAt the index of its x
 * @param b the array that holds the turn applied first
 * @param bAt the index of its x
 */
export const quatMultiply = (
  out: Float32Array,
  at: i32,
  a: Float32Array,
  aAt: i32,
  b: Float32Array,
  bAt: i32
): void => {
  if (
    at < 0 ||
    at > toI32(out.length) - 4 ||
    aAt < 0 ||
    aAt > toI32(a.length) - 4 ||
    bAt < 0 ||
    bAt > toI32(b.length) - 4
  ) {
    return
  }
  const ax = a[aAt]
  const ay = a[aAt + 1]
  const az = a[aAt + 2]
  const aw = a[aAt + 3]
  const bx = b[bAt]
  const by = b[bAt + 1]
  const bz = b[bAt + 2]
  const bw = b[bAt + 3]
  out[at] = aw * bx + ax * bw + ay * bz - az * by
  out[at + 1] = aw * by - ax * bz + ay * bw + az * bx
  out[at + 2] = aw * bz + ax * by - ay * bx + az * bw
  out[at + 3] = aw * bw - ax * bx - ay * by - az * bz
}

/**
 * Put a quaternion back to length 1, where it is. One of no length, or with a
 * NaN in it, is no turn, and becomes the one that turns nothing rather than NaN.
 *
 * @param q the array that holds it
 * @param at the index of its x
 */
export const quatNormalize = (q: Float32Array, at: i32): void => {
  if (at < 0 || at > toI32(q.length) - 4) {
    return
  }
  const x = toF64(q[at])
  const y = toF64(q[at + 1])
  const z = toF64(q[at + 2])
  const w = toF64(q[at + 3])
  const length = Math.sqrt(x * x + y * y + z * z + w * w)
  if (!(length > 0.0)) {
    quatIdentity(q, at)
    return
  }
  q[at] = toF32(x / length)
  q[at + 1] = toF32(y / length)
  q[at + 2] = toF32(z / length)
  q[at + 3] = toF32(w / length)
}

/**
 * Write the turn part of the way from `a` to `b`, at a steady rate and the
 * short way round: Shoemake's spherical interpolation. At a `t` of 0 or below it
 * is `a` exactly, and at 1 or above it is `b` exactly, so a movement ends
 * exactly where it was sent.
 *
 * Two turns half a circle apart have no short way round, and it goes one of the
 * two ways.
 *
 * @param out the array to write into; it may be `a` or `b`
 * @param at the index of the answer's x in it
 * @param a the array that holds the turn to start from
 * @param aAt the index of its x
 * @param b the array that holds the turn to end at
 * @param bAt the index of its x
 * @param t how far along, from 0 to 1
 */
export const quatSlerp = (
  out: Float32Array,
  at: i32,
  a: Float32Array,
  aAt: i32,
  b: Float32Array,
  bAt: i32,
  t: f32
): void => {
  if (
    at < 0 ||
    at > toI32(out.length) - 4 ||
    aAt < 0 ||
    aAt > toI32(a.length) - 4 ||
    bAt < 0 ||
    bAt > toI32(b.length) - 4
  ) {
    return
  }
  const ax = toF64(a[aAt])
  const ay = toF64(a[aAt + 1])
  const az = toF64(a[aAt + 2])
  const aw = toF64(a[aAt + 3])
  const bx = toF64(b[bAt])
  const by = toF64(b[bAt + 1])
  const bz = toF64(b[bAt + 2])
  const bw = toF64(b[bAt + 3])
  // The weights of `a` and of `b` in the answer.
  let wa: f64 = 1.0
  let wb: f64 = 0.0
  if (t >= 1.0) {
    wa = 0.0
    wb = 1.0
  } else if (!(t <= 0.0)) {
    // `b` and its negative are one turn, and the one nearer to `a` is the short
    // way round.
    const sign: f64 = ax * bx + ay * by + az * bz + aw * bw < 0.0 ? -1.0 : 1.0
    // The angle between two unit vectors is twice the arctangent of the length
    // of their difference over that of their sum. Unlike the arccosine of the
    // dot product, it stays exact when the two are nearly one.
    const dx = ax - sign * bx
    const dy = ay - sign * by
    const dz = az - sign * bz
    const dw = aw - sign * bw
    const px = ax + sign * bx
    const py = ay + sign * by
    const pz = az + sign * bz
    const pw = aw + sign * bw
    const angle =
      2.0 *
      Math.atan2(
        Math.sqrt(dx * dx + dy * dy + dz * dz + dw * dw),
        Math.sqrt(px * px + py * py + pz * pz + pw * pw)
      )
    const whole = Math.sin(angle)
    // At no angle the two are one turn, and the answer is `a` as it is.
    if (whole !== 0.0) {
      wa = Math.sin((1.0 - toF64(t)) * angle) / whole
      wb = (Math.sin(toF64(t) * angle) / whole) * sign
    }
  }
  out[at] = toF32(ax * wa + bx * wb)
  out[at + 1] = toF32(ay * wa + by * wb)
  out[at + 2] = toF32(az * wa + bz * wb)
  out[at + 3] = toF32(aw * wa + bw * wb)
}

/**
 * Write a vector turned by a quaternion: three floats, x, y and z.
 *
 * @param out the array to write into; it may be `q`
 * @param outAt the index of the answer's x in it; it needs room for three floats
 * @param q the array that holds the turn
 * @param at the index of its x
 * @param x the vector's x
 * @param y the vector's y
 * @param z the vector's z
 */
export const quatRotate = (
  out: Float32Array,
  outAt: i32,
  q: Float32Array,
  at: i32,
  x: f32,
  y: f32,
  z: f32
): void => {
  if (outAt < 0 || outAt > toI32(out.length) - 3 || at < 0 || at > toI32(q.length) - 4) {
    return
  }
  const qx = q[at]
  const qy = q[at + 1]
  const qz = q[at + 2]
  const qw = q[at + 3]
  // v + w * c + u cross c, where u is the quaternion's x, y and z, and c is
  // twice u cross v: the product q v q* with its zero terms taken out.
  const cx = 2.0 * (qy * z - qz * y)
  const cy = 2.0 * (qz * x - qx * z)
  const cz = 2.0 * (qx * y - qy * x)
  out[outAt] = x + qw * cx + qy * cz - qz * cy
  out[outAt + 1] = y + qw * cy + qz * cx - qx * cz
  out[outAt + 2] = z + qw * cz + qx * cy - qy * cx
}
