// The fluid demo's solver (WP101 S5) written in Nish, kernel for kernel as
// examples/gfx/demos/fluid-kernel.ts's WGSL does them: the reference
// examples/gfx/demos/fluid-step.ts compares the GPU's grid with. It works in
// f64 and stores f32, as the storages do, so the two differ only by the
// rounding of the steps between stores.
// smoke: skip the module has no main; fluid-step.ts links it, and tests/gfx.js runs that
import {
  FLUID_CURL,
  FLUID_DENS_FADE,
  FLUID_DYE,
  FLUID_LIFT,
  FLUID_REACH,
  FLUID_SOR,
  FLUID_STIR,
  FLUID_VEL_FADE,
} from "./fluid-kernel"

/** The most cells along a side of any field the reference holds. */
const MOST: i32 = 2048
/** The most velocity cells along a side, so the dye grid stays within MOST. */
const SIDE: i32 = 1024
/** The most dye cells a grid holds. */
const DYES: i32 = 4194304

/**
 * The solver's seven fields, as the demo's seven storages hold them: the
 * trace and the densities over the dye grid, FLUID_DYE cells along each side
 * of a cell. dens0 holds two density grids, the first then the second; a
 * frame's state is the one its parity names.
 */
export class FluidGrid {
  nx: integer<0, 2048>
  ny: integer<0, 2048>
  dnx: integer<0, 2048>
  dny: integer<0, 2048>
  vel0: Float32Array
  vel1: Float32Array
  p0: Float32Array
  trace: Float32Array
  div: Float32Array
  dens0: Float32Array
  dens1: Float32Array

  /**
   * A still, empty grid; a side outside [2, 1024] leaves it empty, and every
   * step a no-op.
   *
   * @param nx the cells across
   * @param ny the cells down
   */
  constructor(nx: i32, ny: i32) {
    let sx: integer<0, 2048> = 0
    let sy: integer<0, 2048> = 0
    let dx: integer<0, 2048> = 0
    let dy: integer<0, 2048> = 0
    if (nx >= 2 && nx <= SIDE && ny >= 2 && ny <= SIDE) {
      const wx = nx * FLUID_DYE
      const wy = ny * FLUID_DYE
      if (wx >= 2 && wx <= MOST && wy >= 2 && wy <= MOST) {
        sx = nx
        sy = ny
        dx = wx
        dy = wy
      }
    }
    this.nx = sx
    this.ny = sy
    this.dnx = dx
    this.dny = dy
    const n = sx * sy
    const dyes = dx * dy
    this.vel0 = new Float32Array(n + n)
    this.vel1 = new Float32Array(n + n)
    this.p0 = new Float32Array(n)
    this.trace = new Float32Array(dyes + dyes + dyes + dyes)
    this.div = new Float32Array(n)
    this.dens0 = new Float32Array(dyes + dyes)
    this.dens1 = new Float32Array(dyes)
  }
}

/** Whether sides nx by ny are ones the steps take. */
const usable = (nx: i32, ny: i32): boolean => nx >= 2 && nx <= MOST && ny >= 2 && ny <= MOST

/** `a[i]`, or 0 past its end. */
const get = (a: Float32Array, i: i32): f64 => (i >= 0 && i < a.length ? toF64(a[i]) : 0.0)

/** Stores `v` at `a[i]`, rounded to f32; nothing past its end. */
const put = (a: Float32Array, i: i32, v: f64): void => {
  if (i >= 0 && i < a.length) {
    a[i] = toF32(v)
  }
}

/**
 * Component `k` of cell (x, y) of `field` (`stride` floats a cell, from
 * float `from`), or `own` for a cell outside the nx by ny grid.
 */
const at = (
  field: Float32Array,
  from: i32,
  nx: i32,
  ny: i32,
  x: i32,
  y: i32,
  stride: i32,
  k: i32,
  own: f64
): f64 => {
  if (
    from < 0 ||
    from > DYES ||
    nx < 2 ||
    nx > MOST ||
    ny < 2 ||
    ny > MOST ||
    x < 0 ||
    x >= nx ||
    x >= MOST ||
    y >= MOST ||
    y < 0 ||
    y >= ny ||
    stride < 1 ||
    stride > 2 ||
    k < 0 ||
    k >= stride
  ) {
    return own
  }
  return get(field, from + (y * nx + x) * stride + k)
}

