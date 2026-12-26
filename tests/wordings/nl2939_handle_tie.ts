// WP99 S22: a handle opened from a lent handle is tied to it. The `using` in
// `leak` closes the `Gpu` as the function returns, so the `Buf` it would hand
// back is closed after the `Gpu` it was opened from, and the return is refused.
declare function gpu_open(): CPtr
declare function gpu_close(p: CPtr): i32
declare function buf_open(gpu: CPtr): CPtr
declare function buf_close(p: CPtr): i32

class Gpu {
  readonly p: CPtr
  constructor() {
    this.p = gpu_open()
  }
  [Symbol.dispose](): void {
    gpu_close(this.p)
  }
}

class Buf {
  readonly p: CPtr
  constructor(gpu: Gpu) {
    this.p = buf_open(gpu.p)
  }
  [Symbol.dispose](): void {
    buf_close(this.p)
  }
}

const leak = (): Buf => {
  using g = new Gpu()
  return new Buf(g)
}

export const main = (): i32 => {
  using b = leak()
  return 0
}
