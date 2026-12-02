/**
 * `nish/gpu/web` — the functions `nish/page/gpu` (runtime/page-gpu.mjs) gives a
 * `wasm32` build of std/gpu: the host module the browser twins of
 * `nish/gpu/context`, `buffer`, `pipeline`, `texture` and `frame` call. A
 * program names it with `--host std/gpu/web.ts` and never calls it itself; it
 * calls std/gpu, which reads the same on both targets.
 *
 * Every WebGPU object stays on the page, in a table, and crosses as a
 * `HostHandle`: 0 is none, as a null pointer is natively. Sizes and offsets
 * cross as `u32`, never `u64`, which the loader would turn into a `BigInt` on
 * every call. An array crosses as a window into module memory, lent for the
 * call, so a write copies straight from it into the device's queue.
 *
 * Each function given a 0 handle answers 0 or does nothing, so a twin opens
 * a chain of objects with one call each and tests the last.
 *
 * The page calls `requestAdapter` and `requestDevice`, which only answer a
 * promise, before the module runs, so `gpuAdapter` and `gpuDevice` answer at
 * once. WebGPU reports a validation error asynchronously, so `gpuErrorNext`
 * answers what the device has queued by the time it is called; an error of
 * the frame just submitted may arrive a frame later than it does natively.
 *
 * The bodies below are TypeScript's, never compiled: a `--host` file is read
 * for its exported signatures only.
 */
// biome-ignore-all lint/plugin: a host module's functions are read from `export function` declarations (docs/LANGUAGE.md, "Host modules")

/** The page's `navigator.gpu`. */
export type GpuHostInstance = HostHandle<"GPU">
/** A `GPUAdapter` the page requested before the module ran. */
export type GpuHostAdapter = HostHandle<"GPUAdapter">
/** A `GPUDevice` the page requested before the module ran. */
export type GpuHostDevice = HostHandle<"GPUDevice">
/** The page's canvas: the browser's window. */
export type GpuHostCanvas = HostHandle<"HTMLCanvasElement">
/** The canvas's `GPUCanvasContext`: the browser's surface. */
export type GpuHostSurface = HostHandle<"GPUCanvasContext">
/** A `GPUBuffer`. */
export type GpuHostBuffer = HostHandle<"GPUBuffer">
/** A `GPUShaderModule`. */
export type GpuHostShader = HostHandle<"GPUShaderModule">
/** A `GPURenderPipeline`. */
export type GpuHostPipeline = HostHandle<"GPURenderPipeline">
/** A `GPUTexture`: a texture a shader samples, or an offscreen target. */
export type GpuHostTexture = HostHandle<"GPUTexture">
/** A `GPUSampler`. */
export type GpuHostSampler = HostHandle<"GPUSampler">
/** A bind group's entries, made into a `GPUBindGroup` when a pass sets it. */
export type GpuHostBindGroup = HostHandle<"GPUBindGroup">
/** A `GPUCommandEncoder`. */
export type GpuHostEncoder = HostHandle<"GPUCommandEncoder">
/** A `GPURenderPassEncoder`. */
export type GpuHostPass = HostHandle<"GPURenderPassEncoder">
/** A compute pipeline the page holds. */
export type GpuHostComputePipeline = HostHandle<"GPUComputePipeline">
/** A compute pass the page holds. */
export type GpuHostComputePass = HostHandle<"GPUComputePassEncoder">

/** What every body here answers: the page's function is the one that runs. */
const unbound = (...args: unknown[]): never => {
  throw new Error(`nish/page/gpu answers this import (${args.length} arguments)`)
}

/**
 * The page's `navigator.gpu`.
 *
 * @returns the instance, or 0 where the browser has no WebGPU
 */
export function gpuInstance(): GpuHostInstance {
  return unbound()
}

/**
 * The adapter the page requested before the module ran.
 *
 * @param instance the instance it was requested from
 * @returns the adapter, or 0 when the browser gave none or `instance` is 0
 */
export function gpuAdapter(instance: GpuHostInstance): GpuHostAdapter {
  return unbound(instance)
}

