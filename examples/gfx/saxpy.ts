// The computation examples/gfx/compute.ts runs natively and
// examples/gfx/compute-page.ts runs on a page (WP89 S11): a WGSL saxpy,
// y = a·x + y, over 1,048,576 floats, then a per-workgroup sum of the new y,
// and the same computation done here to check both answers against. It prints
// nothing, so a page build, which has no console, links it as it is.
import { GpuContext, GpuError } from "nish/gpu/context"
import { GPU_BUFFER_STORAGE, GPU_BUFFER_UNIFORM, createBuffer } from "nish/gpu/buffer"
import { createComputePipeline, createShaderModule } from "nish/gpu/pipeline"
import { createComputeBindGroup } from "nish/gpu/texture"
import { beginCompute } from "nish/gpu/frame"

// The floats in x and y: 2^20.
export const N: i32 = 1048576
// The invocations in one workgroup, as WGSL's @workgroup_size says.
const GROUP: i32 = 256
// The workgroups one dispatch runs over N floats, and the sums it reads back.
export const GROUPS: i32 = 4096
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

/** y[i] after the saxpy, computed here: a·x[i] + y[i]. */
const wantY = (i: i32): f32 => toF32(A) * xAt(i) + yAt(i)

/** The first index where `ys` differs from a·x + y computed here, or -1; 0 when it is not N long. */
export const saxpyMismatch = (ys: f32[]): i32 => {
  if (ys.length !== N) {
    return 0
  }
  for (let i = 0; i < N; i++) {
    if (!close(ys[i], wantY(i), 0.00001)) {
      return i
    }
  }
  return -1
}

/**
 * The first workgroup whose sum differs from the sum of its 256 floats of y,
 * computed here and not read back, or -1; 0 when `sums` is not GROUPS long. An f32 tree sum of 256 terms is
 * off by about 5e-7 of its size, so a 1e-5 relative tolerance finds a wrong stride, a wrong group, or a
 * dropped float larger than about 1e-5 of the sum; a smaller dropped float passes.
 */
export const sumMismatch = (sums: f32[]): i32 => {
  if (sums.length !== GROUPS) {
    return 0
  }
  for (let g = 0; g < GROUPS; g++) {
    let want: f64 = 0.0
    for (let k = 0; k < GROUP; k++) {
      want += toF64(wantY(g * GROUP + k))
    }
    if (!close(sums[g], toF32(want), 0.00001)) {
      return g
    }
  }
  return -1
}

/**
 * Runs the saxpy and the reduction on `gpu` and reads y into `ys` and the sums
 * into `sums`. The Ok is whether either read filled now. Natively both do,
 * and a read that did not fill leaves zeros the checks find. On a page they
 * land later, for `takeRead`, so a page that sees true reports an early fill.
 */
export const compute = (gpu: GpuContext, ys: f32[], sums: f32[]): Result<boolean, GpuError> => {
  const xs = new Array<f32>(N)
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
  // Each pipeline's layout holds only the bindings its entry point uses.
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
  const filledY = yBuffer.readInto(gpu, ys, 0).orReturn()
  const filledSums = sumBuffer.readInto(gpu, sums, 0).orReturn()
  const e = gpu.nextError()
  if (e !== null) {
    return Err(e)
  }
  return Ok(filledY || filledSums)
}
