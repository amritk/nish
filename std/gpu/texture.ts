// WP89 S5: textures, samplers and bind groups. Each borrows the `GpuContext`
// it is opened on. A bind group follows one group of a pipeline's layout, and
// what it binds is checked here, so a 17th binding answers an `Err` rather
// than a validation error a frame later.
import {
  GpuContext,
  GpuError,
  GPU_ERROR_DEVICE_LOST,
  GPU_ERROR_USAGE,
  GPU_FORMAT_R8,
  GPU_FORMAT_RGBA8,
} from "nish/gpu/context"
import { Buffer } from "nish/gpu/buffer"
import { RenderTarget } from "nish/gpu/frame"
import { ComputePipeline, RenderPipeline } from "nish/gpu/pipeline"
import {
  NishGfxBindGroup,
  NishGfxSampler,
  NishGfxTexture,
  nishgfx_bind_group_buffer,
  nishgfx_bind_group_new,
  nishgfx_bind_group_new_compute,
  nishgfx_bind_group_offscreen,
  nishgfx_bind_group_release,
  nishgfx_bind_group_sampler,
  nishgfx_bind_group_texture,
  nishgfx_sampler_create,
  nishgfx_sampler_release,
  nishgfx_texture_create_format,
  nishgfx_texture_release,
  nishgfx_texture_write_part,
} from "nish/gpu/sys"

// Each handle's type, named so the wasm32 twin (texture.wasm32.ts), which
// holds a page's HostHandle, spells every field the same.
type GpuTextureRef = NishGfxTexture | null
type GpuSamplerRef = NishGfxSampler | null
type GpuBindGroupRef = NishGfxBindGroup | null

/** A sampler reads the nearest texel. */
export const GPU_FILTER_NEAREST: i32 = 0
/** A sampler blends the four nearest texels. */
export const GPU_FILTER_LINEAR: i32 = 1

/** The widest and tallest texture `createTexture` opens: the shim's NISHGFX_TEXTURE_MAX. */
export const GPU_TEXTURE_MAX: i32 = 16384

/**
 * A texture a shader samples, `width` x `height` pixels, starting as zero.
 * Open an RGBA8 one with `createTexture`, or one of a byte a pixel with
 * `createAlphaTexture`, and `using`, after the `GpuContext` it borrows.
 */
export class Texture {
  /** @internal Read by std/gpu. */
  readonly texture: GpuTextureRef
  /** Its width in pixels. */
  width: u32
  /** Its height in pixels. */
  height: u32
  /** The bytes a pixel takes: 4, or 1 for an alpha texture. */
  readonly texelBytes: u32

  /**
   * Opens a `width` x `height` texture on `gpu`'s device. `createTexture` and
   * `createAlphaTexture` call it once they have checked both sides.
   *
   * @param gpu the context whose device it lives on
   * @param width the width in pixels
   * @param height the height in pixels
   * @param format `GPU_FORMAT_RGBA8` or `GPU_FORMAT_R8`
   */
  constructor(gpu: GpuContext, width: u32, height: u32, format: i32) {
    const d = gpu.device
    this.texture = d !== null ? nishgfx_texture_create_format(d, width, height, toU32(format)) : null
    this.width = width
    this.height = height
    this.texelBytes = format === GPU_FORMAT_R8 ? 1 : 4
  }

  /**
   * Whether the device gave it a texture.
   *
   * @returns false when the device refused it
   */
  ready(): boolean {
    const t = this.texture
    return t !== null
  }

  /**
   * Copies every pixel from `pixels`, one byte a channel, with no bytes
   * between the rows, top row first.
   *
   * @param gpu the context it was opened on
   * @param pixels exactly `width * height * 4` bytes, or `width * height` for
   * an alpha texture
   * @returns Ok, or an Err for another length or a texture the device refused
   */
  write(gpu: GpuContext, pixels: u8[]): Result<boolean, GpuError> {
    const want = toU64(this.width) * toU64(this.height) * toU64(this.texelBytes)
    if (toU64(pixels.length) !== want) {
      const why =
        this.texelBytes === 1
          ? "an alpha texture's write is width * height bytes"
          : "a texture's write is width * height * 4 bytes"
      return Err(new GpuError(GPU_ERROR_USAGE, why))
    }
    return this.writePart(
      gpu,
      0,
      0,
      toI32(this.width),
      toI32(this.height),
      pixels,
      0,
      toI32(this.width * this.texelBytes)
    )
  }

