// WP89 S7: buffer.ts for a page. The wasm32 build compiles this file in its
// place, and it writes through nish/gpu/web, whose functions
// runtime/page-gpu.mjs gives the module. A buffer is at most
// `GPU_BUFFER_MAX` bytes, so every size and offset crosses as a `u32`. It
// imports its sibling twin by path, so TypeScript reads the page's
// `GpuContext` here, as the wasm32 build does.
import { GpuContext, GpuError, GPU_ERROR_DEVICE_LOST, GPU_ERROR_USAGE } from "./context.wasm32"
import {
  GpuHostBuffer,
  gpuBufferCreate,
  gpuBufferDestroy,
  gpuBufferWriteF32,
  gpuBufferWriteU16,
  gpuBufferWriteU32,
} from "nish/gpu/web"
/** A buffer's use: vertices a render pass reads (WGPUBufferUsage_Vertex). */
export const GPU_BUFFER_VERTEX: i32 = 0x20
/** A buffer's use: indices a render pass reads (WGPUBufferUsage_Index). */
export const GPU_BUFFER_INDEX: i32 = 0x10
/** A buffer's use: uniforms a bind group lends a shader (WGPUBufferUsage_Uniform). */
export const GPU_BUFFER_UNIFORM: i32 = 0x40

/** The largest buffer `createBuffer` opens: WebGPU's default `maxBufferSize`, 256 MiB. */
export const GPU_BUFFER_MAX: i32 = 268435456

// The page's handle, spelled as buffer.ts spells its pointer's.
type GpuBufferRef = GpuHostBuffer

/** WGPUBufferUsage_CopyDst, which every buffer gets so that it can be written. */
const COPY_DST: i32 = 8

/** Every use `createBuffer` accepts. */
const USES: i32 = 0x70

/**
 * A buffer on a device, `size` bytes, written through the device's queue.
 * Open one with `createBuffer` and `using`, after the `GpuContext` it borrows.
 */
export class Buffer {
  /** @internal Read by std/gpu. */
  readonly buffer: GpuBufferRef
  /** Its size in bytes, a multiple of 4. */
  size: u64

  /**
   * Opens a buffer of `size` bytes for `usage` on `gpu`'s device.
   * `createBuffer` calls it once it has checked both.
   *
   * @param gpu the context whose device it lives on
   * @param size its size in bytes, a multiple of 4
   * @param usage `GPU_BUFFER_*` bits
   */
  constructor(gpu: GpuContext, size: u64, usage: u32) {
    // The page answers 0 for a device of 0. `createBuffer` keeps `size` to
    // `GPU_BUFFER_MAX`, so it fits a u32.
    const d = gpu.device
    this.buffer = gpuBufferCreate(d, size <= toU64(GPU_BUFFER_MAX) ? toU32(size) : 0, usage | toU32(COPY_DST))
    this.size = size
  }

  /**
   * Whether the device gave it a buffer.
   *
   * @returns false when the device refused it, which `endFrame` also reports
   */
  ready(): boolean {
    const b = this.buffer
    return b !== 0
  }

  /**
   * Copies `data` into the buffer at byte `offset`.
   *
   * @param gpu the context it was opened on
   * @param offset the byte offset, a multiple of 4
   * @param data the floats to copy
   * @returns Ok, or an Err for a negative offset or one not a multiple of 4,
   * a write past its end, or a buffer the device refused
   */
  writeF32(gpu: GpuContext, offset: i32, data: f32[]): Result<boolean, GpuError> {
    const bytes = toU64(data.length) * 4
    const d = gpu.device
    const b = this.buffer
    if (d === 0 || b === 0) {
      return Err(new GpuError(GPU_ERROR_DEVICE_LOST, "the buffer has no device"))
    }
    if (offset < 0 || offset % 4 !== 0) {
      return Err(new GpuError(GPU_ERROR_USAGE, "a write's offset is a multiple of 4 from 0"))
    }
    const at = toU64(offset)
    if (at > this.size || bytes > this.size - at) {
      return Err(new GpuError(GPU_ERROR_USAGE, "the write runs past the buffer's end"))
    }
    gpuBufferWriteF32(d, b, toU32(at), data, 0, toU32(data.length))
    return Ok(true)
  }

