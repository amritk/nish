// WP89 S7: frame.ts for a page. The wasm32 build compiles this file in its
// place, and it records through nish/gpu/web, whose functions
// runtime/page-gpu.mjs gives the module. A windowed pass draws into the
// canvas's current texture, which the browser presents when the page's task
// ends. Reading a frame back waits on the GPU, which a page may not do in the
// middle of a call, so `read` answers an `Err` here: the page reads its canvas
// back itself. It imports its sibling twins by path, so TypeScript reads the
// page's classes here, as the wasm32 build does.
import {
  GpuContext,
  GpuError,
  GPU_ERROR_DEVICE_LOST,
  GPU_ERROR_USAGE,
  GPU_FORMAT_RGBA8,
  GPU_FORMAT_RGBA8_SRGB,
} from "./context.wasm32"
import { Buffer } from "./buffer.wasm32"
import { ComputePipeline, RenderPipeline } from "./pipeline.wasm32"
import { BindGroup, ComputeBindGroup, GPU_TEXTURE_MAX } from "./texture.wasm32"
import {
  GpuHostComputePass,
  GpuHostEncoder,
  GpuHostPass,
  GpuHostTexture,
  gpuComputePassBegin,
  gpuComputePassDispatch,
  gpuComputePassEnd,
  gpuComputePassSetBindGroup,
  gpuComputePassSetPipeline,
  gpuEncoderCreate,
  gpuEncoderFinish,
  gpuOffscreenCreate,
  gpuPassBegin,
  gpuPassDraw,
  gpuPassDrawIndexed,
  gpuPassEnd,
  gpuPassSetBindGroup,
  gpuPassSetIndexBuffer,
  gpuPassSetPipeline,
  gpuPassSetVertexBuffer,
  gpuTextureDestroy,
} from "nish/gpu/web"

// The page's handles, spelled as frame.ts spells its pointers.
type GpuOffscreenRef = GpuHostTexture
type GpuEncoderRef = GpuHostEncoder
type GpuPassRef = GpuHostPass
type GpuComputePassRef = GpuHostComputePass

/** An index buffer holds u16s (WGPUIndexFormat_Uint16). */
export const GPU_INDEX_U16: i32 = 1
/** An index buffer holds u32s (WGPUIndexFormat_Uint32). */
export const GPU_INDEX_U32: i32 = 2

/** The most workgroups a dispatch runs along one side: WebGPU's `maxComputeWorkgroupsPerDimension`. */
export const GPU_MAX_WORKGROUPS: i32 = 65535

/** A pass clears its target to its colour before it draws. */
export const GPU_LOAD_CLEAR: i32 = 0
/** A pass keeps what its target holds and draws over it. */
export const GPU_LOAD_KEEP: i32 = 1

/**
 * What a pass draws into. A frame's target is windowed the context's surface,
 * offscreen an RGBA8 texture of the context's size that `read` copies back:
 * open it with `createRenderTarget`. A render texture is one a pass draws into
 * with `beginPass` and a later pass samples through `BindGroup.bindTarget`:
 * open it with `createRenderTexture`. Open either with `using`, after the
 * `GpuContext` it borrows.
 */
export class RenderTarget {
  /** @internal Read by std/gpu. The offscreen texture, or none windowed. */
  readonly offscreen: GpuOffscreenRef
  /** Its width in pixels. */
  width: u32
  /** Its height in pixels. */
  height: u32
  /** Its `GPU_FORMAT_*` value. */
  format: i32
  /** Whether it is a windowed frame's surface, which has no texture of its own. */
  surface: boolean

  /**
   * A `width` x `height` texture in `format` on `gpu`'s device, or with
   * `surface` the context's surface. `createRenderTarget` and
   * `createRenderTexture` call it once they have checked what they pass.
   *
   * @param gpu the context whose device it lives on
   * @param width the width in pixels
   * @param height the height in pixels
   * @param format `GPU_FORMAT_RGBA8` or `GPU_FORMAT_RGBA8_SRGB`
   * @param surface true for a windowed frame's target
   */
  constructor(gpu: GpuContext, width: u32, height: u32, format: i32, surface: boolean) {
    const d = gpu.device
    // Windowed, frames go to the surface even when it did not open: a context
    // that is not ready() draws nothing, and is never read back.
    // The page answers 0 for a width of 0.
    this.offscreen = gpuOffscreenCreate(d, surface ? 0 : width, height, toU32(format))
    this.width = width
    this.height = height
    this.format = format
    this.surface = surface
  }

