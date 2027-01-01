// tests/gfx.js runs this offscreen: every Err std/gpu answers before the
// device sees a call, and one the device queues, each printed as one line,
// "<case>: <kind> <message>" for an Err and "<case>: ok" for an Ok. A guard
// removed from std/gpu turns its line into "ok", or into a panic or the
// device's own error, and the check that pins that line fails. It answers 77
// when no adapter answers, as tests/gfx/triangle.c does.
import { GpuContext, GpuError, openGpu, openOffscreenGpu } from "nish/gpu/context"
import {
  GPU_BUFFER_INDEX,
  GPU_BUFFER_MAX,
  GPU_BUFFER_STORAGE,
  GPU_BUFFER_UNIFORM,
  GPU_BUFFER_VERTEX,
  createBuffer,
  takeRead,
} from "nish/gpu/buffer"
import {
  ComputePipeline,
  GPU_VERTEX_F32X2,
  RenderPipeline,
  RenderPipelineBuilder,
  ShaderModule,
  createComputePipeline,
  createRenderPipeline,
  createShaderModule,
} from "nish/gpu/pipeline"
import { GPU_FILTER_NEAREST, GPU_TEXTURE_MAX, createBindGroup, createAlphaTexture, createComputeBindGroup, createSampler, createTexture } from "nish/gpu/texture"
import { GPU_MAX_WORKGROUPS, beginCompute, beginFrame, createRenderTarget } from "nish/gpu/frame"

const WGSL: string = `
@group(0) @binding(0) var<uniform> u: vec4<f32>;
@vertex
fn vs(@location(0) p: vec2<f32>) -> @builtin(position) vec4<f32> {
  return vec4<f32>(p * u.xy, 0.0, 1.0);
}
@fragment
fn fs() -> @location(0) vec4<f32> {
  return vec4<f32>(1.0, 1.0, 1.0, 1.0);
}
`

/** Prints `name`'s line: the Err's kind and message, or "ok". */
const say = (name: string, e: GpuError | null): void => {
  if (e === null) {
    console.log(`${name}: ok`)
  } else {
    console.log(`${name}: ${e.kind} ${e.message}`)
  }
}

/** The Err of a call that answers `Result<boolean, GpuError>`, or null for an Ok. */
const errOf = (r: Result<boolean, GpuError>): GpuError | null => {
  if (r.isErr()) {
    return r.error
  }
  return null
}

/** Opens a window's context and closes it: the factory's Err, or Ok. */
const tryGpu = (title: string, width: i32, height: i32): Result<boolean, GpuError> => {
  using gpu = openGpu(title, width, height, false).orReturn()
  return Ok(gpu.windowed)
}

/** Opens an offscreen context and closes it: the factory's Err, or Ok. */
const tryOffscreen = (width: i32, height: i32): Result<boolean, GpuError> => {
  using gpu = openOffscreenGpu(width, height).orReturn()
  return Ok(!gpu.windowed)
}

/** Opens a buffer and closes it: the factory's Err, or Ok. */
const tryBuffer = (gpu: GpuContext, size: i32, usage: i32): Result<boolean, GpuError> => {
  using b = createBuffer(gpu, size, usage).orReturn()
  return Ok(b.ready())
}

/** Compiles a module and closes it: the factory's Err, or Ok. */
const tryShader = (gpu: GpuContext, wgsl: string): Result<boolean, GpuError> => {
  using shader = createShaderModule(gpu, wgsl).orReturn()
  return Ok(shader.ready())
}

/** Builds a pipeline and closes it: the factory's Err, or Ok. */
const tryPipeline = (gpu: GpuContext, shader: ShaderModule, b: RenderPipelineBuilder): Result<boolean, GpuError> => {
  using pipeline = createRenderPipeline(gpu, shader, b).orReturn()
  return Ok(pipeline.ready())
}

/** Opens a texture and closes it: the factory's Err, or Ok. */
const tryTexture = (gpu: GpuContext, width: i32, height: i32): Result<boolean, GpuError> => {
  using t = createTexture(gpu, width, height).orReturn()
  return Ok(t.ready())
}

