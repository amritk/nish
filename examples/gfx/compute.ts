// Compute (WP89 S11): a WGSL saxpy, y = a·x + y, over 1,048,576 floats, then
// a per-workgroup sum of the new y, both run on the GPU and read back with
// `Buffer.readInto`. Each answer is checked against the same computation in
// Nish. The computation is examples/gfx/saxpy.ts, which
// examples/gfx/compute-page.ts runs on a page too. Every handle is opened with
// `using` after the GpuContext it borrows, so each closes before the device
// does.
//   NISH_GFX_PREFIX=build/gfx/linux-x86_64 nish examples/gfx/compute.ts --link build/compute
//   ./build/compute
// It answers 77 when no GPU adapter answers, as tests/gfx/triangle.c does.
// smoke: skip links SDL3 and wgpu-native, which the examples job does not install; tests/gfx.js runs it
import { GpuError, openOffscreenGpu } from "nish/gpu/context"
import { GROUPS, N, compute, saxpyMismatch, sumMismatch } from "./saxpy"

/** Opens the context, computes, and checks both answers; 0 when both match. */
const run = (): Result<i32, GpuError> => {
  using gpu = openOffscreenGpu(1, 1).orReturn()
  if (gpu.lost()) {
    const e = gpu.nextError()
    console.log(`no adapter: ${e !== null ? e.message : "none answered"}`)
    return Ok(77)
  }
  const ys = new Array<f32>(N)
  const sums = new Array<f32>(GROUPS)
  if (!compute(gpu, ys, sums).orReturn()) {
    console.log("the reads did not fill")
    return Ok(1)
  }
  const lastY = ys.length - 1
  const lastSum = sums.length - 1
  if (ys.length > 1 && sums.length > 0 && lastY >= 0 && lastSum >= 0) {
    console.log(`y[0] ${ys[0]}, y[1] ${ys[1]}, y[${lastY}] ${ys[lastY]}`)
    console.log(`sum[0] ${sums[0]}, sum[${lastSum}] ${sums[lastSum]}`)
  }
  const badY = saxpyMismatch(ys)
  console.log(badY < 0 ? `saxpy matches over ${N} floats` : `saxpy differs at ${badY}`)
  const badSum = sumMismatch(sums)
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