  /**
   * Whether it has a texture of its own, which a frame reads back and a pass
   * samples.
   *
   * @returns true for a target the device gave a texture
   */
  readable(): boolean {
    const o = this.offscreen
    return o !== 0
  }

  /**
   * Copies the last frame's pixels into `pixels`, RGBA one byte a channel,
   * `width * 4` bytes a row, top row first. Call it after the frame's pass
   * has closed.
   *
   * @param pixels at least `width * height * 4` bytes
   * @returns an Err on a page, which reads its canvas back itself: for a
   * windowed target or a short `pixels` the one a native build answers
   */
  read(pixels: u8[]): Result<boolean, GpuError> {
    const o = this.offscreen
    if (o === 0) {
      return Err(new GpuError(GPU_ERROR_USAGE, "only an offscreen target is read back"))
    }
    if (toU64(pixels.length) < toU64(this.width) * toU64(this.height) * 4) {
      return Err(new GpuError(GPU_ERROR_USAGE, "a read takes width * height * 4 bytes"))
    }
    return Err(new GpuError(GPU_ERROR_USAGE, "a page reads its canvas back, not the module"))
  }

  /** Releases an offscreen target's texture: what `using` calls when the block ends. */
  [Symbol.dispose](): void {
    const o = this.offscreen
    if (o !== 0) {
      gpuTextureDestroy(o)
    }
  }
}

/**
 * Opens the target `gpu`'s frames draw into: its window's surface, or
 * offscreen a texture of its size to read back.
 *
 * @param gpu the context whose frames it takes
 * @returns the target, or an Err for a lost device
 */
export const createRenderTarget = (gpu: GpuContext): Result<RenderTarget, GpuError> => {
  if (gpu.lost()) {
    return Err(new GpuError(GPU_ERROR_DEVICE_LOST, "the device is lost"))
  }
  return Ok(new RenderTarget(gpu, gpu.width, gpu.height, GPU_FORMAT_RGBA8, gpu.windowed))
}

/**
 * Opens a `width` x `height` texture in `format` that a pass draws into and
 * a later pass samples.
 *
 * @param gpu the context whose device it lives on
 * @param width the width in pixels, 1 to `GPU_TEXTURE_MAX`
 * @param height the height in pixels, 1 to `GPU_TEXTURE_MAX`
 * @param format `GPU_FORMAT_RGBA8` or `GPU_FORMAT_RGBA8_SRGB`
 * @returns the texture, or an Err for a lost device, a side out of range or
 * another format
 */
export const createRenderTexture = (
  gpu: GpuContext,
  width: i32,
  height: i32,
  format: i32
): Result<RenderTarget, GpuError> => {
  if (gpu.lost()) {
    return Err(new GpuError(GPU_ERROR_DEVICE_LOST, "the device is lost"))
  }
  if (width <= 0 || height <= 0 || width > GPU_TEXTURE_MAX || height > GPU_TEXTURE_MAX) {
    return Err(new GpuError(GPU_ERROR_USAGE, "a render texture's sides are 1 to GPU_TEXTURE_MAX"))
  }
  if (format !== GPU_FORMAT_RGBA8 && format !== GPU_FORMAT_RGBA8_SRGB) {
    return Err(new GpuError(GPU_ERROR_USAGE, "a render texture's format is GPU_FORMAT_RGBA8 or GPU_FORMAT_RGBA8_SRGB"))
  }
  return Ok(new RenderTarget(gpu, toU32(width), toU32(height), format, false))
}

/**
 * One frame's draws into a target, cleared to a colour first. Closing it ends
 * the pass and submits it; then `GpuContext.endFrame` presents the frame.
 * Open one with `beginFrame` and `using`, after the context, the target and
 * everything it draws with.
 */
export class RenderPass {
  /** @internal The encoder the pass records into, submitted at close. */
  readonly encoder: GpuEncoderRef
  /** @internal The pass, ended at close before its encoder is submitted. */
  readonly pass: GpuPassRef

