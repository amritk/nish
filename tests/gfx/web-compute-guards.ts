// The wasm32 compute twin check (docs/security/gfx.md, "std/gpu over the
// shim"): std/gpu's wasm32 compute and readback guards (WP89 S11),
// driven by tests/gfx/checks/web.js through a recording host that refuses
// nothing. nish/page/gpu refuses the same values itself, so only a host that
// takes any value shows whether std/gpu stopped them first. Built for wasm32
// with --host std/gpu/web.ts; a wasm-host module has no console, so this
// answers one status word the check reads.
import { GPU_ERROR_USAGE, GpuContext, GpuError, openGpu } from "nish/gpu/context"
import { GPU_BUFFER_STORAGE, createBuffer, takeRead } from "nish/gpu/buffer"
import { ComputePipeline, ShaderModule, createComputePipeline, createShaderModule } from "nish/gpu/pipeline"
import { createComputeBindGroup } from "nish/gpu/texture"
import { GPU_MAX_WORKGROUPS, beginCompute } from "nish/gpu/frame"

const WGSL: string = `
@group(0) @binding(0) var<storage, read_write> out: array<f32>;
@compute @workgroup_size(1)
fn fill(@builtin(global_invocation_id) id: vec3<u32>) {
  out[id.x] = f32(id.x);
}
`

/** `bit` when `r` is an Err of kind `GPU_ERROR_USAGE`, else 0. */
const usage = (r: Result<boolean, GpuError>, bit: i32): i32 => {
  if (r.isErr()) {
    return r.error.kind === GPU_ERROR_USAGE ? bit : 0
  }
  return 0
}

/** Builds a compute pipeline and closes it: the factory's Err, or Ok. */
const tryPipeline = (gpu: GpuContext, shader: ShaderModule, entry: string): Result<boolean, GpuError> => {
  using pipeline = createComputePipeline(gpu, shader, entry).orReturn()
  return Ok(pipeline.ready())
}

/** Opens a compute bind group and closes it: the factory's Err, or Ok. */
const tryGroup = (gpu: GpuContext, pipeline: ComputePipeline, index: i32): Result<boolean, GpuError> => {
  using g = createComputeBindGroup(gpu, pipeline, index).orReturn()
  return Ok(g.ready())
}

/** Tries each compute and readback refusal next to a call std/gpu takes. */
const tries = (gpu: GpuContext): Result<i32, GpuError> => {
  using shader = createShaderModule(gpu, WGSL).orReturn()
  let bits = usage(tryPipeline(gpu, shader, ""), 1)
  using pipeline = createComputePipeline(gpu, shader, "fill").orReturn()
  bits = bits | usage(tryGroup(gpu, pipeline, 4), 2)
  using out = createBuffer(gpu, 16, GPU_BUFFER_STORAGE).orReturn()
  using group = createComputeBindGroup(gpu, pipeline, 0).orReturn()
  bits = bits | usage(group.bindBuffer(-1, out), 4)
  group.bindBuffer(0, out).orReturn()
  {
    using pass = beginCompute(gpu).orReturn()
    pass.setPipeline(pipeline)
    bits = bits | usage(pass.setBindGroup(4, group), 8)
    pass.setBindGroup(0, group).orReturn()
    bits = bits | usage(pass.dispatch(-1, 1, 1), 16)
    bits = bits | usage(pass.dispatch(1, GPU_MAX_WORKGROUPS + 1, 1), 32)
    pass.dispatch(4, 1, 1).orReturn()
  }
  const none: f32[] = []
  bits = bits | usage(out.readInto(gpu, none, 0), 64)
  const one = new Array<f32>(1)
  bits = bits | usage(out.readInto(gpu, one, 2), 128)
  const four = new Array<f32>(4)
  bits = bits | usage(out.readInto(gpu, four, 4), 256)
  out.readInto(gpu, four, 0).orReturn()
  bits = bits | usage(takeRead(none), 512)
  return Ok(bits)
}

/** Opens an 8 x 8 canvas and tries the refusals; the Ok is the status. */
const page = (): Result<i32, GpuError> => {
  using gpu = openGpu("guards", 8, 8, true).orReturn()
  if (gpu.lost()) {
    return Ok(77)
  }
  if (!gpu.ready()) {
    return Ok(2000)
  }
  return tries(gpu)
}

/**
 * Tries each compute value std/gpu refuses on wasm32 before the host sees it.
 *
 * @returns a bit for each refusal answered as `GPU_ERROR_USAGE` (1 an empty
 * entry, 2 a group at index 4, 4 binding -1, 8 a pass's group at index 4, 16
 * and 32 a dispatch of -1 and of 65536, 64 an empty read, 128 one float read at
 * offset 2, 256 four floats read at offset 4 of 16 bytes, 512 an empty take), 77 with no adapter, 2000
 * with no canvas, or 3000 plus the kind of an Err the good calls answered
 */
export const run = (): i32 => {
  const r = page()
  if (r.isErr()) {
    const kind = r.error.kind
    if (kind < 0 || kind > 100) {
      return 2999
    }
    return 3000 + kind
  }
  return r.unwrapOr(-1)
}