/** Opens a sampler and closes it: the factory's Err, or Ok. */
const trySampler = (gpu: GpuContext, filter: i32): Result<boolean, GpuError> => {
  using s = createSampler(gpu, filter).orReturn()
  return Ok(s.ready())
}

/** Opens a bind group and closes it: the factory's Err, or Ok. */
const tryBindGroup = (gpu: GpuContext, pipeline: RenderPipeline, index: i32): Result<boolean, GpuError> => {
  using g = createBindGroup(gpu, pipeline, index).orReturn()
  return Ok(g.ready())
}

/** Builds a compute pipeline and closes it: the factory's Err, or Ok. */
const tryComputePipeline = (gpu: GpuContext, shader: ShaderModule, entry: string): Result<boolean, GpuError> => {
  using pipeline = createComputePipeline(gpu, shader, entry).orReturn()
  return Ok(pipeline.ready())
}

/** Opens a compute bind group and closes it: the factory's Err, or Ok. */
const tryComputeBindGroup = (gpu: GpuContext, pipeline: ComputePipeline, index: i32): Result<boolean, GpuError> => {
  using g = createComputeBindGroup(gpu, pipeline, index).orReturn()
  return Ok(g.ready())
}

/** Prints each Err a context's factories and `resize` answer. */
const contexts = (gpu: GpuContext): void => {
  say("openGpu width 0", errOf(tryGpu("errors", 0, 8)))
  say("openGpu NUL title", errOf(tryGpu("a\u0000b", 8, 8)))
  say("openOffscreenGpu height 0", errOf(tryOffscreen(8, 0)))
  say("resize width 0", errOf(gpu.resize(0, 8)))
  say("resize 8x8", errOf(gpu.resize(8, 8)))
}

/** Prints each Err `createBuffer` and a buffer's writes answer. */
const buffers = (gpu: GpuContext): Result<boolean, GpuError> => {
  say("createBuffer size 0", errOf(tryBuffer(gpu, 0, GPU_BUFFER_VERTEX)))
  say("createBuffer size GPU_BUFFER_MAX + 1", errOf(tryBuffer(gpu, GPU_BUFFER_MAX + 1, GPU_BUFFER_VERTEX)))
  say("createBuffer usage 0", errOf(tryBuffer(gpu, 16, 0)))
  say("createBuffer usage 0x100", errOf(tryBuffer(gpu, 16, 0x100)))
  using b = createBuffer(gpu, 16, GPU_BUFFER_VERTEX | GPU_BUFFER_INDEX).orReturn()
  const four: f32[] = [1.0, 2.0, 3.0, 4.0]
  say("writeF32 offset -4", errOf(b.writeF32(gpu, -4, four)))
  say("writeF32 offset 2", errOf(b.writeF32(gpu, 2, four)))
  say("writeF32 16 bytes at 0", errOf(b.writeF32(gpu, 0, four)))
  say("writeF32 16 bytes at 4", errOf(b.writeF32(gpu, 4, four)))
  const none: f32[] = []
  say("writeF32 at 20", errOf(b.writeF32(gpu, 20, none)))
  const words: u32[] = [1, 2, 3]
  say("writeU32 12 bytes at 8", errOf(b.writeU32(gpu, 8, words)))
  const halves: u16[] = [1, 2, 3]
  say("writeU16 3 at 8", errOf(b.writeU16(gpu, 8, halves)))
  say("writeU16 3 at 12", errOf(b.writeU16(gpu, 12, halves)))
  return Ok(true)
}

/** A builder with one attribute that `createRenderPipeline` takes. */
const layout = (): RenderPipelineBuilder => {
  const b = new RenderPipelineBuilder("vs", "fs", 8)
  b.attribute(GPU_VERTEX_F32X2, 0, 0)
  return b
}

