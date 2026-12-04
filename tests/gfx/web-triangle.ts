// The triangle on a page (WP89 S7): examples/gfx/triangle.ts's draw, built
// for wasm32 with --host std/gpu/web.ts and run by tests/gfx/chromium.js,
// which reads the canvas back and checks it against the reference pixels the
// native run checks. The page cannot read a frame back in the middle of a
// call and a wasm-host module has no argv or console, so this draws one frame
// into a SIDE x SIDE canvas and answers a status the page reads.
import { GpuContext, GpuError, openGpu } from "nish/gpu/context"
import { GPU_BUFFER_INDEX, GPU_BUFFER_UNIFORM, GPU_BUFFER_VERTEX, createBuffer } from "nish/gpu/buffer"
import {
  GPU_VERTEX_F32X2,
  GPU_VERTEX_F32X3,
  RenderPipelineBuilder,
  createRenderPipeline,
  createShaderModule,
} from "nish/gpu/pipeline"
import { GPU_FILTER_NEAREST, createBindGroup, createSampler, createTexture } from "nish/gpu/texture"
import { GPU_INDEX_U16, beginFrame, createRenderTarget } from "nish/gpu/frame"

const SIDE: i32 = 32

const WGSL: string = `
struct Uniforms { scale: vec4<f32> }
@group(0) @binding(0) var<uniform> u: Uniforms;
@group(0) @binding(1) var tint: texture_2d<f32>;
@group(0) @binding(2) var tintSampler: sampler;

struct VertexOut {
  @builtin(position) position: vec4<f32>,
  @location(0) color: vec3<f32>,
}

@vertex
fn vs(@location(0) position: vec2<f32>, @location(1) color: vec3<f32>) -> VertexOut {
  var out: VertexOut;
  out.position = vec4<f32>(position * u.scale.xy, 0.0, 1.0);
  out.color = color;
  return out;
}

@fragment
fn fs(in: VertexOut) -> @location(0) vec4<f32> {
  let t = textureSample(tint, tintSampler, vec2<f32>(0.5, 0.5));
  return vec4<f32>(in.color * t.rgb, 1.0);
}
`

/**
 * Opens everything the triangle draws with on `gpu` and draws one frame into
 * the page's canvas.
 */
const draw = (gpu: GpuContext): Result<boolean, GpuError> => {
  using vertices = createBuffer(gpu, 60, GPU_BUFFER_VERTEX).orReturn()
  // x, y, then r, g, b: red bottom left, green bottom right, blue at the top.
  const corners: f32[] = [-0.8, -0.8, 1.0, 0.0, 0.0, 0.8, -0.8, 0.0, 1.0, 0.0, 0.0, 0.8, 0.0, 0.0, 1.0]
  vertices.writeF32(gpu, 0, corners).orReturn()
  using indices = createBuffer(gpu, 8, GPU_BUFFER_INDEX).orReturn()
  const order: u16[] = [0, 1, 2]
  indices.writeU16(gpu, 0, order).orReturn()
  using uniforms = createBuffer(gpu, 16, GPU_BUFFER_UNIFORM).orReturn()
  const scale: f32[] = [1.0, 1.0, 1.0, 1.0]
  uniforms.writeF32(gpu, 0, scale).orReturn()
  using tint = createTexture(gpu, 1, 1).orReturn()
  const white: u8[] = [255, 255, 255, 255]
  tint.write(gpu, white).orReturn()
  using sampler = createSampler(gpu, GPU_FILTER_NEAREST).orReturn()
  using shader = createShaderModule(gpu, WGSL).orReturn()
  const layout = new RenderPipelineBuilder("vs", "fs", 20)
  layout.attribute(GPU_VERTEX_F32X2, 0, 0)
  layout.attribute(GPU_VERTEX_F32X3, 8, 1)
  using pipeline = createRenderPipeline(gpu, shader, layout).orReturn()
  using group = createBindGroup(gpu, pipeline, 0).orReturn()
  group.bindBuffer(0, uniforms).orReturn()
  group.bindTexture(1, tint).orReturn()
  group.bindSampler(2, sampler).orReturn()
  using target = createRenderTarget(gpu).orReturn()
  {
    gpu.poll()
    {
      using pass = beginFrame(gpu, target, 0.0, 0.0, 0.0, 1.0).orReturn()
      pass.setPipeline(pipeline)
      pass.setBindGroup(0, group).orReturn()
      pass.setVertexBuffer(vertices)
      pass.setIndexBuffer(indices, GPU_INDEX_U16).orReturn()
      pass.drawIndexed(3, 1).orReturn()
    }
    gpu.endFrame().orReturn()
  }
  return Ok(true)
}

/** Opens the page's canvas and draws into it; the Ok is the status. */
const drawPage = (): Result<i32, GpuError> => {
  using gpu = openGpu("triangle", SIDE, SIDE, true).orReturn()
  if (gpu.lost()) {
    return Ok(77)
  }
  if (!gpu.ready()) {
    return Ok(1)
  }
  draw(gpu).orReturn()
  return Ok(0)
}

/**
 * Draws the triangle into the page's canvas.
 *
 * @returns 0 drawn, 77 with no adapter, 1 with no configured canvas, or 10
 * plus the kind of the error a call answered
 */
export const run = (): i32 => {
  const r = drawPage()
  if (r.isErr()) {
    const kind = r.error.kind
    if (kind < 0 || kind > 100) {
      return 9
    }
    return 10 + kind
  }
  return r.unwrapOr(2)
}
