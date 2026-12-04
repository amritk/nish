// The swarm of examples/gfx/demos/swarm.ts (WP89 S16): up to a million boids
// in a square world, stepped at a fixed 120 Hz. Nothing here draws, so
// bench/gfx-swarm/main.ts times the same step with no GPU.
//
// Every boid lives in struct-of-arrays module storage made once: its
// position, its velocity and its position before the last step (`draw`
// interpolates between the two). A step:
//   1. sorts the boids by grid cell, a stable counting sort into the sorted
//      copies SX, SY, SVX and SVY, a cell one neighbour radius square;
//   2. finds each boid's new velocity from the boids within the radius
//      (alignment, cohesion and separation), reading the three rows of three
//      cells around it, each row one run of the sorted arrays;
//   3. moves every boid by its new velocity, in id order.
// Step 2 is the work. It runs one of two kernels, which give the same bits:
// `kernelSimd` reads four neighbours at a time with nish:simd, and
// `kernelScalar` keeps the four lanes' sums apart in the same order and
// adds them as `sum` does, lane 0 first. Either runs on the calling thread
// or across every core with `parallelMapInto`; a parallel body writes
// nothing but its answer, so it answers the new velocity's two f32s packed
// in an i64, and a pass on the calling thread unpacks them.
//
// The answer of the step is the same bits in every mode and in the step's C
// twin, bench/gfx-swarm/step.c (`swarmHash`). tests/gfx/checks/swarm.js
// holds that with no GPU: "gfx: bench/gfx-swarm/main.ts stepped ... prints
// the hash it prints a lane at a time on one thread, for 2003 boids and 120
// steps" for each mode, and "gfx: bench/gfx-swarm/step.c built at -O3
// -ffp-contract=off and stepped on one thread (or with pthreads on 3
// threads) prints the hash bench/gfx-swarm/main.ts prints a lane at a time on
// one thread, for 2000 (and 2003) boids and 120 steps" for the twin.
import { parallelMapInto } from "nish/threads"
import {
  add,
  and,
  div,
  f32x4,
  gt,
  i32x4,
  lt,
  mul,
  ne,
  select,
  splatF32x4,
  splatI32x4,
  sub,
  sum,
} from "nish:simd"

/** The most boids the storage holds: `swarmInit` takes 1 to this many. */
export const SWARM_MAX: i32 = 1048576

// The sorted copies are four longer, so a four-lane load that starts at any
// boid stays inside them; the lanes past the run are masked off.
const PADDED: i32 = 1048580
// The most grid cells: the world's side is at most ceil(sqrt(SWARM_MAX /
// DENSITY)) = 592 cells, 350,464 cells, and START has one more.
const CELLS_MAX: i32 = 524288
const STARTS: i32 = 524289

const PX = new Float32Array(1048576)
const PY = new Float32Array(1048576)
const VX = new Float32Array(1048576)
const VY = new Float32Array(1048576)
const OX = new Float32Array(1048576)
const OY = new Float32Array(1048576)
const SX = new Float32Array(1048580)
const SY = new Float32Array(1048580)
const SVX = new Float32Array(1048580)
const SVY = new Float32Array(1048580)
// ORDER[k] is the id of the boid at sorted place k; CELL[i] is boid i's cell.
const ORDER = new Int32Array(1048576)
const CELL = new Int32Array(1048576)
// START[c] is where cell c's run starts in the sorted arrays, START[cells]
// the count; CURSOR is the next free place in each cell during the sort.
const START = new Int32Array(524289)
const CURSOR = new Int32Array(524288)
// The new velocities of the step, by sorted place.
const NVX = new Float32Array(1048576)
const NVY = new Float32Array(1048576)

// [S_COUNT] the boids, [S_SIDE] the world's side, [S_GRID] the cells along a
// side, [S_STEPS] the steps run.
const STATE = new Float64Array(4)
const S_COUNT: i32 = 0
const S_SIDE: i32 = 1
const S_GRID: i32 = 2
const S_STEPS: i32 = 3

/** Boids per unit of area, the world sized to keep it whatever the count. */
const DENSITY: f64 = 3.0

