// WP89 S7: texture.ts for a page. The wasm32 build compiles this file in
// its place, and it calls the page's WebGPU through nish/gpu/web, whose
// functions runtime/page-gpu.mjs gives the module. A bind group's entries
// stay on the page until a pass sets it, where the page makes the
// `GPUBindGroup`. It imports its sibling twins by path, so TypeScript reads
// the page's classes here, as the wasm32 build does.
import { GpuContext, GpuError, GPU_ERROR_DEVICE_LOST, GPU_ERROR_USAGE } from "./context.wasm32"
import { Buffer } from "./buffer.wasm32"
import { RenderTarget } from "./frame.wasm32"
import { ComputePipeline, RenderPipeline } from "./pipeline.wasm32"
import {
  GpuHostBindGroup,
  GpuHostSampler,
  GpuHostTexture,
  gpuBindGroupBuffer,
  gpuBindGroupCreate,
  gpuBindGroupRelease,
  gpuBindGroupSampler,
  gpuBindGroupTexture,
  gpuComputeBindGroupCreate,
  gpuSamplerCreate,
  gpuSamplerRelease,
  gpuTextureCreate,
  gpuTextureDestroy,
  gpuTextureWrite,
} from "nish/gpu/web"

// The page's handles, spelled as texture.ts spells its pointers.
type GpuTextureRef = GpuHostTexture
type GpuSamplerRef = GpuHostSampler
type GpuBindGroupRef = GpuHostBindGroup

/** A sampler reads the nearest texel. */
export const GPU_FILTER_NEAREST: i32 = 0
/** A sampler blends the four nearest texels. */
export const GPU_FILTER_LINEAR: i32 = 1

/** The widest and tallest texture `createTexture` opens: the shim's NISHGFX_TEXTURE_MAX. */
export const GPU_TEXTURE_MAX: i32 = 16384

/**
 * An RGBA8 texture a shader samples, `width` x `height` pixels, starting as
 * zero. Open one with `createTexture` and `using`, after the `GpuContext` it
 * borrows.
 */
export class Texture {
  /** @internal Read by std/gpu. */
  readonly texture: GpuTextureRef
  /** Its width in pixels. */
  width: u32
  /** Its height in pixels. */
  height: u32

  /**
   * Opens a `width` x `height` texture on `gpu`'s device. `createTexture`
   * calls it once it has checked both sides.
   *
   * @param gpu the context whose device it lives on
   * @param width the width in pixels
   * @param height the height in pixels
   */
  constructor(gpu: GpuContext, width: u32, height: u32) {
    const d = gpu.device
    this.texture = gpuTextureCreate(d, width, height)
    this.width = width
    this.height = height
  }

  /**
   * Whether the device gave it a texture.
   *
   * @returns false when the device refused it
   */
  ready(): boolean {
    const t = this.texture
    return t !== 0
  }

  /**
   * Copies every pixel from `pixels`, RGBA one byte a channel, `width * 4`
   * bytes a row, top row first.
   *
   * @param gpu the context it was opened on
   * @param pixels exactly `width * height * 4` bytes
   * @returns Ok, or an Err for another length or a texture the device refused
   */
  write(gpu: GpuContext, pixels: u8[]): Result<boolean, GpuError> {
    const d = gpu.device
    const t = this.texture
    if (d === 0 || t === 0) {
      return Err(new GpuError(GPU_ERROR_DEVICE_LOST, "the texture has no device"))
    }
    const want = toU64(this.width) * toU64(this.height) * 4
    if (toU64(pixels.length) !== want) {
      return Err(new GpuError(GPU_ERROR_USAGE, "a texture's write is width * height * 4 bytes"))
    }
    if (gpuTextureWrite(d, t, pixels, 0, toU32(pixels.length)) !== 0) {
      return Err(new GpuError(GPU_ERROR_USAGE, "the texture refused the write"))
    }
    return Ok(true)
  }

  /** Releases the texture: what `using` calls when the block ends. */
  [Symbol.dispose](): void {
    const t = this.texture
    if (t !== 0) {
      gpuTextureDestroy(t)
    }
  }
}

