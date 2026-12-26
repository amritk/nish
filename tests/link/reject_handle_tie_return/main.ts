// WP99 D10: `leak` gives back a `Buf` opened from a `Dev` its own `using`
// closes on the way out, so the caller's `Buf` would close, and be written
// through, after the `Dev` it was opened from.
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

const leak = (): Buf => {
  using dev = new Dev()
  return new Buf(dev, 8)
}

export const main = (): i32 => {
  return 0
}
