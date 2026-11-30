# Drawing with the GPU

`nish/gpu` draws with the machine's GPU through
[WebGPU](https://www.w3.org/TR/webgpu/): into a window, or offscreen into a
texture the program reads back. It is a set of
[handle classes](../../reference/language/declarations.md#a-handle-class-a-class-that-owns-a-cptr),
each opened with `using`, so everything a program opens on the GPU is closed
when its block ends, in the reverse of the order it was opened.

| You need | Reach for |
| --- | --- |
| a window and a GPU, or a GPU with no window | [`openGpu`, `openOffscreenGpu`](#opening-a-gpu) |
| vertices, indices or uniforms on the GPU | [`createBuffer`](#buffers) |
| a shader and what it draws with | [`createShaderModule`, `createRenderPipeline`](#shaders-and-pipelines) |
| an image, a sampler, and what the shader reads | [`createTexture`, `createSampler`, `createBindGroup`](#textures-samplers-and-bind-groups) |
| one frame's draws | [`createRenderTarget`, `beginFrame`, `endFrame`](#frames) |
| what went wrong | [`GpuError`](#errors-and-a-lost-device) |

Its modules are `nish/gpu/context`, `nish/gpu/buffer`, `nish/gpu/pipeline`,
`nish/gpu/texture` and `nish/gpu/frame`. `examples/gfx/triangle.ts` is a whole
program that uses every one of them.

## Linking a program that draws

The GPU is reached through two libraries that are not part of Nish:
[wgpu-native](https://github.com/gfx-rs/wgpu-native) for WebGPU and
[SDL3](https://libsdl.org/) for the window. `scripts/fetch-gfx.sh` downloads
pinned builds of both into `build/gfx/<platform>/`; set `NISH_GFX_PREFIX` to
link against an install made another way. A program that imports `nish/gpu`
links both, statically; one that does not carries none of them.

```bash
bash scripts/fetch-gfx.sh
NISH_GFX_PREFIX=build/gfx/linux-x86_64 nish examples/gfx/triangle.ts --link build/triangle
```

Only native builds draw: a `wasm`, `wasm-host` or `wasi` build of a program
that imports `nish/gpu` is refused.

## Opening a GPU

`openGpu(title, width, height, vsync)` opens a window and the GPU that draws
into it. `openOffscreenGpu(width, height)` opens a GPU with no window, to draw
into a texture the program reads back: a test, a renderer on a server, a
thumbnail. Both answer a `Result` that is an `Err` only for a side below 1 or a
NUL byte in the title.

A machine can still have no GPU, or a window that did not open. Ask the
context: `lost()` is true when no device opened, and `ready()` is true when a
frame can be drawn. `nextError()` says why a device did not open.

The `GpuContext` owns the window, the WebGPU instance, the adapter, the device
and the window's surface. Everything else is opened on a context and borrows
it, so open the context first, with `using`, and everything else after it in
the same block or an inner one: then each closes before the device does.

<!-- nish:ok -->
```ts
import { GpuError, openOffscreenGpu } from "nish/gpu/context";

const describe = (): Result<string, GpuError> => {
  using gpu = openOffscreenGpu(64, 64).orReturn();
  if (gpu.lost()) {
    const e = gpu.nextError();
    return Ok(e !== null ? `no GPU: ${e.message}` : "no GPU");
  }
  return Ok(`a ${gpu.width} x ${gpu.height} GPU, ready: ${gpu.ready()}`);
};

export const main = (): i32 => {
  const r = describe();
  if (r.isErr()) {
    console.error(r.error.message);
    return 1;
  }
  console.log(r.unwrapOr(""));
  return 0;
};
```

A windowed program calls `gpu.poll()` once a frame, or its window stops
answering the desktop, and `gpu.resize(width, height)` when the window's size
changes.

## Buffers

`createBuffer(gpu, size, usage)` opens `size` bytes on the GPU for
`GPU_BUFFER_VERTEX`, `GPU_BUFFER_INDEX` or `GPU_BUFFER_UNIFORM`. `writeF32`,
`writeU16` and `writeU32` copy an array into it at a byte offset, and answer an
`Err` for a write that would run past its end. What is written is the whole
array, never a length given beside it; `writeU16` pads an odd count of u16s
to a multiple of 4 bytes, as WebGPU's writes ask.

## Shaders and pipelines

`createShaderModule(gpu, wgsl)` compiles a
[WGSL](https://www.w3.org/TR/WGSL/) module. A mistake in the WGSL is the
device's to report: the module's `ready()` is false, and `endFrame` or
`nextError` answers the device's message.

A `RenderPipelineBuilder` describes what a pipeline draws with: the vertex and
fragment entry points, the bytes from one vertex to the next, and each vertex
attribute's format, offset and `@location`. `topology` and `blend` default to
triangles and no blend. `createRenderPipeline(gpu, shader, builder)` checks the
whole description before the device sees it, so a stride that is not a
multiple of 4 or an attribute that runs past its vertex answers an `Err`.

## Textures, samplers and bind groups

`createTexture(gpu, width, height)` opens an RGBA image, one byte a channel,
and its `write(gpu, pixels)` fills it; a write of any length but
`width * height * 4` bytes is an `Err`. `createSampler(gpu, filter)` opens a
sampler that reads it, `GPU_FILTER_NEAREST` or `GPU_FILTER_LINEAR`.

A shader reads buffers, textures and samplers through a bind group:
`createBindGroup(gpu, pipeline, index)` opens group `index` of the pipeline's
layout, and `bindBuffer`, `bindTexture` and `bindSampler` give each
`@binding` its resource. A pass sets the group with `setBindGroup`; a binding
changed after that takes effect at the next set.

## Frames

`createRenderTarget(gpu)` opens what frames draw into: the window, or
offscreen a texture of the context's size. A frame is a `RenderPass` from
`beginFrame(gpu, target, r, g, b, a)`, which clears the target to that colour.
Set the pipeline, the bind groups and the buffers, draw, and let the pass
close: closing it submits the frame. Then `gpu.endFrame()` presents it.

<!-- nish:ok -->
```ts
import { GpuContext, GpuError, openOffscreenGpu } from "nish/gpu/context";
import { GPU_BUFFER_VERTEX, createBuffer } from "nish/gpu/buffer";
import {
  GPU_VERTEX_F32X2,
  RenderPipelineBuilder,
  createRenderPipeline,
  createShaderModule,
} from "nish/gpu/pipeline";
import { beginFrame, createRenderTarget } from "nish/gpu/frame";

const WGSL: string = `
@vertex
fn vs(@location(0) p: vec2<f32>) -> @builtin(position) vec4<f32> {
  return vec4<f32>(p, 0.0, 1.0);
}

@fragment
fn fs() -> @location(0) vec4<f32> {
  return vec4<f32>(1.0, 0.5, 0.0, 1.0);
}
`;

// Draws an orange triangle on black and reads the frame into `pixels`.
const draw = (gpu: GpuContext, pixels: u8[]): Result<boolean, GpuError> => {
  using vertices = createBuffer(gpu, 24, GPU_BUFFER_VERTEX).orReturn();
  const corners: f32[] = [-0.5, -0.5, 0.5, -0.5, 0.0, 0.5];
  vertices.writeF32(gpu, 0, corners).orReturn();
  using shader = createShaderModule(gpu, WGSL).orReturn();
  const layout = new RenderPipelineBuilder("vs", "fs", 8);
  layout.attribute(GPU_VERTEX_F32X2, 0, 0);
  using pipeline = createRenderPipeline(gpu, shader, layout).orReturn();
  using target = createRenderTarget(gpu).orReturn();
  {
    using pass = beginFrame(gpu, target, 0.0, 0.0, 0.0, 1.0).orReturn();
    pass.setPipeline(pipeline);
    pass.setVertexBuffer(vertices);
    pass.draw(3, 1).orReturn();
  }
  gpu.endFrame().orReturn();
  return target.read(pixels);
};

const run = (): Result<string, GpuError> => {
  using gpu = openOffscreenGpu(16, 16).orReturn();
  if (gpu.lost()) {
    return Ok("no GPU");
  }
  // 16 x 16 pixels of 4 bytes each.
  const pixels = new Array<u8>(1024);
  draw(gpu, pixels).orReturn();
  // Row 8, column 8: inside the triangle.
  const at = (8 * 16 + 8) * 4;
  return Ok(at + 2 < pixels.length ? `${pixels[at]},${pixels[at + 1]},${pixels[at + 2]}` : "");
};

export const main = (): i32 => {
  const r = run();
  if (r.isErr()) {
    console.error(r.error.message);
    return 1;
  }
  console.log(r.unwrapOr(""));
  return 0;
};
```

Windowed, the surface may have no texture for a frame, while the window is
being resized or is minimised. That frame's pass is not `ready()`, its draws do
nothing, and the frame is skipped rather than failing.

## Errors and a lost device

Every factory answers `Result<X, GpuError>`. A `GpuError` has a `kind` — one
of `GPU_ERROR_VALIDATION`, `GPU_ERROR_OUT_OF_MEMORY`, `GPU_ERROR_INTERNAL`,
`GPU_ERROR_DEVICE_LOST` and `GPU_ERROR_USAGE` — and a `message`.
`GPU_ERROR_USAGE` is `nish/gpu` refusing a call before the GPU saw it: a
negative size, a texture side above `GPU_TEXTURE_MAX`, a binding past the
16th. The others are the device's, queued as it works and answered by
`endFrame`, which drains every error the frame queued and answers the first.

A device can be lost — a driver reset, a GPU removed. Then `endFrame` answers
`GPU_ERROR_DEVICE_LOST`, every factory refuses, and nothing opened on that
device draws again: close the context and everything opened on it, and open a
new one.

`nish/gpu` does not stop a handle from outliving the context it was opened on
— a function can return a buffer opened on a context it then closes — so open
each one with `using` in the context's block, as the examples do.
