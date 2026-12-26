// WP99 D10: an arrow stored as a value may be called after the block that
// closes what it reads, so it captures no handle, tied or not.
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

const size = (buf: Buf): i32 => 8

export const main = (): i32 => {
  using dev = new Dev()
  using buf = new Buf(dev, 8)
  const later = (): i32 => size(buf)
  return later()
}
