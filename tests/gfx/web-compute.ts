// Compute on a page (WP89 S11): examples/gfx/compute.ts's saxpy and
// per-workgroup sum over N floats, built for wasm32 with --host std/gpu/web.ts
// and run by tests/gfx/chromium.js. A page fills a read only once its map
// resolves, after the call that started it returns, so `run` dispatches and
// starts both reads into module-level arrays, and `check`, the export
// runtime/page-gpu.mjs's `runGpu` calls once every read has landed, compares
// them with the same computation here.
import { GpuContext, GpuError, openOffscreenGpu } from "nish/gpu/context"
import { GPU_BUFFER_STORAGE, GPU_BUFFER_UNIFORM, createBuffer, takeRead } from "nish/gpu/buffer"
import { createComputePipeline, createShaderModule } from "nish/gpu/pipeline"
import { createComputeBindGroup } from "nish/gpu/texture"
import { beginCompute } from "nish/gpu/frame"

// The floats in x and y: 2^16.
const N: i32 = 65536
// The invocations in one workgroup, as WGSL's @workgroup_size says.
const GROUP: i32 = 256
// The workgroups one dispatch runs over N floats, and the sums read back.
const GROUPS: i32 = 256
// The saxpy's a.
const A: f64 = 2.5

const WGSL: string = `
struct Params { a: f32, n: u32 }
@group(0) @binding(0) var<uniform> params: Params;
@group(0) @binding(1) var<storage, read> x: array<f32>;
@group(0) @binding(2) var<storage, read_write> y: array<f32>;
@group(0) @binding(3) var<storage, read_write> sums: array<f32>;

@compute @workgroup_size(256)
fn saxpy(@builtin(global_invocation_id) id: vec3<u32>) {
  let i = id.x;
  if (i < params.n) {
    y[i] = params.a * x[i] + y[i];
  }
}

var<workgroup> scratch: array<f32, 256>;

@compute @workgroup_size(256)
fn reduce(
  @builtin(global_invocation_id) id: vec3<u32>,
  @builtin(local_invocation_index) lid: u32,
  @builtin(workgroup_id) group: vec3<u32>,
) {
  scratch[lid] = y[id.x];
  workgroupBarrier();
  for (var stride = 128u; stride > 0u; stride = stride >> 1u) {
    if (lid < stride) {
      scratch[lid] = scratch[lid] + scratch[lid + stride];
    }
    workgroupBarrier();
  }
  if (lid == 0u) {
    sums[group.x] = scratch[0];
  }
}
`

/** x[i]: a ramp from 0 to 0.999 that repeats every 1000 floats. */
const xAt = (i: i32): f32 => toF32(i % 1000) * 0.001

/** y[i] before the saxpy: 0, 0.5, ..., 3 repeating every 7 floats. */
const yAt = (i: i32): f32 => toF32(i % 7) * 0.5

/** Whether `got` is within `tolerance` of `want`, relative to its size. */
const close = (got: f32, want: f32, tolerance: f64): boolean => {
  const diff = Math.abs(toF64(got) - toF64(want))
  return diff <= tolerance * (Math.abs(toF64(want)) + 1.0)
}