/** The bilinear mix of a, b (the row's two) and c, d (the next row's), as the WGSL's nested `mix`. */
const bilerp = (a: f64, b: f64, c: f64, d: f64, fx: f64, fy: f64): f64 => {
  const top = a + (b - a) * fx
  const bottom = c + (d - c) * fx
  return top + (bottom - top) * fy
}

/** Point `p` clamped to the centres of a side of `n` cells, as the WGSL's `lerpAt`. */
const clampTo = (p: f64, n: i32): f64 => Math.min(Math.max(p, 0.0), toF64(n) - 1.0)

/** The cell a clamped point `q` mixes from, along a side of `n`, as the WGSL's `lerpAt`. */
const cellOf = (q: f64, n: i32): f64 => Math.min(Math.floor(q), toF64(n) - 2.0)

/** The cell index `c` from `cellOf`, or -1 when it is not one of a side of `n`. */
const index = (c: f64, n: i32): integer<-1, 2046> => {
  const i = toI32(c)
  if (i >= 0 && i <= 2046 && toF64(i) <= toF64(n) - 2.0) {
    return i
  }
  return -1
}

/**
 * Component `k` of `field` (`stride` floats a cell, from float `from`) at
 * point (px, py), clamped to the cell centres and mixed from the four cells
 * around it, as the WGSL's `lerpAt` and its samplers do.
 */
const sample = (
  field: Float32Array,
  from: i32,
  nx: i32,
  ny: i32,
  px: f64,
  py: f64,
  stride: i32,
  k: i32
): f64 => {
  if (!usable(nx, ny)) {
    return 0.0
  }
  const qx = clampTo(px, nx)
  const qy = clampTo(py, ny)
  const fx0 = cellOf(qx, nx)
  const fy0 = cellOf(qy, ny)
  const x0 = index(fx0, nx)
  const y0 = index(fy0, ny)
  if (x0 < 0 || y0 < 0) {
    return 0.0
  }
  return bilerp(
    at(field, from, nx, ny, x0, y0, stride, k, 0.0),
    at(field, from, nx, ny, x0 + 1, y0, stride, k, 0.0),
    at(field, from, nx, ny, x0, y0 + 1, stride, k, 0.0),
    at(field, from, nx, ny, x0 + 1, y0 + 1, stride, k, 0.0),
    qx - fx0,
    qy - fy0
  )
}

/** Where dye cell `d`'s centre sits along its side, in velocity cells, as the WGSL's `dyeCell`. */
const dyeCentre = (d: i32): f64 => (toF64(d) + 0.5) / toF64(FLUID_DYE) - 0.5

/** The first float of density grid `which` (0 or 1) in the grid's dens0. */
const gridAt = (g: FluidGrid, which: f64): integer<0, 4194304> => {
  const a: integer<0, 2048> = g.dnx
  const b: integer<0, 2048> = g.dny
  const n = a * b
  if (which > 0.5 && n >= 0 && n <= DYES) {
    return n
  }
  return 0
}

/**
 * A stir's weight at point (px, py), as the WGSL's `reach`: it falls off
 * with the distance from the segment from (ax, ay) along (abx, aby), whose
 * squared length is `long`, over radius r, and is 0 past FLUID_REACH radii.
 */
const reach = (px: f64, py: f64, ax: f64, ay: f64, abx: f64, aby: f64, long: f64, r: f64): f64 => {
  const t = Math.min(Math.max(((px - ax) * abx + (py - ay) * aby) / long, 0), 1)
  const dx = px - (ax + abx * t)
  const dy = py - (ay + aby * t)
  const e = (dx * dx + dy * dy) / (r * r)
  if (e > FLUID_REACH * FLUID_REACH) {
    return 0.0
  }
  return Math.exp(-e)
}

/**
 * The WGSL's `splat`: one stir's force into velocity 0 and its dye into the
 * state, in place, weighted by each cell's distance from the segment the
 * stroke swept this frame. It walks the whole dye grid, pushing the velocity
 * cell of the same coordinates where there is one: the GPU's box holds every
 * cell the stir reaches, and the rest get none of it.
 *
 * @param g the grid
 * @param stir the stir's x, y, force x, force y, radius, dye, and the x and y its stroke started at
 * @param state 1 when the state is dens0's second grid, else 0
 */
