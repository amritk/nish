// The landscape of examples/gfx/demos/terrain.ts (WP89 S17): a height map and
// a lit colour map made once from fractal noise, and a renderer that draws a
// frame of it into an Int32Array on the CPU. Nothing here touches the GPU,
// so bench/gfx-terrain/main.ts times the same frame with none.
//
// The maps are module storage made once, 2048 texels to a row whatever
// their side; a map of side S uses the top-left S by S of them and wraps
// at S, so every index is a masked one the prover bounds. `terrainInit`
// makes them in three passes:
//   1. heights: ridged noise over a warped fractal base, a row per call of
//      `parallelMapInto`;
//   2. the valley: the camera's path is carved into the heights, a river
//      bed in a valley, on the calling thread;
//   3. colour: each texel's band (water, sand, grass, rock, snow) lit by the
//      low sun with a horizon sweep for its shadow, a row per call again.
// A frame (`terrainRender`) casts one ray per column, front to back, from
// the camera's place on its path: each step that rises above what the
// column has drawn fills the run between, fogged by its distance, and the
// sky fills what is left. Bands of columns are calls of `parallelMapInto`;
// each answers its pixels column by column, and the calling thread copies
// them into the frame, so a body writes nothing but its answer.
//
// Every value is an f64 computed in one order, so the C twin,
// bench/gfx-terrain/frame.c, draws the same frame from the same steps.
import { parallelMapInto } from "nish/threads"

/** The widest map side `terrainInit` takes: the storage is this many to a row. */
export const TERRAIN_SIDE_MAX: i32 = 2048
/** The narrowest map side `terrainInit` takes. */
export const TERRAIN_SIDE_MIN: i32 = 256
/** The widest frame `terrainRender` draws. */
export const TERRAIN_WIDTH_MAX: i32 = 3840
/** The tallest frame `terrainRender` draws. */
export const TERRAIN_HEIGHT_MAX: i32 = 2160
/** Seconds the camera takes to fly its path once. */
export const TERRAIN_PERIOD: f64 = 64.0

// The maps, row by row, 2048 to a row: HEIGHT the ground's height in
// texels (the water's surface where it is under water), COLOR the lit
// colour 0xRRGGBB with WATER_BIT set on water.
const HEIGHT = new Float32Array(4194304)
const COLOR = new Int32Array(4194304)
const WATER_BIT: i32 = 16777216

// STATE: the map's side and its mask, as f64.
const STATE = new Float64Array(2)
const S_SIDE: i32 = 0
const S_MASK: i32 = 1

// The heights, in texels: the noise's 0..1 times ALT, the water's surface.
const ALT: f64 = 170.0
const WATER: f64 = 54.0
// The valley: its half width, how deep below the water its floor is, how
// high its walls rise at the half width; the points carved along the path.
const CARVE_R: f64 = 150.0
const CARVE_FLOOR: f64 = 4.0
const CARVE_WALL: f64 = 85.0
const CARVE_POINTS: i32 = 2048

// The sun: it lies along -x at a slope of SUN_TAN, so a shadow is a sweep
// along a row.
const SUN_TAN: f64 = 0.2

// The march: STEPS distances, the first Z0, each GROW times the one before;
// FOG_K the fog's density per texel.
const STEPS: i32 = 384
const Z0: f64 = 1.5
const GROW: f64 = 1.0175
const FOG_K: f64 = 0.0021
const Z = new Float64Array(384)
const FOG = new Float64Array(384)

// One frame's camera and size, set by `terrainRender` before its bands run.
const VIEW = new Float64Array(24)
const V_W: i32 = 0
const V_H: i32 = 1
const V_X: i32 = 2
const V_Y: i32 = 3
const V_Z: i32 = 4
const V_FX: i32 = 5
const V_FY: i32 = 6
const V_RX: i32 = 7
const V_RY: i32 = 8
const V_TAN: i32 = 9
const V_FOCAL: i32 = 10
const V_HORIZON: i32 = 11
const V_SUNX: i32 = 12
const V_SUNY: i32 = 13
const V_SUNR: i32 = 14
const V_BAND: i32 = 15
const V_GLINT: i32 = 16

