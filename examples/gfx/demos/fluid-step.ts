// WP101 S5's step check: examples/gfx/demos/fluid-kernel.ts's solver run on
// the GPU over a NX by NY grid for FRAMES frames, each frame's dispatches in
// the demo's order (its stirs, advectVel, divergence, FLUID_RELAX relax
// half-sweeps, project, advectDens and correctDens), the frame's density
// grid swapping each frame as the demo's does, and the grid read back with
// `Buffer.readInto` and compared with examples/gfx/demos/fluid-reference.ts
// doing the same on the CPU. The frames alternate SLOW and FAST steps, as a
// display whose frames vary gives, so a kernel that fades by the frame and
// not by the step's seconds misses. A float within REL of the reference,
// relative to its size plus 1, matches; the largest difference is printed
// with the verdict.
//
// Then the projection: the last frame's velocity before it (velocity 1) and
// after it (velocity 0), read back from the GPU, and the root mean square
// divergence of each. The pressure solve must remove most of it: the ratio
// after over before is printed, and must be under DIV_RATIO.
//
// And the trail: frame 0's first stir is one fast stroke, TRAIL_FROM to
// TRAIL_TO along row TRAIL_Y in a single frame, as a pointer moved fast
// between two frames gives. The state, the density's first grid on frame 0,
// is read back right after that frame's splats, and every dye cell along the stroke must hold at least half the
// stroke's peak, so the stroke left one trail, not a dot at its end.
// And the fade: the reference alone, a puff of dye left for one second, at
// 60 and at 120 steps a second. Fading by the second, both keep the same
// dye, within RATE_GAP of each other.
// tests/gfx/checks/fluid.js links and runs it, and answers 77 as a skip when
// no adapter answers.
// smoke: skip links wgpu-native, which the examples job does not install; tests/gfx.js runs it
import { GpuError, openOffscreenGpu } from "nish/gpu/context"
import { GPU_BUFFER_STORAGE, GPU_BUFFER_UNIFORM, createBuffer } from "nish/gpu/buffer"
import { createComputePipeline, createShaderModule } from "nish/gpu/pipeline"
import { createComputeBindGroup } from "nish/gpu/texture"
import { beginCompute } from "nish/gpu/frame"
import {
  FLUID_DYE,
  FLUID_GROUP,
  FLUID_RELAX,
  FLUID_STIR,
  fluidSolverWgsl,
  fluidUniforms,
} from "./fluid-kernel"
import {
  FluidGrid,
  fluidAdvectDens,
  fluidAdvectVel,
  fluidCorrectDens,
  fluidDivergence,
  fluidDivergenceRms,
  fluidProject,
  fluidRelax,
  fluidSplat,
} from "./fluid-reference"

// The grid: small, so the reference is quick, and not a multiple of the
// workgroup, so the kernels' edge guard runs.
const NX: i32 = 30
const NY: i32 = 17
const CELLS: i32 = 510
// The velocity floats, two a cell.
const VELS: i32 = 1020
// The dye grid, FLUID_DYE cells along each side of a cell, and its cells;
// the density holds two grids of it.
const DNX: i32 = NX * FLUID_DYE
const DNY: i32 = NY * FLUID_DYE
const DYES: i32 = CELLS * FLUID_DYE * FLUID_DYE
const GRIDS: i32 = DYES + DYES
// The trace's floats, four a dye cell.
const TRACES: i32 = GRIDS + GRIDS
// The frames, alternately SLOW and FAST seconds long, as a display whose
// frame time moves gives: a solver that fades by the frame, not by the
// second, misses the reference on the long ones.
const FRAMES: i32 = 12
const SLOW: f64 = 0.03333333333333333
const FAST: f64 = 0.008333333333333333
// The tolerance relative to a float's size plus 1.
const REL: f64 = 0.001
// The most the projection may leave of the divergence it was given.
const DIV_RATIO: f64 = 0.5
// How much dye the reference must hold for the check to mean anything.
const DYED: f64 = 1.0
// Frame 0's fast stroke: the row it runs along and the cells it starts and
// ends at, 23 cells in one frame.
const TRAIL_Y: i32 = 11
const TRAIL_FROM: i32 = 3
const TRAIL_TO: i32 = 26
// The index of the first dye cell of the dye row TRAIL_Y's centres lie just
// above, and the dye cells of that row whose centres lie between the
// stroke's ends.
const TRAIL_ROW: i32 = TRAIL_Y * FLUID_DYE * DNX
const TRAIL_LO: i32 = TRAIL_FROM * FLUID_DYE + 1
const TRAIL_HI: i32 = TRAIL_TO * FLUID_DYE
// The least of the stroke's peak each cell along it must hold.
const TRAIL_HALF: f64 = 0.5