/** Dispatches the saxpy and the reduction on `gpu` and starts reading y and the sums back. */
const compute = (gpu: GpuContext): Result<boolean, GpuError> => {
  const xs = new Array<f32>(N)
  const ys = new Array<f32>(N)
  for (let i = 0; i < N && i < xs.length && i < ys.length; i++) {
    xs[i] = xAt(i)
    ys[i] = yAt(i)
  }
  using params = createBuffer(gpu, 16, GPU_BUFFER_UNIFORM).orReturn()
  const p: f32[] = [toF32(A)]
  params.writeF32(gpu, 0, p).orReturn()
  const n: u32[] = [toU32(N)]
  params.writeU32(gpu, 4, n).orReturn()
  using xBuffer = createBuffer(gpu, N * 4, GPU_BUFFER_STORAGE).orReturn()
  xBuffer.writeF32(gpu, 0, xs).orReturn()
  using yBuffer = createBuffer(gpu, N * 4, GPU_BUFFER_STORAGE).orReturn()
  yBuffer.writeF32(gpu, 0, ys).orReturn()
  using sumBuffer = createBuffer(gpu, GROUPS * 4, GPU_BUFFER_STORAGE).orReturn()
  using shader = createShaderModule(gpu, WGSL).orReturn()
  using saxpy = createComputePipeline(gpu, shader, "saxpy").orReturn()
  using reduce = createComputePipeline(gpu, shader, "reduce").orReturn()
  using saxpyGroup = createComputeBindGroup(gpu, saxpy, 0).orReturn()
  saxpyGroup.bindBuffer(0, params).orReturn()
  saxpyGroup.bindBuffer(1, xBuffer).orReturn()
  saxpyGroup.bindBuffer(2, yBuffer).orReturn()
  using reduceGroup = createComputeBindGroup(gpu, reduce, 0).orReturn()
  reduceGroup.bindBuffer(2, yBuffer).orReturn()
  reduceGroup.bindBuffer(3, sumBuffer).orReturn()
  {
    using pass = beginCompute(gpu).orReturn()
    pass.setPipeline(saxpy)
    pass.setBindGroup(0, saxpyGroup).orReturn()
    pass.dispatch(GROUPS, 1, 1).orReturn()
    pass.setPipeline(reduce)
    pass.setBindGroup(0, reduceGroup).orReturn()
    pass.dispatch(GROUPS, 1, 1).orReturn()
  }
  // On a page the reads answer Ok(false): started, not yet landed.
  const sums = new Array<f32>(GROUPS)
  const filledY = yBuffer.readInto(gpu, ys, 0).orReturn()
  const filledSums = sumBuffer.readInto(gpu, sums, 0).orReturn()
  return Ok(filledY || filledSums)
}

/** Opens an offscreen context and computes; the Ok is the status. */
const computePage = (): Result<i32, GpuError> => {
  using gpu = openOffscreenGpu(1, 1).orReturn()
  if (gpu.lost()) {
    return Ok(77)
  }
  // A read that filled before `run` returned would be a page that waits
  // inside a call, which a browser cannot do.
  return Ok(compute(gpu).orReturn() ? 2 : 0)
}

/**
 * Dispatches the compute and starts both reads.
 *
 * @returns 0 started, 77 with no adapter, 2 when a read answered filled, or
 * 10 plus the kind of the error a call answered
 */
export const run = (): i32 => {
  const r = computePage()
  if (r.isErr()) {
    const kind = r.error.kind
    if (kind < 0 || kind > 100) {
      return 9
    }
    return 10 + kind
  }
  return r.unwrapOr(1)
}

/** 0 when `ys` and `sums` match the computation done here, 3 when y differs, or 4 when a sum differs. */
const compare = (ys: f32[], sums: f32[]): i32 => {
  for (let i = 0; i < N && i < ys.length; i++) {
    if (!close(ys[i], toF32(A) * xAt(i) + yAt(i), 0.00001)) {
      return 3
    }
  }
  for (let g = 0; g < GROUPS && g < sums.length; g++) {
    let want: f64 = 0.0
    for (let k = 0; k < GROUP; k++) {
      const i = g * GROUP + k
      if (i < ys.length) {
        want += toF64(ys[i])
      }
    }
    if (!close(sums[g], toF32(want), 0.0001)) {
      return 4
    }
  }
  return 0
}

/**
 * Takes both reads, oldest first, and compares them with the computation done here.
 *
 * @returns 0 when both match, 3 when y differs, 4 when a sum differs, 5 when
 * a read had not landed, or 6 when a take failed
 */
export const check = (): i32 => {
  const ys = new Array<f32>(N)
  const sums = new Array<f32>(GROUPS)
  const tookY = takeRead(ys)
  const tookSums = takeRead(sums)
  if (tookY.isErr() || tookSums.isErr()) {
    return 6
  }
  if (!tookY.unwrapOr(false) || !tookSums.unwrapOr(false)) {
    return 5
  }
  return compare(ys, sums)
}