// The rules. A module constant is an f64, so each is taken as the f32 nearest
// it where it is used, as bench/gfx-swarm/step.c takes `(float)0.16`.
const ZERO: f64 = 0.0
const ONE: f64 = 1.0
/** The neighbour radius, squared: a cell's side is the radius, 1. */
const R2: f64 = 1.0
/** The separation radius, squared. */
const S2: f64 = 0.16
/** Below this squared distance two boids are taken to sit on each other and push nothing. */
const EPS2: f64 = 0.000001
const ALIGN: f64 = 1.5
const COHERE: f64 = 0.9
const SEPARATE: f64 = 0.12
/** The pull back from within MARGIN of a wall, per unit past it. */
const WALL: f64 = 6.0
const MARGIN: f64 = 2.0
const VMIN: f64 = 1.5
/** The slowest a moving boid goes: the step lifts a slower one to it. */
export const SWARM_VMIN: f64 = VMIN
const VMAX: f64 = 4.0
/** The fixed step, 1/120 s. */
export const SWARM_DT: f64 = 0.008333334
/** The steps a second, as `App.stepsPerSecond` takes it. */
export const SWARM_HZ: f64 = 120.0

/** The boids `swarmInit` made. */
export const swarmCount = (): i32 => toI32(STATE[S_COUNT])

/** The world's side in units: the boids keep within 0 to it on both axes. */
export const swarmSide = (): f64 => STATE[S_SIDE]

/** The steps run since `swarmInit`. */
export const swarmSteps = (): f64 => STATE[S_STEPS]

/**
 * Boid `i`'s x between the last two steps.
 *
 * @param i the boid, 0 to `swarmCount() - 1`
 * @param alpha how far the frame lies past the last step, 0 to 1
 * @returns the world x, or 0 for an `i` out of range
 */
export const swarmX = (i: i32, alpha: f64): f64 =>
  i >= 0 && i < PX.length && i < OX.length ? toF64(OX[i]) + (toF64(PX[i]) - toF64(OX[i])) * alpha : 0.0

/**
 * Boid `i`'s y between the last two steps.
 *
 * @param i the boid, 0 to `swarmCount() - 1`
 * @param alpha how far the frame lies past the last step, 0 to 1
 * @returns the world y, or 0 for an `i` out of range
 */
export const swarmY = (i: i32, alpha: f64): f64 =>
  i >= 0 && i < PY.length && i < OY.length ? toF64(OY[i]) + (toF64(PY[i]) - toF64(OY[i])) * alpha : 0.0

/**
 * Boid `i`'s velocity across.
 *
 * @param i the boid
 * @returns units a second, or 0 for an `i` out of range
 */
export const swarmVx = (i: i32): f64 => (i >= 0 && i < VX.length ? toF64(VX[i]) : 0.0)

/**
 * Boid `i`'s velocity down.
 *
 * @param i the boid
 * @returns units a second, or 0 for an `i` out of range
 */
export const swarmVy = (i: i32): f64 => (i >= 0 && i < VY.length ? toF64(VY[i]) : 0.0)

/**
 * The next of a xorshift32 sequence: the boids' starting state, which
 * bench/gfx-swarm/step.c draws alike.
 */
const xorshift = (s: u32): u32 => {
  let x: u32 = s
  x = x ^ (x << 13)
  x = x ^ (x >> 17)
  x = x ^ (x << 5)
  return x
}

/** The top 24 bits of `s` as an f32 from 0 up to 1, exactly. */
const unit = (s: u32): f32 => toF32(s >> 8) * 0.000000059604645

/**
 * Makes `count` boids, at places and headings drawn from a fixed seed, in a
 * world sized to hold DENSITY of them a unit of area. Every boid starts at a
 * speed between the bounds the step keeps.
 *
 * @param count the boids, 1 to `SWARM_MAX`; one outside is brought inside
 * @returns the world's side in units
 */