/**
 * The device the page requested from `adapter` before the module ran.
 *
 * @param adapter the adapter it was requested from
 * @returns the device, or 0 when the adapter gave none or `adapter` is 0
 */
export function gpuDevice(adapter: GpuHostAdapter): GpuHostDevice {
  return unbound(adapter)
}

/**
 * Drops the program's hold on a device. The page requested it and destroys it
 * once it has read the canvas back.
 *
 * @param device the device
 */
export function gpuDeviceRelease(device: GpuHostDevice): void {
  unbound(device)
}

/**
 * Drops the page's hold on an adapter.
 *
 * @param adapter the adapter
 */
export function gpuAdapterRelease(adapter: GpuHostAdapter): void {
  unbound(adapter)
}

/**
 * Drops the page's hold on the instance.
 *
 * @param instance the instance
 */
export function gpuInstanceRelease(instance: GpuHostInstance): void {
  unbound(instance)
}

/**
 * Whether the device's `lost` promise has settled.
 *
 * @param device the device
 * @returns 1 once it is lost, else 0
 */
export function gpuDeviceLost(device: GpuHostDevice): i32 {
  return unbound(device)
}

/**
 * Takes the oldest error the device queued and writes its message into
 * `msg[at, at + n)` as UTF-8, cut to `n - 1` bytes and ended with a 0 byte.
 *
 * @param device the device
 * @param msg the message's bytes
 * @param at where in `msg` it starts
 * @param n how many bytes of `msg` it may write
 * @returns a `GPU_ERROR_*` kind, or 0 when none is queued
 */
export function gpuErrorNext(device: GpuHostDevice, msg: u8[], at: u32, n: u32): i32 {
  return unbound(device, msg, at, n)
}

/**
 * Takes the page's canvas as the window, `width` x `height` pixels.
 *
 * @param title the window's title, which the page gives the canvas as its label
 * @param width the width in pixels; 0 asks for no window, as an offscreen context does
 * @param height the height in pixels
 * @returns the canvas, or 0 when `width` is 0, the page has none or it is already taken
 */
export function gpuWindowOpen(title: string, width: u32, height: u32): GpuHostCanvas {
  return unbound(title, width, height)
}

/**
 * Gives the canvas back.
 *
 * @param canvas the canvas
 */
export function gpuWindowClose(canvas: GpuHostCanvas): void {
  unbound(canvas)
}

/**
 * The canvas's WebGPU context.
 *
 * @param canvas the canvas
 * @returns the context, or 0 when the canvas gave none or `canvas` is 0
 */
export function gpuSurfaceCreate(canvas: GpuHostCanvas): GpuHostSurface {
  return unbound(canvas)
}

/**
 * Configures the context for `device` in the browser's preferred format, and
 * sizes its canvas `width` x `height`.
 *
 * @param surface the context
 * @param device the device that draws into it
 * @param width the width in pixels
 * @param height the height in pixels
 * @returns 0, or -1 when the context refused
 */
export function gpuSurfaceConfigure(
  surface: GpuHostSurface,
  device: GpuHostDevice,
  width: u32,
  height: u32
): i32 {
  return unbound(surface, device, width, height)
}

/**
 * The format the context draws in.
 *
 * @param surface the context
 * @returns a `WGPUTextureFormat`: `GPU_FORMAT_RGBA8` or BGRA8Unorm (0x1b)
 */
export function gpuSurfaceFormat(surface: GpuHostSurface): u32 {
  return unbound(surface)
}

/**
 * Drops the program's hold on a context. The canvas keeps the last frame it
 * showed.
 *
 * @param surface the context
 */
export function gpuSurfaceRelease(surface: GpuHostSurface): void {
  unbound(surface)
}

/**
 * Creates a buffer that can also be copied into.
 *
 * @param device the device
 * @param size its size in bytes, a multiple of 4
 * @param usage `GPU_BUFFER_*` bits
 * @returns the buffer, or 0 when the device threw
 */
export function gpuBufferCreate(device: GpuHostDevice, size: u32, usage: u32): GpuHostBuffer {
  return unbound(device, size, usage)
}