// The sky's colour a row, for the frame's height and horizon.
const SKY_R = new Float64Array(2160)
const SKY_G = new Float64Array(2160)
const SKY_B = new Float64Array(2160)

// The palette, 0..255 a channel.
const HAZE_R: f64 = 178.0
const HAZE_G: f64 = 196.0
const HAZE_B: f64 = 218.0
const GOLD_R: f64 = 255.0
const GOLD_G: f64 = 176.0
const GOLD_B: f64 = 112.0
const ZENITH_R: f64 = 34.0
const ZENITH_G: f64 = 66.0
const ZENITH_B: f64 = 138.0

/** A lattice point's value, 0 up to 1: a hash of its place and seed, all u32. */
const lattice = (ix: i32, iy: i32, seed: i32): f64 => {
  let h: u32 =
    toU32(ix & 65535) * 374761393 + toU32(iy & 65535) * 668265263 + toU32(seed & 65535) * 3266489917
  h = (h ^ (h >>> 15)) * 2246822519
  h = (h ^ (h >>> 13)) * 3266489917
  h = h ^ (h >>> 16)
  return toF64(h >>> 8) / 16777216.0
}

/**
 * Value noise at (u, v), 0..1 a coordinate over the map, on a lattice of
 * `mask + 1` cells to a side that wraps, faded by a quintic.
 */
const noise = (u: f64, v: f64, mask: i32, seed: i32): f64 => {
  const cells: f64 = toF64(mask) + 1.0
  const x: f64 = u * cells
  const y: f64 = v * cells
  const fx: f64 = Math.floor(x)
  const fy: f64 = Math.floor(y)
  const tx: f64 = x - fx
  const ty: f64 = y - fy
  const ix: i32 = toI32(fx) & mask & 65535
  const iy: i32 = toI32(fy) & mask & 65535
  const jx: i32 = (ix + 1) & mask
  const jy: i32 = (iy + 1) & mask
  const sx: f64 = tx * tx * tx * (tx * (tx * 6.0 - 15.0) + 10.0)
  const sy: f64 = ty * ty * ty * (ty * (ty * 6.0 - 15.0) + 10.0)
  const a: f64 = lattice(ix, iy, seed)
  const b: f64 = lattice(jx, iy, seed)
  const c: f64 = lattice(ix, jy, seed)
  const d: f64 = lattice(jx, jy, seed)
  const top: f64 = a + (b - a) * sx
  const bottom: f64 = c + (d - c) * sx
  return top + (bottom - top) * sy
}

/** The ground's height at (u, v), 0..1 a coordinate, before the valley: 0..ALT. */
const ground = (u: f64, v: f64): f64 => {
  // A low warp bends the ridges so they do not run on the lattice's axes.
  const wu: f64 = u + (noise(u, v, 3, 101) - 0.5) * 0.09 + (noise(u, v, 7, 103) - 0.5) * 0.04
  const wv: f64 = v + (noise(u, v, 3, 102) - 0.5) * 0.09 + (noise(u, v, 7, 104) - 0.5) * 0.04
  // The base: a fractal sum, the broad hills and basins.
  let base: f64 = 0.0
  let amp: f64 = 0.5
  let mask: i32 = 3
  for (let o: i32 = 0; o < 5; o++) {
    base = base + amp * noise(wu, wv, mask, 11 + o)
    amp = amp * 0.5
    mask = (mask << 1) | 1
  }
  // The ridges: each octave's crease, weighted by the one before, so the
  // fine creases gather on the big ridges as erosion leaves them.
  let ridge: f64 = 0.0
  let weight: f64 = 1.0
  amp = 0.55
  mask = 3
  for (let o: i32 = 0; o < 8; o++) {
    const n: f64 = noise(wu, wv, mask, 31 + o)
    const fold: f64 = 2.0 * n - 1.0
    let r: f64 = -(fold < 0.0 ? -fold : fold) + 1.0
    r = r * r
    ridge = ridge + amp * r * weight
    weight = r * 1.6
    if (weight > 1.0) {
      weight = 1.0
    }
    amp = amp * 0.5
    mask = (mask << 1) | 1
  }
  // Mountains rise where the base is high; the lowlands stay soft.
  const lift: f64 = base * base * 1.6
  let h: f64 = base * 0.42 + 0.18 + ridge * lift * 0.9
  if (h < 0.0) {
    h = 0.0
  }
  return h * ALT
}

