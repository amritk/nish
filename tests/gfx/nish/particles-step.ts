// WP89 S15's step check: examples/gfx/demos/particles-kernel.ts's `seed` and
// 60 `step` dispatches run on the GPU over 1,024 particles, the pointer held
// for steps 20 to 39, and the particles read back with `Buffer.readInto` and
// compared with tests/gfx/nish/particles-reference.ts doing the same on the
// CPU. A float within REL of the reference, relative to its size plus 1,
// matches; the largest difference is printed with the verdict.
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
  particleComputeWgsl,
  seedUniforms,
  stepUniforms,
} from "../../../examples/gfx/demos/particles-kernel"
import { seedParticles, stepParticles } from "./particles-reference"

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

/** Seeds and steps on the GPU, reading the particles back into `got`; the Ok is whether the read filled. */
const runGpu = (got: f32[]): Result<i32, GpuError> => {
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
  using seedGroup = createComputeBindGroup(gpu, seed, 0).orReturn()
  seedGroup.bindBuffer(0, particles).orReturn()
  seedGroup.bindBuffer(8, params).orReturn()
  using stepGroup = createComputeBindGroup(gpu, step, 0).orReturn()
  stepGroup.bindBuffer(0, particles).orReturn()
  stepGroup.bindBuffer(8, params).orReturn()
  const groups = (COUNT + PARTICLE_GROUP - 1) / PARTICLE_GROUP
  const u = new Array<f32>(16)
  seedUniforms(u, 0, COUNT, SEED)
  params.writeF32(gpu, 0, u).orReturn()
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
    params.writeF32(gpu, 0, u).orReturn()
    using pass = beginCompute(gpu).orReturn()
    pass.setPipeline(step)
    pass.setBindGroup(0, stepGroup).orReturn()
    pass.dispatch(groups, 1, 1).orReturn()
  }
  const filled = particles.readInto(gpu, got, 0).orReturn()
  const e = gpu.nextError()
  if (e !== null) {
    return Err(e)
  }
  return Ok(filled ? 0 : 1)
}

export const main = (): i32 => {
  const got = new Array<f32>(FLOATS)
  const r = runGpu(got)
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
  const u = new Array<f32>(16)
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
  if (w <= REL && moved > MOVED) {
    console.log(`particles match the reference over ${STEPS} steps of ${COUNT}: worst ${w}`)
    return 0
  }
  console.log(`particles differ from the reference over ${STEPS} steps of ${COUNT}: worst ${w}`)
  return 1
}
