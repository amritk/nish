// WP99 D10: the handle classes and factories whose ties `main.ts` keeps. Every
// one of them opens a handle from another, and none lets it outlive its lender.
import {
  Instance,
  Device,
  Buffer,
  BufferDesc,
  instance_open,
  instance_close,
  device_open,
  device_close,
  buffer_open,
  buffer_write,
  buffer_close,
  desc_fill,
  buffer_open_desc,
} from "./sys"

/** An instance and the device opened from it, which is declared after it and closes first. */
export class Gpu {
  readonly instance: Instance | null
  readonly device: Device | null
  constructor(id: i32) {
    this.instance = instance_open(id)
    const i = this.instance
    this.device = i !== null ? device_open(i) : null
  }
  [Symbol.dispose](): void {
    const d = this.device
    if (d !== null) {
      device_close(d)
    }
    const i = this.instance
    if (i !== null) {
      instance_close(i)
    }
  }
  fill(desc: BufferDesc): void {
    const d = this.device
    if (d !== null) {
      desc_fill(desc, d)
    }
  }
  /** Adds up what it is given, and keeps none of it. */
  sum(names: string[], sizes: i32[], options: Options): i32 {
    return names.length + sizes.length + options.bytes
  }
}

/** Holds a number and no pointer. */
export class Options {
  bytes: i32
  constructor(bytes: i32) {
    this.bytes = bytes
  }
}

/** A buffer opened on the device of a `Gpu` it borrows. */
export class VertexBuffer {
  readonly buffer: Buffer | null
  readonly bytes: i32
  constructor(gpu: Gpu, bytes: i32) {
    const d = gpu.device
    this.buffer = d !== null ? buffer_open(d, bytes) : null
    this.bytes = bytes
  }
  write(gpu: Gpu, v: i32): i32 {
    const d = gpu.device
    const b = this.buffer
    if (d === null || b === null) {
      return -1
    }
    return buffer_write(d, b, v)
  }
  size(): i32 {
    return this.bytes
  }
  [Symbol.dispose](): void {
    const b = this.buffer
    if (b !== null) {
      buffer_close(b)
    }
  }
}

/** A buffer opened from a filled-in struct, which holds the pointer of a device. */
export class DescBuffer {
  readonly buffer: Buffer | null
  constructor(desc: BufferDesc) {
    this.buffer = buffer_open_desc(desc)
  }
  [Symbol.dispose](): void {
    const b = this.buffer
    if (b !== null) {
      buffer_close(b)
    }
  }
}

/** Owns the `Gpu` in an earlier field than the buffer opened from it. */
export class Rig {
  readonly gpu: Gpu
  readonly buf: VertexBuffer
  constructor(gpu: Gpu, bytes: i32) {
    this.gpu = gpu
    this.buf = new VertexBuffer(gpu, bytes)
  }
  [Symbol.dispose](): void {}
}

/** Opens its own buffer from the `Gpu` it is lent, and takes only a number from a buffer it closes. */
export class Twin {
  readonly buffer: Buffer | null
  constructor(gpu: Gpu, bytes: i32) {
    using first = new VertexBuffer(gpu, bytes)
    const size = first.size() > 5 ? 7 : 6
    const d = gpu.device
    this.buffer = d !== null ? buffer_open(d, size) : null
  }
  [Symbol.dispose](): void {
    const b = this.buffer
    if (b !== null) {
      buffer_close(b)
    }
  }
}

/** Tied to the caller's `Gpu`; the one opened and closed inside lends it nothing. */
export const openBuffer = (gpu: Gpu, bytes: i32): VertexBuffer => {
  using other = new Gpu(9)
  using probe = new VertexBuffer(other, bytes)
  return new VertexBuffer(gpu, probe.size() > 3 ? 8 : 4)
}

/** Through a second factory and a `Result`. */
export const tryBuffer = (gpu: Gpu, bytes: i32): Result<VertexBuffer, string> => {
  if (bytes <= 0) {
    return Err("no bytes")
  }
  return Ok(openBuffer(gpu, bytes))
}

/** A buffer, or nothing when there is no `Gpu` to open it from. */
export const maybeBuffer = (gpu: Gpu | null): VertexBuffer | null =>
  gpu === null ? null : new VertexBuffer(gpu, 5)

/** The `null` it lends is no handle, so what comes back is tied to nothing. */
export const noBuffer = (): VertexBuffer | null => {
  return maybeBuffer(null)
}

/** What `other` was lent beside holds no pointer of its, so what comes back is tied to `gpu` alone. */
export const pickBuffer = (gpu: Gpu, names: string[], sizes: i32[], options: Options): VertexBuffer => {
  using other = new Gpu(10)
  options.bytes = other.sum(names, sizes, options)
  return sizedBuffer(gpu, names, sizes, options)
}

const sizedBuffer = (gpu: Gpu, names: string[], sizes: i32[], options: Options): VertexBuffer =>
  new VertexBuffer(gpu, options.bytes + names.length + sizes.length)
