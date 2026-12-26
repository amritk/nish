// WP99 D10: an array outlives the block that opened what is pushed into it.
// No handle may be an element at all, so the push needs no tie to be refused.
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
  const kept: Buf[] = []
  {
    using dev = new Dev()
    kept.push(new Buf(dev, 8))
  }
  return kept.length
}