/** Prints each Err `createShaderModule` and `createRenderPipeline` answer. */
const pipelines = (gpu: GpuContext): Result<boolean, GpuError> => {
  say("createShaderModule NUL", errOf(tryShader(gpu, "fn a() {}\u0000")))
  using shader = createShaderModule(gpu, WGSL).orReturn()
  const noEntry = layout()
  noEntry.vertexEntry = ""
  say("pipeline empty entry", errOf(tryPipeline(gpu, shader, noEntry)))
  const odd = layout()
  odd.stride = 6
  say("pipeline stride 6", errOf(tryPipeline(gpu, shader, odd)))
  const long = layout()
  long.stride = 2052
  say("pipeline stride 2052", errOf(tryPipeline(gpu, shader, long)))
  const strip = layout()
  strip.topology = 3
  say("pipeline topology 3", errOf(tryPipeline(gpu, shader, strip)))
  const blend = layout()
  blend.blend = 2
  say("pipeline blend 2", errOf(tryPipeline(gpu, shader, blend)))
  const step = layout()
  step.step = 3
  say("pipeline step 3", errOf(tryPipeline(gpu, shader, step)))
  const many = new RenderPipelineBuilder("vs", "fs", 8)
  for (let i = 0; i < 17; i++) {
    many.attribute(GPU_VERTEX_F32X2, 0, i % 16)
  }
  say("pipeline 17 attributes", errOf(tryPipeline(gpu, shader, many)))
  const format = new RenderPipelineBuilder("vs", "fs", 8)
  format.attribute(0, 0, 0)
  say("pipeline format 0", errOf(tryPipeline(gpu, shader, format)))
  const outside = new RenderPipelineBuilder("vs", "fs", 8)
  outside.attribute(GPU_VERTEX_F32X2, 4, 0)
  say("pipeline f32x2 at 4 of 8", errOf(tryPipeline(gpu, shader, outside)))
  const location = new RenderPipelineBuilder("vs", "fs", 8)
  location.attribute(GPU_VERTEX_F32X2, 0, 16)
  say("pipeline location 16", errOf(tryPipeline(gpu, shader, location)))
  return Ok(true)
}

/** Prints each Err the texture, sampler and bind group factories and binds answer. */
const bindings = (gpu: GpuContext): Result<boolean, GpuError> => {
  say("createTexture width 0", errOf(tryTexture(gpu, 0, 1)))
  say("createTexture height GPU_TEXTURE_MAX + 1", errOf(tryTexture(gpu, 1, GPU_TEXTURE_MAX + 1)))
  using tex = createTexture(gpu, 2, 2).orReturn()
  const short: u8[] = [1, 2, 3, 4]
  say("texture write 4 bytes of 16", errOf(tex.write(gpu, short)))
  const two: u8[] = [1, 2, 3, 4, 5, 6, 7, 8]
  say("texture part past the right", errOf(tex.writePart(gpu, 1, 0, 2, 1, two, 0, 8)))
  say("texture part past the bottom", errOf(tex.writePart(gpu, 0, 1, 1, 2, two, 0, 4)))
  say("texture part at -1", errOf(tex.writePart(gpu, -1, 0, 1, 1, two, 0, 4)))
  say("texture part at 2147483647", errOf(tex.writePart(gpu, 0, 2147483647, 1, 1, two, 0, 4)))
  say("texture part of no rows", errOf(tex.writePart(gpu, 0, 0, 1, 0, two, 0, 4)))
  say("texture part with overlapping rows", errOf(tex.writePart(gpu, 0, 0, 2, 1, two, 0, 7)))
  say("texture part past its bytes", errOf(tex.writePart(gpu, 0, 0, 1, 2, two, 1, 4)))
  say("texture part from -1", errOf(tex.writePart(gpu, 0, 0, 1, 1, two, -1, 4)))
  tex.writePart(gpu, 1, 0, 1, 2, two, 0, 4).orReturn()
  using alpha = createAlphaTexture(gpu, 2, 2).orReturn()
  say("alpha texture write 8 bytes of 4", errOf(alpha.write(gpu, two)))
  alpha.write(gpu, short).orReturn()
  say("createSampler filter 2", errOf(trySampler(gpu, 2)))
  using sampler = createSampler(gpu, GPU_FILTER_NEAREST).orReturn()
  using shader = createShaderModule(gpu, WGSL).orReturn()
  using pipeline = createRenderPipeline(gpu, shader, layout()).orReturn()
  say("createBindGroup index -1", errOf(tryBindGroup(gpu, pipeline, -1)))
  say("createBindGroup index 4", errOf(tryBindGroup(gpu, pipeline, 4)))
  using group = createBindGroup(gpu, pipeline, 0).orReturn()
  using uniforms = createBuffer(gpu, 16, GPU_BUFFER_UNIFORM).orReturn()
  say("bindBuffer -1", errOf(group.bindBuffer(-1, uniforms)))
  say("bindTexture -1", errOf(group.bindTexture(-1, tex)))
  say("bindSampler -1", errOf(group.bindSampler(-1, sampler)))
  let refused = 0
  for (let i = 0; i < 16; i++) {
    if (group.bindSampler(i, sampler).isErr()) {
      refused++
    }
  }
  console.log(`16 bindings refused: ${refused}`)
  say("bindSampler 15 again", errOf(group.bindSampler(15, sampler)))
  say("bindBuffer 17th", errOf(group.bindBuffer(16, uniforms)))
  say("bindTexture 17th", errOf(group.bindTexture(16, tex)))
  say("bindSampler 17th", errOf(group.bindSampler(16, sampler)))
  return Ok(true)
}