/**
 * Opens a `width` x `height` RGBA8 texture on `gpu`'s device.
 *
 * @param gpu the context whose device it lives on
 * @param width the width in pixels, 1 to `GPU_TEXTURE_MAX`
 * @param height the height in pixels, 1 to `GPU_TEXTURE_MAX`
 * @returns the texture, or an Err for a lost device or a side out of range
 */
export const createTexture = (gpu: GpuContext, width: i32, height: i32): Result<Texture, GpuError> => {
  if (gpu.lost()) {
    return Err(new GpuError(GPU_ERROR_DEVICE_LOST, "the device is lost"))
  }
  if (width <= 0 || height <= 0 || width > GPU_TEXTURE_MAX || height > GPU_TEXTURE_MAX) {
    return Err(new GpuError(GPU_ERROR_USAGE, "a texture's sides are 1 to GPU_TEXTURE_MAX"))
  }
  return Ok(new Texture(gpu, toU32(width), toU32(height)))
}

/**
 * A sampler that clamps to a texture's edge. Open one with `createSampler`
 * and `using`, after the `GpuContext` it borrows.
 */
export class Sampler {
  /** @internal Read by std/gpu. */
  readonly sampler: GpuSamplerRef

  /**
   * Opens a sampler on `gpu`'s device. `createSampler` calls it once it has
   * checked the filter.
   *
   * @param gpu the context whose device it lives on
   * @param filter `GPU_FILTER_NEAREST` or `GPU_FILTER_LINEAR`
   */
  constructor(gpu: GpuContext, filter: u32) {
    const d = gpu.device
    this.sampler = gpuSamplerCreate(d, filter)
  }

  /**
   * Whether the device gave it a sampler.
   *
   * @returns false when the device refused it
   */
  ready(): boolean {
    const s = this.sampler
    return s !== 0
  }

  /** Releases the sampler: what `using` calls when the block ends. */
  [Symbol.dispose](): void {
    const s = this.sampler
    if (s !== 0) {
      gpuSamplerRelease(s)
    }
  }
}

/**
 * Opens a sampler that clamps to a texture's edge on `gpu`'s device.
 *
 * @param gpu the context whose device it lives on
 * @param filter `GPU_FILTER_NEAREST` or `GPU_FILTER_LINEAR`, for magnifying
 * and minifying both
 * @returns the sampler, or an Err for a lost device or another filter
 */
export const createSampler = (gpu: GpuContext, filter: i32): Result<Sampler, GpuError> => {
  if (gpu.lost()) {
    return Err(new GpuError(GPU_ERROR_DEVICE_LOST, "the device is lost"))
  }
  if (filter !== GPU_FILTER_NEAREST && filter !== GPU_FILTER_LINEAR) {
    return Err(new GpuError(GPU_ERROR_USAGE, "a sampler's filter is GPU_FILTER_NEAREST or GPU_FILTER_LINEAR"))
  }
  return Ok(new Sampler(gpu, toU32(filter)))
}

/** Why the shim refused a binding. */
const BINDING_REFUSED: string = "a binding is 0 or above, and a group takes at most 16"

/**
 * The buffers, textures and samplers one group of a pipeline's layout lends
 * its shaders. A pass sets it with `setBindGroup`; a binding changed after
 * that takes effect at the next set. Open one with `createBindGroup` and
 * `using`, after the `GpuContext` and pipeline it follows; it keeps what it
 * binds alive until it closes.
 */
export class BindGroup {
  /** @internal Read by std/gpu. */
  readonly group: GpuBindGroupRef

  /**
   * Opens a group that follows group `index` of `pipeline`'s layout.
   * `createBindGroup` calls it.
   *
   * @param gpu the context whose device it lives on
   * @param pipeline the pipeline whose layout it follows
   * @param index the group's index in that layout
   */
  constructor(gpu: GpuContext, pipeline: RenderPipeline, index: u32) {
    const d = gpu.device
    const p = pipeline.pipeline
    this.group = gpuBindGroupCreate(d, p, index)
  }

  /**
   * Whether the device gave it a group.
   *
   * @returns false when the device or the pipeline is missing
   */
  ready(): boolean {
    const g = this.group
    return g !== 0
  }

