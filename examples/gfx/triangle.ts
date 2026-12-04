// The triangle (WP89 S5): std/gpu's handle classes draw an indexed triangle
// whose corners are red, green and blue. Every handle is opened with `using`
// after the GpuContext it borrows, so each closes before the device does. The
// uniform buffer and the 1x1 texture are there so that every std/gpu handle is
// opened and drawn with: the uniform scales positions by 1 and the texture
// tints by white, so the pixels are the vertex colours alone.
// With --offscreen it draws once into a target with no window, reads it back
// and checks it against reference pixels, which is what tests/gfx.js runs.
//   NISH_GFX_PREFIX=build/gfx/linux-x86_64 nish examples/gfx/triangle.ts --link build/triangle
//   ./build/triangle --offscreen
// It answers 77 when no GPU adapter answers, as tests/gfx/triangle.c does.
// smoke: skip links SDL3 and wgpu-native, which the examples job does not install; tests/gfx.js runs it
import { GpuContext, GpuError, openGpu, openOffscreenGpu } from "nish/gpu/context"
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

const SIDE: number = 32
// The bytes of one SIDE x SIDE RGBA frame.
const FRAME_BYTES: number = 4096
const FRAMES: number = 120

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

/** The RGBA bytes of pixel (x, y) of a SIDE x SIDE frame. */
const pixel = (pixels: u8[], x: number, y: number): string => {
  const at = (y * SIDE + x) * 4
  if (at < 0 || at + 3 >= pixels.length) {
    return "outside"
  }
  return `${pixels[at]},${pixels[at + 1]},${pixels[at + 2]},${pixels[at + 3]}`
}

/** Channel `c` (0 red to 3 alpha) of pixel (x, y) of a SIDE x SIDE frame, or -1 outside it. */
const channel = (pixels: u8[], x: number, y: number, c: number): number => {
  if (x < 0 || x >= SIDE || y < 0 || y >= SIDE || c < 0 || c > 3) {
    return -1
  }
  const at = (y * SIDE + x) * 4 + c
  if (at < 0 || at >= pixels.length) {
    return -1
  }
  return toI32(pixels[at])
}

/** Whether channel `lead` of pixel (x, y) is above both of its other colour channels. */
const leads = (pixels: u8[], x: number, y: number, lead: number): boolean => {
  const v = channel(pixels, x, y, lead)
  for (let c = 0; c < 3; c++) {
    if (c !== lead && channel(pixels, x, y, c) >= v) {
      return false
    }
  }
  return true
}

/** Whether every colour channel of pixel (x, y) is within 12 of `want`. */
const near = (pixels: u8[], x: number, y: number, want: number): boolean => {
  for (let c = 0; c < 3; c++) {
    const v = channel(pixels, x, y, c)
    if (v < want - 12 || v > want + 12) {
      return false
    }
  }
  return true
}

/**
 * Checks a frame against the reference pixels: black outside the triangle,
 * each corner's colour leading near that corner, and an even mix at the
 * centroid.
 */
const check = (pixels: u8[]): boolean => {
  if (pixel(pixels, 0, 0) !== "0,0,0,255" || pixel(pixels, 31, 0) !== "0,0,0,255") {
    return false
  }
  return (
    leads(pixels, 6, 27, 0) && leads(pixels, 25, 27, 1) && leads(pixels, 16, 6, 2) && near(pixels, 16, 20, 85)
  )
}

/**
 * Opens everything the triangle draws with on `gpu` and draws `frames` frames;
 * offscreen, it reads the last back into `pixels`.
 */
const draw = (gpu: GpuContext, frames: number, pixels: u8[]): Result<boolean, GpuError> => {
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
  for (let frame = 0; frame < frames; frame++) {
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
  if (target.readable()) {
    target.read(pixels).orReturn()
  }
  return Ok(true)
}

/** Opens the context, draws, and checks the frame offscreen; the exit status is its Ok. */
const run = (offscreen: boolean): Result<number, GpuError> => {
  using gpu = (offscreen ? openOffscreenGpu(SIDE, SIDE) : openGpu("triangle", 512, 512, true)).orReturn()
  if (gpu.lost()) {
    const e = gpu.nextError()
    console.log(`no adapter: ${e !== null ? e.message : "none answered"}`)
    return Ok(77)
  }
  if (!gpu.ready()) {
    console.error("triangle: the window's surface was not configured (try --offscreen)")
    return Ok(1)
  }
  const pixels = new Array<u8>(FRAME_BYTES)
  draw(gpu, offscreen ? 1 : FRAMES, pixels).orReturn()
  if (!offscreen) {
    console.log(`presented ${FRAMES} frames`)
    return Ok(0)
  }
  console.log(`corner ${pixel(pixels, 0, 0)}`)
  console.log(`red ${pixel(pixels, 6, 27)}, green ${pixel(pixels, 25, 27)}, blue ${pixel(pixels, 16, 6)}`)
  console.log(`centroid ${pixel(pixels, 16, 20)}`)
  const ok = check(pixels)
  console.log(ok ? "matches the reference pixels" : "does not match the reference pixels")
  return Ok(ok ? 0 : 1)
}

export const main = (): number => {
  const args = process.argv
  const r = run(args.length > 1 && args[1] === "--offscreen")
  if (r.isErr()) {
    const e = r.error
    console.error(`triangle: gpu error ${e.kind}: ${e.message}`)
    return 1
  }
  return r.unwrapOr(1)
}
