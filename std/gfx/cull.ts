/**
 * `nish/gfx/cull` — which things a camera can see, so a frame draws only those.
 *
 * `frustumPlanes` takes the six planes that bound a view out of its
 * view-projection matrix, once a frame. `frustumSphere` asks them about one
 * sphere and `frustumSpheres4` about four at once, each sphere being the one
 * that holds a thing with its scale. Both answer from the same arithmetic, so
 * they agree on every sphere.
 *
 * The answer may be wrong one way only: a sphere outside the view beside one of
 * its edges can count as seen, because no single plane has all of it on the
 * outside. Drawing it costs a little and shows nothing. A sphere that touches
 * the view by less than `f32` rounding can also go either way, so a program
 * that must miss none adds a small margin to its radii.
 *
 * Every function is arithmetic over arrays the caller owns. None allocates, on
 * any path, which `tests/run.js`'s "nish/gfx/cull: no function allocates" pins
 * on the emitted IR, and none has a panic site: an array that is too short
 * leaves the output as it was, or sees nothing.
 */

import { add, bitmask, f32x4, ge, mul, splatF32x4 } from "nish:simd"

// Writes one plane with its normal at length 1, so what a point gives it is a
// distance. A plane with no normal is kept as it is: that is the far plane of a
// projection with none, and its last number, which is not below 0, passes
// everything.
const writePlane = (out: Float32Array, at: i32, x: f32, y: f32, z: f32, d: f32): void => {
  if (at < 0 || at > toI32(out.length) - 4) {
    return
  }
  const length = Math.sqrt(toF64(x) * toF64(x) + toF64(y) * toF64(y) + toF64(z) * toF64(z))
  const k: f64 = length > 0.0 ? 1.0 / length : 1.0
  out[at] = toF32(toF64(x) * k)
  out[at + 1] = toF32(toF64(y) * k)
  out[at + 2] = toF32(toF64(z) * k)
  out[at + 3] = toF32(toF64(d) * k)
}

/**
 * Write the six planes that bound a view: 24 floats, four a plane, in the order
 * left, right, bottom, top, depth 0 and depth 1. Each is a normal of length 1
 * that points into the view and a distance, so `x * nx + y * ny + z * nz + d`
 * is how far a point is inside the plane, and is negative outside it.
 *
 * Reversed depth needs nothing else: both orders keep depth from 0 to 1, and
 * only which of the last two planes is the near one changes. The method is
 * Gribb and Hartmann's, for WebGPU's depth.
 *
 * @param out the 24 floats to write; left as it was when it is shorter than 24 or the matrix than 16
 * @param viewProjection the projection times the view; with a model matrix multiplied in, the planes are in the model's own space
 */
export const frustumPlanes = (out: Float32Array, viewProjection: Float32Array): void => {
  if (out.length < 24 || viewProjection.length < 16) {
    return
  }
  writePlane(
    out,
    0,
    viewProjection[3] + viewProjection[0],
    viewProjection[7] + viewProjection[4],
    viewProjection[11] + viewProjection[8],
    viewProjection[15] + viewProjection[12]
  )
  writePlane(
    out,
    4,
    viewProjection[3] - viewProjection[0],
    viewProjection[7] - viewProjection[4],
    viewProjection[11] - viewProjection[8],
    viewProjection[15] - viewProjection[12]
  )
  writePlane(
    out,
    8,
    viewProjection[3] + viewProjection[1],
    viewProjection[7] + viewProjection[5],
    viewProjection[11] + viewProjection[9],
    viewProjection[15] + viewProjection[13]
  )
  writePlane(
    out,
    12,
    viewProjection[3] - viewProjection[1],
    viewProjection[7] - viewProjection[5],
    viewProjection[11] - viewProjection[9],
    viewProjection[15] - viewProjection[13]
  )
  writePlane(out, 16, viewProjection[2], viewProjection[6], viewProjection[10], viewProjection[14])
  writePlane(
    out,
    20,
    viewProjection[3] - viewProjection[2],
    viewProjection[7] - viewProjection[6],
    viewProjection[11] - viewProjection[10],
    viewProjection[15] - viewProjection[14]
  )
}

/**
 * Whether a sphere touches the view, or lies in it.
 *
 * @param planes the 24 floats `frustumPlanes` wrote
 * @param x the sphere's centre, along x
 * @param y its centre, along y
 * @param z its centre, along z
 * @param radius its radius
 * @returns true when no plane has the whole sphere outside it; false for one that does, for a place or radius that is NaN and for fewer than 24 floats of planes
 */
export const frustumSphere = (planes: Float32Array, x: f32, y: f32, z: f32, radius: f32): boolean => {
  if (planes.length < 24) {
    return false
  }
  for (let plane: i32 = 0; plane < 6; plane++) {
    const p: i32 = plane * 4
    const inside = planes[p] * x + planes[p + 1] * y + planes[p + 2] * z + (planes[p + 3] + radius)
    if (!(inside >= 0.0)) {
      return false
    }
  }
  return true
}

/**
 * Which of four spheres touch the view: `frustumSphere` of the four from `at`
 * on, in one go. Bit k of the answer is sphere `at + k`, so 0 is a group to
 * skip whole.
 *
 * The four arrays hold a coordinate each, which is what lets four be read at
 * once. A group that runs past the end of any of them answers 0, so a list
 * whose length is no multiple of four is given arrays rounded up to one, with a
 * centre of 0, 0, 0 and a radius of -1e30 in the places past its end, which are
 * never seen.
 *
 * @param planes the 24 floats `frustumPlanes` wrote
 * @param xs the centres, along x
 * @param ys the centres, along y
 * @param zs the centres, along z
 * @param radii the radii
 * @param at the index of the first of the four
 * @returns the four answers in bits 0 to 3; 0 for a group that is not wholly inside every array
 */
export const frustumSpheres4 = (
  planes: Float32Array,
  xs: Float32Array,
  ys: Float32Array,
  zs: Float32Array,
  radii: Float32Array,
  at: i32
): i32 => {
  if (
    planes.length < 24 ||
    at < 0 ||
    at > toI32(xs.length) - 4 ||
    at > toI32(ys.length) - 4 ||
    at > toI32(zs.length) - 4 ||
    at > toI32(radii.length) - 4
  ) {
    return 0
  }
  const x = f32x4(xs[at], xs[at + 1], xs[at + 2], xs[at + 3])
  const y = f32x4(ys[at], ys[at + 1], ys[at + 2], ys[at + 3])
  const z = f32x4(zs[at], zs[at + 1], zs[at + 2], zs[at + 3])
  const radius = f32x4(radii[at], radii[at + 1], radii[at + 2], radii[at + 3])
  const nothing = splatF32x4(0.0)
  let seen: i32 = 15
  for (let plane: i32 = 0; plane < 6; plane++) {
    const p: i32 = plane * 4
    const across = add(mul(splatF32x4(planes[p]), x), mul(splatF32x4(planes[p + 1]), y))
    const inside = add(add(across, mul(splatF32x4(planes[p + 2]), z)), add(splatF32x4(planes[p + 3]), radius))
    seen = seen & bitmask(ge(inside, nothing))
  }
  return seen
}