/**
 * Frame k's stir s (0 or 1) into `stir`; the answer is false when the frame
 * has no such stir. The first stir pushes right and up along a segment a
 * cell long that moves a cell right each frame, and on frame 0 it is the
 * fast stroke along TRAIL_Y; on odd frames a second pushes left from the
 * other side, as a point.
 */
const stirAt = (stir: Float64Array, k: i32, s: i32): boolean => {
  if ((s === 1 && k % 2 === 0) || stir.length < FLUID_STIR) {
    return false
  }
  const first = s === 0
  const stroke = first && k === 0
  const x: f64 = first ? 6.0 + toF64(k) : 22.0
  const y: f64 = first ? toF64(TRAIL_Y) : 6.0 + 0.5 * toF64(k)
  stir[0] = stroke ? toF64(TRAIL_TO) : x
  stir[1] = y
  const back: f64 = first ? 1.0 : 0.0
  stir[6] = stroke ? toF64(TRAIL_FROM) : x - back
  stir[7] = y
  stir[2] = first ? 90.0 : -70.0
  stir[3] = first ? -40.0 : 25.0
  stir[4] = 2.5
  stir[5] = first ? 0.8 : 0.5
  // The splat's box starts at the grid's corner and is dispatched over the
  // whole dye grid, so it holds every cell.
  stir[8] = 0.0
  stir[9] = 0.0
  return true
}

// The rate check: one second of the reference, left to itself after one
// puff, at 60 and at 120 steps a second. The dye each holds after it may
// differ by at most RATE_GAP of the first's, as a fade by the second gives;
// a fade by the step leaves the faster one nearly a third less.
const RATE_GAP: f64 = 0.02

/**
 * The dye the reference holds after one second of `steps` equal steps,
 * from one puff rising on its own lift.
 */
const dyeAfterSecond = (steps: i32): f64 => {
  const g = new FluidGrid(NX, NY)
  const puff = new Float64Array(FLUID_STIR)
  if (puff.length < FLUID_STIR) {
    return 0.0
  }
  puff[0] = 15.0
  puff[1] = 12.0
  puff[4] = 3.0
  puff[5] = 1.0
  puff[6] = 15.0
  puff[7] = 12.0
  fluidSplat(g, puff, 0.0)
  const dt = 1.0 / toF64(steps)
  let state: f64 = 0.0
  for (let k = 0; k < steps; k++) {
    step(g, dt, state)
    state = 1.0 - state
  }
  return held(g, state)
}

/** One frame of the reference after its splats, from the state `state` names. */
const step = (g: FluidGrid, dt: f64, state: f64): void => {
  fluidAdvectVel(g, dt, state)
  fluidDivergence(g)
  for (let j = 0; j < FLUID_RELAX; j++) {
    fluidRelax(g, toF64(j % 2))
  }
  fluidProject(g)
  fluidAdvectDens(g, dt, state)
  fluidCorrectDens(g, dt, state)
}

/** The dye the reference's density grid `state` holds. */
const held = (g: FluidGrid, state: f64): f64 => {
  const from: i32 = state > 0.5 ? DYES : 0
  let dye: f64 = 0.0
  for (let i = 0; i < DYES; i++) {
    const at = from + i
    if (at >= 0 && at < g.dens0.length) {
      dye += toF64(g.dens0[at])
    }
  }
  return dye
}

/** Frame k's seconds: SLOW on even frames, FAST on odd ones. */
const dtAt = (k: i32): f64 => (k % 2 === 0 ? SLOW : FAST)

/** The 16 floats in `u` as the list a buffer write takes. */
const block = (u: Float32Array): f32[] => {
  const out = new Array<f32>(16)
  for (let k = 0; k < 16 && k < u.length; k++) {
    out[k] = u[k]
  }
  return out
}

/**
 * The largest difference between `got` and `want` relative to the
 * reference's size plus 1, or 1e9 when their lengths differ or one is NaN.
 */
