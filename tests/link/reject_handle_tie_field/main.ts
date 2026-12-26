// WP99 D10: the fields of a handle class close in the reverse of the order
// they are declared in, so a child declared before its lender closes after it.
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

class Rig {
  readonly buf: Buf
  readonly dev: Dev
  constructor(dev: Dev) {
    this.buf = new Buf(dev, 8)
    this.dev = dev
  }
  [Symbol.dispose](): void {}
}

export const main = (): i32 => {
  return 0
}
