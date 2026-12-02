// WP89 S5: frames. A `RenderTarget` is what a frame draws into: the window's
// surface, or an offscreen texture that is read back. A `RenderPass` records
// one frame's draws and submits them when it closes, so a frame is
//   { using pass = beginFrame(gpu, target, ...).orReturn(); pass.draw(...) }
//   gpu.endFrame().orReturn()
// A surface that has no texture this frame (a resize in flight, a minimised
// window) gives a pass that is not `ready()`, whose draws do nothing: the
// frame is skipped, as docs/wp89-gfx.md §2.3 sets out, and is not an error.
import {
  GpuContext,
  GpuError,
  GPU_ERROR_DEVICE_LOST,
  GPU_ERROR_USAGE,
  GPU_FORMAT_RGBA8,
  GPU_FORMAT_RGBA8_SRGB,
} from "nish/gpu/context"
import { Buffer } from "nish/gpu/buffer"
import { ComputePipeline, RenderPipeline } from "nish/gpu/pipeline"
import { BindGroup, ComputeBindGroup, GPU_TEXTURE_MAX } from "nish/gpu/texture"
import {
  NishGfxComputePass,
  NishGfxEncoder,
  NishGfxOffscreen,
  NishGfxPass,
  NishGfxView,
  nishgfx_compute_pass_begin,
  nishgfx_compute_pass_dispatch,
  nishgfx_compute_pass_end,
  nishgfx_compute_pass_set_bind_group,
  nishgfx_compute_pass_set_pipeline,
  nishgfx_encoder_create,
  nishgfx_encoder_finish,
  nishgfx_offscreen_create_format,
  nishgfx_offscreen_read,
  nishgfx_offscreen_release,
  nishgfx_offscreen_view,
  nishgfx_pass_begin,
  nishgfx_pass_draw,
  nishgfx_pass_draw_indexed,
  nishgfx_pass_end,
  nishgfx_pass_set_bind_group,
  nishgfx_pass_set_index_buffer,
  nishgfx_pass_set_pipeline,
  nishgfx_pass_set_vertex_buffer,
  nishgfx_surface_acquire,
} from "nish/gpu/sys"

// Each handle's type, named so the wasm32 twin (frame.wasm32.ts), which
// holds a page's HostHandle, spells every field the same.
type GpuOffscreenRef = NishGfxOffscreen | null
type GpuEncoderRef = NishGfxEncoder | null
type GpuPassRef = NishGfxPass | null
type GpuComputePassRef = NishGfxComputePass | null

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
    this.offscreen = d !== null && !surface ? nishgfx_offscreen_create_format(d, width, height, toU32(format)) : null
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
    return o !== null
  }

  /**
   * Copies the last frame's pixels into `pixels`, RGBA one byte a channel,
   * `width * 4` bytes a row, top row first. Call it after the frame's pass
   * has closed.
   *
   * @param pixels at least `width * height * 4` bytes
   * @returns Ok, or an Err for a windowed target, a short `pixels`, or a copy
   * the device failed (the device's error is queued too)
   */
  read(pixels: u8[]): Result<boolean, GpuError> {
    const o = this.offscreen
    if (o === null) {
      return Err(new GpuError(GPU_ERROR_USAGE, "only an offscreen target is read back"))
    }
    const status = nishgfx_offscreen_read(o, pixels, toU64(pixels.length))
    if (status === -1) {
      return Err(new GpuError(GPU_ERROR_USAGE, "a read takes width * height * 4 bytes"))
    }
    if (status !== 0) {
      return Err(new GpuError(GPU_ERROR_DEVICE_LOST, "the device did not copy the frame back"))
    }
    return Ok(true)
  }

  /** Releases an offscreen target's texture: what `using` calls when the block ends. */
  [Symbol.dispose](): void {
    const o = this.offscreen
    if (o !== null) {
      nishgfx_offscreen_release(o)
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
    const s = gpu.surface
    // Windowed, a null view is a frame to skip: the surface has no texture.
    let view: NishGfxView | null = null
    // A texture the device refused has no view either: a pass to skip.
    const o = target.offscreen
    if (o !== null) {
      view = nishgfx_offscreen_view(o)
    } else if (target.surface && s !== null) {
      view = nishgfx_surface_acquire(s)
    }
    this.encoder = d !== null && view !== null ? nishgfx_encoder_create(d) : null
    const e = this.encoder
    // Load 0 clears the view to the colour, 1 keeps its contents.
    this.pass = e !== null && view !== null ? nishgfx_pass_begin(e, view, toU32(load), r, g, b, a) : null
  }

  /**
   * Whether this frame draws: false when the surface had no texture for it,
   * and every draw is then skipped.
   *
   * @returns true when the pass began
   */
  ready(): boolean {
    const p = this.pass
    return p !== null
  }

  /**
   * Draws with `pipeline` from here on.
   *
   * @param pipeline the pipeline
   */
  setPipeline(pipeline: RenderPipeline): void {
    const p = this.pass
    const rp = pipeline.pipeline
    if (p !== null && rp !== null) {
      nishgfx_pass_set_pipeline(p, rp)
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
    if (p !== null && b !== null) {
      nishgfx_pass_set_vertex_buffer(p, 0, b, 0, buffer.size)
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
    if (p !== null && b !== null) {
      nishgfx_pass_set_index_buffer(p, b, toU32(format), 0, buffer.size)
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
    if (p !== null && g !== null) {
      nishgfx_pass_set_bind_group(p, toU32(index), g)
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
    if (p !== null) {
      nishgfx_pass_draw(p, toU32(vertices), toU32(instances), 0, 0)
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
    if (p !== null) {
      nishgfx_pass_draw(p, toU32(vertices), toU32(instances), toU32(firstVertex), toU32(firstInstance))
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
    if (p !== null) {
      nishgfx_pass_draw_indexed(p, toU32(indices), toU32(instances), 0, 0, 0)
    }
    return Ok(true)
  }

  /** Ends the pass and submits its frame: what `using` calls when the block ends. */
  [Symbol.dispose](): void {
    const p = this.pass
    if (p !== null) {
      nishgfx_pass_end(p)
    }
    const e = this.encoder
    if (e !== null) {
      nishgfx_encoder_finish(e)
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
    const d = gpu.device
    this.encoder = d !== null ? nishgfx_encoder_create(d) : null
    const e = this.encoder
    this.pass = e !== null ? nishgfx_compute_pass_begin(e) : null
  }

  /**
   * Whether the pass began: false when the device refused its encoder, and
   * every dispatch is then skipped.
   *
   * @returns true when the pass began
   */
  ready(): boolean {
    const p = this.pass
    return p !== null
  }

  /**
   * Runs `pipeline` from here on.
   *
   * @param pipeline the pipeline
   */
  setPipeline(pipeline: ComputePipeline): void {
    const p = this.pass
    const cp = pipeline.pipeline
    if (p !== null && cp !== null) {
      nishgfx_compute_pass_set_pipeline(p, cp)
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
    if (p !== null && g !== null) {
      nishgfx_compute_pass_set_bind_group(p, toU32(index), g)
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
    if (p !== null) {
      nishgfx_compute_pass_dispatch(p, toU32(x), toU32(y), toU32(z))
    }
    return Ok(true)
  }

  /** Ends the pass and submits it: what `using` calls when the block ends. */
  [Symbol.dispose](): void {
    const p = this.pass
    if (p !== null) {
      nishgfx_compute_pass_end(p)
    }
    const e = this.encoder
    if (e !== null) {
      nishgfx_encoder_finish(e)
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