  /**
   * Copies `width` by `height` pixels into the texture with their top left at
   * (`x`, `y`), and leaves the rest of it as it was. They are read from
   * `pixels[at]` on, each row `row` bytes after the one above it, so a part of
   * a larger picture is written from where it lies.
   *
   * @param gpu the context it was opened on
   * @param x the left of the pixels written
   * @param y the top of the pixels written
   * @param width how many pixels across, 1 or more
   * @param height how many pixels down, 1 or more
   * @param pixels the bytes, one a channel
   * @param at the byte of `pixels` the first pixel starts at
   * @param row the bytes from one row's first pixel to the next row's, at
   * least `width` pixels' worth
   * @returns Ok, or an Err for pixels that end outside the texture, rows that
   * overlap or end past `pixels`, or a texture the device refused
   */
  writePart(
    gpu: GpuContext,
    x: i32,
    y: i32,
    width: i32,
    height: i32,
    pixels: u8[],
    at: i32,
    row: i32
  ): Result<boolean, GpuError> {
    const d = gpu.device
    const t = this.texture
    if (d === null || t === null) {
      return Err(new GpuError(GPU_ERROR_DEVICE_LOST, "the texture has no device"))
    }
    const inside =
      toI64(x) + toI64(width) <= toI64(this.width) && toI64(y) + toI64(height) <= toI64(this.height)
    if (
      !inside ||
      x < 0 ||
      y < 0 ||
      width <= 0 ||
      height <= 0 ||
      width > GPU_TEXTURE_MAX ||
      height > GPU_TEXTURE_MAX
    ) {
      return Err(new GpuError(GPU_ERROR_USAGE, "a part written lies inside its texture"))
    }
    const used = this.texelBytes === 1 ? width : width * 4
    const span = toI64(row) * toI64(height - 1) + toI64(used)
    if (row < used || at < 0 || toI64(at) + span > toI64(pixels.length)) {
      return Err(new GpuError(GPU_ERROR_USAGE, "a part's rows do not overlap, and lie inside its pixels"))
    }
    if (
      nishgfx_texture_write_part(
        d,
        t,
        toU32(x),
        toU32(y),
        toU32(width),
        toU32(height),
        pixels,
        toU64(pixels.length),
        toU64(at),
        toU32(row)
      ) !== 0
    ) {
      return Err(new GpuError(GPU_ERROR_USAGE, "the texture refused the write"))
    }
    return Ok(true)
  }

  /** Releases the texture: what `using` calls when the block ends. */
  [Symbol.dispose](): void {
    const t = this.texture
    if (t !== null) {
      nishgfx_texture_release(t)
    }
  }
}

/** Opens a texture of `format` once the device and both sides are checked. */
const openTexture = (gpu: GpuContext, width: i32, height: i32, format: i32): Result<Texture, GpuError> => {
  if (gpu.lost()) {
    return Err(new GpuError(GPU_ERROR_DEVICE_LOST, "the device is lost"))
  }
  if (width <= 0 || height <= 0 || width > GPU_TEXTURE_MAX || height > GPU_TEXTURE_MAX) {
    return Err(new GpuError(GPU_ERROR_USAGE, "a texture's sides are 1 to GPU_TEXTURE_MAX"))
  }
  return Ok(new Texture(gpu, toU32(width), toU32(height), format))
}

/**
 * Opens a `width` x `height` RGBA8 texture on `gpu`'s device.
 *
 * @param gpu the context whose device it lives on
 * @param width the width in pixels, 1 to `GPU_TEXTURE_MAX`
 * @param height the height in pixels, 1 to `GPU_TEXTURE_MAX`
 * @returns the texture, or an Err for a lost device or a side out of range
 */