/** A row of heights for `parallelMapInto`: row `y` of the map. */
const heightRow = (y: i32): f64[] => {
  const side: i32 = toI32(STATE[S_SIDE]) & 4095
  const out = new Array<f64>(side)
  const inv: f64 = 1.0 / toF64(side)
  const v: f64 = toF64(y) * inv
  for (let x: i32 = 0; x < out.length; x++) {
    out[x] = ground(toF64(x) * inv, v)
  }
  return out
}

/**
 * The camera's path at phase `p` (0..1 is once round): a closed figure of
 * eight over the map, in texels, as x then y.
 */
const pathX = (p: f64, side: f64): f64 => side * (Math.sin(p * 6.283185307179586) * 0.34 + 0.5)
const pathY = (p: f64, side: f64): f64 => side * (Math.sin(p * 12.566370614359172) * 0.22 + 0.5)

/** The height at texel (x, y), wrapped into the map. */
const heightAt = (x: i32, y: i32): f64 => {
  const mask: i32 = toI32(STATE[S_MASK])
  const i: i32 = (y & mask & 2047) * 2048 + (x & mask & 2047)
  return toF64(HEIGHT[i])
}

/** Carves the path's valley: the lowest of each texel and the bowl around each point. */
const carve = (side: i32): void => {
  const s: f64 = toF64(side)
  const scale: f64 = s / 2048.0
  const r: f64 = CARVE_R * (scale < 0.25 ? 0.25 : scale)
  const reach: i32 = toI32(Math.ceil(r)) & 255
  const mask: i32 = side - 1
  if (mask < 0) {
    return
  }
  for (let k: i32 = 0; k < CARVE_POINTS; k++) {
    const p: f64 = toF64(k) / toF64(CARVE_POINTS)
    const cx: f64 = pathX(p, s)
    const cy: f64 = pathY(p, s)
    const bx: i32 = toI32(Math.floor(cx)) & 4095
    const by: i32 = toI32(Math.floor(cy)) & 4095
    for (let dy: i32 = -reach; dy <= reach; dy++) {
      for (let dx: i32 = -reach; dx <= reach; dx++) {
        const x: i32 = bx + dx
        const y: i32 = by + dy
        const ex: f64 = toF64(x) - cx
        const ey: f64 = toF64(y) - cy
        const d2: f64 = (ex * ex + ey * ey) / (r * r)
        if (d2 < 1.0) {
          // The bowl's floor, blended into the ground by a smoothstep that is
          // 1 on the path and 0 at the rim, so no wall stands at its edge.
          const floor: f64 = WATER - CARVE_FLOOR + d2 * CARVE_WALL
          const e: f64 = -d2 + 1.0
          const wgt: f64 = e * e * (e * -2.0 + 3.0)
          const i: i32 = (y & mask & 2047) * 2048 + (x & mask & 2047)
          const old: f64 = toF64(HEIGHT[i])
          const blended: f64 = old + (floor - old) * wgt
          if (old > blended) {
            HEIGHT[i] = toF32(blended)
          }
        }
      }
    }
  }
}

/** Clamps `v` to 0..255 and rounds it down. */
const byte = (v: f64): i32 => {
  if (v <= 0.0) {
    return 0
  }
  return v >= 255.0 ? 255 : toI32(v)
}

/** Packs three 0..255 channels as 0xRRGGBB. */
const rgb = (r: f64, g: f64, b: f64): i32 => (byte(r) << 16) | (byte(g) << 8) | byte(b)