export const swarmInit = (count: i32): f64 => {
  let n: i32 = count
  if (n < 1) {
    n = 1
  } else if (n > SWARM_MAX) {
    n = SWARM_MAX
  }
  const side: f64 = Math.ceil(Math.sqrt(toF64(n) / DENSITY))
  STATE[S_COUNT] = toF64(n)
  STATE[S_SIDE] = side
  STATE[S_GRID] = side
  STATE[S_STEPS] = 0.0
  const span: f32 = toF32(side)
  let s: u32 = 2463534242
  for (let i: i32 = 0; i < n && i < PX.length && i < PY.length && i < VX.length && i < VY.length; i++) {
    s = xorshift(s)
    const x: f32 = unit(s) * span
    s = xorshift(s)
    const y: f32 = unit(s) * span
    s = xorshift(s)
    const ux: f32 = unit(s) - 0.5
    s = xorshift(s)
    const uy: f32 = unit(s) - 0.5
    PX[i] = x
    PY[i] = y
    OX[i] = x
    OY[i] = y
    // A heading from the square, its speed set to VMIN by the step's own clamp.
    VX[i] = ux * 4.0
    VY[i] = uy * 4.0
  }
  return side
}

/** The cell a coordinate falls in, on a grid `grid` cells along a side. */
const cellAt = (v: f32, grid: i32): i32 => {
  const c: i32 = toI32(v)
  if (c < 0) {
    return 0
  }
  return c >= grid ? grid - 1 : c
}

/**
 * Step 1: the stable counting sort of every boid by cell into SX, SY, SVX
 * and SVY, with ORDER and START.
 */
const sortByCell = (n: i32, grid: i32): void => {
  const cells: i32 = grid * grid
  if (cells < 1 || cells > CELLS_MAX) {
    return
  }
  for (let c: i32 = 0; c < cells && c < CURSOR.length; c++) {
    CURSOR[c] = 0
  }
  for (let i: i32 = 0; i < n && i < PX.length && i < PY.length && i < CELL.length; i++) {
    const cy: i32 = cellAt(PY[i], grid)
    const cx: i32 = cellAt(PX[i], grid)
    const c: i32 = cy >= 0 && cy < 1024 && cx >= 0 && cx < 1024 && grid <= 1024 ? cy * grid + cx : 0
    CELL[i] = c
    if (c >= 0 && c < CURSOR.length) {
      const here: i32 = CURSOR[c]
      if (here >= 0 && here < SWARM_MAX) {
        CURSOR[c] = here + 1
      }
    }
  }
  let at: i32 = 0
  for (let c: i32 = 0; c < cells && c < CURSOR.length && c < START.length; c++) {
    START[c] = at
    const here: i32 = CURSOR[c]
    CURSOR[c] = at
    if (here >= 0 && here <= SWARM_MAX && at <= SWARM_MAX) {
      at = at + here
    }
  }
  if (cells < START.length) {
    START[cells] = at
  }
  for (
    let i: i32 = 0;
    i < n && i < CELL.length && i < PX.length && i < PY.length && i < VX.length && i < VY.length;
    i++
  ) {
    const c: i32 = CELL[i]
    if (c >= 0 && c < CURSOR.length) {
      const k: i32 = CURSOR[c]
      if (k >= 0 && k < ORDER.length && k < SX.length && k < SY.length && k < SVX.length && k < SVY.length) {
        ORDER[k] = i
        SX[k] = PX[i]
        SY[k] = PY[i]
        SVX[k] = VX[i]
        SVY[k] = VY[i]
        CURSOR[c] = k + 1
      }
    }
  }
}

/**
 * The new velocity of the boid at sorted place `k` from the sums of its
 * neighbours: the alignment, cohesion and separation rules, the walls' pull
 * and the speed's bounds. bench/gfx-swarm/step.c's `steer` is the same
 * operations in the same order.
 */
const steer = (
  x: f32,
  y: f32,
  vx: f32,
  vy: f32,
  n: f32,
  ax: f32,
  ay: f32,
  cx: f32,
  cy: f32,
  px: f32,
  py: f32,
  side: f32
): i64 => {
  let fx: f32 = px * toF32(SEPARATE)
  let fy: f32 = py * toF32(SEPARATE)
  if (n > toF32(ZERO)) {
    fx = fx + (ax / n - vx) * toF32(ALIGN) + (cx / n) * toF32(COHERE)
    fy = fy + (ay / n - vy) * toF32(ALIGN) + (cy / n) * toF32(COHERE)
  }
  if (x < toF32(MARGIN)) {
    fx = fx + (toF32(MARGIN) - x) * toF32(WALL)
  }
  if (x > side - toF32(MARGIN)) {
    fx = fx - (x - (side - toF32(MARGIN))) * toF32(WALL)
  }
  if (y < toF32(MARGIN)) {
    fy = fy + (toF32(MARGIN) - y) * toF32(WALL)
  }
  if (y > side - toF32(MARGIN)) {
    fy = fy - (y - (side - toF32(MARGIN))) * toF32(WALL)
  }
  let nx: f32 = vx + fx * toF32(SWARM_DT)
  let ny: f32 = vy + fy * toF32(SWARM_DT)
  const s: f32 = toF32(Math.sqrt(toF64(nx * nx + ny * ny)))
  if (s > toF32(VMAX)) {
    const f: f32 = toF32(VMAX) / s
    nx = nx * f
    ny = ny * f
  } else if (s < toF32(VMIN) && s > toF32(ZERO)) {
    const f: f32 = toF32(VMIN) / s
    nx = nx * f
    ny = ny * f
  }
  return pack(nx, ny)
}