export const createTexture = (gpu: GpuContext, width: i32, height: i32): Result<Texture, GpuError> =>
  openTexture(gpu, width, height, GPU_FORMAT_RGBA8)

/**
 * Opens a `width` x `height` texture of one byte a pixel on `gpu`'s device: a
 * mask, or the coverage of glyphs. A shader reads the byte as the red channel,
 * 0 to 1, with green and blue 0 and alpha 1.
 *
 * @param gpu the context whose device it lives on
 * @param width the width in pixels, 1 to `GPU_TEXTURE_MAX`
 * @param height the height in pixels, 1 to `GPU_TEXTURE_MAX`
 * @returns the texture, or an Err for a lost device or a side out of range
 */
export const createAlphaTexture = (gpu: GpuContext, width: i32, height: i32): Result<Texture, GpuError> =>
  openTexture(gpu, width, height, GPU_FORMAT_R8)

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
    this.sampler = d !== null ? nishgfx_sampler_create(d, filter) : null
  }

  /**
   * Whether the device gave it a sampler.
   *
   * @returns false when the device refused it
   */
  ready(): boolean {
    const s = this.sampler
    return s !== null
  }

  /** Releases the sampler: what `using` calls when the block ends. */
  [Symbol.dispose](): void {
    const s = this.sampler
    if (s !== null) {
      nishgfx_sampler_release(s)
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
    this.group = d !== null && p !== null ? nishgfx_bind_group_new(d, p, index) : null
  }

  /**
   * Whether the device gave it a group.
   *
   * @returns false when the device or the pipeline is missing
   */
  ready(): boolean {
    const g = this.group
    return g !== null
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
    if (g === null || b === null) {
      return Err(new GpuError(GPU_ERROR_DEVICE_LOST, "the group or the buffer has no device"))
    }
    if (binding < 0 || nishgfx_bind_group_buffer(g, toU32(binding), b, 0, 0) !== 0) {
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
    if (g === null || t === null) {
      return Err(new GpuError(GPU_ERROR_DEVICE_LOST, "the group or the texture has no device"))
    }
    if (binding < 0 || nishgfx_bind_group_texture(g, toU32(binding), t) !== 0) {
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
    if (g === null) {
      return Err(new GpuError(GPU_ERROR_DEVICE_LOST, "the group has no device"))
    }
    if (t === null) {
      return Err(new GpuError(GPU_ERROR_USAGE, "the target has no texture"))
    }
    if (binding < 0 || nishgfx_bind_group_offscreen(g, toU32(binding), t) !== 0) {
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
    if (g === null || s === null) {
      return Err(new GpuError(GPU_ERROR_DEVICE_LOST, "the group or the sampler has no device"))
    }
    if (binding < 0 || nishgfx_bind_group_sampler(g, toU32(binding), s) !== 0) {
      return Err(new GpuError(GPU_ERROR_USAGE, BINDING_REFUSED))
    }
    return Ok(true)
  }

  /** Releases the group and what it held alive: what `using` calls when the block ends. */
  [Symbol.dispose](): void {
    const g = this.group
    if (g !== null) {
      nishgfx_bind_group_release(g)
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
    this.group = d !== null && p !== null ? nishgfx_bind_group_new_compute(d, p, index) : null
  }

  /**
   * Whether the device gave it a group.
   *
   * @returns false when the device or the pipeline is missing
   */
  ready(): boolean {
    const g = this.group
    return g !== null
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
    if (g === null || b === null) {
      return Err(new GpuError(GPU_ERROR_DEVICE_LOST, "the group or the buffer has no device"))
    }
    if (binding < 0 || nishgfx_bind_group_buffer(g, toU32(binding), b, 0, 0) !== 0) {
      return Err(new GpuError(GPU_ERROR_USAGE, BINDING_REFUSED))
    }
    return Ok(true)
  }

  /** Releases the group and what it held alive: what `using` calls when the block ends. */
  [Symbol.dispose](): void {
    const g = this.group
    if (g !== null) {
      nishgfx_bind_group_release(g)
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
