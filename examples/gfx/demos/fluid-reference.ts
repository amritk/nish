// The fluid demo's solver (WP101 S5) written in Nish, kernel for kernel as
// examples/gfx/demos/fluid-kernel.ts's WGSL does them: the reference
// examples/gfx/demos/fluid-step.ts compares the GPU's grid with. It works in
// f64 and stores f32, as the storages do, so the two differ only by the
// rounding of the steps between stores.
// smoke: skip the module has no main; fluid-step.ts links it, and tests/gfx.js runs that
import { FLUID_DENS_FADE, FLUID_DYE, FLUID_LIFT, FLUID_STIR, FLUID_VEL_FADE } from "./fluid-kernel"

/** The most cells along a side of any field the reference holds. */
const MOST: i32 = 2048
/** The most velocity cells along a side, so the dye grid stays within MOST. */
const SIDE: i32 = 1024

/**
 * The solver's seven fields, as the demo's seven storages hold them: the
 * densities over the dye grid, FLUID_DYE cells along each side of a cell.
 */
export class FluidGrid {
  nx: integer<0, 2048>
  ny: integer<0, 2048>
  dnx: integer<0, 2048>
  dny: integer<0, 2048>
  vel0: Float32Array
  vel1: Float32Array
  p0: Float32Array
  p1: Float32Array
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
    this.p1 = new Float32Array(n)
    this.div = new Float32Array(n)
    this.dens0 = new Float32Array(dyes)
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
 * Component `k` of cell (x, y) of `field` (`stride` floats a cell), or `own`
 * for a cell outside the nx by ny grid.
 */
const at = (field: Float32Array, nx: i32, ny: i32, x: i32, y: i32, stride: i32, k: i32, own: f64): f64 => {
  if (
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
  return get(field, (y * nx + x) * stride + k)
}

/** The bilinear mix of a, b (the row's two) and c, d (the next row's), as the WGSL's nested `mix`. */
const bilerp = (a: f64, b: f64, c: f64, d: f64, fx: f64, fy: f64): f64 => {
  const top = a + (b - a) * fx
  const bottom = c + (d - c) * fx
  return top + (bottom - top) * fy
}

/**
 * Component `k` of `field` (`stride` floats a cell) at point (px, py),
 * clamped to the cell centres and mixed from the four cells around it, as
 * the WGSL's `lerpAt` and `sample` do.
 */
const sample = (field: Float32Array, nx: i32, ny: i32, px: f64, py: f64, stride: i32, k: i32): f64 => {
  if (nx < 2 || nx > MOST || ny < 2 || ny > MOST) {
    return 0.0
  }
  const qx = Math.min(Math.max(px, 0.0), toF64(nx - 1))
  const qy = Math.min(Math.max(py, 0.0), toF64(ny - 1))
  const fx0 = Math.min(Math.floor(qx), toF64(nx - 2))
  const fy0 = Math.min(Math.floor(qy), toF64(ny - 2))
  const x0 = toI32(fx0)
  const y0 = toI32(fy0)
  if (x0 < 0 || x0 > nx - 2 || x0 >= MOST || y0 < 0 || y0 > ny - 2 || y0 >= MOST) {
    return 0.0
  }
  return bilerp(
    at(field, nx, ny, x0, y0, stride, k, 0.0),
    at(field, nx, ny, x0 + 1, y0, stride, k, 0.0),
    at(field, nx, ny, x0, y0 + 1, stride, k, 0.0),
    at(field, nx, ny, x0 + 1, y0 + 1, stride, k, 0.0),
    qx - fx0,
    qy - fy0
  )
}

/** Where dye cell `d`'s centre sits along its side, in velocity cells, as the WGSL's `dyeCell`. */
const dyeCentre = (d: i32): f64 => (toF64(d) + 0.5) / toF64(FLUID_DYE) - 0.5

/**
 * A stir's weight at point (px, py), as the WGSL's `reach`: it falls off
 * with the distance from the segment from (ax, ay) along (abx, aby), whose
 * squared length is `long`, over radius r.
 */
const reach = (px: f64, py: f64, ax: f64, ay: f64, abx: f64, aby: f64, long: f64, r: f64): f64 => {
  const t = Math.min(Math.max(((px - ax) * abx + (py - ay) * aby) / long, 0), 1)
  const dx = px - (ax + abx * t)
  const dy = py - (ay + aby * t)
  return Math.exp(-(dx * dx + dy * dy) / (r * r))
}

/**
 * The WGSL's `splat`: one stir's force into velocity 0 and its dye into
 * density 0, from density 1 when the stir's copy flag is set, weighted by
 * each cell's distance from the segment the stroke swept this frame. It
 * walks the dye grid, pushing the velocity cell of the same coordinates
 * where there is one.
 *
 * @param g the grid
 * @param stir the stir's x, y, force x, force y, radius, dye, copy flag and the x and y its stroke started at
 */
export const fluidSplat = (g: FluidGrid, stir: Float64Array): void => {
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
  const copy = stir[6] > 0.5
  const ax = toF64(toF32(stir[7]))
  const ay = toF64(toF32(stir[8]))
  const abx = sx - ax
  const aby = sy - ay
  const long = Math.max(abx * abx + aby * aby, 0.000001)
  for (let y = 0; y < dny; y++) {
    for (let x = 0; x < dnx; x++) {
      if (x < nx && y < ny) {
        const v = y * nx + x
        const w = reach(toF64(x), toF64(y), ax, ay, abx, aby, long, r)
        put(g.vel0, 2 * v, get(g.vel0, 2 * v) + fx * w)
        put(g.vel0, 2 * v + 1, get(g.vel0, 2 * v + 1) + fy * w)
      }
      const i = y * dnx + x
      const w = reach(dyeCentre(x), dyeCentre(y), ax, ay, abx, aby, long, r)
      const was = copy ? get(g.dens1, i) : get(g.dens0, i)
      put(g.dens0, i, was + dye * w)
    }
  }
}

/** The mean of density 0 over the dye cells velocity cell (x, y) holds, as the WGSL's `heldDens0`. */
const heldDens0 = (g: FluidGrid, x: i32, y: i32): f64 => {
  if (x < 0 || x >= SIDE || y < 0 || y >= SIDE || FLUID_DYE < 1 || FLUID_DYE > 2) {
    return 0.0
  }
  let sum: f64 = 0.0
  for (let j = 0; j < FLUID_DYE; j++) {
    for (let k = 0; k < FLUID_DYE; k++) {
      sum += at(g.dens0, g.dnx, g.dny, x * FLUID_DYE + k, y * FLUID_DYE + j, 1, 0, 0.0)
    }
  }
  return sum / (toF64(FLUID_DYE) * toF64(FLUID_DYE))
}

/**
 * The WGSL's `advectVel`: velocity 0 traced back along itself into velocity
 * 1, faded by FLUID_VEL_FADE over dt, less the lift of the density each
 * cell holds.
 *
 * @param g the grid
 * @param dt the step's seconds
 */
export const fluidAdvectVel = (g: FluidGrid, dt: f64): void => {
  const nx = g.nx
  const ny = g.ny
  if (!usable(nx, ny)) {
    return
  }
  const keep = Math.exp(-dt * FLUID_VEL_FADE)
  const lift = dt * FLUID_LIFT
  for (let y = 0; y < ny; y++) {
    for (let x = 0; x < nx; x++) {
      const i = y * nx + x
      const px = toF64(x) - dt * get(g.vel0, 2 * i)
      const py = toF64(y) - dt * get(g.vel0, 2 * i + 1)
      put(g.vel1, 2 * i, sample(g.vel0, nx, ny, px, py, 2, 0) * keep)
      put(g.vel1, 2 * i + 1, sample(g.vel0, nx, ny, px, py, 2, 1) * keep - lift * heldDens0(g, x, y))
    }
  }
}

/** Half the central divergence of `field` (two floats a cell) at (x, y), walls past the edge. */
const divergenceAt = (field: Float32Array, nx: i32, ny: i32, x: i32, y: i32): f64 => {
  const l = at(field, nx, ny, x - 1, y, 2, 0, 0.0)
  const r = at(field, nx, ny, x + 1, y, 2, 0, 0.0)
  const t = at(field, nx, ny, x, y - 1, 2, 1, 0.0)
  const b = at(field, nx, ny, x, y + 1, 2, 1, 0.0)
  return 0.5 * (r - l + b - t)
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
 * The WGSL's `jacobi`: one step of the pressure solve, from pressure 0 into
 * pressure 1, or from 1 into 0 when `flag` is 1.
 *
 * @param g the grid
 * @param flag the dispatch's u[0].w
 */
export const fluidJacobi = (g: FluidGrid, flag: f64): void => {
  const nx = g.nx
  const ny = g.ny
  if (!usable(nx, ny)) {
    return
  }
  const from = flag < 0.5 ? g.p0 : g.p1
  const into = flag < 0.5 ? g.p1 : g.p0
  for (let y = 0; y < ny; y++) {
    for (let x = 0; x < nx; x++) {
      const i = y * nx + x
      const own = get(from, i)
      const sum =
        at(from, nx, ny, x - 1, y, 1, 0, own) +
        at(from, nx, ny, x + 1, y, 1, 0, own) +
        at(from, nx, ny, x, y - 1, 1, 0, own) +
        at(from, nx, ny, x, y + 1, 1, 0, own)
      put(into, i, 0.25 * (sum - get(g.div, i)))
    }
  }
}

/**
 * The WGSL's `project`: velocity 1 less the gradient of pressure 0, into
 * velocity 0.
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
      const gx = at(p, nx, ny, x + 1, y, 1, 0, own) - at(p, nx, ny, x - 1, y, 1, 0, own)
      const gy = at(p, nx, ny, x, y + 1, 1, 0, own) - at(p, nx, ny, x, y - 1, 1, 0, own)
      put(g.vel0, 2 * i, get(g.vel1, 2 * i) - 0.5 * gx)
      put(g.vel0, 2 * i + 1, get(g.vel1, 2 * i + 1) - 0.5 * gy)
    }
  }
}

/**
 * The WGSL's `advectDens`: density 0 traced back along velocity 0 into
 * density 1, faded by FLUID_DENS_FADE over dt. It walks the dye grid, with
 * velocity 0 mixed at each dye cell's centre and scaled to dye cells.
 *
 * @param g the grid
 * @param dt the step's seconds
 */
export const fluidAdvectDens = (g: FluidGrid, dt: f64): void => {
  const nx = g.nx
  const ny = g.ny
  const dnx = g.dnx
  const dny = g.dny
  if (!usable(nx, ny) || !usable(dnx, dny)) {
    return
  }
  const keep = Math.exp(-dt * FLUID_DENS_FADE)
  const scale = toF64(FLUID_DYE)
  for (let y = 0; y < dny; y++) {
    for (let x = 0; x < dnx; x++) {
      const cx = dyeCentre(x)
      const cy = dyeCentre(y)
      const px = toF64(x) - dt * sample(g.vel0, nx, ny, cx, cy, 2, 0) * scale
      const py = toF64(y) - dt * sample(g.vel0, nx, ny, cx, cy, 2, 1) * scale
      put(g.dens1, y * dnx + x, sample(g.dens0, dnx, dny, px, py, 1, 0) * keep)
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