  /**
   * Binds all of `buffer` to `binding`, replacing what it bound.
   *
   * @param binding the `@binding` number in the shader, 0 or above
   * @param buffer the buffer bound, opened with `GPU_BUFFER_UNIFORM` or `GPU_BUFFER_STORAGE`
   * @returns Ok, or an Err for a group or buffer the device refused, a
   * negative binding or a 17th binding
   */
  bindBuffer(binding: i32, buffer: Buffer): Result<boolean, GpuError> {
    const g = this.group
    const b = buffer.buffer
    if (g === 0 || b === 0) {
      return Err(new GpuError(GPU_ERROR_DEVICE_LOST, "the group or the buffer has no device"))
    }
    if (binding < 0 || gpuBindGroupBuffer(g, toU32(binding), b) !== 0) {
      return Err(new GpuError(GPU_ERROR_USAGE, BINDING_REFUSED))
    }
    return Ok(true)
  }

  /**
   * Binds `texture` to `binding`, replacing what it bound.
   *
   * @param binding the `@binding` number in the shader, 0 or above
   * @param texture the texture bound
   * @returns Ok, or an Err for a group or texture the device refused, a
   * negative binding or a 17th binding
   */
  bindTexture(binding: i32, texture: Texture): Result<boolean, GpuError> {
    const g = this.group
    const t = texture.texture
    if (g === 0 || t === 0) {
      return Err(new GpuError(GPU_ERROR_DEVICE_LOST, "the group or the texture has no device"))
    }
    if (binding < 0 || gpuBindGroupTexture(g, toU32(binding), t) !== 0) {
      return Err(new GpuError(GPU_ERROR_USAGE, BINDING_REFUSED))
    }
    return Ok(true)
  }

  /**
   * Binds what `target` holds to `binding`, replacing what it bound, for a
   * shader to sample. A pass may not sample the texture it draws into.
   *
   * @param binding the `@binding` number in the shader, 0 or above
   * @param target the render texture bound, from `createRenderTexture`
   * @returns Ok, or an Err for a group the device refused, a target with no
   * texture, a negative binding or a 17th binding
   */
  bindTarget(binding: i32, target: RenderTarget): Result<boolean, GpuError> {
    const g = this.group
    const t = target.offscreen
    if (g === 0) {
      return Err(new GpuError(GPU_ERROR_DEVICE_LOST, "the group has no device"))
    }
    if (t === 0) {
      return Err(new GpuError(GPU_ERROR_USAGE, "the target has no texture"))
    }
    if (binding < 0 || gpuBindGroupTexture(g, toU32(binding), t) !== 0) {
      return Err(new GpuError(GPU_ERROR_USAGE, BINDING_REFUSED))
    }
    return Ok(true)
  }

  /**
   * Binds `sampler` to `binding`, replacing what it bound.
   *
   * @param binding the `@binding` number in the shader, 0 or above
   * @param sampler the sampler bound
   * @returns Ok, or an Err for a group or sampler the device refused, a
   * negative binding or a 17th binding
   */
  bindSampler(binding: i32, sampler: Sampler): Result<boolean, GpuError> {
    const g = this.group
    const s = sampler.sampler
    if (g === 0 || s === 0) {
      return Err(new GpuError(GPU_ERROR_DEVICE_LOST, "the group or the sampler has no device"))
    }
    if (binding < 0 || gpuBindGroupSampler(g, toU32(binding), s) !== 0) {
      return Err(new GpuError(GPU_ERROR_USAGE, BINDING_REFUSED))
    }
    return Ok(true)
  }

  /** Releases the group and what it held alive: what `using` calls when the block ends. */
  [Symbol.dispose](): void {
    const g = this.group
    if (g !== 0) {
      gpuBindGroupRelease(g)
    }
  }
}

/**
 * Opens a bind group that follows group `index` of `pipeline`'s layout.
 *
 * @param gpu the context whose device it lives on
 * @param pipeline the pipeline whose layout it follows
 * @param index the group's index in that layout, 0 to 3
 * @returns the group, or an Err for a lost device, a pipeline the device
 * refused or an index outside 0 to 3
 */
