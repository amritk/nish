// WP99 D10: ties carry over. `Pass` is lent the `Buf` and never names the
// `Dev`, and `openBuf` is what opened that `Buf`, one call away; the `Pass`
// still may not leave the function whose `using` closes the `Buf`.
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

class Pass {
  readonly p: CPtr
  constructor(buf: Buf) {
    this.p = buf_open(buf.p, 1)
  }
  [Symbol.dispose](): void {
    buf_close(this.p)
  }
}

const openBuf = (dev: Dev): Buf => new Buf(dev, 8)

const openPass = (dev: Dev): Pass => {
  using buf = openBuf(dev)
  return new Pass(buf)
}

export const main = (): i32 => {
  return 0
}