  /**
   * Begins a pass on `target`'s texture, or on the surface's texture for
   * this frame, cleared to (r, g, b, a) or kept. `beginFrame` and
   * `beginPass` call it.
   *
   * @param gpu the context whose device records it
   * @param target what it draws into
   * @param load `GPU_LOAD_CLEAR` or `GPU_LOAD_KEEP`
   * @param r the clear colour's red, 0 to 1
   * @param g the clear colour's green, 0 to 1
   * @param b the clear colour's blue, 0 to 1
   * @param a the clear colour's alpha, 0 to 1
   */
  constructor(
    gpu: GpuContext,
    target: RenderTarget,
    load: i32,
    r: f64,
    g: f64,
    b: f64,
    a: f64
  ) {
    const d = gpu.device
    // Only a windowed frame's target draws into the surface; a texture the
    // device refused (0) draws nowhere.
    const offscreen = target.offscreen
    // The page answers 0 for a device of 0, and a pass of 0 for an encoder of
    // 0 or for neither a surface nor an offscreen texture: a frame to skip,
    // whose encoder submits nothing.
    this.encoder = gpuEncoderCreate(d)
    this.pass = target.surface
      ? gpuPassBegin(this.encoder, gpu.surface, offscreen, load, r, g, b, a)
      : gpuPassBegin(this.encoder, 0, offscreen, load, r, g, b, a)
  }

  /**
   * Whether this frame draws: false when the surface had no texture for it,
   * and every draw is then skipped.
   *
   * @returns true when the pass began
   */
  ready(): boolean {
    const p = this.pass
    return p !== 0
  }

  /**
   * Draws with `pipeline` from here on.
   *
   * @param pipeline the pipeline
   */
  setPipeline(pipeline: RenderPipeline): void {
    const p = this.pass
    const rp = pipeline.pipeline
    if (p !== 0 && rp !== 0) {
      gpuPassSetPipeline(p, rp)
    }
  }

  /**
   * Reads vertices from all of `buffer`, in slot 0, from here on.
   *
   * @param buffer the buffer, opened with `GPU_BUFFER_VERTEX`
   */
  setVertexBuffer(buffer: Buffer): void {
    const p = this.pass
    const b = buffer.buffer
    if (p !== 0 && b !== 0) {
      gpuPassSetVertexBuffer(p, b, toU32(buffer.size))
    }
  }

  /**
   * Reads indices from all of `buffer` from here on.
   *
   * @param buffer the buffer, opened with `GPU_BUFFER_INDEX`
   * @param format `GPU_INDEX_U16` or `GPU_INDEX_U32`
   * @returns Ok, or an Err for another format
   */
  setIndexBuffer(buffer: Buffer, format: i32): Result<boolean, GpuError> {
    if (format !== GPU_INDEX_U16 && format !== GPU_INDEX_U32) {
      return Err(new GpuError(GPU_ERROR_USAGE, "an index format is GPU_INDEX_U16 or GPU_INDEX_U32"))
    }
    const p = this.pass
    const b = buffer.buffer
    if (p !== 0 && b !== 0) {
      gpuPassSetIndexBuffer(p, b, toU32(format), toU32(buffer.size))
    }
    return Ok(true)
  }

  /**
   * Lends `group` to the pipeline's shaders as group `index` from here on.
   *
   * @param index the group's index in the pipeline's layout, 0 to 3
   * @param group the group
   * @returns Ok, or an Err for an index out of range
   */
  setBindGroup(index: i32, group: BindGroup): Result<boolean, GpuError> {
    if (index < 0 || index > 3) {
      return Err(new GpuError(GPU_ERROR_USAGE, "a bind group's index is 0 to 3"))
    }
    const p = this.pass
    const g = group.group
    if (p !== 0 && g !== 0) {
      gpuPassSetBindGroup(p, toU32(index), g)
    }
    return Ok(true)
  }

  /**
   * Draws `vertices` vertices from the vertex buffer, `instances` times.
   *
   * @param vertices how many vertices, 0 or above
   * @param instances how many instances, 1 for one
   * @returns Ok, or an Err for a negative count
   */
  draw(vertices: i32, instances: i32): Result<boolean, GpuError> {
    if (vertices < 0 || instances < 0) {
      return Err(new GpuError(GPU_ERROR_USAGE, "a draw's counts are 0 or above"))
    }
    const p = this.pass
    if (p !== 0) {
      gpuPassDraw(p, toU32(vertices), toU32(instances), 0, 0)
    }
    return Ok(true)
  }