/** A row of lit colours for `parallelMapInto`: row `y` of the map. */
const colorRow = (row: i32): i32[] => {
  const y: i32 = row & 4095
  const side: i32 = toI32(STATE[S_SIDE]) & 4095
  const mask: i32 = side - 1
  const out = new Array<i32>(side)
  if (mask < 0) {
    return out
  }
  // The horizon toward the sun, swept along the row twice so the wrap is
  // seen: SHADE is how far each texel is under it, 0 in full sun.
  let horizon: f64 = -1000000.0
  const shade = new Array<f64>(side)
  for (let k: i32 = 0; k < 2 * side; k++) {
    const x: i32 = k & mask
    const h: f64 = heightAt(x, y)
    const under: f64 = horizon - h
    if (k >= side && x < shade.length) {
      shade[x] = under
    }
    horizon = horizon - SUN_TAN
    if (h > horizon) {
      horizon = h
    }
  }
  // The light: toward the sun, normalised.
  const ln: f64 = Math.sqrt(SUN_TAN * SUN_TAN + 1.0)
  const lx: f64 = -1.0 / ln
  const lz: f64 = SUN_TAN / ln
  const yv: f64 = toF64(y) / toF64(side)
  for (let x: i32 = 0; x < out.length && x < shade.length; x++) {
    const h: f64 = heightAt(x, y)
    const gx: f64 = heightAt(x + 1, y) - heightAt(x - 1, y)
    const gy: f64 = heightAt(x, y + 1) - heightAt(x, y - 1)
    // The normal of the surface, (-gx/2, -gy/2, 1) normalised.
    const nlen: f64 = Math.sqrt(gx * gx * 0.25 + gy * gy * 0.25 + 1.0)
    const nx: f64 = (-0.5 * gx) / nlen
    const nz: f64 = 1.0 / nlen
    const steep: f64 = 1.0 - nz
    const grain: f64 = lattice(x, y, 7)
    const patch: f64 = noise(toF64(x) / toF64(side), yv, 63, 9)
    let r: f64 = 0.0
    let g: f64 = 0.0
    let b: f64 = 0.0
    let wet: boolean = false
    if (h < WATER) {
      // Water: deeper is darker and bluer.
      const depth: f64 = (WATER - h) / CARVE_FLOOR
      const t: f64 = depth > 1.0 ? 1.0 : depth
      r = t * -30.0 + 52.0
      g = t * -40.0 + 104.0
      b = t * -10.0 + 112.0
      wet = true
    } else {
      const snowLine: f64 = ALT * (patch * 0.1 + 0.6)
      if (h < WATER + 3.0 + 2.0 * grain && steep < 0.1) {
        r = 196.0
        g = 178.0
        b = 128.0
      } else if (h > snowLine && steep < 0.3) {
        r = grain * 10.0 + 236.0
        g = grain * 8.0 + 240.0
        b = grain * 6.0 + 246.0
      } else if (steep > patch * -0.07 + 0.17 || h > snowLine - 22.0) {
        // Rock, banded by height like strata.
        const strata: f64 = Math.sin(h * 0.37 + patch * 3.0) * 0.2 + 0.8
        r = (grain * 10.0 + 158.0) * strata
        g = (grain * 8.0 + 120.0) * strata
        b = (grain * 6.0 + 94.0) * strata
      } else {
        // Grass, from a lush green low to a dry olive higher up.
        const dry: f64 = (h - WATER) / (ALT * 0.5)
        const t: f64 = dry > 1.0 ? 1.0 : dry
        r = t * 60.0 + 58.0 + patch * 24.0 + grain * 14.0
        g = t * 18.0 + 112.0 + patch * 20.0 + grain * 14.0
        b = t * 14.0 + 44.0 + grain * 8.0
      }
    }
    // Sun and shadow: Lambert from the low sun, softened over 6 texels under
    // the horizon; the sky's blue fill on what faces up.
    let lit: f64 = nx * lx + nz * lz
    if (lit < 0.0) {
      lit = 0.0
    }
    const under: f64 = shade[x]
    let sun: f64 = under / -6.0 + 1.0
    if (sun < 0.0) {
      sun = 0.0
    } else if (sun > 1.0) {
      sun = 1.0
    }
    if (wet) {
      lit = lz
    }
    const d: f64 = lit * sun * 1.55
    // The sky's fill, darker in a crease and brighter on a crest: the
    // height against its neighbours 3 texels off.
    const around: f64 =
      (heightAt((x & 4095) + 3, y) + heightAt(x - 3, y) + heightAt(x, y + 3) + heightAt(x, y - 3)) * 0.25
    let cavity: f64 = (h - around) * 0.08 + 1.0
    if (cavity < 0.55) {
      cavity = 0.55
    } else if (cavity > 1.3) {
      cavity = 1.3
    }
    const fill: f64 = (nz * 0.24 + 0.44) * cavity
    r = r * (fill * 0.82 + d * 1.0)
    g = g * (fill * 0.9 + d * 0.86)
    b = b * (fill * 1.12 + d * 0.66)
    out[x] = wet ? rgb(r, g, b) | WATER_BIT : rgb(r, g, b)
  }
  return out
}