export const createBindGroup = (
  gpu: GpuContext,
  pipeline: RenderPipeline,
  index: i32
): Result<BindGroup, GpuError> => {
  if (gpu.lost()) {
    return Err(new GpuError(GPU_ERROR_DEVICE_LOST, "the device is lost"))
  }
  if (!pipeline.ready()) {
    return Err(new GpuError(GPU_ERROR_USAGE, "the pipeline was not built"))
  }
  if (index < 0 || index > 3) {
    return Err(new GpuError(GPU_ERROR_USAGE, "a bind group's index is 0 to 3"))
  }
  return Ok(new BindGroup(gpu, pipeline, toU32(index)))
}

/**
 * The buffers one group of a compute pipeline's layout lends its shader. A
 * `ComputePass` sets it with `setBindGroup`; a binding changed after that
 * takes effect at the next set. Open one with `createComputeBindGroup` and
 * `using`, after the `GpuContext` and pipeline it follows; it keeps what it
 * binds alive until it closes.
 */
export class ComputeBindGroup {
  /** @internal Read by std/gpu. */
  readonly group: GpuBindGroupRef

  /**
   * Opens a group that follows group `index` of `pipeline`'s layout.
   * `createComputeBindGroup` calls it.
   *
   * @param gpu the context whose device it lives on
   * @param pipeline the compute pipeline whose layout it follows
   * @param index the group's index in that layout
   */
  constructor(gpu: GpuContext, pipeline: ComputePipeline, index: u32) {
    const d = gpu.device
    const p = pipeline.pipeline
    this.group = gpuComputeBindGroupCreate(d, p, index)
  }

  /**
   * Whether the device gave it a group.
   *
   * @returns false when the device or the pipeline is missing
   */
  ready(): boolean {
    const g = this.group
    return g !== 0
  }

  /**
   * Binds all of `buffer` to `binding`, replacing what it bound.
   *
   * @param binding the `@binding` number in the shader, 0 or above
   * @param buffer the buffer bound, opened with `GPU_BUFFER_UNIFORM` or `GPU_BUFFER_STORAGE`
   * @returns Ok, or an Err for a group or buffer the device refused, a
   * negative binding or a 17th binding
   */
  bindBuffer(binding: i32, buffer: Buffer): Result<boolean, GpuError> {
    const g = this.group
    const b = buffer.buffer
    if (g === 0 || b === 0) {
      return Err(new GpuError(GPU_ERROR_DEVICE_LOST, "the group or the buffer has no device"))
    }
    if (binding < 0 || gpuBindGroupBuffer(g, toU32(binding), b) !== 0) {
      return Err(new GpuError(GPU_ERROR_USAGE, BINDING_REFUSED))
    }
    return Ok(true)
  }

  /** Releases the group and what it held alive: what `using` calls when the block ends. */
  [Symbol.dispose](): void {
    const g = this.group
    if (g !== 0) {
      gpuBindGroupRelease(g)
    }
  }
}

/**
 * Opens a bind group that follows group `index` of a compute `pipeline`'s
 * layout, for a `ComputePass`.
 *
 * @param gpu the context whose device it lives on
 * @param pipeline the compute pipeline whose layout it follows
 * @param index the group's index in that layout, 0 to 3
 * @returns the group, or an Err for a lost device, a pipeline the device
 * refused or an index outside 0 to 3
 */
export const createComputeBindGroup = (
  gpu: GpuContext,
  pipeline: ComputePipeline,
  index: i32
): Result<ComputeBindGroup, GpuError> => {
  if (gpu.lost()) {
    return Err(new GpuError(GPU_ERROR_DEVICE_LOST, "the device is lost"))
  }
  if (!pipeline.ready()) {
    return Err(new GpuError(GPU_ERROR_USAGE, "the pipeline was not built"))
  }
  if (index < 0 || index > 3) {
    return Err(new GpuError(GPU_ERROR_USAGE, "a bind group's index is 0 to 3"))
  }
  return Ok(new ComputeBindGroup(gpu, pipeline, toU32(index)))
}