/** Prints each Err a frame's pass and an offscreen target answer, then a WGSL error's. */
const frames = (gpu: GpuContext): Result<boolean, GpuError> => {
  using shader = createShaderModule(gpu, WGSL).orReturn()
  using pipeline = createRenderPipeline(gpu, shader, layout()).orReturn()
  using group = createBindGroup(gpu, pipeline, 0).orReturn()
  using indices = createBuffer(gpu, 8, GPU_BUFFER_INDEX).orReturn()
  using target = createRenderTarget(gpu).orReturn()
  {
    using pass = beginFrame(gpu, target, 0.0, 0.0, 0.0, 1.0).orReturn()
    say("setIndexBuffer format 3", errOf(pass.setIndexBuffer(indices, 3)))
    say("setBindGroup 4", errOf(pass.setBindGroup(4, group)))
    say("setBindGroup -1", errOf(pass.setBindGroup(-1, group)))
    say("draw -1 vertices", errOf(pass.draw(-1, 1)))
    say("drawFrom -1 instances", errOf(pass.drawFrom(3, -1, 0, 0)))
    say("drawFrom first vertex -1", errOf(pass.drawFrom(3, 1, -1, 0)))
    say("drawFrom first instance -1", errOf(pass.drawFrom(3, 1, 0, -1)))
    say("drawIndexed -1 instances", errOf(pass.drawIndexed(3, -1)))
  }
  say("endFrame of a clean frame", errOf(gpu.endFrame()))
  const short = new Array<u8>(16)
  say("read 16 bytes of an 8x8 target", errOf(target.read(short)))
  const whole = new Array<u8>(256)
  say("read 256 bytes of an 8x8 target", errOf(target.read(whole)))
  // A WGSL error is the device's: the module opens, and the frame's end
  // reports it. Its message is wgpu-native's; its kind is what std/gpu pins.
  say("createShaderModule of bad WGSL", errOf(tryShader(gpu, "this is not WGSL")))
  const e = errOf(gpu.endFrame())
  console.log(`endFrame after bad WGSL: ${e !== null ? `${e.kind}` : "ok"}`)
  say("endFrame once drained", errOf(gpu.endFrame()))
  return Ok(true)
}

/** A compute entry point that writes one storage buffer. */
const COMPUTE_WGSL: string = `
@group(0) @binding(0) var<storage, read_write> out: array<f32>;
@compute @workgroup_size(1)
fn fill(@builtin(global_invocation_id) id: vec3<u32>) {
  out[id.x] = f32(id.x);
}
`