export const fluidSplat = (g: FluidGrid, stir: Float64Array, state: f64): void => {
  const nx = g.nx
  const ny = g.ny
  const dnx = g.dnx
  const dny = g.dny
  if (stir.length < FLUID_STIR || !usable(nx, ny) || !usable(dnx, dny)) {
    return
  }
  const sx = toF64(toF32(stir[0]))
  const sy = toF64(toF32(stir[1]))
  const fx = toF64(toF32(stir[2]))
  const fy = toF64(toF32(stir[3]))
  const r = toF64(toF32(stir[4]))
  const dye = toF64(toF32(stir[5]))
  const ax = toF64(toF32(stir[6]))
  const ay = toF64(toF32(stir[7]))
  const abx = sx - ax
  const aby = sy - ay
  const long = Math.max(abx * abx + aby * aby, 0.000001)
  const from = gridAt(g, state)
  for (let y = 0; y < dny; y++) {
    for (let x = 0; x < dnx; x++) {
      if (x < nx && y < ny) {
        const v = y * nx + x
        const w = reach(toF64(x), toF64(y), ax, ay, abx, aby, long, r)
        put(g.vel0, 2 * v, get(g.vel0, 2 * v) + fx * w)
        put(g.vel0, 2 * v + 1, get(g.vel0, 2 * v + 1) + fy * w)
      }
      const i = from + y * dnx + x
      const w = reach(dyeCentre(x), dyeCentre(y), ax, ay, abx, aby, long, r)
      put(g.dens0, i, get(g.dens0, i) + dye * w)
    }
  }
}

/** The mean of the state over the dye cells velocity cell (x, y) holds, as the WGSL's `heldDens`. */
const heldDens = (g: FluidGrid, from: i32, x: i32, y: i32): f64 => {
  if (x < 0 || x >= SIDE || y < 0 || y >= SIDE || FLUID_DYE < 1 || FLUID_DYE > 2) {
    return 0.0
  }
  let sum: f64 = 0.0
  for (let j = 0; j < FLUID_DYE; j++) {
    for (let k = 0; k < FLUID_DYE; k++) {
      sum += at(g.dens0, from, g.dnx, g.dny, x * FLUID_DYE + k, y * FLUID_DYE + j, 1, 0, 0.0)
    }
  }
  return sum / (toF64(FLUID_DYE) * toF64(FLUID_DYE))
}

/** The size of the curl at (x, y), read like the pressure: a cell past the edge reads as `own`. */
const spinAt = (g: FluidGrid, x: i32, y: i32, own: f64): f64 =>
  Math.abs(at(g.div, 0, g.nx, g.ny, x, y, 1, 0, own))

/**
 * The WGSL's `advectVel`: velocity 0 traced back along itself into velocity
 * 1, faded by FLUID_VEL_FADE over dt, less the lift of the density each
 * cell holds, plus vorticity confinement's push from the curl the last
 * project left in the divergence.
 *
 * @param g the grid
 * @param dt the step's seconds
 * @param state 1 when the state is dens0's second grid, else 0
 */
export const fluidAdvectVel = (g: FluidGrid, dt: f64, state: f64): void => {
  const nx = g.nx
  const ny = g.ny
  if (!usable(nx, ny)) {
    return
  }
  const keep = Math.exp(-dt * FLUID_VEL_FADE)
  const from = gridAt(g, state)
  for (let y = 0; y < ny; y++) {
    for (let x = 0; x < nx; x++) {
      const i = y * nx + x
      const w = get(g.div, i)
      const own = Math.abs(w)
      const gx = spinAt(g, x + 1, y, own) - spinAt(g, x - 1, y, own)
      const gy = spinAt(g, x, y + 1, own) - spinAt(g, x, y - 1, own)
      const long = Math.sqrt(gx * gx + gy * gy) + 0.00001
      const spinX = FLUID_CURL * (gy / long) * w
      const spinY = -FLUID_CURL * (gx / long) * w
      const px = toF64(x) - dt * get(g.vel0, 2 * i)
      const py = toF64(y) - dt * get(g.vel0, 2 * i + 1)
      const lift = FLUID_LIFT * heldDens(g, from, x, y)
      put(g.vel1, 2 * i, sample(g.vel0, 0, nx, ny, px, py, 2, 0) * keep + dt * spinX)
      put(g.vel1, 2 * i + 1, sample(g.vel0, 0, nx, ny, px, py, 2, 1) * keep + dt * (spinY - lift))
    }
  }
}

