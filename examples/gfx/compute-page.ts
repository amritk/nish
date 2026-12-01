// examples/gfx/compute.ts's computation on a page (WP89 S11), built with
// `--target wasm32 --host std/gpu/web.ts`: the same examples/gfx/saxpy.ts,
// over the same 1,048,576 floats and 4096 workgroups. A page fills a read only
// once its map resolves, after the export that started it returns, so `run`
// dispatches and starts both reads, and `check`, the export
// runtime/page-gpu.mjs's `runGpu` calls once every read has landed
// (`after: "check"`), takes them and compares. A page has no console, so each
// answer is a status. tests/gfx/checks/compute.js runs it in headless Chromium.
import { GpuError, openOffscreenGpu } from "nish/gpu/context"
import { takeRead } from "nish/gpu/buffer"
import { GROUPS, N, compute, saxpyMismatch, sumMismatch } from "./saxpy"

/** Opens the context, dispatches and starts both reads; Ok(2) when one filled at once. */
const start = (): Result<i32, GpuError> => {
  using gpu = openOffscreenGpu(1, 1).orReturn()
  if (gpu.lost()) {
    return Ok(77)
  }
  const ys = new Array<f32>(N)
  const sums = new Array<f32>(GROUPS)
  // A read that filled before `run` returned would be a page that waits
  // inside a call, which a browser cannot do.
  return Ok(compute(gpu, ys, sums).orReturn() ? 2 : 0)
}

/**
 * Dispatches the saxpy and the reduction and starts both reads.
 *
 * @returns 0 started, 77 with no adapter, 2 when a read filled at once, 10
 * plus the error's kind when a call failed, or 9 for a kind past 100
 */
export const run = (): i32 => {
  const r = start()
  if (r.isErr()) {
    const kind = r.error.kind
    if (kind < 0 || kind > 100) {
      return 9
    }
    return 10 + kind
  }
  return r.unwrapOr(1)
}

/**
 * Takes both reads, oldest first, and compares them with the computation done
 * here.
 *
 * @returns 0 when both match, 3 when y differs, 4 when a sum differs, 5 when a
 * read had not landed, or 6 when a take failed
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
  if (saxpyMismatch(ys) >= 0) {
    return 3
  }
  return sumMismatch(sums) >= 0 ? 4 : 0
}
