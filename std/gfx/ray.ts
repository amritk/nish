/**
 * `nish/gfx/ray` — what a click points at: a ray from the screen into the
 * world, and the distance at which it meets a sphere, a box, a plane or a
 * triangle.
 *
 * A ray is six `f32` in a `Float32Array`: where it starts, x, y and z, and which
 * way it goes, x, y and z at length 1. `rayFromScreen` writes one, and a program
 * may write its own. Every test answers a distance in the world's own units, so
 * the point it met is the start plus the direction times it, and the nearest of
 * many things is the one with the smallest answer that is not -1.
 *
 * An answer is never below 0 but for the -1 of a miss: a thing behind the start
 * is not met. A ray that starts inside a sphere or a box meets it on the way
 * out.
 *
 * The arithmetic is worked in 64 bits and answered in 32. No function
 * allocates, on any path, which `tests/run.js`'s "nish/gfx/ray: no function
 * allocates" pins on the emitted IR, and none has a panic site: a ray with
 * fewer than six floats meets nothing.
 */

/**
 * Write the ray from the camera through a point on the screen. It starts on the
 * near plane, where what the camera draws begins, so its distances are measured
 * from there and not from the eye.
 *
 * The point is in clip space, where the view's middle is 0, 0: a pixel is
 * `(px + 0.5) / width * 2 - 1` across and `1 - (py + 0.5) / height * 2` up, for
 * a `py` that counts down from the top.
 *
 * It works for any projection, one with no perspective or no far plane included.
 *
 * @param out the 6 floats to write
 * @param inverseViewProjection what `mat4Invert` gives for the projection times the view
 * @param x across the view, from -1 at its left edge to 1 at its right
 * @param y up the view, from -1 at its bottom edge to 1 at its top
 * @param reversed true when the projection's near plane is at depth 1
 * @returns true when `out` holds the ray; false, with `out` as it was, when it is shorter than 6, the matrix shorter than 16, or the matrix gives no ray
 */
export const rayFromScreen = (
  out: Float32Array,
  inverseViewProjection: Float32Array,
  x: f32,
  y: f32,
  reversed: boolean
): boolean => {
  if (out.length < 6 || inverseViewProjection.length < 16) {
    return false
  }
  // The point at depth 0, and what a step of 1 in depth adds to it.
  const px = toF64(x)
  const py = toF64(y)
  const zeroX =
    toF64(inverseViewProjection[0]) * px +
    toF64(inverseViewProjection[4]) * py +
    toF64(inverseViewProjection[12])
  const zeroY =
    toF64(inverseViewProjection[1]) * px +
    toF64(inverseViewProjection[5]) * py +
    toF64(inverseViewProjection[13])
  const zeroZ =
    toF64(inverseViewProjection[2]) * px +
    toF64(inverseViewProjection[6]) * py +
    toF64(inverseViewProjection[14])
  const zeroW =
    toF64(inverseViewProjection[3]) * px +
    toF64(inverseViewProjection[7]) * py +
    toF64(inverseViewProjection[15])
  const stepX = toF64(inverseViewProjection[8])
  const stepY = toF64(inverseViewProjection[9])
  const stepZ = toF64(inverseViewProjection[10])
  const stepW = toF64(inverseViewProjection[11])
  const near: f64 = reversed ? 1.0 : 0.0
  const into: f64 = reversed ? -1.0 : 1.0
  const w = zeroW + stepW * near
  if (!(w !== 0.0)) {
    return false
  }
  const startX = (zeroX + stepX * near) / w
  const startY = (zeroY + stepY * near) / w
  const startZ = (zeroZ + stepZ * near) / w
  // The direction is how the point moves as depth leaves the near plane, which
  // the far plane has no part in: it may lie at infinity, where w is 0.
  const goX = ((stepX - startX * stepW) * into) / w
  const goY = ((stepY - startY * stepW) * into) / w
  const goZ = ((stepZ - startZ * stepW) * into) / w
  const length = Math.sqrt(goX * goX + goY * goY + goZ * goZ)
  if (!(length > 0.0)) {
    return false
  }
  out[0] = toF32(startX)
  out[1] = toF32(startY)
  out[2] = toF32(startZ)
  out[3] = toF32(goX / length)
  out[4] = toF32(goY / length)
  out[5] = toF32(goZ / length)
  return true
}