/** Half the central divergence of `field` (two floats a cell) at (x, y), walls past the edge. */
const divergenceAt = (field: Float32Array, nx: i32, ny: i32, x: i32, y: i32): f64 => {
  const l = at(field, 0, nx, ny, x - 1, y, 2, 0, 0.0)
  const r = at(field, 0, nx, ny, x + 1, y, 2, 0, 0.0)
  const t = at(field, 0, nx, ny, x, y - 1, 2, 1, 0.0)
  const b = at(field, 0, nx, ny, x, y + 1, 2, 1, 0.0)
  return 0.5 * (r - l + b - t)
}

/** Half the central curl of `field` (two floats a cell) at (x, y), walls past the edge. */
const curlAt = (field: Float32Array, nx: i32, ny: i32, x: i32, y: i32): f64 => {
  const r = at(field, 0, nx, ny, x + 1, y, 2, 1, 0.0)
  const l = at(field, 0, nx, ny, x - 1, y, 2, 1, 0.0)
  const b = at(field, 0, nx, ny, x, y + 1, 2, 0, 0.0)
  const t = at(field, 0, nx, ny, x, y - 1, 2, 0, 0.0)
  return 0.5 * (r - l - b + t)
}

/**
 * The WGSL's `divergence` of velocity 1.
 *
 * @param g the grid
 */
export const fluidDivergence = (g: FluidGrid): void => {
  const nx = g.nx
  const ny = g.ny
  if (!usable(nx, ny)) {
    return
  }
  for (let y = 0; y < ny; y++) {
    for (let x = 0; x < nx; x++) {
      put(g.div, y * nx + x, divergenceAt(g.vel1, nx, ny, x, y))
    }
  }
}

/**
 * The WGSL's `relax`: one red-black half-sweep of the pressure solve, in
 * place, over the cells whose x + y is odd when `colour` is 1 and even when
 * it is 0, each moved FLUID_SOR times as far as Gauss-Seidel would take it.
 *
 * @param g the grid
 * @param colour the dispatch's u[0].w
 */
export const fluidRelax = (g: FluidGrid, colour: f64): void => {
  const nx = g.nx
  const ny = g.ny
  if (!usable(nx, ny)) {
    return
  }
  const odd = colour > 0.5 ? 1 : 0
  const p = g.p0
  for (let y = 0; y < ny; y++) {
    for (let x = 0; x < nx; x++) {
      if ((x + y) % 2 === odd) {
        const i = y * nx + x
        const own = get(p, i)
        const sum =
          at(p, 0, nx, ny, x - 1, y, 1, 0, own) +
          at(p, 0, nx, ny, x + 1, y, 1, 0, own) +
          at(p, 0, nx, ny, x, y - 1, 1, 0, own) +
          at(p, 0, nx, ny, x, y + 1, 1, 0, own)
        const gs = 0.25 * (sum - get(g.div, i))
        put(p, i, own + (gs - own) * FLUID_SOR)
      }
    }
  }
}

/**
 * The WGSL's `project`: velocity 1 less the gradient of the pressure, into
 * velocity 0, and velocity 1's curl into the divergence.
 *
 * @param g the grid
 */
export const fluidProject = (g: FluidGrid): void => {
  const nx = g.nx
  const ny = g.ny
  if (!usable(nx, ny)) {
    return
  }
  const p = g.p0
  for (let y = 0; y < ny; y++) {
    for (let x = 0; x < nx; x++) {
      const i = y * nx + x
      const own = get(p, i)
      const gx = at(p, 0, nx, ny, x + 1, y, 1, 0, own) - at(p, 0, nx, ny, x - 1, y, 1, 0, own)
      const gy = at(p, 0, nx, ny, x, y + 1, 1, 0, own) - at(p, 0, nx, ny, x, y - 1, 1, 0, own)
      put(g.vel0, 2 * i, get(g.vel1, 2 * i) - 0.5 * gx)
      put(g.vel0, 2 * i + 1, get(g.vel1, 2 * i + 1) - 0.5 * gy)
      put(g.div, i, curlAt(g.vel1, nx, ny, x, y))
    }
  }
}

/**
 * The WGSL's `advectDens`: the state traced back along velocity 0 into
 * dens1, the plain advect, with the velocity and the least and most of the
 * four cells it read into the trace. It walks the dye grid, with velocity 0
 * mixed at each dye cell's centre and scaled to dye cells.
 *
 * @param g the grid
 * @param dt the step's seconds
 * @param state 1 when the state is dens0's second grid, else 0
 */
