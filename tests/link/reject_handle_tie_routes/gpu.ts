// WP99 D10: the library module. A caller sees only these signatures, and a
// tie is read off the call, so nothing here is refused: each factory gives
// back a handle tied to the `Gpu` its own caller lent it.
import {
  Instance,
  Device,
  Buffer,
  instance_open,
  instance_close,
  device_open,
  device_close,
  buffer_open,
  buffer_close,
} from "./sys"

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
}

export class VertexBuffer {
  readonly buffer: Buffer | null
  constructor(gpu: Gpu, size: i32) {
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

export const openGpu = (id: i32): Gpu => new Gpu(id)

export const openBuffer = (gpu: Gpu, size: i32): VertexBuffer => new VertexBuffer(gpu, size)

export const tryBuffer = (gpu: Gpu, size: i32): Result<VertexBuffer, string> =>
  size > 0 ? Ok(openBuffer(gpu, size)) : Err("no bytes")
