// Compute (WP89 S11): a WGSL saxpy, y = a·x + y, over 1,048,576 floats, then
// a per-workgroup sum of the new y, both run on the GPU and read back with
// `Buffer.readInto`. Each answer is checked against the same computation in
// Nish. Every handle is opened with `using` after the GpuContext it borrows,
// so each closes before the device does.
//   NISH_GFX_PREFIX=build/gfx/linux-x86_64 nish examples/gfx/compute.ts --link build/compute
//   ./build/compute
// It answers 77 when no GPU adapter answers, as tests/gfx/triangle.c does.
// smoke: skip links SDL3 and wgpu-native, which the examples job does not install; tests/gfx.js runs it
import { GpuContext, GpuError, openOffscreenGpu } from "nish/gpu/context"
import { GPU_BUFFER_STORAGE, GPU_BUFFER_UNIFORM, createBuffer } from "nish/gpu/buffer"
import { createComputePipeline, createShaderModule } from "nish/gpu/pipeline"
import { createComputeBindGroup } from "nish/gpu/texture"
import { beginCompute } from "nish/gpu/frame"

// The floats in x and y: 2^20.
const N: i32 = 1048576
// The invocations in one workgroup, as WGSL's @workgroup_size says.
const GROUP: i32 = 256
// The workgroups one dispatch runs over N floats, and the sums it reads back.
const GROUPS: i32 = 4096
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

/** The first index where `ys` differs from a·x + y computed here, or -1. */
const saxpyMismatch = (ys: f32[]): i32 => {
  for (let i = 0; i < N && i < ys.length; i++) {
    const want: f32 = toF32(A) * xAt(i) + yAt(i)
    if (!close(ys[i], want, 0.00001)) {
      return i
    }
  }
  return -1
}

/** The first workgroup whose sum differs from the sum of its 256 floats of `ys`, or -1. */
const sumMismatch = (ys: f32[], sums: f32[]): i32 => {
  for (let g = 0; g < GROUPS && g < sums.length; g++) {
    let want: f64 = 0.0
    for (let k = 0; k < GROUP; k++) {
      const i = g * GROUP + k
      if (i < ys.length) {
        want += toF64(ys[i])
      }
    }
    if (!close(sums[g], toF32(want), 0.0001)) {
      return g
    }
  }
  return -1
}

/** Runs the saxpy and the reduction on `gpu`, reading y into `ys` and the sums into `sums`. */
const compute = (gpu: GpuContext, ys: f32[], sums: f32[]): Result<boolean, GpuError> => {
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
  yBuffer.readInto(gpu, ys, 0).orReturn()
  sumBuffer.readInto(gpu, sums, 0).orReturn()
  const e = gpu.nextError()
  if (e !== null) {
    return Err(e)
  }
  return Ok(true)
}

/** Opens the context, computes, and checks both answers; the exit status is its Ok. */
const run = (): Result<i32, GpuError> => {
  using gpu = openOffscreenGpu(1, 1).orReturn()
  if (gpu.lost()) {
    const e = gpu.nextError()
    console.log(`no adapter: ${e !== null ? e.message : "none answered"}`)
    return Ok(77)
  }
  const ys = new Array<f32>(N)
  const sums = new Array<f32>(GROUPS)
  compute(gpu, ys, sums).orReturn()
  if (ys.length === N && sums.length === GROUPS) {
    console.log(`y[0] ${ys[0]}, y[1] ${ys[1]}, y[${N - 1}] ${ys[N - 1]}`)
    console.log(`sum[0] ${sums[0]}, sum[${GROUPS - 1}] ${sums[GROUPS - 1]}`)
  }
  const badY = saxpyMismatch(ys)
  console.log(badY < 0 ? `saxpy matches over ${N} floats` : `saxpy differs at ${badY}`)
  const badSum = sumMismatch(ys, sums)
  console.log(badSum < 0 ? `reduction matches over ${GROUPS} workgroups` : `reduction differs at ${badSum}`)
  return Ok(badY < 0 && badSum < 0 ? 0 : 1)
}

export const main = (): i32 => {
  const r = run()
  if (r.isErr()) {
    const e = r.error
    console.error(`compute: gpu error ${e.kind}: ${e.message}`)
    return 1
  }
  return r.unwrapOr(1)
}
