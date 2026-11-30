// WP89 S5b: the library module, as `std/gpu/context.ts` and
// `std/gpu/buffer.ts` are. `Gpu` opens its device from the instance it wrote
// a statement before; `VertexBuffer` opens its buffer from the device of the
// `Gpu` lent to its constructor, and its method passes that device to C again.
// Both classes are exported with a `Gpu` parameter on a constructor or method,
// and `Gpu` holds `declare class` pointers: a handle class lent to an exported
// class is not one of the opaque fields the exported-class rule looks for.
import {
  Instance,
  Device,
  Buffer,
  instance_open,
  instance_close,
  device_open,
  device_close,
  buffer_open,
  buffer_write,
  buffer_close,
} from "./sys"

/** An instance and the device opened from it. */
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

/** A buffer opened on the device of a `Gpu` it borrows. */
export class VertexBuffer {
  readonly buffer: Buffer | null
  constructor(gpu: Gpu, size: i32) {
    const d = gpu.device
    this.buffer = d !== null ? buffer_open(d, size) : null
  }
  /** Writes `v` through the device of `gpu`, or -1 when either is missing. */
  write(gpu: Gpu, v: i32): i32 {
    const d = gpu.device
    const b = this.buffer
    if (d === null || b === null) {
      return -1
    }
    return buffer_write(d, b, v)
  }
  [Symbol.dispose](): void {
    const b = this.buffer
    if (b !== null) {
      buffer_close(b)
    }
  }
}