/**
 * The distance along a ray to a sphere.
 *
 * It measures how far the ray passes from the centre before it takes the root,
 * which keeps its precision for a small sphere far away: the method of Haines
 * and others in "Ray Tracing Gems", chapter 7.
 *
 * @param ray the 6 floats of the ray
 * @param x the sphere's centre, along x
 * @param y its centre, along y
 * @param z its centre, along z
 * @param radius its radius; one below 0 is no sphere, and is never met
 * @returns the distance, or -1 when the ray does not meet it
 */
export const raySphere = (ray: Float32Array, x: f32, y: f32, z: f32, radius: f32): f32 => {
  if (ray.length < 6 || !(radius >= 0.0)) {
    return -1.0
  }
  const dx = toF64(ray[3])
  const dy = toF64(ray[4])
  const dz = toF64(ray[5])
  const cx = toF64(x) - toF64(ray[0])
  const cy = toF64(y) - toF64(ray[1])
  const cz = toF64(z) - toF64(ray[2])
  // The distance to the point of the ray nearest the centre, and what lies
  // between the two.
  const along = cx * dx + cy * dy + cz * dz
  const gx = cx - dx * along
  const gy = cy - dy * along
  const gz = cz - dz * along
  const left = toF64(radius) * toF64(radius) - (gx * gx + gy * gy + gz * gz)
  if (!(left >= 0.0)) {
    return -1.0
  }
  const half = Math.sqrt(left)
  if (along - half >= 0.0) {
    return toF32(along - half)
  }
  return along + half >= 0.0 ? toF32(along + half) : -1.0
}

// Further than any distance: an infinity.
const FAREST: f64 = 1.0 / 0.0

// The distance at which a ray comes between the two sides of a box that face
// one axis. Running along them it never crosses either, so it is between them
// all the way or at no distance at all.
const entersAt = (start: f64, way: f64, min: f64, max: f64): f64 => {
  if (way === 0.0) {
    return min <= start && start <= max ? -FAREST : FAREST
  }
  return ((way > 0.0 ? min : max) - start) / way
}

// The distance at which it leaves them again.
const leavesAt = (start: f64, way: f64, min: f64, max: f64): f64 => {
  if (way === 0.0) {
    return min <= start && start <= max ? FAREST : -FAREST
  }
  return ((way > 0.0 ? max : min) - start) / way
}

/**
 * The distance along a ray to a box whose sides follow the axes. A turned box is
 * asked in its own space, with a ray turned and moved back into it.
 *
 * The method is Kay and Kajiya's: the ray is inside the box while it is between
 * all three pairs of sides at once. An edge counts as part of the box.
 *
 * @param ray the 6 floats of the ray
 * @param minX the box's least x
 * @param minY its least y
 * @param minZ its least z
 * @param maxX its greatest x
 * @param maxY its greatest y
 * @param maxZ its greatest z
 * @returns the distance, or -1 when the ray does not meet it
 */
export const rayBox = (
  ray: Float32Array,
  minX: f32,
  minY: f32,
  minZ: f32,
  maxX: f32,
  maxY: f32,
  maxZ: f32
): f32 => {
  if (ray.length < 6) {
    return -1.0
  }
  const enter = Math.max(
    Math.max(
      entersAt(toF64(ray[0]), toF64(ray[3]), toF64(minX), toF64(maxX)),
      entersAt(toF64(ray[1]), toF64(ray[4]), toF64(minY), toF64(maxY))
    ),
    entersAt(toF64(ray[2]), toF64(ray[5]), toF64(minZ), toF64(maxZ))
  )
  const leave = Math.min(
    Math.min(
      leavesAt(toF64(ray[0]), toF64(ray[3]), toF64(minX), toF64(maxX)),
      leavesAt(toF64(ray[1]), toF64(ray[4]), toF64(minY), toF64(maxY))
    ),
    leavesAt(toF64(ray[2]), toF64(ray[5]), toF64(minZ), toF64(maxZ))
  )
  if (!(enter <= leave) || leave < 0.0) {
    return -1.0
  }
  return toF32(enter >= 0.0 ? enter : leave)
}

