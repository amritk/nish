// WP99 D10: a `Buf` bound in the block around the one that closes its `Dev`
// would close after it. Only `using` binds a handle, and it opens the handle
// where it is written, so there is no name to fill in from an inner block.
declare function dev_open(): CPtr
declare function dev_close(p: CPtr): void
declare function buf_open(dev: CPtr, size: i32): CPtr
declare function buf_close(p: CPtr): void

class Dev {
  readonly p: CPtr
  constructor() {
    this.p = dev_open()
  }
  [Symbol.dispose](): void {
    dev_close(this.p)
  }
}

class Buf {
  readonly p: CPtr
  constructor(dev: Dev, size: i32) {
    this.p = buf_open(dev.p, size)
  }
  [Symbol.dispose](): void {
    buf_close(this.p)
  }
}

export const main = (): i32 => {
  let buf: Buf | null = null
  {
    using dev = new Dev()
    buf = new Buf(dev, 8)
  }
  return 0
}