/**
 * Copies `data[at, at + n)` into `buffer` at byte `offset`.
 *
 * @param device the device whose queue copies it
 * @param buffer the buffer
 * @param offset the byte offset, a multiple of 4
 * @param data the floats
 * @param at the first one copied
 * @param n how many are copied
 */
export function gpuBufferWriteF32(
  device: GpuHostDevice,
  buffer: GpuHostBuffer,
  offset: u32,
  data: f32[],
  at: u32,
  n: u32
): void {
  unbound(device, buffer, offset, data, at, n)
}

/**
 * Starts copying `n` floats from `buffer` at byte `offset` back to the page.
 * The page copies through a staging buffer it maps; the floats land once the
 * map resolves, after the export that asked returns, and `gpuReadTake` takes
 * them, oldest read first.
 *
 * @param device the device whose queue copies it
 * @param buffer the buffer, opened with `GPU_BUFFER_STORAGE` or another use
 * @param offset the byte offset, a multiple of 4
 * @param n how many floats are read
 * @returns 0 when the read started, or -1 when the page refused its range
 */
export function gpuBufferRead(device: GpuHostDevice, buffer: GpuHostBuffer, offset: u32, n: u32): i32 {
  return unbound(device, buffer, offset, n)
}

/**
 * Copies the oldest read `gpuBufferRead` started, once it has landed, into
 * `dst[at, at + n)`, and forgets it.
 *
 * @param dst the floats filled
 * @param at the first one filled
 * @param n how many are filled: the oldest read's count
 * @returns 1 when `dst` was filled, 0 when no read has landed yet, or -1
 * when the read failed, its count is not `n`, or the window runs past memory
 */
export function gpuReadTake(dst: f32[], at: u32, n: u32): i32 {
  return unbound(dst, at, n)
}

/**
 * Copies `data[at, at + n)` into `buffer` at byte `offset`.
 *
 * @param device the device whose queue copies it
 * @param buffer the buffer
 * @param offset the byte offset, a multiple of 4
 * @param data the integers
 * @param at the first one copied
 * @param n how many are copied
 */
export function gpuBufferWriteU32(
  device: GpuHostDevice,
  buffer: GpuHostBuffer,
  offset: u32,
  data: u32[],
  at: u32,
  n: u32
): void {
  unbound(device, buffer, offset, data, at, n)
}

/**
 * Copies `data[at, at + n)` into `buffer` at byte `offset`, and for an odd
 * `n` two zero bytes after them, since the queue copies whole 4-byte words.
 *
 * @param device the device whose queue copies it
 * @param buffer the buffer
 * @param offset the byte offset, a multiple of 4
 * @param data the integers
 * @param at the first one copied
 * @param n how many are copied
 */
export function gpuBufferWriteU16(
  device: GpuHostDevice,
  buffer: GpuHostBuffer,
  offset: u32,
  data: u16[],
  at: u32,
  n: u32
): void {
  unbound(device, buffer, offset, data, at, n)
}

/**
 * Destroys a buffer and drops the page's hold on it.
 *
 * @param buffer the buffer
 */
export function gpuBufferDestroy(buffer: GpuHostBuffer): void {
  unbound(buffer)
}

/**
 * Compiles a WGSL module; a WGSL error is queued on the device.
 *
 * @param device the device
 * @param wgsl the module's text
 * @returns the module, or 0 when the device threw
 */
export function gpuShaderCreate(device: GpuHostDevice, wgsl: string): GpuHostShader {
  return unbound(device, wgsl)
}

/**
 * Drops the page's hold on a shader module.
 *
 * @param shader the module
 */
export function gpuShaderRelease(shader: GpuHostShader): void {
  unbound(shader)
}