/**
 * Makes the maps: a side of `side` texels, a power of two from
 * TERRAIN_SIDE_MIN to TERRAIN_SIDE_MAX, and the march's tables. Rows are
 * calls of `parallelMapInto`, whose answers live until it returns.
 *
 * @param side the map's side in texels
 * @returns false when `side` is not a power of two in range, and nothing is made
 */
export const terrainInit = (side: i32): boolean => {
  if (side < TERRAIN_SIDE_MIN || side > TERRAIN_SIDE_MAX || (side & (side - 1)) !== 0) {
    return false
  }
  STATE[S_SIDE] = toF64(side)
  STATE[S_MASK] = toF64(side - 1)
  let z: f64 = Z0
  for (let k: i32 = 0; k < STEPS && k < Z.length && k < FOG.length; k++) {
    Z[k] = z
    FOG[k] = -Math.exp(-FOG_K * z) + 1.0
    z = z * GROW
  }
  const rows = new Array<i32>(side)
  for (let k: i32 = 0; k < rows.length; k++) {
    rows[k] = k
  }
  const heights: f64[][] = []
  for (let k: i32 = 0; k < side; k++) {
    heights.push([])
  }
  if (heights.length < rows.length) {
    return false
  }
  parallelMapInto(rows, heights, heightRow)
  for (let y: i32 = 0; y < heights.length && y < 2048; y++) {
    const row = heights[y]
    for (let x: i32 = 0; x < row.length && x < 2048; x++) {
      HEIGHT[y * 2048 + x] = toF32(row[x])
    }
  }
  carve(side)
  const colors: i32[][] = []
  for (let k: i32 = 0; k < side; k++) {
    colors.push([])
  }
  if (colors.length < rows.length) {
    return false
  }
  parallelMapInto(rows, colors, colorRow)
  // The water's surface is what the march sees, flat at WATER.
  for (let y: i32 = 0; y < colors.length && y < 2048; y++) {
    const row = colors[y]
    for (let x: i32 = 0; x < row.length && x < 2048; x++) {
      const i: i32 = y * 2048 + x
      COLOR[i] = row[x]
      if (toF64(HEIGHT[i]) < WATER) {
        HEIGHT[i] = toF32(WATER)
      }
    }
  }
  return true
}

/** The map's side, 0 before `terrainInit`. */
export const terrainSide = (): i32 => toI32(STATE[S_SIDE])

/** The ground's height under (x, y) in texels, bilinear between texels. */
const heightBilinear = (x: f64, y: f64): f64 => {
  const mask: i32 = toI32(STATE[S_MASK])
  const fx: f64 = Math.floor(x)
  const fy: f64 = Math.floor(y)
  const tx: f64 = x - fx
  const ty: f64 = y - fy
  const ix: i32 = toI32(fx) & mask & 2047
  const iy: i32 = toI32(fy) & mask & 2047
  const jx: i32 = (ix + 1) & mask & 2047
  const jy: i32 = (iy + 1) & mask & 2047
  const a: f64 = toF64(HEIGHT[iy * 2048 + ix])
  const b: f64 = toF64(HEIGHT[iy * 2048 + jx])
  const c: f64 = toF64(HEIGHT[jy * 2048 + ix])
  const d: f64 = toF64(HEIGHT[jy * 2048 + jx])
  const top: f64 = a + (b - a) * tx
  const bottom: f64 = c + (d - c) * tx
  return top + (bottom - top) * ty
}

/**
 * The column band `band` of the frame VIEW describes, for
 * `parallelMapInto`: V_BAND columns from `band * V_BAND`, each the frame's
 * height of pixels from the top, one column after another.
 */