/** Prints each Err a compute pipeline, its bind group, a compute pass and a read answer. */
const computes = (gpu: GpuContext): Result<boolean, GpuError> => {
  using shader = createShaderModule(gpu, COMPUTE_WGSL).orReturn()
  say("compute pipeline empty entry", errOf(tryComputePipeline(gpu, shader, "")))
  say("compute pipeline NUL entry", errOf(tryComputePipeline(gpu, shader, "fi\u0000ll")))
  using pipeline = createComputePipeline(gpu, shader, "fill").orReturn()
  say("createComputeBindGroup index -1", errOf(tryComputeBindGroup(gpu, pipeline, -1)))
  say("createComputeBindGroup index 4", errOf(tryComputeBindGroup(gpu, pipeline, 4)))
  using out = createBuffer(gpu, 16, GPU_BUFFER_STORAGE).orReturn()
  using group = createComputeBindGroup(gpu, pipeline, 0).orReturn()
  say("compute bindBuffer -1", errOf(group.bindBuffer(-1, out)))
  say("compute bindBuffer 0", errOf(group.bindBuffer(0, out)))
  {
    using pass = beginCompute(gpu).orReturn()
    pass.setPipeline(pipeline)
    say("compute setBindGroup 4", errOf(pass.setBindGroup(4, group)))
    say("compute setBindGroup -1", errOf(pass.setBindGroup(-1, group)))
    say("compute setBindGroup 0", errOf(pass.setBindGroup(0, group)))
    say("dispatch -1 workgroups", errOf(pass.dispatch(-1, 1, 1)))
    say("dispatch GPU_MAX_WORKGROUPS + 1 high", errOf(pass.dispatch(1, GPU_MAX_WORKGROUPS + 1, 1)))
    say("dispatch 0 deep", errOf(pass.dispatch(1, 1, 0)))
    say("dispatch 4 workgroups", errOf(pass.dispatch(4, 1, 1)))
  }
  const none: f32[] = []
  say("readInto 0 floats", errOf(out.readInto(gpu, none, 0)))
  const four = new Array<f32>(4)
  say("readInto offset -4", errOf(out.readInto(gpu, four, -4)))
  say("readInto offset 2", errOf(out.readInto(gpu, four, 2)))
  say("readInto 4 floats at 4", errOf(out.readInto(gpu, four, 4)))
  say("readInto 4 floats at 0", errOf(out.readInto(gpu, four, 0)))
  console.log(`read back: ${four.map((v) => `${v}`).join(" ")}`)
  using vertices = createBuffer(gpu, 16, GPU_BUFFER_VERTEX).orReturn()
  say("readInto of a vertex buffer", errOf(vertices.readInto(gpu, four, 0)))
  say("takeRead 0 floats", errOf(takeRead(none)))
  say("takeRead 4 floats", errOf(takeRead(four)))
  return Ok(true)
}

/** A windowed context's target has nothing to read back, with or without a display. */
const windowed = (): Result<boolean, GpuError> => {
  using gpu = openGpu("errors", 8, 8, false).orReturn()
  using target = createRenderTarget(gpu).orReturn()
  const pixels = new Array<u8>(256)
  say("read of a windowed target", errOf(target.read(pixels)))
  return Ok(true)
}

const run = (): Result<number, GpuError> => {
  using gpu = openOffscreenGpu(8, 8).orReturn()
  if (gpu.lost()) {
    const e = gpu.nextError()
    console.log(`no adapter: ${e !== null ? e.message : "none answered"}`)
    return Ok(77)
  }
  contexts(gpu)
  buffers(gpu).orReturn()
  pipelines(gpu).orReturn()
  bindings(gpu).orReturn()
  frames(gpu).orReturn()
  computes(gpu).orReturn()
  windowed().orReturn()
  return Ok(0)
}

export const main = (): number => {
  const r = run()
  if (r.isErr()) {
    const e = r.error
    console.log(`errors: unexpected gpu error ${e.kind}: ${e.message}`)
    return 1
  }
  return r.unwrapOr(1)
}
