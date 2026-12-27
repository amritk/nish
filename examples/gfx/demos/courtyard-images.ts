// examples/gfx/demos/courtyard-images.ts: the pictures of the courtyard
// (WP113 S7), worked out in the program at start: no file is read. One layer
// a material, brick, paving tile, rough stone and brushed metal, and two
// images of the same layers: a colour with the roughness in its alpha, and a
// direction (a normal map) with how open the place is to the sky in its alpha.
//
// Each picture is a height worked out of tiling value noise, and the
// directions are the slope of that height, so the bumps and the colours agree
// and every picture repeats with no seam.
// smoke: skip the module has no main; courtyard.ts links it, and tests/gfx.js runs that
import { GFX_FORMAT_RGBA8 } from "nish/gfx/pass"
import { GfxImageDesc, gfxImage, gfxImageWrite } from "nish/gfx/image"
import { wrappingMul } from "nish:unsafe"

/** The layer of the brick. */
export const COURTYARD_BRICK: f64 = 0.0
/** The layer of the paving tiles. */
export const COURTYARD_TILE: f64 = 1.0
/** The layer of the rough stone. */
export const COURTYARD_STONE: f64 = 2.0
/** The layer of the brushed metal. */
export const COURTYARD_METAL: f64 = 3.0
/** How many layers there are. */
export const COURTYARD_LAYERS: f64 = 4.0

/** The texels along a side of every picture. */
const SIDE: i32 = 512
const SIDE_F: f64 = 512.0
const LAYERS: i32 = 4

/** Bricks across a picture, and courses up it: an even count, so the half-brick shift repeats. */
const BRICKS: f64 = 5.0
const COURSES: f64 = 16.0
/** Paving tiles along a side of a picture. */
const TILES: f64 = 4.0

/** The height of each texel, from 0 at the bottom of a joint to about 1. */
const HEIGHT = new Float32Array(262144)
/** A texel's red, green, blue, from 0 to 1 as a screen shows them, and its roughness. */
const PAINT = new Float64Array(4)

/** A number from 0 to 1 that depends on `x`, `y` and `seed` alone. */
const hash = (x: i32, y: i32, seed: i32): f64 => {
  let h: i32 = wrappingMul(x ^ wrappingMul(y ^ wrappingMul(seed, 668265263), 374761393), 1274126177)
  h = wrappingMul(h ^ (h >>> 15), 1103515245)
  h = h ^ (h >>> 13)
  return toF64(h & 65535) / 65535.0
}

/** `a` where `t` is 0, `b` where it is 1, and a straight line between. */
const mix = (a: f64, b: f64, t: f64): f64 => a * (1.0 - t) + b * t

/** 1 for an odd whole number and 0 for an even one. */
const odd = (x: f64): f64 => x - Math.floor(x / 2.0) * 2.0

/** One more than the highest seed `noise` is asked for. */
const SEEDS: i32 = 72
/** The cell each seed's noise was last read in: its column with every bit turned, so 0 is none yet, then its row. */
const CELL = new Int32Array(144)
/** The hashes at that cell's corners: top left, top right, bottom left, bottom right. */
const CORNERS = new Float64Array(288)

/**
 * Value noise at (u, v), each from 0 to 1 across the picture, with `cells`
 * cells a side: it repeats. A seed is only ever asked for with one `cells`,
 * and its corners are kept, because the next texel is mostly in the same cell.
 */
const noise = (u: f64, v: f64, cells: i32, seed: i32): f64 => {
  if (seed < 0 || seed >= SEEDS) {
    return 0.0
  }
  const x: f64 = u * toF64(cells)
  const y: f64 = v * toF64(cells)
  // Neither is below 0, so this rounds down.
  const column: i32 = toI32(x)
  const row: i32 = toI32(y)
  const fx: f64 = x - toF64(column)
  const fy: f64 = y - toF64(row)
  const sx: f64 = fx * fx * (3.0 - 2.0 * fx)
  const sy: f64 = fy * fy * (3.0 - 2.0 * fy)
  const left: i32 = column >= cells ? 0 : column
  const top: i32 = row >= cells ? 0 : row
  const c: i32 = seed * 2
  const k: i32 = seed * 4
  if (c + 1 >= CELL.length || k + 3 >= CORNERS.length) {
    return 0.0
  }
  if (CELL[c] !== ~left || CELL[c + 1] !== top) {
    const right: i32 = left < cells - 1 ? left + 1 : 0
    const below: i32 = top < cells - 1 ? top + 1 : 0
    CELL[c] = ~left
    CELL[c + 1] = top
    CORNERS[k] = hash(left, top, seed)
    CORNERS[k + 1] = hash(right, top, seed)
    CORNERS[k + 2] = hash(left, below, seed)
    CORNERS[k + 3] = hash(right, below, seed)
  }
  const a: f64 = mix(CORNERS[k], CORNERS[k + 1], sx)
  const b: f64 = mix(CORNERS[k + 2], CORNERS[k + 3], sx)
  return mix(a, b, sy)
}