const renderBand = (band: i32): i32[] => {
  const w: i32 = toI32(VIEW[V_W]) & 4095
  const h: i32 = toI32(VIEW[V_H]) & 4095
  const cols: i32 = toI32(VIEW[V_BAND]) & 255
  const at: i32 = band & 4095
  const size: i32 = (cols * h) & 16777215
  const out = new Array<i32>(size)
  const mask: i32 = toI32(STATE[S_MASK])
  const camX: f64 = VIEW[V_X]
  const camY: f64 = VIEW[V_Y]
  const camZ: f64 = VIEW[V_Z]
  const fx: f64 = VIEW[V_FX]
  const fy: f64 = VIEW[V_FY]
  const rx: f64 = VIEW[V_RX]
  const ry: f64 = VIEW[V_RY]
  const tanHalf: f64 = VIEW[V_TAN]
  const focal: f64 = VIEW[V_FOCAL]
  const horizon: f64 = VIEW[V_HORIZON]
  const sunX: f64 = VIEW[V_SUNX]
  const sunY: f64 = VIEW[V_SUNY]
  const sunR: f64 = VIEW[V_SUNR]
  const glint: i32 = toI32(VIEW[V_GLINT])
  const invW: f64 = 1.0 / toF64(w)
  for (let c: i32 = 0; c < cols; c++) {
    const x: i32 = at * cols + c
    if (x >= w) {
      break
    }
    const s: f64 = ((2.0 * toF64(x) + 1.0) * invW - 1.0) * tanHalf
    const dx: f64 = fx + rx * s
    const dy: f64 = fy + ry * s
    // How near this column looks to the sun, which lies along -x: the haze
    // turns gold toward it.
    const dlen: f64 = Math.sqrt(dx * dx + dy * dy)
    let toward: f64 = -dx / dlen
    toward = toward < 0.0 ? 0.0 : toward
    const t2: f64 = toward * toward
    const t4: f64 = t2 * t2
    const gold: f64 = t4 * t4 * 0.85
    const hazeR: f64 = HAZE_R + (GOLD_R - HAZE_R) * gold
    const hazeG: f64 = HAZE_G + (GOLD_G - HAZE_G) * gold
    const hazeB: f64 = HAZE_B + (GOLD_B - HAZE_B) * gold
    const sparkle: f64 = t4 * t4 * t4 * t4
    const base: i32 = c * h
    let bottom: i32 = h
    for (let k: i32 = 0; k < STEPS && k < Z.length && k < FOG.length; k++) {
      const z: f64 = Z[k]
      const px: f64 = camX + dx * z
      const py: f64 = camY + dy * z
      const gx: f64 = Math.floor(px)
      const gy: f64 = Math.floor(py)
      const tx: f64 = px - gx
      const ty: f64 = py - gy
      const ix: i32 = toI32(gx) & mask & 2047
      const iy: i32 = toI32(gy) & mask & 2047
      const jx: i32 = (ix + 1) & mask & 2047
      const jy: i32 = (iy + 1) & mask & 2047
      const a: f64 = toF64(HEIGHT[iy * 2048 + ix])
      const b: f64 = toF64(HEIGHT[iy * 2048 + jx])
      const cc: f64 = toF64(HEIGHT[jy * 2048 + ix])
      const d: f64 = toF64(HEIGHT[jy * 2048 + jx])
      const top: f64 = a + (b - a) * tx
      const surface: f64 = top + (cc + (d - cc) * tx - top) * ty
      const sy: f64 = horizon + ((camZ - surface) * focal) / z
      if (sy < toF64(bottom)) {
        const row: i32 = sy <= 0.0 ? 0 : toI32(Math.ceil(sy))
        if (row < bottom) {
          // The nearest texel's colour, fogged by the distance.
          const nx: i32 = tx < 0.5 ? ix : jx
          const ny: i32 = ty < 0.5 ? iy : jy
          const ci: i32 = (ny & 2047) * 2048 + (nx & 2047)
          const texel: i32 = ci < COLOR.length ? COLOR[ci] : 0
          let r: f64 = toF64((texel >> 16) & 255)
          let g: f64 = toF64((texel >> 8) & 255)
          let bl: f64 = toF64(texel & 255)
          if ((texel & WATER_BIT) !== 0) {
            // The water mirrors the haze, and glints toward the sun.
            r = r + (hazeR - r) * 0.35
            g = g + (hazeG - g) * 0.35
            bl = bl + (hazeB - bl) * 0.35
            const fine: f64 = lattice(toI32(px * 4.0) & 65535, toI32(py * 4.0) & 65535, glint)
            if (k > 120 && fine > 0.94) {
              r = r + 200.0 * sparkle
              g = g + 190.0 * sparkle
              bl = bl + 160.0 * sparkle
            }
          }
          const f: f64 = FOG[k]
          const pixel: i32 = rgb(r + (hazeR - r) * f, g + (hazeG - g) * f, bl + (hazeB - bl) * f)
          for (let yy: i32 = row; yy < bottom; yy++) {
            const i: i32 = base + (yy & 4095)
            if (i >= 0 && i < out.length) {
              out[i] = pixel
            }
          }
          bottom = row
          if (bottom <= 0) {
            break
          }
        }
      }
    }
    // The sky over what the ground left: its gradient by row, the haze
    // toward the horizon turned gold near the sun, and the sun's glow.
    const ex: f64 = toF64(x) - sunX
    for (let yy: i32 = 0; yy < bottom && yy < SKY_R.length && yy < SKY_G.length && yy < SKY_B.length; yy++) {
      const ey: f64 = toF64(yy) - sunY
      const q: f64 = (ex * ex + ey * ey) / (sunR * sunR)
      const glow: f64 = q < 1.0 ? 1.0 : Math.pow((q - 1.0) * 0.08 + 1.0, -1.0)
      const near: f64 = (toF64(yy) - horizon) * invW
      const lift: f64 = near > 0.0 ? 1.0 : Math.pow(near * -7.0 + 1.0, -1.0)
      const m: f64 = lift * gold
      const r: f64 = SKY_R[yy] + (GOLD_R - SKY_R[yy]) * m + 255.0 * glow * 0.9
      const g: f64 = SKY_G[yy] + (GOLD_G - SKY_G[yy]) * m + 236.0 * glow * 0.9
      const bl: f64 = SKY_B[yy] + (GOLD_B - SKY_B[yy]) * m + 200.0 * glow * 0.9
      const i: i32 = base + yy
      if (i >= 0 && i < out.length) {
        out[i] = rgb(r, g, bl)
      }
    }
  }
  return out
}