/**
 * Builds a render pipeline with an automatic layout, one vertex buffer of
 * `stride` bytes, and one colour target of `format`.
 *
 * @param device the device
 * @param shader the module its stages are in
 * @param vertexEntry the vertex stage's entry point
 * @param fragmentEntry the fragment stage's entry point
 * @param format the colour target's `WGPUTextureFormat`
 * @param stride the bytes from one vertex to the next
 * @param topology a `GPU_TOPOLOGY_*` value
 * @param blend a `GPU_BLEND_*` value
 * @param step a `GPU_STEP_*` value: whether the vertex buffer advances once a
 * vertex or once an instance
 * @param attributes each attribute's format, byte offset and location, three
 * words an attribute
 * @param at the first word
 * @param n how many words, a multiple of 3
 * @returns the pipeline, or 0 when the page refused a value or the device threw
 */
export function gpuPipelineCreate(
  device: GpuHostDevice,
  shader: GpuHostShader,
  vertexEntry: string,
  fragmentEntry: string,
  format: u32,
  stride: u32,
  topology: u32,
  blend: u32,
  step: u32,
  attributes: i32[],
  at: u32,
  n: u32
): GpuHostPipeline {
  return unbound(
    device,
    shader,
    vertexEntry,
    fragmentEntry,
    format,
    stride,
    topology,
    blend,
    step,
    attributes,
    at,
    n
  )
}

/**
 * Drops the page's hold on a pipeline.
 *
 * @param pipeline the pipeline
 */
export function gpuPipelineRelease(pipeline: GpuHostPipeline): void {
  unbound(pipeline)
}

/**
 * Builds a compute pipeline from the `@compute` function `entry` in `shader`,
 * with the layout the device reads from it.
 *
 * @param device the device
 * @param shader the module its entry point is in
 * @param entry the entry point's name
 * @returns the pipeline, or 0 when the page refused it
 */
export function gpuComputePipelineCreate(
  device: GpuHostDevice,
  shader: GpuHostShader,
  entry: string
): GpuHostComputePipeline {
  return unbound(device, shader, entry)
}

/**
 * Drops the page's hold on a compute pipeline.
 *
 * @param pipeline the pipeline
 */
export function gpuComputePipelineRelease(pipeline: GpuHostComputePipeline): void {
  unbound(pipeline)
}

/**
 * Creates an RGBA8 texture a shader samples.
 *
 * @param device the device
 * @param width the width in pixels
 * @param height the height in pixels
 * @returns the texture, or 0 when the device threw
 */
export function gpuTextureCreate(device: GpuHostDevice, width: u32, height: u32): GpuHostTexture {
  return unbound(device, width, height)
}

/**
 * Creates a texture a pass draws into and a later pass samples.
 *
 * @param device the device
 * @param width the width in pixels; 0 asks for none, as a windowed target does
 * @param height the height in pixels
 * @param format `GPU_FORMAT_RGBA8` or `GPU_FORMAT_RGBA8_SRGB`
 * @returns the texture, or 0 when `width` is 0, `format` is another, or the
 * device threw
 */
export function gpuOffscreenCreate(
  device: GpuHostDevice,
  width: u32,
  height: u32,
  format: u32
): GpuHostTexture {
  return unbound(device, width, height, format)
}

/**
 * Copies every pixel of `texture` from `pixels[at, at + n)`, RGBA, top row first.
 *
 * @param device the device whose queue copies it
 * @param texture the texture
 * @param pixels the bytes
 * @param at the first byte copied
 * @param n how many bytes: the texture's width * height * 4
 * @returns 0, or -1 when `n` is another count
 */
export function gpuTextureWrite(
  device: GpuHostDevice,
  texture: GpuHostTexture,
  pixels: u8[],
  at: u32,
  n: u32
): i32 {
  return unbound(device, texture, pixels, at, n)
}

/**
 * Destroys a texture and drops the page's hold on it.
 *
 * @param texture the texture
 */
export function gpuTextureDestroy(texture: GpuHostTexture): void {
  unbound(texture)
}

/**
 * Creates a sampler that clamps to a texture's edge.
 *
 * @param device the device
 * @param filter `GPU_FILTER_NEAREST` or `GPU_FILTER_LINEAR`
 * @returns the sampler, or 0 when the device threw
 */
export function gpuSamplerCreate(device: GpuHostDevice, filter: u32): GpuHostSampler {
  return unbound(device, filter)
}

