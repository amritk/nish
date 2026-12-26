// WP99 D10: buffers opened from a C struct that holds a device's pointer. The
// struct stays in the module that declares it, so its handles do too.
import { Instance, Device, Buffer, instance_open, instance_close, device_open, device_close, buffer_close } from "./sys"

declare class BufferDesc {
  device: CPtr
  size: i32
}
declare function desc_fill(desc: BufferDesc, d: Device): void
declare function buffer_open_desc(desc: BufferDesc): Buffer | null

class Dev {
  readonly instance: Instance | null
  readonly device: Device | null
  constructor(id: i32) {
    this.instance = instance_open(id)
    const i = this.instance
    this.device = i !== null ? device_open(i) : null
  }
  fill(desc: BufferDesc): void {
    const d = this.device
    if (d !== null) {
      desc_fill(desc, d)
    }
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

class DescBuffer {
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

/** One struct fills in for two buffers, inside the block of the device it points to. */
export const twoFromOne = (): void => {
  const desc = new BufferDesc()
  using dev = new Dev(5)
  dev.fill(desc)
  desc.size = 1
  using one = new DescBuffer(desc)
  desc.size = 2
  using two = new DescBuffer(desc)
}

/** Another device's struct says nothing of this one's, in its own block or on its own pass. */
export const oneForEach = (): void => {
  {
    const desc = new BufferDesc()
    using dev = new Dev(6)
    dev.fill(desc)
    desc.size = 6
    using buf = new DescBuffer(desc)
  }
  for (let id = 7; id < 9; id++) {
    const desc = new BufferDesc()
    using dev = new Dev(id)
    dev.fill(desc)
    desc.size = id
    using buf = new DescBuffer(desc)
  }
}

/** A generic body opens and closes as any other does. */
export const besides = <T>(value: T): T => {
  using dev = new Dev(12)
  const desc = new BufferDesc()
  dev.fill(desc)
  desc.size = 12
  using buf = new DescBuffer(desc)
  return value
}

/** A handle that keeps the struct its buffers are opened from. */
class Kept {
  readonly desc: BufferDesc
  readonly dev: Dev
  constructor(dev: Dev) {
    const desc = new BufferDesc()
    dev.fill(desc)
    this.desc = desc
    this.dev = dev
  }
  [Symbol.dispose](): void {}
}

const sized = (kept: Kept, size: i32): DescBuffer => {
  kept.desc.size = size
  return new DescBuffer(kept.desc)
}

/** What fills in a handle's struct may be the handle's own, a longer-lived device, or one of the same block. */
export const fromAKeptStruct = (): void => {
  using outer = new Dev(13)
  {
    using kept = new Kept(new Dev(14))
    for (let size = 1; size < 3; size++) {
      using buf = sized(kept, size)
    }
    outer.fill(kept.desc)
    using late = sized(kept, 3)
  }
  using kept = new Kept(new Dev(15))
  using dev = new Dev(16)
  dev.fill(kept.desc)
  using buf = sized(kept, 4)
}