  /**
   * Draws `vertices` vertices, `instances` times, starting at vertex
   * `firstVertex` and instance `firstInstance`: a per-instance buffer's
   * records are read from record `firstInstance` on, and the vertex stage's
   * `@builtin(instance_index)` counts from it.
   *
   * @param vertices how many vertices, 0 or above
   * @param instances how many instances, 1 for one
   * @param firstVertex the first vertex's index, 0 or above
   * @param firstInstance the first instance's index, 0 or above
   * @returns Ok, or an Err for a negative count or first index
   */
  drawFrom(vertices: i32, instances: i32, firstVertex: i32, firstInstance: i32): Result<boolean, GpuError> {
    if (vertices < 0 || instances < 0) {
      return Err(new GpuError(GPU_ERROR_USAGE, "a draw's counts are 0 or above"))
    }
    if (firstVertex < 0 || firstInstance < 0) {
      return Err(new GpuError(GPU_ERROR_USAGE, "a draw's first vertex and first instance are 0 or above"))
    }
    const p = this.pass
    if (p !== 0) {
      gpuPassDraw(p, toU32(vertices), toU32(instances), toU32(firstVertex), toU32(firstInstance))
    }
    return Ok(true)
  }

  /**
   * Draws `indices` indices from the index buffer, `instances` times.
   *
   * @param indices how many indices, 0 or above
   * @param instances how many instances, 1 for one
   * @returns Ok, or an Err for a negative count
   */
  drawIndexed(indices: i32, instances: i32): Result<boolean, GpuError> {
    if (indices < 0 || instances < 0) {
      return Err(new GpuError(GPU_ERROR_USAGE, "a draw's counts are 0 or above"))
    }
    const p = this.pass
    if (p !== 0) {
      gpuPassDrawIndexed(p, toU32(indices), toU32(instances))
    }
    return Ok(true)
  }

  /** Ends the pass and submits its frame: what `using` calls when the block ends. */
  [Symbol.dispose](): void {
    const p = this.pass
    if (p !== 0) {
      gpuPassEnd(p)
    }
    const e = this.encoder
    if (e !== 0) {
      gpuEncoderFinish(e)
    }
  }
}

/**
 * Begins a frame on `target`, cleared to (r, g, b, a). Windowed, check the
 * pass's `ready()`: a surface with no texture this frame skips it.
 *
 * @param gpu the context whose device records it
 * @param target what it draws into
 * @param r the clear colour's red, 0 to 1
 * @param g the clear colour's green, 0 to 1
 * @param b the clear colour's blue, 0 to 1
 * @param a the clear colour's alpha, 0 to 1
 * @returns the frame's pass, or an Err for a lost device
 */
export const beginFrame = (
  gpu: GpuContext,
  target: RenderTarget,
  r: f64,
  g: f64,
  b: f64,
  a: f64
): Result<RenderPass, GpuError> => {
  if (gpu.lost()) {
    return Err(new GpuError(GPU_ERROR_DEVICE_LOST, "the device is lost"))
  }
  return Ok(new RenderPass(gpu, target, GPU_LOAD_CLEAR, r, g, b, a))
}

/**
 * Begins a pass that draws into `target`, a texture a later pass samples.
 * It clears `target` to (r, g, b, a) first, or with `GPU_LOAD_KEEP` draws
 * over what it holds. Closing it submits the pass.
 *
 * @param gpu the context whose device records it
 * @param target the render texture it draws into, from `createRenderTexture`
 * @param load `GPU_LOAD_CLEAR` or `GPU_LOAD_KEEP`
 * @param r the clear colour's red, 0 to 1
 * @param g the clear colour's green, 0 to 1
 * @param b the clear colour's blue, 0 to 1
 * @param a the clear colour's alpha, 0 to 1
 * @returns the pass, or an Err for a lost device, a frame's target or another
 * `load`
 */
export const beginPass = (
  gpu: GpuContext,
  target: RenderTarget,
  load: i32,
  r: f64,
  g: f64,
  b: f64,
  a: f64
): Result<RenderPass, GpuError> => {
  if (gpu.lost()) {
    return Err(new GpuError(GPU_ERROR_DEVICE_LOST, "the device is lost"))
  }
  if (load !== GPU_LOAD_CLEAR && load !== GPU_LOAD_KEEP) {
    return Err(new GpuError(GPU_ERROR_USAGE, "a pass's load is GPU_LOAD_CLEAR or GPU_LOAD_KEEP"))
  }
  if (target.surface) {
    return Err(new GpuError(GPU_ERROR_USAGE, "a windowed frame's target takes beginFrame, not beginPass"))
  }
  return Ok(new RenderPass(gpu, target, load, r, g, b, a))
}