/** The camera's place at `seconds`, written to VIEW: its x, y and height. */
const placeCamera = (seconds: f64): void => {
  const s: f64 = STATE[S_SIDE]
  const p: f64 = seconds / TERRAIN_PERIOD
  const x: f64 = pathX(p, s)
  const y: f64 = pathY(p, s)
  // It rises and dips over the river, and clears the ground under it and a
  // little ahead by at least 8 texels.
  const swell: f64 = Math.sin(p * 31.41592653589793) * 0.5 + 0.5
  let z: f64 = WATER + 22.0 + 40.0 * swell
  // It clears what lies ahead on the path, less 5 texels of height for each
  // step of it, so it climbs before a ridge and the rise is smooth.
  for (let k: i32 = 0; k < 24; k++) {
    const q: f64 = p + toF64(k) * 0.0025
    const under: f64 = heightBilinear(pathX(q, s), pathY(q, s)) + 18.0 - toF64(k) * 3.0
    z = z < under ? under : z
  }
  VIEW[V_X] = x
  VIEW[V_Y] = y
  VIEW[V_Z] = z
}

/**
 * Draws the frame at `seconds` into `target`, `width` to a row: the camera
 * where its path has it, turned by `yaw` radians from the way the path
 * runs and looking `pitch` (a fraction of the height, up is positive) above
 * level. The bands are calls of `parallelMapInto` whose answers live until
 * it returns.
 *
 * @param target where the pixels go, 0xRRGGBB, at least `width * height`
 * @param width the frame's width, 1 to TERRAIN_WIDTH_MAX
 * @param height the frame's height, 1 to TERRAIN_HEIGHT_MAX
 * @param seconds the time on the camera's path
 * @param yaw the turn from the path's heading, in radians
 * @param pitch where the horizon sits above the middle, a fraction of the height
 * @returns false when the size is out of range, `target` too short or the
 * maps not made, and nothing is drawn
 */