/** Four octaves of noise, from `cells` cells a side up, as a number from 0 to 1. */
const rough = (u: f64, v: f64, cells: i32, seed: i32): f64 =>
  noise(u, v, cells, seed) * 0.5 +
  noise(u, v, cells * 2, seed + 1) * 0.26 +
  noise(u, v, cells * 4, seed + 2) * 0.15 +
  noise(u, v, cells * 8, seed + 3) * 0.09

const clamp01 = (x: f64): f64 => Math.min(Math.max(x, 0.0), 1.0)

/** 0 at `a` and below, 1 at `b` and above, and a straight line between. */
const ramp = (a: f64, b: f64, x: f64): f64 => clamp01((x - a) / (b - a))

/** The brick at (u, v): its height, with its paint left in PAINT. */
const brick = (u: f64, v: f64): f64 => {
  const course: f64 = Math.floor(v * COURSES)
  const along: f64 = u * BRICKS + odd(course) * 0.5
  const column: f64 = Math.floor(along)
  // Distances to the brick's edges, in fifths of the picture across and in
  // courses up it, both brought to the same length.
  const wave: f64 = (rough(u, v, 16, 11) - 0.5) * 0.012
  const x: f64 = Math.min(along - column, column + 1.0 - along) / BRICKS + wave
  const y: f64 = Math.min(v * COURSES - course, course + 1.0 - v * COURSES) / COURSES + wave
  const face: f64 = ramp(0.0045, 0.0115, Math.min(x, y))
  const which: i32 = toI32(column) >= toI32(BRICKS) ? 0 : toI32(column)
  const tone: f64 = hash(which, toI32(course), 21)
  const warm: f64 = hash(which, toI32(course), 22)
  const grain: f64 = rough(u, v, 32, 23)
  const shade: f64 = 0.72 + tone * 0.34 + (grain - 0.5) * 0.42
  const mortar: f64 = 0.52 + (grain - 0.5) * 0.3
  PAINT[0] = mix(mortar, (0.66 + warm * 0.08) * shade, face)
  PAINT[1] = mix(mortar * 0.95, (0.31 + warm * 0.09) * shade, face)
  PAINT[2] = mix(mortar * 0.88, (0.22 + warm * 0.05) * shade, face)
  PAINT[3] = 0.95 - face * 0.17
  return face * (0.75 + tone * 0.2) + (grain - 0.5) * 0.34
}

/** The paving at (u, v): its height, with its paint left in PAINT. */
const tile = (u: f64, v: f64): f64 => {
  const column: f64 = Math.floor(u * TILES)
  const row: f64 = Math.floor(v * TILES)
  const x: f64 = Math.min(u * TILES - column, column + 1.0 - u * TILES)
  const y: f64 = Math.min(v * TILES - row, row + 1.0 - v * TILES)
  const face: f64 = ramp(0.012, 0.05, Math.min(x, y) + (noise(u, v, 32, 31) - 0.5) * 0.012)
  const tone: f64 = hash(toI32(column), toI32(row), 32)
  const wear: f64 = rough(u, v, 8, 33)
  const grain: f64 = rough(u, v, 64, 37)
  const dark: f64 = odd(column + row)
  const shade: f64 = (0.62 - dark * 0.17 + tone * 0.08) * (0.84 + wear * 0.3) + (grain - 0.5) * 0.08
  PAINT[0] = mix(0.2, shade, face)
  PAINT[1] = mix(0.18, shade * 0.93, face)
  PAINT[2] = mix(0.17, shade * 0.83, face)
  PAINT[3] = mix(0.92, clamp01(0.3 + wear * 0.42), face)
  return face * (0.8 + tone * 0.12) + (wear - 0.5) * 0.22 + (grain - 0.5) * 0.05
}

/** The rough stone at (u, v): its height, with its paint left in PAINT. */
const stone = (u: f64, v: f64): f64 => {
  const swell: f64 = rough(u, v, 4, 41)
  const grain: f64 = rough(u, v, 24, 45)
  const pits: f64 = ramp(0.62, 0.76, noise(u, v, 48, 49)) * ramp(0.4, 0.6, noise(u, v, 12, 50))
  const vein: f64 = 1.0 - ramp(0.0, 0.035, Math.abs(rough(u, v, 6, 51) - 0.5))
  const shade: f64 = 0.44 + swell * 0.22 + (grain - 0.5) * 0.36 - pits * 0.16 - vein * 0.07
  PAINT[0] = shade
  PAINT[1] = shade * 0.96
  PAINT[2] = shade * 0.88
  PAINT[3] = 0.84 + grain * 0.14
  return swell * 0.6 + grain * 0.85 - pits * 0.4 - vein * 0.22
}

