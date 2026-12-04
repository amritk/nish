// WP89 S15's step check: examples/gfx/demos/particles-kernel.ts's `seed` and
// 60 `step` dispatches run on the GPU over 1,024 particles, the pointer held
// for steps 20 to 39, and the particles read back with `Buffer.readInto` and
// compared with tests/gfx/particles-reference.ts doing the same on the
// CPU. A float within REL of the reference, relative to its size plus 1,
// matches; the largest difference is printed with the verdict.
//
// Then ATTRACTS `attract` dispatches follow, the particles read back after
// each. The Clifford map is chaotic, so a GPU and the CPU part by a factor of
// e or so each step: each step is checked alone, the reference mapping the
// GPU's own particles from the step before, within ATTRACT_REL, which allows
// a GPU's sin and cos their looser accuracy.
// tests/gfx/checks/particles.js links and runs it, and answers 77 as a skip
// when no adapter answers, as examples/gfx/compute.ts does.
import { GpuError, openOffscreenGpu } from "nish/gpu/context"
import { GPU_BUFFER_STORAGE, GPU_BUFFER_UNIFORM, createBuffer } from "nish/gpu/buffer"
import { createComputePipeline, createShaderModule } from "nish/gpu/pipeline"
import { createComputeBindGroup } from "nish/gpu/texture"
import { beginCompute } from "nish/gpu/frame"
import {
  PARTICLE_BYTES,
  PARTICLE_GROUP,
  attractUniforms,
  particleComputeWgsl,
  seedUniforms,
  stepUniforms,
} from "../../examples/gfx/demos/particles-kernel"
import { attractParticles, seedParticles, stepParticles } from "./particles-reference"

// The particles stepped.
const COUNT: i32 = 1024
// COUNT particles' floats.
const FLOATS: i32 = 8192
// The steps, each 1/60 s.
const STEPS: i32 = 60
// The seed every particle's start is hashed from.
const SEED: i32 = 2568
// The tolerance relative to a float's size plus 1: f32 rounding that differs
// between a GPU and the CPU grows over 60 steps to about 1e-6 here.
const REL: f64 = 0.0005
// A step's seconds.
const DT: f64 = 0.016666666666666666
// Where the pointer is held, and its pull while it is.
const PX: f64 = 0.3
const PY: f64 = -0.2
const PULL: f64 = 0.4
const NONE: f64 = 0.0
// How far the reference must move from its seed for the check to mean anything.
const MOVED: f64 = 0.01
// The attract steps, each checked alone.
const ATTRACTS: i32 = 8
// ATTRACTS steps' floats.
const ATTRACT_FLOATS: i32 = 65536
// The attract steps' tolerance.
const ATTRACT_REL: f64 = 0.002
// The attract steps' first time: inside a morph, so the parameters are no preset's.
const ATTRACT_T: f64 = 8.5

/** Whether the pointer is held at step k. */
const held = (k: i32): boolean => k >= 20 && k < 40

/**
 * The largest difference between `got` and `want` relative to the
 * reference's size plus 1, or 1e9 when their lengths differ.
 */
const worst = (got: f32[], want: f32[]): f64 => {
  if (got.length !== want.length) {
    const far: f64 = 1e9
    return far
  }
  let w: f64 = 0.0
  const nan: f64 = 1e9
  for (let i = 0; i < want.length && i < got.length; i++) {
    const a = toF64(got[i])
    const b = toF64(want[i])
    const d = Math.abs(a - b) / (Math.abs(b) + 1.0)
    // A NaN is never within the tolerance.
    w = d !== d ? nan : d <= w ? w : d
  }
  return w
}

/** Copies `n` floats of `src` from `from` into `dst` at `to`, stopping at either's end. */
const copy = (dst: f32[], to: i32, src: f32[], from: i32, n: i32): void => {
  let d = to
  let s = from
  for (let i = 0; i < n; i++) {
    if (d < 0 || d >= dst.length || s < 0 || s >= src.length) {
      return
    }
    dst[d] = src[s]
    d++
    s++
  }
}

/** Attract step k's 16 floats, written into `u`. */
const attractAt = (u: Float32Array, k: i32): void => {
  attractUniforms(u, 0, ATTRACT_T + toF64(k) * DT, COUNT, k)
}

/** The 16 floats in `u` as the list a buffer write takes. */
const block = (u: Float32Array): f32[] => {
  const out = new Array<f32>(16)
  for (let k = 0; k < 16 && k < u.length; k++) {
    out[k] = u[k]
  }
  return out
}

/**
 * Seeds and steps on the GPU, reading the particles back into `got`, then
 * attracts ATTRACTS times, reading each step's particles into `states`; the
 * Ok is 0 when every read filled.
 */