const worst = (got: f32[], want: Float32Array): f64 => {
  const far: f64 = 1e9
  if (got.length !== want.length) {
    return far
  }
  let w: f64 = 0.0
  for (let i = 0; i < want.length && i < got.length; i++) {
    const a = toF64(got[i])
    const b = toF64(want[i])
    const d = Math.abs(a - b) / (Math.abs(b) + 1.0)
    if (!(d < far)) {
      return far
    }
    if (d > w) {
      w = d
    }
  }
  return w
}

/** `got` as a Float32Array, for the reference's helpers. */
const typed = (got: f32[]): Float32Array => {
  const out = new Float32Array(got.length)
  for (let i = 0; i < got.length && i < out.length; i++) {
    out[i] = got[i]
  }
  return out
}

/**
 * Runs FRAMES frames on the GPU, reading back the density after frame 0's
 * splats into `trail`, and at the end velocity 0 into `vel`, velocity 1 into
 * `before`, the pressure into `pressure`, both density grids into `dens` and
 * the trace into `trace`; the Ok is
 * 0 when every read filled, 77 when no adapter answered.
 */
const runGpu = (
  trail: f32[],
  vel: f32[],
  before: f32[],
  pressure: f32[],
  dens: f32[],
  trace: f32[]
): Result<i32, GpuError> => {
  using gpu = openOffscreenGpu(1, 1).orReturn()
  if (gpu.lost()) {
    const e = gpu.nextError()
    console.log(`no adapter: ${e !== null ? e.message : "none answered"}`)
    return Ok(77)
  }
  using vel0 = createBuffer(gpu, CELLS * 8, GPU_BUFFER_STORAGE).orReturn()
  using vel1 = createBuffer(gpu, CELLS * 8, GPU_BUFFER_STORAGE).orReturn()
  using p0 = createBuffer(gpu, CELLS * 4, GPU_BUFFER_STORAGE).orReturn()
  using traced = createBuffer(gpu, DYES * 16, GPU_BUFFER_STORAGE).orReturn()
  using div = createBuffer(gpu, CELLS * 4, GPU_BUFFER_STORAGE).orReturn()
  using dens0 = createBuffer(gpu, GRIDS * 4, GPU_BUFFER_STORAGE).orReturn()
  using dens1 = createBuffer(gpu, DYES * 4, GPU_BUFFER_STORAGE).orReturn()
  using params = createBuffer(gpu, 64, GPU_BUFFER_UNIFORM).orReturn()
  using shader = createShaderModule(gpu, fluidSolverWgsl()).orReturn()
  using splat = createComputePipeline(gpu, shader, "splat").orReturn()
  using advectVel = createComputePipeline(gpu, shader, "advectVel").orReturn()
  using divergence = createComputePipeline(gpu, shader, "divergence").orReturn()
  using relax = createComputePipeline(gpu, shader, "relax").orReturn()
  using project = createComputePipeline(gpu, shader, "project").orReturn()
  using advectDens = createComputePipeline(gpu, shader, "advectDens").orReturn()
  using correctDens = createComputePipeline(gpu, shader, "correctDens").orReturn()
  // Each entry's layout holds only the bindings it reads.
  using splatGroup = createComputeBindGroup(gpu, splat, 0).orReturn()
  splatGroup.bindBuffer(0, vel0).orReturn()
  splatGroup.bindBuffer(5, dens0).orReturn()
  splatGroup.bindBuffer(8, params).orReturn()
  using advectVelGroup = createComputeBindGroup(gpu, advectVel, 0).orReturn()
  advectVelGroup.bindBuffer(0, vel0).orReturn()
  advectVelGroup.bindBuffer(1, vel1).orReturn()
  advectVelGroup.bindBuffer(4, div).orReturn()
  advectVelGroup.bindBuffer(5, dens0).orReturn()
  advectVelGroup.bindBuffer(8, params).orReturn()
  using divergenceGroup = createComputeBindGroup(gpu, divergence, 0).orReturn()
  divergenceGroup.bindBuffer(1, vel1).orReturn()
  divergenceGroup.bindBuffer(4, div).orReturn()
  divergenceGroup.bindBuffer(8, params).orReturn()
  using relaxGroup = createComputeBindGroup(gpu, relax, 0).orReturn()
  relaxGroup.bindBuffer(2, p0).orReturn()
  relaxGroup.bindBuffer(4, div).orReturn()
  relaxGroup.bindBuffer(8, params).orReturn()
  using projectGroup = createComputeBindGroup(gpu, project, 0).orReturn()
  projectGroup.bindBuffer(0, vel0).orReturn()
  projectGroup.bindBuffer(1, vel1).orReturn()
  projectGroup.bindBuffer(2, p0).orReturn()
  projectGroup.bindBuffer(4, div).orReturn()
  projectGroup.bindBuffer(8, params).orReturn()
  using advectDensGroup = createComputeBindGroup(gpu, advectDens, 0).orReturn()
  advectDensGroup.bindBuffer(0, vel0).orReturn()
  advectDensGroup.bindBuffer(3, traced).orReturn()
  advectDensGroup.bindBuffer(5, dens0).orReturn()
  advectDensGroup.bindBuffer(6, dens1).orReturn()
  advectDensGroup.bindBuffer(8, params).orReturn()
  using correctDensGroup = createComputeBindGroup(gpu, correctDens, 0).orReturn()
  correctDensGroup.bindBuffer(3, traced).orReturn()
  correctDensGroup.bindBuffer(5, dens0).orReturn()
  correctDensGroup.bindBuffer(6, dens1).orReturn()
  correctDensGroup.bindBuffer(8, params).orReturn()
  const gx = (NX + FLUID_GROUP - 1) / FLUID_GROUP
  const gy = (NY + FLUID_GROUP - 1) / FLUID_GROUP
  // relax runs over half the grid across: one colour's cells of each row.
  const hgx = ((NX + 1) / 2 + FLUID_GROUP - 1) / FLUID_GROUP
  // splat, advectDens and correctDens run over the dye grid.
  const dgx = (DNX + FLUID_GROUP - 1) / FLUID_GROUP
  const dgy = (DNY + FLUID_GROUP - 1) / FLUID_GROUP
  const u = new Float32Array(16)
  const stir = new Float64Array(FLUID_STIR)
  const still = new Float64Array(FLUID_STIR)
  let filled = true
  // One pass per dispatch: each pass is its own submit, so each reads the
  // uniforms written just before it.
  let state: f64 = 0.0
  for (let k = 0; k < FRAMES; k++) {
    const dt = dtAt(k)
    for (let s = 0; s < 2; s++) {
      if (stirAt(stir, k, s)) {
        fluidUniforms(u, 0, NX, NY, dt, state, stir)
        params.writeF32(gpu, 0, block(u)).orReturn()
        using pass = beginCompute(gpu).orReturn()
        pass.setPipeline(splat)
        pass.setBindGroup(0, splatGroup).orReturn()
        pass.dispatch(dgx, dgy, 1).orReturn()
      }
    }
    if (k === 0) {
      filled = dens0.readInto(gpu, trail, 0).orReturn()
    }
    fluidUniforms(u, 0, NX, NY, dt, state, still)
    params.writeF32(gpu, 0, block(u)).orReturn()
    {
      using pass = beginCompute(gpu).orReturn()
      pass.setPipeline(advectVel)
      pass.setBindGroup(0, advectVelGroup).orReturn()
      pass.dispatch(gx, gy, 1).orReturn()
    }
    {
      using pass = beginCompute(gpu).orReturn()
      pass.setPipeline(divergence)
      pass.setBindGroup(0, divergenceGroup).orReturn()
      pass.dispatch(gx, gy, 1).orReturn()
    }
    for (let j = 0; j < FLUID_RELAX; j++) {
      fluidUniforms(u, 0, NX, NY, dt, toF64(j % 2), still)
      params.writeF32(gpu, 0, block(u)).orReturn()
      using pass = beginCompute(gpu).orReturn()
      pass.setPipeline(relax)
      pass.setBindGroup(0, relaxGroup).orReturn()
      pass.dispatch(hgx, gy, 1).orReturn()
    }
    fluidUniforms(u, 0, NX, NY, dt, 0.0, still)
    params.writeF32(gpu, 0, block(u)).orReturn()
    {
      using pass = beginCompute(gpu).orReturn()
      pass.setPipeline(project)
      pass.setBindGroup(0, projectGroup).orReturn()
      pass.dispatch(gx, gy, 1).orReturn()
    }
    fluidUniforms(u, 0, NX, NY, dt, state, still)
    params.writeF32(gpu, 0, block(u)).orReturn()
    {
      using pass = beginCompute(gpu).orReturn()
      pass.setPipeline(advectDens)
      pass.setBindGroup(0, advectDensGroup).orReturn()
      pass.dispatch(dgx, dgy, 1).orReturn()
    }
    {
      using pass = beginCompute(gpu).orReturn()
      pass.setPipeline(correctDens)
      pass.setBindGroup(0, correctDensGroup).orReturn()
      pass.dispatch(dgx, dgy, 1).orReturn()
    }
    state = 1.0 - state
  }
  filled = vel0.readInto(gpu, vel, 0).orReturn() && filled
  filled = vel1.readInto(gpu, before, 0).orReturn() && filled
  filled = p0.readInto(gpu, pressure, 0).orReturn() && filled
  filled = dens0.readInto(gpu, dens, 0).orReturn() && filled
  filled = traced.readInto(gpu, trace, 0).orReturn() && filled
  const e = gpu.nextError()
  if (e !== null) {
    return Err(e)
  }
  return Ok(filled ? 0 : 1)
}