const LOW32: i64 = 4294967295

/** Two f32s in an i64, `a`'s bits high: what a parallel body answers. */
const pack = (a: f32, b: f32): i64 =>
  ((toI64(f32ToBits(a)) & LOW32) << toI64(32)) | (toI64(f32ToBits(b)) & LOW32)

/**
 * The f32 whose bits are the low 32 of `bits`. Nish has `f32ToBits` and no
 * inverse, so it is built through an f64, which holds every f32 exactly.
 */
const unbits = (bits: i64): f32 => {
  const s: i64 = (bits >> toI64(31)) & toI64(1)
  const e: i64 = (bits >> toI64(23)) & toI64(255)
  const m: i64 = bits & toI64(8388607)
  const sign: i64 = s << toI64(63)
  if (e === toI64(0)) {
    // Zero or subnormal: m times 2^-149, which an f64 holds as a normal.
    const v: f64 = toF64(m) * 1.401298464324817e-45
    return toF32(s === toI64(1) ? -v : v)
  }
  if (e === toI64(255)) {
    return toF32(bitsToF64(sign | (toI64(2047) << toI64(52)) | (m << toI64(29))))
  }
  return toF32(bitsToF64(sign | ((e + toI64(896)) << toI64(52)) | (m << toI64(29))))
}

/** The high f32 of a `pack`. */
const unpackHigh = (p: i64): f32 => unbits((p >> toI64(32)) & LOW32)

/** The low f32 of a `pack`. */
const unpackLow = (p: i64): f32 => unbits(p & LOW32)

/**
 * Step 2 for the boid at sorted place `k`, a lane at a time: the same sums
 * as `kernelSimd`, each of the four lanes summed apart and then added lane 0
 * first, as `sum` adds them.
 */
