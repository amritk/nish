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

A Windows build draws with Direct3D 12. On Linux, fetch the Windows libraries
and link for `x86_64-w64-windows-gnu`:

```bash
sh scripts/fetch-gfx.sh --target x86_64-w64-windows-gnu
nish examples/gfx/triangle.ts --link triangle.exe --target x86_64-w64-windows-gnu
```

[Cross-compiling](cross-compiling.md#a-program-that-draws) has the compilers
the fetch needs and the rest.
A `--target wasm32` build draws too, in a web page, over the browser's own
WebGPU: see [In the browser](#in-the-browser). A `wasi` build of a program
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
`GPU_BUFFER_VERTEX`, `GPU_BUFFER_INDEX`, `GPU_BUFFER_UNIFORM` or
`GPU_BUFFER_STORAGE` (what a compute shader reads and writes). `writeF32`,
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

A pipeline reads its buffer one record a vertex. Call `perInstance()` on the
builder to read one record an instance instead, and draw with
`pass.drawFrom(vertices, instances, firstVertex, firstInstance)`: each
instance reads the record at its own index, starting from `firstInstance`, and
the shader takes a vertex's corner from `@builtin(vertex_index)`. That draws
many quads from one buffer in one call, which is what `nish/gfx`'s
`SpriteBatch` does. A negative count or first index answers an `Err`, and
`draw(vertices, instances)` is `drawFrom` from 0.

## Textures, samplers and bind groups

`createTexture(gpu, width, height)` opens an RGBA image, one byte a channel,
and its `write(gpu, pixels)` fills it; a write of any length but
`width * height * 4` bytes is an `Err`. `createAlphaTexture(gpu, width, height)`
opens one of a single byte a pixel, for a mask or glyphs, which a shader reads as
red. `writePart(gpu, x, y, width, height, pixels, at, row)` fills a rectangle of
either kind: the first pixel is at `pixels[at]` and each row starts `row` bytes
after the one above it, so one changed corner of a large picture is sent alone.

`createSampler(gpu, filter)` opens a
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

A game on `runApp` need not open its own frames to draw WGSL: `nish/gfx/pass`
draws its shaders into the scene and after it, with every pipeline made
before the first frame ([Your own shaders](gfx-games.md#your-own-shaders)).

## Compute

A compute shader runs over storage buffers with no frame and no surface.
`createComputePipeline(gpu, shader, entry)` builds one from a WGSL
`@compute` entry point, `createComputeBindGroup(gpu, pipeline, index)` opens
that pipeline's group `index` (0 to 3) and `bindBuffer(binding, buffer)`
binds a buffer into it. `beginCompute(gpu)` opens a pass: set the pipeline
and its groups, then `dispatch(x, y, z)` runs that many workgroups, at most
`GPU_MAX_WORKGROUPS` (65535) on each axis. The pass submits when its `using`
block ends.

`buffer.readInto(gpu, dst, offset)` copies `dst.length` floats of the buffer,
from byte `offset`, into the `f32[]` `dst` once the work submitted so
far is done. A read of no floats, at an offset off a multiple of 4 or past
the buffer's end answers a `GPU_ERROR_USAGE` `Err` and leaves `dst` as it
was.

```ts
using x = createBuffer(gpu, n * 4, GPU_BUFFER_STORAGE).orReturn()
x.writeF32(gpu, 0, xs).orReturn()
using shader = createShaderModule(gpu, WGSL).orReturn()
using double = createComputePipeline(gpu, shader, "double").orReturn()
using group = createComputeBindGroup(gpu, double, 0).orReturn()
group.bindBuffer(0, x).orReturn()
{
  using pass = beginCompute(gpu).orReturn()
  pass.setPipeline(double)
  pass.setBindGroup(0, group).orReturn()
  pass.dispatch((n + 255) / 256, 1, 1).orReturn()
}
x.readInto(gpu, xs, 0).orReturn()
```

Natively `readInto` waits for the copy and answers `Ok(true)`. A page cannot
wait, so there it starts the copy and answers `Ok(false)`: the floats land
after the export returns, and the export `runGpu` calls as `after` takes them,
oldest read first, with `takeRead(dst)`, which answers `Ok(true)` once `dst`
holds them. A program meant for both calls `takeRead` from that export, where
natively it answers `Ok(false)`.

`examples/gfx/compute.ts` runs a saxpy over 1,048,576 floats and a sum per
workgroup, and checks both against the CPU. The computation lives in
`examples/gfx/saxpy.ts`, which prints nothing, so `examples/gfx/compute-page.ts`
runs the same code on a page: its `run` export dispatches and starts the reads,
and its `check` export, the `after`, takes them and answers a status, since a
page has no console.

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

## In the browser

A program built for `--target wasm32` with `--host std/gpu/web.ts` draws in a
web page. The same `nish/gpu` calls reach the browser's WebGPU through one
host import each; every GPU object stays on the page, and the module holds
only a number that names it. Pass the flag by hand: without it, the wasm32
build of `nish/gpu` is refused.

```bash
nish main.ts --target wasm32 --host std/gpu/web.ts --emit-dts out/main.d.ts -o out/
bash scripts/build.sh out/*.ll runtime/runtime-wasm.c -o out/main.wasm --profile wasm-host
```

The page runs it with `runGpu` from `nish/page/gpu`, which requests the
adapter and the device first (a program cannot wait for them), loads the
module with its host functions, calls the export you name, and waits for the
device to finish what the call submitted:

```js
import { runGpu } from "nish/page/gpu";
import { load } from "./out/main.mjs";

const bytes = await (await fetch("./out/main.wasm")).arrayBuffer();
const run = await runGpu(load, bytes, { canvas: document.querySelector("canvas"), entry: "run" });
console.log(run.result, run.host.errors.entries);
run.close(); // destroys the device, once the page is done with the canvas
```

`openGpu` opens the page's one canvas, sized to the width and height it is
given, and `endFrame` presents into it. A page has differences from a native
build:

- The entry is an exported `(): i32` function the page calls, not `main`: a
  page module has no `argv` and no console.
- `openGpu` opens the canvas `runGpu` was given, one at a time; with no
  canvas it answers a context that is not `ready()`. `openOffscreenGpu`
  draws offscreen, but a target's `read` answers a `GPU_ERROR_USAGE` `Err`:
  the browser answers a readback after the call has returned, so the page
  reads its canvas back itself. A buffer's `readInto` lands later, for
  `takeRead` in the `after` export ([Compute](#compute)):

  ```js
  const run = await runGpu(load, bytes, { canvas, entry: "run", after: "check" });
  console.log(run.answered); // what check answered
  ```
- With no adapter (a browser without WebGPU, or one that refused), the
  context is `lost()`, and every factory refuses.
- `nish/page/gpu` checks what the module hands it as the shim does natively:
  a buffer write past its buffer or the module's memory, a pipeline with an
  unknown format, a binding past the 16th. Each is refused before the
  browser sees it, and `endFrame` answers it as a `GPU_ERROR_VALIDATION`
  whose message starts `nish/page/gpu:`. At most 16 errors are queued; the
  rest are counted in `run.host.errors.dropped`.
- WebGPU needs a secure context: serve the page from `https://` or
  `http://localhost`.

`tests/gfx/web-triangle.ts` is `examples/gfx/triangle.ts`'s draw written as
such a page program.