/**
 * Drops the page's hold on a sampler.
 *
 * @param sampler the sampler
 */
export function gpuSamplerRelease(sampler: GpuHostSampler): void {
  unbound(sampler)
}

/**
 * Starts the entries of a bind group that follows group `index` of
 * `pipeline`'s layout. The page makes the `GPUBindGroup` when a pass sets it.
 *
 * @param device the device
 * @param pipeline the pipeline whose layout it follows
 * @param index the group's index, 0 to 3
 * @returns the group's entries
 */
export function gpuBindGroupCreate(
  device: GpuHostDevice,
  pipeline: GpuHostPipeline,
  index: u32
): GpuHostBindGroup {
  return unbound(device, pipeline, index)
}

/**
 * Starts the entries of a bind group that follows group `index` of a compute
 * `pipeline`'s layout. The page makes the `GPUBindGroup` when a pass sets it.
 *
 * @param device the device
 * @param pipeline the compute pipeline whose layout it follows
 * @param index the group's index, 0 to 3
 * @returns the group's entries
 */
export function gpuComputeBindGroupCreate(
  device: GpuHostDevice,
  pipeline: GpuHostComputePipeline,
  index: u32
): GpuHostBindGroup {
  return unbound(device, pipeline, index)
}

/**
 * Binds all of `buffer` to `binding`, replacing what it bound.
 *
 * @param group the group
 * @param binding the `@binding` number
 * @param buffer the buffer
 * @returns 0, or -1 for a 17th binding
 */
export function gpuBindGroupBuffer(group: GpuHostBindGroup, binding: u32, buffer: GpuHostBuffer): i32 {
  return unbound(group, binding, buffer)
}

/**
 * Binds a view of `texture` to `binding`, replacing what it bound.
 *
 * @param group the group
 * @param binding the `@binding` number
 * @param texture the texture
 * @returns 0, or -1 for a 17th binding
 */
export function gpuBindGroupTexture(group: GpuHostBindGroup, binding: u32, texture: GpuHostTexture): i32 {
  return unbound(group, binding, texture)
}

/**
 * Binds `sampler` to `binding`, replacing what it bound.
 *
 * @param group the group
 * @param binding the `@binding` number
 * @param sampler the sampler
 * @returns 0, or -1 for a 17th binding
 */
export function gpuBindGroupSampler(group: GpuHostBindGroup, binding: u32, sampler: GpuHostSampler): i32 {
  return unbound(group, binding, sampler)
}

/**
 * Drops the page's hold on a bind group's entries.
 *
 * @param group the group
 */
export function gpuBindGroupRelease(group: GpuHostBindGroup): void {
  unbound(group)
}

/**
 * Creates a command encoder.
 *
 * @param device the device
 * @returns the encoder, or 0 when the device threw
 */
export function gpuEncoderCreate(device: GpuHostDevice): GpuHostEncoder {
  return unbound(device)
}

/**
 * Begins a pass that clears to (r, g, b, a), or keeps what it holds, and
 * draws into the surface's current texture, or, when `surface` is 0, into
 * `offscreen`.
 *
 * @param encoder the encoder it records into
 * @param surface the canvas's context, or 0
 * @param offscreen the offscreen texture, or 0
 * @param load 1 keeps what the target held, any other value clears it
 * @param r the clear colour's red
 * @param g the clear colour's green
 * @param b the clear colour's blue
 * @param a the clear colour's alpha
 * @returns the pass, or 0 when there is nothing to draw into
 */
export function gpuPassBegin(
  encoder: GpuHostEncoder,
  surface: GpuHostSurface,
  offscreen: GpuHostTexture,
  load: i32,
  r: f64,
  g: f64,
  b: f64,
  a: f64
): GpuHostPass {
  return unbound(encoder, surface, offscreen, load, r, g, b, a)
}

/**
 * Draws with `pipeline` from here on.
 *
 * @param pass the pass
 * @param pipeline the pipeline
 */
export function gpuPassSetPipeline(pass: GpuHostPass, pipeline: GpuHostPipeline): void {
  unbound(pass, pipeline)
}