export const fluidAdvectDens = (g: FluidGrid, dt: f64, state: f64): void => {
  const nx = g.nx
  const ny = g.ny
  const dnx = g.dnx
  const dny = g.dny
  if (!usable(nx, ny) || !usable(dnx, dny)) {
    return
  }
  const scale = toF64(FLUID_DYE)
  const from = gridAt(g, state)
  for (let y = 0; y < dny; y++) {
    for (let x = 0; x < dnx; x++) {
      const cx = dyeCentre(x)
      const cy = dyeCentre(y)
      const vx = toF64(toF32(sample(g.vel0, 0, nx, ny, cx, cy, 2, 0) * scale))
      const vy = toF64(toF32(sample(g.vel0, 0, nx, ny, cx, cy, 2, 1) * scale))
      const qx = clampTo(toF64(x) - dt * vx, dnx)
      const qy = clampTo(toF64(y) - dt * vy, dny)
      const fx0 = cellOf(qx, dnx)
      const fy0 = cellOf(qy, dny)
      const x0 = index(fx0, dnx)
      const y0 = index(fy0, dny)
      const i = y * dnx + x
      if (x0 >= 0 && y0 >= 0) {
        const a = at(g.dens0, from, dnx, dny, x0, y0, 1, 0, 0.0)
        const b = at(g.dens0, from, dnx, dny, x0 + 1, y0, 1, 0, 0.0)
        const c = at(g.dens0, from, dnx, dny, x0, y0 + 1, 1, 0, 0.0)
        const d = at(g.dens0, from, dnx, dny, x0 + 1, y0 + 1, 1, 0, 0.0)
        put(g.dens1, i, bilerp(a, b, c, d, qx - fx0, qy - fy0))
        put(g.trace, 4 * i, vx)
        put(g.trace, 4 * i + 1, vy)
        put(g.trace, 4 * i + 2, Math.min(Math.min(a, b), Math.min(c, d)))
        put(g.trace, 4 * i + 3, Math.max(Math.max(a, b), Math.max(c, d)))
      }
    }
  }
}

/**
 * The WGSL's `correctDens`: MacCormack's correction of the plain advect.
 * dens1 traced forward along the trace's velocity misses the state by some
 * amount; half of it is added back, clamped to the trace's least and most,
 * faded by FLUID_DENS_FADE over dt, into the other grid of dens0.
 *
 * @param g the grid
 * @param dt the step's seconds
 * @param state 1 when the state is dens0's second grid, else 0
 */
export const fluidCorrectDens = (g: FluidGrid, dt: f64, state: f64): void => {
  const dnx = g.dnx
  const dny = g.dny
  if (!usable(dnx, dny)) {
    return
  }
  const keep = Math.exp(-dt * FLUID_DENS_FADE)
  const from = gridAt(g, state)
  const into = gridAt(g, 1.0 - state)
  for (let y = 0; y < dny; y++) {
    for (let x = 0; x < dnx; x++) {
      const i = y * dnx + x
      const vx = get(g.trace, 4 * i)
      const vy = get(g.trace, 4 * i + 1)
      const back = sample(g.dens1, 0, dnx, dny, toF64(x) + dt * vx, toF64(y) + dt * vy, 1, 0)
      const sharp = get(g.dens1, i) + 0.5 * (get(g.dens0, from + i) - back)
      const kept = Math.min(Math.max(sharp, get(g.trace, 4 * i + 2)), get(g.trace, 4 * i + 3))
      put(g.dens0, into + i, kept * keep)
    }
  }
}

/**
 * The root mean square of the divergence `field` (two floats a cell) has,
 * as the WGSL's `divergence` measures it: how far a velocity is from
 * keeping its volume.
 *
 * @param g the grid, for its size
 * @param field a velocity field of the grid
 * @returns the root mean square divergence, 0 for an empty grid
 */
export const fluidDivergenceRms = (g: FluidGrid, field: Float32Array): f64 => {
  const nx = g.nx
  const ny = g.ny
  if (!usable(nx, ny)) {
    return 0.0
  }
  let sum: f64 = 0.0
  for (let y = 0; y < ny; y++) {
    for (let x = 0; x < nx; x++) {
      const d = divergenceAt(field, nx, ny, x, y)
      sum += d * d
    }
  }
  return Math.sqrt(sum / (toF64(nx) * toF64(ny)))
}