/**
 * The distance along a ray to a plane, from either side of it. The plane is the
 * points where `x * nx + y * ny + z * nz + d` is 0, which is how `frustumPlanes`
 * in `nish/gfx/cull` writes one: the ground at a height `h` is 0, 1, 0, `-h`.
 *
 * @param ray the 6 floats of the ray
 * @param nx the plane's normal, along x; it may have any length
 * @param ny its normal, along y
 * @param nz its normal, along z
 * @param d what the normal times a point of the plane falls short of 0 by
 * @returns the distance, or -1 when the ray runs along the plane or away from it
 */
export const rayPlane = (ray: Float32Array, nx: f32, ny: f32, nz: f32, d: f32): f32 => {
  if (ray.length < 6) {
    return -1.0
  }
  const x = toF64(nx)
  const y = toF64(ny)
  const z = toF64(nz)
  const toward = x * toF64(ray[3]) + y * toF64(ray[4]) + z * toF64(ray[5])
  const height = x * toF64(ray[0]) + y * toF64(ray[1]) + z * toF64(ray[2]) + toF64(d)
  if (toward === 0.0) {
    return -1.0
  }
  const distance = -height / toward
  return distance >= 0.0 ? toF32(distance) : -1.0
}

/**
 * The distance along a ray to a triangle, from either side of it. An edge counts
 * as part of the triangle. The method is Moeller and Trumbore's.
 *
 * @param ray the 6 floats of the ray
 * @param ax the first corner's x
 * @param ay the first corner's y
 * @param az the first corner's z
 * @param bx the second corner's x
 * @param by the second corner's y
 * @param bz the second corner's z
 * @param cx the third corner's x
 * @param cy the third corner's y
 * @param cz the third corner's z
 * @returns the distance, or -1 when the ray does not meet it
 */
export const rayTriangle = (
  ray: Float32Array,
  ax: f32,
  ay: f32,
  az: f32,
  bx: f32,
  by: f32,
  bz: f32,
  cx: f32,
  cy: f32,
  cz: f32
): f32 => {
  if (ray.length < 6) {
    return -1.0
  }
  const dx = toF64(ray[3])
  const dy = toF64(ray[4])
  const dz = toF64(ray[5])
  // The two sides that leave the first corner.
  const ex = toF64(bx) - toF64(ax)
  const ey = toF64(by) - toF64(ay)
  const ez = toF64(bz) - toF64(az)
  const fx = toF64(cx) - toF64(ax)
  const fy = toF64(cy) - toF64(ay)
  const fz = toF64(cz) - toF64(az)
  const px = dy * fz - dz * fy
  const py = dz * fx - dx * fz
  const pz = dx * fy - dy * fx
  const det = ex * px + ey * py + ez * pz
  const sx = toF64(ray[0]) - toF64(ax)
  const sy = toF64(ray[1]) - toF64(ay)
  const sz = toF64(ray[2]) - toF64(az)
  // How far along each side the meeting point is, as a part of it. A `det` of
  // exactly 0, from a ray that runs along the triangle or a triangle with no
  // area, needs no test of its own: the division then gives an infinity or NaN,
  // which the range refuses.
  const u = (sx * px + sy * py + sz * pz) / det
  if (!(u >= 0.0 && u <= 1.0)) {
    return -1.0
  }
  const qx = sy * ez - sz * ey
  const qy = sz * ex - sx * ez
  const qz = sx * ey - sy * ex
  const v = (dx * qx + dy * qy + dz * qz) / det
  if (!(v >= 0.0 && u + v <= 1.0)) {
    return -1.0
  }
  const distance = (fx * qx + fy * qy + fz * qz) / det
  return distance >= 0.0 ? toF32(distance) : -1.0
}
