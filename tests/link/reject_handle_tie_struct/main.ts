// WP99 D10: a C struct filled in from a handle holds its pointer, so a handle
// opened from that struct is tied to the `Dev`, though no argument names it.
declare function dev_open(): CPtr
declare function dev_close(p: CPtr): void
declare function buf_close(p: CPtr): void

declare class Desc {
  dev: CPtr
  size: i32
}
declare function desc_set(desc: Desc, dev: CPtr): void
declare function buf_open_desc(desc: Desc): CPtr

class Dev {
  readonly p: CPtr
  constructor() {
    this.p = dev_open()
  }
  fill(desc: Desc): void {
    desc_set(desc, this.p)
  }
  [Symbol.dispose](): void {
    dev_close(this.p)
  }
}

class Made {
  readonly p: CPtr
  constructor(desc: Desc) {
    this.p = buf_open_desc(desc)
  }
  [Symbol.dispose](): void {
    buf_close(this.p)
  }
}

const make = (): Made => {
  using dev = new Dev()
  const desc = new Desc()
  dev.fill(desc)
  return new Made(desc)
}

export const main = (): i32 => {
  return 0
}