/**
 * One batch of compute dispatches, submitted when it closes. A `Buffer.readInto`
 * after the block sees what its dispatches wrote. Open one with
 * `beginCompute` and `using`, after the context and everything it runs with.
 */
export class ComputePass {
  /** @internal The encoder the pass records into, submitted at close. */
  readonly encoder: GpuEncoderRef
  /** @internal The pass, ended at close before its encoder is submitted. */
  readonly pass: GpuComputePassRef

  /**
   * Begins a compute pass on a new encoder. `beginCompute` calls it.
   *
   * @param gpu the context whose device records it
   */
  constructor(gpu: GpuContext) {
    // The page answers 0 for a device of 0, and a pass of 0 for an encoder of 0.
    this.encoder = gpuEncoderCreate(gpu.device)
    this.pass = gpuComputePassBegin(this.encoder)
  }

  /**
   * Whether the pass began: false when the device refused its encoder, and
   * every dispatch is then skipped.
   *
   * @returns true when the pass began
   */
  ready(): boolean {
    const p = this.pass
    return p !== 0
  }

  /**
   * Runs `pipeline` from here on.
   *
   * @param pipeline the pipeline
   */
  setPipeline(pipeline: ComputePipeline): void {
    const p = this.pass
    const cp = pipeline.pipeline
    if (p !== 0 && cp !== 0) {
      gpuComputePassSetPipeline(p, cp)
    }
  }

  /**
   * Lends `group` to the pipeline's shader as group `index` from here on.
   *
   * @param index the group's index in the pipeline's layout, 0 to 3
   * @param group the group, opened with `createComputeBindGroup`
   * @returns Ok, or an Err for an index out of range
   */
  setBindGroup(index: i32, group: ComputeBindGroup): Result<boolean, GpuError> {
    if (index < 0 || index > 3) {
      return Err(new GpuError(GPU_ERROR_USAGE, "a bind group's index is 0 to 3"))
    }
    const p = this.pass
    const g = group.group
    if (p !== 0 && g !== 0) {
      gpuComputePassSetBindGroup(p, toU32(index), g)
    }
    return Ok(true)
  }

  /**
   * Runs `x` by `y` by `z` workgroups of the pipeline's shader.
   *
   * @param x the workgroups along x, 0 to `GPU_MAX_WORKGROUPS`
   * @param y the workgroups along y, 0 to `GPU_MAX_WORKGROUPS`, 1 for one row
   * @param z the workgroups along z, 0 to `GPU_MAX_WORKGROUPS`, 1 for one layer
   * @returns Ok, or an Err for a count out of range
   */
  dispatch(x: i32, y: i32, z: i32): Result<boolean, GpuError> {
    if (
      x < 0 ||
      y < 0 ||
      z < 0 ||
      x > GPU_MAX_WORKGROUPS ||
      y > GPU_MAX_WORKGROUPS ||
      z > GPU_MAX_WORKGROUPS
    ) {
      return Err(new GpuError(GPU_ERROR_USAGE, "a dispatch's counts are 0 to GPU_MAX_WORKGROUPS"))
    }
    const p = this.pass
    if (p !== 0) {
      gpuComputePassDispatch(p, toU32(x), toU32(y), toU32(z))
    }
    return Ok(true)
  }

  /** Ends the pass and submits it: what `using` calls when the block ends. */
  [Symbol.dispose](): void {
    const p = this.pass
    if (p !== 0) {
      gpuComputePassEnd(p)
    }
    const e = this.encoder
    if (e !== 0) {
      gpuEncoderFinish(e)
    }
  }
}

/**
 * Begins a batch of compute dispatches on `gpu`'s device.
 *
 * @param gpu the context whose device records it
 * @returns the pass, or an Err for a lost device
 */
export const beginCompute = (gpu: GpuContext): Result<ComputePass, GpuError> => {
  if (gpu.lost()) {
    return Err(new GpuError(GPU_ERROR_DEVICE_LOST, "the device is lost"))
  }
  return Ok(new ComputePass(gpu))
}