/**
 * Reads vertices from the first `size` bytes of `buffer`, in slot 0.
 *
 * @param pass the pass
 * @param buffer the buffer
 * @param size how many bytes
 */
export function gpuPassSetVertexBuffer(pass: GpuHostPass, buffer: GpuHostBuffer, size: u32): void {
  unbound(pass, buffer, size)
}

/**
 * Reads indices from the first `size` bytes of `buffer`.
 *
 * @param pass the pass
 * @param buffer the buffer
 * @param format `GPU_INDEX_U16` or `GPU_INDEX_U32`
 * @param size how many bytes
 */
export function gpuPassSetIndexBuffer(
  pass: GpuHostPass,
  buffer: GpuHostBuffer,
  format: u32,
  size: u32
): void {
  unbound(pass, buffer, format, size)
}

/**
 * Lends `group` as group `index`, making its `GPUBindGroup` when its entries
 * changed since the last set.
 *
 * @param pass the pass
 * @param index the group's index, 0 to 3
 * @param group the group
 */
export function gpuPassSetBindGroup(pass: GpuHostPass, index: u32, group: GpuHostBindGroup): void {
  unbound(pass, index, group)
}

/**
 * Draws `vertices` vertices, `instances` times, from vertex `firstVertex` and
 * instance `firstInstance`.
 *
 * @param pass the pass
 * @param vertices how many vertices
 * @param instances how many instances
 * @param firstVertex the first vertex's index
 * @param firstInstance the first instance's index
 */
export function gpuPassDraw(
  pass: GpuHostPass,
  vertices: u32,
  instances: u32,
  firstVertex: u32,
  firstInstance: u32
): void {
  unbound(pass, vertices, instances, firstVertex, firstInstance)
}

/**
 * Draws `indices` indices, `instances` times.
 *
 * @param pass the pass
 * @param indices how many indices
 * @param instances how many instances
 */
export function gpuPassDrawIndexed(pass: GpuHostPass, indices: u32, instances: u32): void {
  unbound(pass, indices, instances)
}

/**
 * Ends a pass and drops the page's hold on it.
 *
 * @param pass the pass
 */
export function gpuPassEnd(pass: GpuHostPass): void {
  unbound(pass)
}

/**
 * Begins a compute pass on `encoder`.
 *
 * @param encoder the encoder
 * @returns the pass
 */
export function gpuComputePassBegin(encoder: GpuHostEncoder): GpuHostComputePass {
  return unbound(encoder)
}

/**
 * Sets the compute pipeline the pass's dispatches run.
 *
 * @param pass the pass
 * @param pipeline the pipeline
 */
export function gpuComputePassSetPipeline(pass: GpuHostComputePass, pipeline: GpuHostComputePipeline): void {
  unbound(pass, pipeline)
}

/**
 * Sets bind group `index` for the pass's dispatches, making its
 * `GPUBindGroup` if its entries changed since the last set.
 *
 * @param pass the pass
 * @param index the group's index, 0 to 3
 * @param group the group
 */
export function gpuComputePassSetBindGroup(
  pass: GpuHostComputePass,
  index: u32,
  group: GpuHostBindGroup
): void {
  unbound(pass, index, group)
}

/**
 * Dispatches `x` by `y` by `z` workgroups.
 *
 * @param pass the pass
 * @param x the workgroups along x
 * @param y the workgroups along y
 * @param z the workgroups along z
 */
export function gpuComputePassDispatch(pass: GpuHostComputePass, x: u32, y: u32, z: u32): void {
  unbound(pass, x, y, z)
}

/**
 * Ends a compute pass and drops the page's hold on it.
 *
 * @param pass the pass
 */
export function gpuComputePassEnd(pass: GpuHostComputePass): void {
  unbound(pass)
}

/**
 * Finishes the encoder, submits it to its device's queue, and drops the
 * page's hold on it. The canvas shows the frame when the page's task ends.
 *
 * @param encoder the encoder
 */
export function gpuEncoderFinish(encoder: GpuHostEncoder): void {
  unbound(encoder)
}
