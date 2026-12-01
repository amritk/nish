// An instanced draw through std/gpu: a perInstance() pipeline reads one
// record a quad (its centre and colour) from a vertex buffer, the corners come
// from vertex_index, and drawFrom(6, 2, 0, 2) draws records 2 and 3 of four.
// It reads the frame back and prints the colour at each quad's centre, which
// tests/gfx.js checks: the two quads before firstInstance stay black. It
// answers 77 when no GPU adapter answers.
import { GpuContext, GpuError, openOffscreenGpu } from "nish/gpu/context"
import { GPU_BUFFER_VERTEX, createBuffer } from "nish/gpu/buffer"
import {
  GPU_VERTEX_F32X2,
  GPU_VERTEX_F32X3,
  RenderPipelineBuilder,
  createRenderPipeline,
  createShaderModule,
} from "nish/gpu/pipeline"
import { beginFrame, createRenderTarget } from "nish/gpu/frame"

const SIDE: number = 32
// The bytes of one SIDE x SIDE RGBA frame.
const FRAME_BYTES: number = 4096

const WGSL: string = `
struct VertexOut {
  @builtin(position) position: vec4<f32>,
  @location(0) color: vec3<f32>,
}

@vertex
fn vs(@builtin(vertex_index) vi: u32, @location(0) centre: vec2<f32>, @location(1) color: vec3<f32>) -> VertexOut {
  var corners = array<vec2<f32>, 6>(
    vec2<f32>(-0.3, -0.3), vec2<f32>(0.3, -0.3), vec2<f32>(0.3, 0.3),
    vec2<f32>(-0.3, -0.3), vec2<f32>(0.3, 0.3), vec2<f32>(-0.3, 0.3),
  );
  var out: VertexOut;
  out.position = vec4<f32>(centre + corners[vi % 6u], 0.0, 1.0);
  out.color = color;
  return out;
}

@fragment
fn fs(in: VertexOut) -> @location(0) vec4<f32> {
  return vec4<f32>(in.color, 1.0);
}
`

/** The RGBA bytes of pixel (x, y) of a SIDE x SIDE frame. */
const pixel = (pixels: u8[], x: number, y: number): string => {
  const at = (y * SIDE + x) * 4
  if (at < 0 || at + 3 >= pixels.length) {
    return "outside"
  }
  return `${pixels[at]},${pixels[at + 1]},${pixels[at + 2]},${pixels[at + 3]}`
}

/** Draws records 2 and 3 of four instanced quads offscreen and reads the frame into `pixels`. */
const draw = (gpu: GpuContext, pixels: u8[]): Result<boolean, GpuError> => {
  using instances = createBuffer(gpu, 80, GPU_BUFFER_VERTEX).orReturn()
  // x, y, then r, g, b: red top left, green top right, blue bottom left, white bottom right.
  const records: f32[] = [
    -0.5, 0.5, 1.0, 0.0, 0.0, 0.5, 0.5, 0.0, 1.0, 0.0, -0.5, -0.5, 0.0, 0.0, 1.0, 0.5, -0.5, 1.0, 1.0, 1.0,
  ]
  instances.writeF32(gpu, 0, records).orReturn()
  using shader = createShaderModule(gpu, WGSL).orReturn()
  const layout = new RenderPipelineBuilder("vs", "fs", 20)
  layout.attribute(GPU_VERTEX_F32X2, 0, 0)
  layout.attribute(GPU_VERTEX_F32X3, 8, 1)
  layout.perInstance()
  using pipeline = createRenderPipeline(gpu, shader, layout).orReturn()
  using target = createRenderTarget(gpu).orReturn()
  gpu.poll()
  {
    using pass = beginFrame(gpu, target, 0.0, 0.0, 0.0, 1.0).orReturn()
    pass.setPipeline(pipeline)
    pass.setVertexBuffer(instances)
    pass.drawFrom(6, 2, 0, 2).orReturn()
  }
  gpu.endFrame().orReturn()
  if (target.readable()) {
    target.read(pixels).orReturn()
  }
  return Ok(true)
}

/** Opens an offscreen context, draws and prints each quad's centre; the exit status is its Ok. */
const run = (): Result<number, GpuError> => {
  using gpu = openOffscreenGpu(SIDE, SIDE).orReturn()
  if (gpu.lost()) {
    const e = gpu.nextError()
    console.log(`no adapter: ${e !== null ? e.message : "none answered"}`)
    return Ok(77)
  }
  const pixels = new Array<u8>(FRAME_BYTES)
  draw(gpu, pixels).orReturn()
  console.log(`instance 0 ${pixel(pixels, 8, 8)}`)
  console.log(`instance 1 ${pixel(pixels, 24, 8)}`)
  console.log(`instance 2 ${pixel(pixels, 8, 24)}`)
  console.log(`instance 3 ${pixel(pixels, 24, 24)}`)
  return Ok(0)
}

export const main = (): number => {
  const r = run()
  if (r.isErr()) {
    const e = r.error
    console.error(`instanced: gpu error ${e.kind}: ${e.message}`)
    return 1
  }
  return r.unwrapOr(1)
}