const runGpu = (got: f32[], states: f32[]): Result<i32, GpuError> => {
  using gpu = openOffscreenGpu(1, 1).orReturn()
  if (gpu.lost()) {
    const e = gpu.nextError()
    console.log(`no adapter: ${e !== null ? e.message : "none answered"}`)
    return Ok(77)
  }
  using particles = createBuffer(gpu, COUNT * PARTICLE_BYTES, GPU_BUFFER_STORAGE).orReturn()
  using params = createBuffer(gpu, 64, GPU_BUFFER_UNIFORM).orReturn()
  using shader = createShaderModule(gpu, particleComputeWgsl()).orReturn()
  using seed = createComputePipeline(gpu, shader, "seed").orReturn()
  using step = createComputePipeline(gpu, shader, "step").orReturn()
  using attract = createComputePipeline(gpu, shader, "attract").orReturn()
  using seedGroup = createComputeBindGroup(gpu, seed, 0).orReturn()
  seedGroup.bindBuffer(0, particles).orReturn()
  seedGroup.bindBuffer(8, params).orReturn()
  using stepGroup = createComputeBindGroup(gpu, step, 0).orReturn()
  stepGroup.bindBuffer(0, particles).orReturn()
  stepGroup.bindBuffer(8, params).orReturn()
  using attractGroup = createComputeBindGroup(gpu, attract, 0).orReturn()
  attractGroup.bindBuffer(0, particles).orReturn()
  attractGroup.bindBuffer(8, params).orReturn()
  const groups = (COUNT + PARTICLE_GROUP - 1) / PARTICLE_GROUP
  const u = new Float32Array(16)
  seedUniforms(u, 0, COUNT, SEED)
  params.writeF32(gpu, 0, block(u)).orReturn()
  {
    using pass = beginCompute(gpu).orReturn()
    pass.setPipeline(seed)
    pass.setBindGroup(0, seedGroup).orReturn()
    pass.dispatch(groups, 1, 1).orReturn()
  }
  // One pass per step: each pass is its own submit, so each step reads the
  // uniforms written just before it.
  for (let k = 0; k < STEPS; k++) {
    stepUniforms(u, 0, toF64(k) * DT, DT, COUNT, PX, PY, held(k) ? PULL : NONE)
    params.writeF32(gpu, 0, block(u)).orReturn()
    using pass = beginCompute(gpu).orReturn()
    pass.setPipeline(step)
    pass.setBindGroup(0, stepGroup).orReturn()
    pass.dispatch(groups, 1, 1).orReturn()
  }
  let filled = particles.readInto(gpu, got, 0).orReturn()
  const one = new Array<f32>(FLOATS)
  for (let k = 0; k < ATTRACTS; k++) {
    attractAt(u, k)
    params.writeF32(gpu, 0, block(u)).orReturn()
    {
      using pass = beginCompute(gpu).orReturn()
      pass.setPipeline(attract)
      pass.setBindGroup(0, attractGroup).orReturn()
      pass.dispatch(groups, 1, 1).orReturn()
    }
    filled = particles.readInto(gpu, one, 0).orReturn() && filled
    copy(states, k * FLOATS, one, 0, FLOATS)
  }
  const e = gpu.nextError()
  if (e !== null) {
    return Err(e)
  }
  return Ok(filled ? 0 : 1)
}

/**
 * The worst difference over the attract steps: each step's reference maps
 * the GPU's particles from the step before, `got` before the first. Prints
 * whether the reference moved them.
 */
const attractWorst = (got: f32[], states: f32[]): f64 => {
  const work = new Array<f32>(FLOATS)
  const before = new Array<f32>(FLOATS)
  const gpuStep = new Array<f32>(FLOATS)
  const u = new Float32Array(16)
  let w: f64 = 0.0
  let moved: f64 = 0.0
  for (let k = 0; k < ATTRACTS; k++) {
    if (k === 0) {
      copy(work, 0, got, 0, FLOATS)
    } else {
      copy(work, 0, states, (k - 1) * FLOATS, FLOATS)
    }
    copy(before, 0, work, 0, FLOATS)
    copy(gpuStep, 0, states, k * FLOATS, FLOATS)
    attractAt(u, k)
    attractParticles(work, COUNT, u)
    const d = worst(gpuStep, work)
    w = d > w || d !== d ? d : w
    const m = worst(work, before)
    moved = m > moved ? m : moved
  }
  console.log(`attract moved ${moved > MOVED ? "yes" : "no"}`)
  return w
}

export const main = (): i32 => {
  const got = new Array<f32>(FLOATS)
  const states = new Array<f32>(ATTRACT_FLOATS)
  const r = runGpu(got, states)
  if (r.isErr()) {
    const e = r.error
    console.error(`particles-step: gpu error ${e.kind}: ${e.message}`)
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
  const want = new Array<f32>(FLOATS)
  seedParticles(want, COUNT, SEED)
  const u = new Float32Array(16)
  for (let k = 0; k < STEPS; k++) {
    stepUniforms(u, 0, toF64(k) * DT, DT, COUNT, PX, PY, held(k) ? PULL : NONE)
    stepParticles(want, COUNT, u)
  }
  // The particles moved: a step that did nothing would match a seed-only reference.
  const still = new Array<f32>(FLOATS)
  seedParticles(still, COUNT, SEED)
  const moved = worst(want, still)
  const w = worst(got, want)
  console.log(`moved ${moved > MOVED ? "yes" : "no"}`)
  const stepped = w <= REL && moved > MOVED
  console.log(
    `particles ${stepped ? "match" : "differ from"} the reference over ${STEPS} steps of ${COUNT}: worst ${w}`
  )
  const aw = attractWorst(got, states)
  const attracted = aw <= ATTRACT_REL
  console.log(
    `attract steps ${attracted ? "match" : "differ from"} the reference over ${ATTRACTS} steps of ${COUNT}: worst ${aw}`
  )
  return stepped && attracted ? 0 : 1
}