const kernelScalar = (k: i32): i64 => {
  const grid: i32 = toI32(STATE[S_GRID])
  const side: f32 = toF32(STATE[S_SIDE])
  if (
    k < 0 ||
    k >= SX.length ||
    k >= SY.length ||
    k >= SVX.length ||
    k >= SVY.length ||
    grid < 1 ||
    grid > 1024
  ) {
    return toI64(0)
  }
  const x: f32 = SX[k]
  const y: f32 = SY[k]
  const gx: i32 = cellAt(x, grid)
  const gy: i32 = cellAt(y, grid)
  if (gx < 0 || gx >= 1024 || gy < 0 || gy >= 1024) {
    return toI64(0)
  }
  const left: i32 = gx > 0 ? gx - 1 : 0
  const right: i32 = gx < grid - 1 ? gx + 2 : grid
  let n0: f32 = toF32(ZERO)
  let ax0: f32 = toF32(ZERO)
  let ay0: f32 = toF32(ZERO)
  let cx0: f32 = toF32(ZERO)
  let cy0: f32 = toF32(ZERO)
  let px0: f32 = toF32(ZERO)
  let py0: f32 = toF32(ZERO)
  let n1: f32 = toF32(ZERO)
  let ax1: f32 = toF32(ZERO)
  let ay1: f32 = toF32(ZERO)
  let cx1: f32 = toF32(ZERO)
  let cy1: f32 = toF32(ZERO)
  let px1: f32 = toF32(ZERO)
  let py1: f32 = toF32(ZERO)
  let n2: f32 = toF32(ZERO)
  let ax2: f32 = toF32(ZERO)
  let ay2: f32 = toF32(ZERO)
  let cx2: f32 = toF32(ZERO)
  let cy2: f32 = toF32(ZERO)
  let px2: f32 = toF32(ZERO)
  let py2: f32 = toF32(ZERO)
  let n3: f32 = toF32(ZERO)
  let ax3: f32 = toF32(ZERO)
  let ay3: f32 = toF32(ZERO)
  let cx3: f32 = toF32(ZERO)
  let cy3: f32 = toF32(ZERO)
  let px3: f32 = toF32(ZERO)
  let py3: f32 = toF32(ZERO)
  for (let row: i32 = gy > 0 ? gy - 1 : 0; row <= gy + 1 && row < grid && row < 1024; row++) {
    const a: i32 = row >= 0 && grid <= 1024 && left >= 0 && left < 1024 ? row * grid + left : -1
    const b: i32 = row >= 0 && grid <= 1024 && right <= 1024 ? row * grid + right : -1
    if (a < 0 || b < 0 || a >= START.length || b >= START.length) {
      continue
    }
    const hi: i32 = START[b]
    for (let j: i32 = START[a]; j >= 0 && j < hi && j < SWARM_MAX; j += 4) {
      // lane 0
      const j0: i32 = j + 0
      if (j0 < hi && j0 !== k && j0 < SX.length && j0 < SY.length && j0 < SVX.length && j0 < SVY.length) {
        const dx: f32 = SX[j0] - x
        const dy: f32 = SY[j0] - y
        const d2: f32 = dx * dx + dy * dy
        if (d2 < toF32(R2)) {
          n0 = n0 + toF32(ONE)
          ax0 = ax0 + SVX[j0]
          ay0 = ay0 + SVY[j0]
          cx0 = cx0 + dx
          cy0 = cy0 + dy
          if (d2 < toF32(S2) && d2 > toF32(EPS2)) {
            px0 = px0 - dx / d2
            py0 = py0 - dy / d2
          }
        }
      }
      // lane 1
      const j1: i32 = j + 1
      if (j1 < hi && j1 !== k && j1 < SX.length && j1 < SY.length && j1 < SVX.length && j1 < SVY.length) {
        const dx: f32 = SX[j1] - x
        const dy: f32 = SY[j1] - y
        const d2: f32 = dx * dx + dy * dy
        if (d2 < toF32(R2)) {
          n1 = n1 + toF32(ONE)
          ax1 = ax1 + SVX[j1]
          ay1 = ay1 + SVY[j1]
          cx1 = cx1 + dx
          cy1 = cy1 + dy
          if (d2 < toF32(S2) && d2 > toF32(EPS2)) {
            px1 = px1 - dx / d2
            py1 = py1 - dy / d2
          }
        }
      }
      // lane 2
      const j2: i32 = j + 2
      if (j2 < hi && j2 !== k && j2 < SX.length && j2 < SY.length && j2 < SVX.length && j2 < SVY.length) {
        const dx: f32 = SX[j2] - x
        const dy: f32 = SY[j2] - y
        const d2: f32 = dx * dx + dy * dy
        if (d2 < toF32(R2)) {
          n2 = n2 + toF32(ONE)
          ax2 = ax2 + SVX[j2]
          ay2 = ay2 + SVY[j2]
          cx2 = cx2 + dx
          cy2 = cy2 + dy
          if (d2 < toF32(S2) && d2 > toF32(EPS2)) {
            px2 = px2 - dx / d2
            py2 = py2 - dy / d2
          }
        }
      }
      // lane 3
      const j3: i32 = j + 3
      if (j3 < hi && j3 !== k && j3 < SX.length && j3 < SY.length && j3 < SVX.length && j3 < SVY.length) {
        const dx: f32 = SX[j3] - x
        const dy: f32 = SY[j3] - y
        const d2: f32 = dx * dx + dy * dy
        if (d2 < toF32(R2)) {
          n3 = n3 + toF32(ONE)
          ax3 = ax3 + SVX[j3]
          ay3 = ay3 + SVY[j3]
          cx3 = cx3 + dx
          cy3 = cy3 + dy
          if (d2 < toF32(S2) && d2 > toF32(EPS2)) {
            px3 = px3 - dx / d2
            py3 = py3 - dy / d2
          }
        }
      }
    }
  }
  return steer(
    x,
    y,
    SVX[k],
    SVY[k],
    n0 + n1 + n2 + n3,
    ax0 + ax1 + ax2 + ax3,
    ay0 + ay1 + ay2 + ay3,
    cx0 + cx1 + cx2 + cx3,
    cy0 + cy1 + cy2 + cy3,
    px0 + px1 + px2 + px3,
    py0 + py1 + py2 + py3,
    side
  )
}

