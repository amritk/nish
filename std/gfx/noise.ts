/**
 * `nish/gfx/noise` — the pattern `WGSL_NOISE` draws, worked out by the program.
 *
 * `WGSL_NOISE` in `nish/gfx/wgsl` gives a shader a pattern over the plane or
 * through space. These give a program the same one, so a rock stands on the
 * hill the shader shows, and grass grows where the ground is green. For a
 * sequence of random numbers, such as a shuffled deck, use `Rng` from
 * `nish/random` instead.
 *
 * | Here | In a shader |
 * | --- | --- |
 * | `noiseHash2`, `noiseHash3` | `gfxHash2`, `gfxHash3` |
 * | `noise2`, `noise3` | `gfxNoise2`, `gfxNoise3` |
 * | `noiseFbm2` | `gfxFbm2` |
 *
 * **How near the two are.** For a whole place nearer to 0 than 2^24 (16777216),
 * a hash is the very number the shader gets, since it is whole-number work. The
 * smooth ones are worked in `f64` here and in `f32` there, so they are not
 * always equal, and they drift apart as the place gets further from 0: an `f32`
 * keeps about seven digits of a place, whole part included. `noiseFbm2` doubles its
 * place once an octave, so it drifts soonest. Keep a pattern near 0 and compare
 * with a margin.
 *
 * A place that is NaN or infinite has no pattern: the smooth ones answer NaN.
 *
 * Everything here is pure arithmetic: no function allocates, which
 * `tests/run.js`'s "nish/gfx/noise: no function allocates" pins on the emitted
 * IR, and none has a panic site. The mixing step is the finalizer of
 * MurmurHash3, by Austin Appleby, who placed it in the public domain.
 */

// What the third place is moved by before it is mixed, so that the cell at 0, 0, 0
// does not hash to 0: 2^32 over the golden ratio, as in WGSL_NOISE.
const MOVED: u32 = 0x9e3779b9
// The finalizer's two multipliers.
const MIX_1: u32 = 0x85ebca6b
const MIX_2: u32 = 0xc2b2ae35
/** 2^24, the number of values a hash can have. */
const HASHES: f64 = 16777216.0
/** The most octaves `noiseFbm2` adds. */
const OCTAVES: i32 = 8

/** Spreads every bit of `n` over the whole answer. A `u32` product wraps by its type. */
const mixed = (n: u32): u32 => {
  const a: u32 = (n ^ (n >> 16)) * MIX_1
  const b: u32 = (a ^ (a >> 13)) * MIX_2
  return b ^ (b >> 16)
}

/** The bits of the whole number at or below `v`, as the shader's `bitcast` reads them. */
const cellOf = (v: f64): u32 => toU32(toI32(Math.floor(v)))

/** The hash of a cell across, given what its other places mixed to: from 0 to just below 1. */
const hashOf = (x: u32, rest: u32): f64 => toF64(mixed(x ^ rest) >> 8) / HASHES

/** The way from `a` to `b` at `t`, as WGSL's `mix`. */
const between = (a: f64, b: f64, t: f64): f64 => a + (b - a) * t

/** A cell's 0 to 1 bent to be flat at both ends, so that cells meet with no crease. */
const smoothed = (t: f64): f64 => t * t * (3.0 - 2.0 * t)

/** The noise in one layer of cells, `layer` being what the layer's own place mixed to. */
const layerNoise = (x: u32, y: u32, layer: u32, sx: f64, sy: f64): f64 => {
  const near = mixed(y ^ layer)
  const far = mixed((y + 1) ^ layer)
  return between(
    between(hashOf(x, near), hashOf(x + 1, near), sx),
    between(hashOf(x, far), hashOf(x + 1, far), sx),
    sy
  )
}

/**
 * A random-looking number for the unit square a place on the plane is in: the
 * same square always gets the same number, and its neighbours others.
 *
 * It is `gfxHash2` of `WGSL_NOISE`: the same number at a whole place
 * nearer to 0 than 2^24.
 *
 * @param x the place across; it is rounded down to a whole number
 * @param y the place along, rounded down too
 * @returns a multiple of 1/2^24, from 0 to just below 1
 */
export const noiseHash2 = (x: f64, y: f64): f64 => noiseHash3(x, y, 0.0)

/**
 * A random-looking number for the unit cube a place in space is in. Give the
 * third place a number of your own for a second pattern over the same plane.
 *
 * It is `gfxHash3` of `WGSL_NOISE`: the same number at a whole place
 * nearer to 0 than 2^24.
 *
 * @param x the first place; it is rounded down to a whole number
 * @param y the second place, rounded down too
 * @param z the third place, rounded down too
 * @returns a multiple of 1/2^24, from 0 to just below 1
 */
export const noiseHash3 = (x: f64, y: f64, z: f64): f64 =>
  hashOf(cellOf(x), mixed(cellOf(y) ^ mixed(cellOf(z) + MOVED)))

/**
 * Smooth noise over the plane: bumps about one unit wide. At a whole place it
 * is that place's `noiseHash2`, and between it runs smoothly from one to the
 * next. Multiply the place to make the bumps smaller.
 *
 * It is `gfxNoise2` of `WGSL_NOISE`, near it and not always equal.
 *
 * @param x the place across
 * @param y the place along
 * @returns the noise there, from 0 to 1, or NaN for a place that is not finite
 */
export const noise2 = (x: f64, y: f64): f64 => {
  const sx = smoothed(x - Math.floor(x))
  const sy = smoothed(y - Math.floor(y))
  return layerNoise(cellOf(x), cellOf(y), mixed(MOVED), sx, sy)
}

/**
 * Smooth noise through space: `noise2` with a third place. Move that place with
 * time for a pattern that changes where it stands.
 *
 * It is `gfxNoise3` of `WGSL_NOISE`, near it and not always equal.
 *
 * @param x the first place
 * @param y the second place
 * @param z the third place
 * @returns the noise there, from 0 to 1, or NaN for a place that is not finite
 */
export const noise3 = (x: f64, y: f64, z: f64): f64 => {
  const cx = cellOf(x)
  const cy = cellOf(y)
  const cz = cellOf(z)
  const sx = smoothed(x - Math.floor(x))
  const sy = smoothed(y - Math.floor(y))
  return between(
    layerNoise(cx, cy, mixed(cz + MOVED), sx, sy),
    layerNoise(cx, cy, mixed(cz + 1 + MOVED), sx, sy),
    smoothed(z - Math.floor(z))
  )
}

/**
 * Layers of `noise2`, each half as strong and twice as fine as the one before:
 * hills with smaller hills on them. Clouds, ground and stains are made of it.
 *
 * It is `gfxFbm2` of `WGSL_NOISE`, near it and not always equal.
 *
 * @param x the place across
 * @param y the place along
 * @param octaves how many layers, from 1 to 8; below 1 it reads as 1 and above 8 as 8
 * @returns the noise there, from 0 to 1, or NaN for a place that is not finite
 */
export const noiseFbm2 = (x: f64, y: f64, octaves: i32): f64 => {
  const layers: i32 = Math.min(Math.max(octaves, 1), OCTAVES)
  let px = x
  let py = y
  let strength: f64 = 1.0
  let sum: f64 = 0.0
  let most: f64 = 0.0
  for (let k: i32 = 0; k < layers; k++) {
    sum += noise2(px, py) * strength
    most += strength
    px = px * 2.0 + 17.0
    py = py * 2.0 + 31.0
    strength *= 0.5
  }
  return sum / most
}
