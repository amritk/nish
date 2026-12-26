// WP99 D10: the pointer a constructor opens its native object from is not
// always `dev.p` itself. Here it is one C derived from it, held in a `let` a
// branch writes; the object opened from it is tied to the `Dev` all the same.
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

declare function dev_queue(dev: CPtr): CPtr

class Queue {
  readonly p: CPtr
  constructor(size: i32) {
    using dev = new Dev()
    let from = dev_open()
    if (size > 1) {
      from = dev_queue(dev.p)
    }
    this.p = buf_open(from, size)
  }
  [Symbol.dispose](): void {
    buf_close(this.p)
  }
}

export const main = (): i32 => {
  return 0
}