/** The brushed metal at (u, v): its height, with its paint left in PAINT. */
const metal = (u: f64, v: f64): f64 => {
  const scratch: f64 = noise(u, v, 256, 61) * 0.5 + hash(3, toI32(v * SIDE_F), 62) * 0.5
  const smear: f64 = rough(u, v, 6, 63)
  const shade: f64 = 0.93 + (smear - 0.5) * 0.1
  PAINT[0] = shade
  PAINT[1] = shade
  PAINT[2] = shade
  PAINT[3] = 0.12 + smear * 0.16
  return scratch * 0.02
}

/** The height of `layer` at (u, v), with its paint left in PAINT. */
const paint = (layer: i32, u: f64, v: f64): f64 => {
  if (layer === 0) {
    return brick(u, v)
  }
  if (layer === 1) {
    return tile(u, v)
  }
  return layer === 2 ? stone(u, v) : metal(u, v)
}

/** `x` from 0 to 1 as a byte. */
const byte = (x: f64): u8 => toU8(Math.floor(clamp01(x) * 255.0 + 0.5))

/** The height at column `x` of row `y`, both from -1 to SIDE, where the picture starts again. */
const heightAt = (x: i32, y: i32): f64 => {
  const at: i32 = (y & (SIDE - 1)) * SIDE + (x & (SIDE - 1))
  return at >= 0 && at < HEIGHT.length ? toF64(HEIGHT[at]) : 0.0
}

/** How far a height of 1 stands out, in texels, for each layer: what makes a slope. */
const reliefOf = (layer: i32): f64 => {
  if (layer === 0) {
    return 7.0
  }
  if (layer === 1) {
    return 5.0
  }
  return layer === 2 ? 9.0 : 1.0
}

/**
 * Makes the two images. It allocates as it goes, so it is called from `setup`.
 *
 * @param ids where the two ids go: the colours at 0, the directions at 1
 * @returns whether both were made and every layer of them written
 */
export const courtyardImages = (ids: Int32Array): boolean => {
  const colours = new GfxImageDesc(SIDE, SIDE)
  colours.layers = LAYERS
  colours.mips = true
  const bumps = new GfxImageDesc(SIDE, SIDE)
  bumps.layers = LAYERS
  bumps.mips = true
  // A direction is not a colour: it is read back as it was written.
  bumps.format = GFX_FORMAT_RGBA8
  const colour: i32 = gfxImage(colours)
  const bump: i32 = gfxImage(bumps)
  if (ids.length < 2) {
    return false
  }
  ids[0] = colour
  ids[1] = bump
  const texels = new Array<u8>(1048576)
  let good: boolean = colour >= 0 && bump >= 0
  for (let layer: i32 = 0; layer < LAYERS; layer = layer + 1) {
    for (let y: i32 = 0; y < SIDE; y = y + 1) {
      for (let x: i32 = 0; x < SIDE; x = x + 1) {
        const at: i32 = y * SIDE + x
        const high: f64 = paint(layer, (toF64(x) + 0.5) / SIDE_F, (toF64(y) + 0.5) / SIDE_F)
        if (at >= 0 && at < HEIGHT.length) {
          HEIGHT[at] = toF32(high)
        }
        const p: i32 = at * 4
        if (p >= 0 && p + 3 < texels.length) {
          texels[p] = byte(PAINT[0])
          texels[p + 1] = byte(PAINT[1])
          texels[p + 2] = byte(PAINT[2])
          texels[p + 3] = byte(PAINT[3])
        }
      }
    }
    good = gfxImageWrite(colour, layer, texels) && good
    const relief: f64 = reliefOf(layer)
    for (let y: i32 = 0; y < SIDE; y = y + 1) {
      for (let x: i32 = 0; x < SIDE; x = x + 1) {
        const here: f64 = heightAt(x, y)
        // The direction leans away from the higher side: red along the
        // picture, green up it, which is against its rows.
        const lean: f64 = (heightAt(x - 1, y) - heightAt(x + 1, y)) * 0.5 * relief
        const rise: f64 = (heightAt(x, y + 1) - heightAt(x, y - 1)) * 0.5 * relief
        const long: f64 = Math.sqrt(lean * lean + rise * rise + 1.0)
        const near: f64 =
          (heightAt(x - 5, y) + heightAt(x + 5, y) + heightAt(x, y - 5) + heightAt(x, y + 5)) * 0.25
        const p: i32 = (y * SIDE + x) * 4
        if (p >= 0 && p + 3 < texels.length) {
          texels[p] = byte((lean / long) * 0.5 + 0.5)
          texels[p + 1] = byte((rise / long) * 0.5 + 0.5)
          texels[p + 2] = byte(0.5 / long + 0.5)
          texels[p + 3] = byte(1.0 - Math.max(near - here, 0.0) * 0.9)
        }
      }
    }
    good = gfxImageWrite(bump, layer, texels) && good
  }
  return good
}