export const main = (): i32 => {
  const vel = new Array<f32>(VELS)
  const before = new Array<f32>(VELS)
  const pressure = new Array<f32>(CELLS)
  const dens = new Array<f32>(GRIDS)
  const trace = new Array<f32>(TRACES)
  const trail = new Array<f32>(GRIDS)
  const r = runGpu(trail, vel, before, pressure, dens, trace)
  if (r.isErr()) {
    const e = r.error
    console.error(`fluid-step: gpu error ${e.kind}: ${e.message}`)
    return 1
  }
  const ran = r.unwrapOr(1)
  if (ran === 77) {
    return 77
  }
  if (ran !== 0) {
    console.log("the read did not fill")
    return 1
  }
  let peak: f64 = 0.0
  let least: f64 = 1e9
  // The dye row whose centres lie just above the stroke, and the dye cells
  // whose centres lie between its ends.
  for (let i = 0; i < trail.length; i++) {
    const x = i - TRAIL_ROW
    if (x >= TRAIL_LO && x < TRAIL_HI) {
      const d = toF64(trail[i])
      peak = Math.max(peak, d)
      least = Math.min(least, d)
    }
  }
  const continuous = peak > 0.0 && least >= TRAIL_HALF * peak
  console.log(
    `trail ${continuous ? "continuous" : "broken"}: a stroke of ${TRAIL_TO - TRAIL_FROM} cells in one frame, least ${least} of peak ${peak}`
  )
  const g = new FluidGrid(NX, NY)
  const stir = new Float64Array(FLUID_STIR)
  let state: f64 = 0.0
  for (let k = 0; k < FRAMES; k++) {
    const dt = dtAt(k)
    for (let s = 0; s < 2; s++) {
      if (stirAt(stir, k, s)) {
        fluidSplat(g, stir, state)
      }
    }
    step(g, dt, state)
    state = 1.0 - state
  }
  const dye = held(g, state)
  console.log(`dyed ${dye > DYED ? "yes" : "no"}`)
  const wv = worst(vel, g.vel0)
  const wp = worst(pressure, g.p0)
  const wd = worst(dens, g.dens0)
  const wt = worst(trace, g.trace)
  const w = Math.max(Math.max(wv, wt), Math.max(wp, wd))
  const matched = w <= REL && dye > DYED
  console.log(
    `fluid ${matched ? "matches" : "differs from"} the reference over ${FRAMES} frames of ${NX}x${NY}: worst ${w} (velocity ${wv}, pressure ${wp}, density ${wd}, trace ${wt})`
  )
  const was = fluidDivergenceRms(g, typed(before))
  const left = fluidDivergenceRms(g, typed(vel))
  const ratio: f64 = was > 0.0 ? left / was : 1.0
  const projected = ratio < DIV_RATIO
  console.log(
    `projection ${projected ? "removes" : "keeps"} the divergence: ${left} of ${was}, ratio ${ratio} against ${DIV_RATIO}`
  )
  const at60 = dyeAfterSecond(60)
  const at120 = dyeAfterSecond(120)
  const gap: f64 = at60 > 0.0 ? Math.abs(at120 - at60) / at60 : 1.0
  const alike = gap <= RATE_GAP
  console.log(
    `fade ${alike ? "alike" : "differs"} at 60 and 120 steps a second: ${at60} and ${at120} of dye after one second, gap ${gap} against ${RATE_GAP}`
  )
  return matched && projected && continuous && alike ? 0 : 1
}