/**
 * Step 2 for the boid at sorted place `k`, four neighbours a load: a lane
 * past the run or on the boid itself is masked off, and so is one outside
 * the radius. It reads the sorted arrays from storage itself, four places
 * to a vector: `loadF32x4` takes an array, and storage is a place, not one.
 */
const kernelSimd = (k: i32): i64 => {
  const grid: i32 = toI32(STATE[S_GRID])
  const side: f32 = toF32(STATE[S_SIDE])
  if (
    k < 0 ||
    k >= SX.length ||
    k >= SY.length ||
    k >= SVX.length ||
    k >= SVY.length ||
    grid < 1 ||
    grid > 1024
  ) {
    return toI64(0)
  }
  const x: f32 = SX[k]
  const y: f32 = SY[k]
  const gx: i32 = cellAt(x, grid)
  const gy: i32 = cellAt(y, grid)
  if (gx < 0 || gx >= 1024 || gy < 0 || gy >= 1024) {
    return toI64(0)
  }
  const left: i32 = gx > 0 ? gx - 1 : 0
  const right: i32 = gx < grid - 1 ? gx + 2 : grid
  const xs = splatF32x4(x)
  const ys = splatF32x4(y)
  const none = splatF32x4(toF32(ZERO))
  const one = splatF32x4(toF32(ONE))
  const r2 = splatF32x4(toF32(R2))
  const s2 = splatF32x4(toF32(S2))
  const eps2 = splatF32x4(toF32(EPS2))
  const lanes = i32x4(0, 1, 2, 3)
  let n = none
  let ax = none
  let ay = none
  let cx = none
  let cy = none
  let px = none
  let py = none
  for (let row: i32 = gy > 0 ? gy - 1 : 0; row <= gy + 1 && row < grid && row < 1024; row++) {
    const a: i32 = row >= 0 && grid <= 1024 && left >= 0 && left < 1024 ? row * grid + left : -1
    const b: i32 = row >= 0 && grid <= 1024 && right <= 1024 ? row * grid + right : -1
    if (a < 0 || b < 0 || a >= START.length || b >= START.length) {
      continue
    }
    const hi: i32 = START[b]
    for (let j: i32 = START[a]; j >= 0 && j < hi && j < SWARM_MAX; j += 4) {
      if (j >= 0 && j + 3 < SX.length && j + 3 < SY.length && j + 3 < SVX.length && j + 3 < SVY.length) {
        const dx = sub(f32x4(SX[j], SX[j + 1], SX[j + 2], SX[j + 3]), xs)
        const dy = sub(f32x4(SY[j], SY[j + 1], SY[j + 2], SY[j + 3]), ys)
        const d2 = add(mul(dx, dx), mul(dy, dy))
        const near = and(and(lt(lanes, splatI32x4(hi - j)), ne(lanes, splatI32x4(k - j))), lt(d2, r2))
        n = add(n, select(near, one, none))
        ax = add(ax, select(near, f32x4(SVX[j], SVX[j + 1], SVX[j + 2], SVX[j + 3]), none))
        ay = add(ay, select(near, f32x4(SVY[j], SVY[j + 1], SVY[j + 2], SVY[j + 3]), none))
        cx = add(cx, select(near, dx, none))
        cy = add(cy, select(near, dy, none))
        const close = and(near, and(lt(d2, s2), gt(d2, eps2)))
        px = sub(px, select(close, div(dx, d2), none))
        py = sub(py, select(close, div(dy, d2), none))
      }
    }
  }
  return steer(x, y, SVX[k], SVY[k], sum(n), sum(ax), sum(ay), sum(cx), sum(cy), sum(px), sum(py), side)
}

/** How `swarmStep` runs step 2. */
export enum SwarmMode {
  /** One lane at a time, on the calling thread. */
  Scalar,
  /** Four lanes at a time, on the calling thread. */
  Simd,
  /** One lane at a time, across every core. */
  ScalarParallel,
  /** Four lanes at a time, across every core. */
  SimdParallel,
}

