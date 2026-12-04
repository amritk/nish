// GFX-9's check: std/gpu's wasm32 step and first-index guards, driven by
// tests/gfx/checks/web.js through a recording host that refuses nothing. The
// page refuses the same values itself, so only a host that forwards them shows
// whether std/gpu stopped them first. Built for wasm32 with
// --host std/gpu/web.ts; a wasm-host module has no console, so this answers
// one status word the check reads.
import { GPU_ERROR_USAGE, GpuContext, GpuError, openGpu } from "nish/gpu/context"
import {
  GPU_VERTEX_F32X2,
  RenderPipelineBuilder,
  ShaderModule,
  createRenderPipeline,
  createShaderModule,
} from "nish/gpu/pipeline"
import { beginFrame, createRenderTarget } from "nish/gpu/frame"

const WGSL: string = `
@vertex
fn vs(@location(0) p: vec2<f32>) -> @builtin(position) vec4<f32> {
  return vec4<f32>(p, 0.0, 1.0);
}

@fragment
fn fs() -> @location(0) vec4<f32> {
  return vec4<f32>(1.0, 1.0, 1.0, 1.0);
}
`

/** One f32x2 attribute at offset 0 of an 8-byte vertex. */
const layout = (): RenderPipelineBuilder => {
  const b = new RenderPipelineBuilder("vs", "fs", 8)
  b.attribute(GPU_VERTEX_F32X2, 0, 0)
  return b
}

/** `bit` when `r` is an Err of kind `GPU_ERROR_USAGE`, else 0. */
const usage = (r: Result<boolean, GpuError>, bit: i32): i32 => {
  if (r.isErr()) {
    return r.error.kind === GPU_ERROR_USAGE ? bit : 0
  }
  return 0
}

/** Opens a pipeline and closes it: the factory's Err, or Ok. */
const tryPipeline = (gpu: GpuContext, shader: ShaderModule, b: RenderPipelineBuilder): Result<boolean, GpuError> => {
  using pipeline = createRenderPipeline(gpu, shader, b).orReturn()
  return Ok(pipeline.ready())
}

/** Tries a pipeline of step 3 and two draws from a first index of -1. */
const tries = (gpu: GpuContext): Result<i32, GpuError> => {
  using shader = createShaderModule(gpu, WGSL).orReturn()
  const bad = layout()
  bad.step = 3
  const step = usage(tryPipeline(gpu, shader, bad), 1)
  using pipeline = createRenderPipeline(gpu, shader, layout()).orReturn()
  using target = createRenderTarget(gpu).orReturn()
  let vertex: i32 = 0
  let instance: i32 = 0
  {
    using pass = beginFrame(gpu, target, 0.0, 0.0, 0.0, 1.0).orReturn()
    pass.setPipeline(pipeline)
    vertex = usage(pass.drawFrom(3, 1, -1, 0), 2)
    instance = usage(pass.drawFrom(3, 1, 0, -1), 4)
    pass.drawFrom(3, 2, 0, 1).orReturn()
  }
  gpu.endFrame().orReturn()
  return Ok(step | vertex | instance)
}

/** Opens an 8 x 8 canvas and tries the refusals; the Ok is the status. */
const page = (): Result<i32, GpuError> => {
  using gpu = openGpu("guards", 8, 8, true).orReturn()
  if (gpu.lost()) {
    return Ok(77)
  }
  if (!gpu.ready()) {
    return Ok(100)
  }
  return tries(gpu)
}

/**
 * Tries each value std/gpu refuses on wasm32 before the host sees it.
 *
 * @returns a bit for each refusal answered as `GPU_ERROR_USAGE` (1 step, 2
 * first vertex, 4 first instance), 77 with no adapter, 100 with no canvas, or
 * 200 plus the kind of an Err the good calls answered
 */
export const run = (): i32 => {
  const r = page()
  if (r.isErr()) {
    const kind = r.error.kind
    if (kind < 0 || kind > 100) {
      return 199
    }
    return 200 + kind
  }
  return r.unwrapOr(-1)
}