  /**
   * Copies `data` into the buffer at byte `offset`.
   *
   * @param gpu the context it was opened on
   * @param offset the byte offset, a multiple of 4
   * @param data the integers to copy
   * @returns Ok, or an Err for a negative offset or one not a multiple of 4,
   * a write past its end, or a buffer the device refused
   */
  writeU32(gpu: GpuContext, offset: i32, data: u32[]): Result<boolean, GpuError> {
    const bytes = toU64(data.length) * 4
    const d = gpu.device
    const b = this.buffer
    if (d === 0 || b === 0) {
      return Err(new GpuError(GPU_ERROR_DEVICE_LOST, "the buffer has no device"))
    }
    if (offset < 0 || offset % 4 !== 0) {
      return Err(new GpuError(GPU_ERROR_USAGE, "a write's offset is a multiple of 4 from 0"))
    }
    const at = toU64(offset)
    if (at > this.size || bytes > this.size - at) {
      return Err(new GpuError(GPU_ERROR_USAGE, "the write runs past the buffer's end"))
    }
    gpuBufferWriteU32(d, b, toU32(at), data, 0, toU32(data.length))
    return Ok(true)
  }

  /**
   * Copies `data` into the buffer at byte `offset`. WebGPU writes whole
   * 4-byte words, so an odd count also writes two zero bytes after the last
   * integer, and those must fit too.
   *
   * @param gpu the context it was opened on
   * @param offset the byte offset, a multiple of 4
   * @param data the integers to copy
   * @returns Ok, or an Err for a negative offset or one not a multiple of 4,
   * a write past its end, or a buffer the device refused
   */
  writeU16(gpu: GpuContext, offset: i32, data: u16[]): Result<boolean, GpuError> {
    const bytes = ((toU64(data.length) * 2 + 3) / 4) * 4
    const d = gpu.device
    const b = this.buffer
    if (d === 0 || b === 0) {
      return Err(new GpuError(GPU_ERROR_DEVICE_LOST, "the buffer has no device"))
    }
    if (offset < 0 || offset % 4 !== 0) {
      return Err(new GpuError(GPU_ERROR_USAGE, "a write's offset is a multiple of 4 from 0"))
    }
    const at = toU64(offset)
    if (at > this.size || bytes > this.size - at) {
      return Err(new GpuError(GPU_ERROR_USAGE, "the write runs past the buffer's end"))
    }
    gpuBufferWriteU16(d, b, toU32(at), data, 0, toU32(data.length))
    return Ok(true)
  }

  /** Releases the buffer: what `using` calls when the block ends. */
  [Symbol.dispose](): void {
    const b = this.buffer
    if (b !== 0) {
      gpuBufferDestroy(b)
    }
  }
}

/**
 * Opens a buffer of `size` bytes, rounded up to a multiple of 4, on `gpu`'s
 * device.
 *
 * @param gpu the context whose device it lives on
 * @param size its size in bytes, 1 to `GPU_BUFFER_MAX`
 * @param usage `GPU_BUFFER_VERTEX`, `GPU_BUFFER_INDEX` or `GPU_BUFFER_UNIFORM`,
 * or several of them or'd together
 * @returns the buffer, or an Err for a lost device, a size out of range or a
 * use not listed
 */
export const createBuffer = (gpu: GpuContext, size: i32, usage: i32): Result<Buffer, GpuError> => {
  if (gpu.lost()) {
    return Err(new GpuError(GPU_ERROR_DEVICE_LOST, "the device is lost"))
  }
  if (size <= 0 || size > GPU_BUFFER_MAX) {
    return Err(new GpuError(GPU_ERROR_USAGE, "a buffer's size is 1 to GPU_BUFFER_MAX bytes"))
  }
  if (usage === 0 || (usage & ~USES) !== 0) {
    return Err(new GpuError(GPU_ERROR_USAGE, "a buffer's use is GPU_BUFFER_VERTEX, _INDEX or _UNIFORM"))
  }
  return Ok(new Buffer(gpu, ((toU64(size) + 3) / 4) * 4, toU32(usage)))
}