/**
 * Runs one fixed step of every boid. In a parallel mode it lends the sorted
 * places and their answers to `parallelMapInto` in two arrays it makes in an
 * arena and gives back before it returns; otherwise it makes nothing.
 *
 * @param mode how step 2 runs: the same bits whichever it is
 */
export const swarmStep = (mode: SwarmMode): void => {
  const n: i32 = toI32(STATE[S_COUNT])
  const grid: i32 = toI32(STATE[S_GRID])
  const side: f32 = toF32(STATE[S_SIDE])
  if (n < 1 || n > SWARM_MAX || grid < 1 || grid > 1024) {
    return
  }
  sortByCell(n, grid)
  if (mode === SwarmMode.ScalarParallel || mode === SwarmMode.SimdParallel) {
    using scratch = arena()
    const places = new Array<i32>(n)
    const answers = new Array<i64>(n)
    for (let k: i32 = 0; k < places.length; k++) {
      places[k] = k
    }
    if (answers.length < places.length) {
      return
    }
    // The kernel itself, not an arrow calling it: the map's grain is
    // estimated from the body it is handed, and a call reads as cheap.
    if (mode === SwarmMode.ScalarParallel) {
      parallelMapInto(places, answers, kernelScalar)
    } else {
      parallelMapInto(places, answers, kernelSimd)
    }
    for (let k: i32 = 0; k < answers.length && k < NVX.length && k < NVY.length; k++) {
      NVX[k] = unpackHigh(answers[k])
      NVY[k] = unpackLow(answers[k])
    }
  } else {
    for (let k: i32 = 0; k < n && k < NVX.length && k < NVY.length; k++) {
      const p: i64 = mode === SwarmMode.Scalar ? kernelScalar(k) : kernelSimd(k)
      NVX[k] = unpackHigh(p)
      NVY[k] = unpackLow(p)
    }
  }
  // Step 3: each boid takes its new velocity and moves by it.
  for (let k: i32 = 0; k < n && k < ORDER.length && k < NVX.length && k < NVY.length; k++) {
    const i: i32 = ORDER[k]
    if (
      i >= 0 &&
      i < PX.length &&
      i < PY.length &&
      i < VX.length &&
      i < VY.length &&
      i < OX.length &&
      i < OY.length
    ) {
      const vx: f32 = NVX[k]
      const vy: f32 = NVY[k]
      VX[i] = vx
      VY[i] = vy
      OX[i] = PX[i]
      OY[i] = PY[i]
      PX[i] = clampTo(PX[i] + vx * toF32(SWARM_DT), side)
      PY[i] = clampTo(PY[i] + vy * toF32(SWARM_DT), side)
    }
  }
  STATE[S_STEPS] = STATE[S_STEPS] + 1.0
}

/** `v` kept within 0 to `side`. */
const clampTo = (v: f32, side: f32): f32 => {
  if (v < toF32(ZERO)) {
    return toF32(ZERO)
  }
  return v > side ? side : v
}

/** FNV-1a's step over the four bytes of `bits`. */
const fnv = (h: u32, bits: i32): u32 => {
  let x: u32 = h
  const b: i64 = toI64(bits)
  for (let s: i64 = toI64(0); s < toI64(32); s += toI64(8)) {
    x = x ^ toU32((b >> s) & toI64(255))
    x = x * 16777619
  }
  return x
}

/**
 * The FNV-1a hash of every boid's position and velocity bits, in id order:
 * the same in every `SwarmMode` and in bench/gfx-swarm/step.c after the
 * same steps, which is what the bench and tests/gfx/checks/swarm.js check.
 * The positions before the last step (OX, OY) are not hashed: step.c does
 * not keep them, and each is a copy of the hashed position one step older.
 *
 * @returns the hash
 */
export const swarmHash = (): u32 => {
  const n: i32 = toI32(STATE[S_COUNT])
  let h: u32 = 2166136261
  for (let i: i32 = 0; i < n && i < PX.length && i < PY.length && i < VX.length && i < VY.length; i++) {
    h = fnv(h, f32ToBits(PX[i]))
    h = fnv(h, f32ToBits(PY[i]))
    h = fnv(h, f32ToBits(VX[i]))
    h = fnv(h, f32ToBits(VY[i]))
  }
  return h
}