export const terrainRender = (
  target: Int32Array,
  width: i32,
  height: i32,
  seconds: f64,
  yaw: f64,
  pitch: f64
): boolean => {
  if (
    width < 1 ||
    height < 1 ||
    width > TERRAIN_WIDTH_MAX ||
    height > TERRAIN_HEIGHT_MAX ||
    target.length < width * height ||
    STATE[S_SIDE] < 1.0
  ) {
    return false
  }
  const s: f64 = STATE[S_SIDE]
  placeCamera(seconds)
  // The heading: the way the path runs, a moment ahead, plus the yaw.
  const p: f64 = seconds / TERRAIN_PERIOD
  const ax: f64 = pathX(p + 0.004, s) - VIEW[V_X]
  const ay: f64 = pathY(p + 0.004, s) - VIEW[V_Y]
  const heading: f64 = Math.atan2(ay, ax) + yaw
  const fx: f64 = Math.cos(heading)
  const fy: f64 = Math.sin(heading)
  const w: f64 = toF64(width)
  const h: f64 = toF64(height)
  const tanHalf: f64 = 0.62
  const focal: f64 = (w * 0.5) / tanHalf
  const horizon: f64 = h * (0.5 - pitch)
  VIEW[V_W] = w
  VIEW[V_H] = h
  VIEW[V_FX] = fx
  VIEW[V_FY] = fy
  VIEW[V_RX] = -fy
  VIEW[V_RY] = fx
  VIEW[V_TAN] = tanHalf
  VIEW[V_FOCAL] = focal
  VIEW[V_HORIZON] = horizon
  // The sun, along -x at a slope of SUN_TAN, on the screen: off it when
  // behind, where its glow is too far to reach.
  const depth: f64 = -fx
  const side: f64 = fy
  if (depth > 0.05) {
    VIEW[V_SUNX] = w * 0.5 + (focal * side) / depth
    VIEW[V_SUNY] = horizon - (focal * SUN_TAN) / depth
  } else {
    VIEW[V_SUNX] = -100000.0
    VIEW[V_SUNY] = -100000.0
  }
  VIEW[V_SUNR] = w * 0.018
  VIEW[V_GLINT] = Math.floor(seconds * 8.0)
  const cols: i32 = 8
  VIEW[V_BAND] = toF64(cols)
  // The sky's gradient: the zenith's blue down to the haze at the horizon.
  for (let y: i32 = 0; y < height && y < SKY_R.length && y < SKY_G.length && y < SKY_B.length; y++) {
    const up: f64 = (horizon - toF64(y)) / (h * 0.9)
    let t: f64 = up
    if (up <= 0.0) {
      t = 0.0
    } else if (up >= 1.0) {
      t = 1.0
    }
    const m: f64 = Math.sqrt(t)
    SKY_R[y] = HAZE_R + (ZENITH_R - HAZE_R) * m
    SKY_G[y] = HAZE_G + (ZENITH_G - HAZE_G) * m
    SKY_B[y] = HAZE_B + (ZENITH_B - HAZE_B) * m
  }
  const bands: i32 = ((width + cols - 1) / cols) & 4095
  const ids = new Array<i32>(bands)
  for (let k: i32 = 0; k < ids.length; k++) {
    ids[k] = k
  }
  const answers: i32[][] = []
  for (let k: i32 = 0; k < bands; k++) {
    answers.push([])
  }
  if (answers.length < ids.length) {
    return false
  }
  parallelMapInto(ids, answers, renderBand)
  for (let k: i32 = 0; k < answers.length && k < bands; k++) {
    const band = answers[k]
    for (let c: i32 = 0; c < cols; c++) {
      const x: i32 = k * cols + c
      if (x >= width) {
        break
      }
      for (let y: i32 = 0; y < height; y++) {
        const from: i32 = c * height + y
        const to: i32 = y * width + x
        if (from < band.length && to < target.length) {
          target[to] = band[from]
        }
      }
    }
  }
  return true
}
