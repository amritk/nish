// WP99 D10: one function or constructor per way a tied handle could leave the
// lender that closes before it, each refused where the child is opened. The
// classes and factories are another module's, `gpu.ts`.
import {
  Buffer,
  buffer_close,
  buffer_open,
  Device,
  device_close,
  device_open,
  Instance,
  instance_close,
  instance_open
} from "./sys"
import { Gpu, VertexBuffer, openBuffer, openGpu, tryBuffer } from "./gpu"

const parenthesised = (): VertexBuffer => {
  using gpu = new Gpu(1)
  return (new VertexBuffer((gpu), 8))
}

const oneArm = (open: boolean): VertexBuffer | null => {
  using gpu = new Gpu(1)
  return open ? new VertexBuffer(gpu, 8) : null
}

// The lender and the child are both opened by another module's factory.
const imported = (): VertexBuffer => {
  using gpu = openGpu(1)
  return openBuffer(gpu, 8)
}

const wrapped = (): Result<VertexBuffer, string> => {
  using gpu = openGpu(1)
  return Ok(new VertexBuffer(gpu, 8))
}

const passedOn = (): Result<VertexBuffer, string> => {
  using gpu = openGpu(1)
  return tryBuffer(gpu, 8)
}

const unwrapped = (): Result<VertexBuffer, string> => {
  using gpu = openGpu(1)
  return Ok(tryBuffer(gpu, 8).orReturn())
}

const expected = (): VertexBuffer => {
  using gpu = openGpu(1)
  return tryBuffer(gpu, 8).expect("a buffer")
}

// The lender closes at the end of its own block, an iteration of the loop.
const inLoop = (n: i32): VertexBuffer | null => {
  for (let i = 0; i < n; i++) {
    using gpu = openGpu(i)
    switch (i) {
      case 3:
        return new VertexBuffer(gpu, 8)
      default:
        break
    }
  }
  return null
}

// Each `return` names its own lender.
const early = (n: i32): VertexBuffer => {
  using first = openGpu(1)
  if (n > 2) {
    return new VertexBuffer(first, 8)
  }
  using second = openGpu(2)
  return new VertexBuffer(second, 9)
}

/** Opened from the device of `gpu`, and lent `beside` as well. */
class View {
  readonly buffer: Buffer | null
  constructor(gpu: Gpu, beside: VertexBuffer) {
    const d = gpu.device
    this.buffer = d !== null ? buffer_open(d, 3) : null
  }
  [Symbol.dispose](): void {
    const b = this.buffer
    if (b !== null) {
      buffer_close(b)
    }
  }
}

// Of two lenders, the caller's outlives the view and the other does not.
const twoLenders = (gpu: Gpu): View => {
  using beside = new VertexBuffer(gpu, 3)
  return new View(gpu, beside)
}

class Rig {
  readonly gpu: Gpu
  readonly buf: VertexBuffer
  constructor(gpu: Gpu, size: i32) {
    this.gpu = gpu
    this.buf = new VertexBuffer(gpu, size)
  }
  [Symbol.dispose](): void {}
}

// The lender is a field of the handle that closes.
const fromField = (): VertexBuffer => {
  using rig = new Rig(new Gpu(1), 3)
  return new VertexBuffer(rig.gpu, 8)
}

class Holder {
  readonly buf: VertexBuffer
  constructor(buf: VertexBuffer) {
    this.buf = buf
  }
  [Symbol.dispose](): void {}
}

// The holder owns the buffer, which keeps its tie when it is moved.
const moved = (): Holder => {
  using gpu = openGpu(1)
  return new Holder(new VertexBuffer(gpu, 2))
}

class FromUsing {
  readonly buf: VertexBuffer
  constructor(size: i32) {
    using gpu = new Gpu(1)
    this.buf = new VertexBuffer(gpu, size)
  }
  [Symbol.dispose](): void {}
}

class NativeFromUsing {
  readonly buffer: Buffer | null
  constructor(size: i32) {
    using gpu = new Gpu(1)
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

// The native field is declared before the `Gpu` it is opened from.
class NativeBeforeLender {
  readonly buffer: Buffer | null
  readonly gpu: Gpu
  constructor(gpu: Gpu, size: i32) {
    const d = gpu.device
    this.buffer = d !== null ? buffer_open(d, size) : null
    this.gpu = gpu
  }
  [Symbol.dispose](): void {
    const b = this.buffer
    if (b !== null) {
      buffer_close(b)
    }
  }
}

// Both are native, and the device closes last because it is declared first.
class DeviceBeforeInstance {
  readonly device: Device | null
  readonly instance: Instance | null
  constructor(id: i32) {
    this.instance = instance_open(id)
    const i = this.instance
    this.device = i !== null ? device_open(i) : null
  }
  [Symbol.dispose](): void {
    const i = this.instance
    if (i !== null) {
      instance_close(i)
    }
    const d = this.device
    if (d !== null) {
      device_close(d)
    }
  }
}

export const main = (): i32 => {
  return 0
}
