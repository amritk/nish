// WP89 S5b: a child native object is opened from its parent's pointer. The
// driver (`ffi_handle_lent.c`) prints ` oN` for each open (` pN` after it for
// the parent it was given), ` cN` for each close and ` xN` for each use, and
// prints a handle still open when an export returns. `Chain` opens its second
// pointer from its first, which its constructor wrote a statement before, and
// `Gpu` does the same through a `const` and a conditional, for a parent that
// may be `null`. `Part` and `Buffer` open theirs from the pointer of a handle
// lent to their constructor, and their methods use it again; `Buffer` binds
// it to a `const` to test it for `null` first. `twice` reads the pointer of a
// handle a `using` holds.
declare class Inst {}
declare class Dev {}
declare class Buf {}
declare function slot_open(): CPtr
declare function slot_child(parent: CPtr): CPtr
declare function slot_close(p: CPtr): i32
declare function slot_use(parent: CPtr, p: CPtr): i32
declare function inst_open(fail: i32): Inst | null
declare function inst_close(p: Inst): i32
declare function dev_open(i: Inst): Dev | null
declare function dev_close(p: Dev): i32
declare function buf_open(d: Dev, n: i32): Buf | null
declare function buf_close(p: Buf): i32
declare function buf_size(d: Dev, b: Buf): i32

class Chain {
  readonly root: CPtr
  readonly leaf: CPtr
  constructor() {
    this.root = slot_open()
    this.leaf = slot_child(this.root)
  }
  use(): i32 {
    return slot_use(this.root, this.leaf)
  }
  [Symbol.dispose](): void {
    slot_close(this.leaf)
    slot_close(this.root)
  }
}

class Part {
  readonly p: CPtr
  constructor(chain: Chain) {
    this.p = slot_child(chain.leaf)
  }
  use(chain: Chain): i32 {
    return slot_use(chain.leaf, this.p)
  }
  [Symbol.dispose](): void {
    slot_close(this.p)
  }
}

class Gpu {
  readonly inst: Inst | null
  readonly dev: Dev | null
  constructor(fail: i32) {
    this.inst = inst_open(fail)
    const i = this.inst
    this.dev = i !== null ? dev_open(i) : null
  }
  [Symbol.dispose](): void {
    const d = this.dev
    if (d !== null) {
      dev_close(d)
    }
    const i = this.inst
    if (i !== null) {
      inst_close(i)
    }
  }
}

class Buffer {
  readonly buf: Buf | null
  constructor(gpu: Gpu, n: i32) {
    const d = gpu.dev
    this.buf = d !== null ? buf_open(d, n) : null
  }
  size(gpu: Gpu): i32 {
    const d = gpu.dev
    const b = this.buf
    if (d === null || b === null) {
      return -1
    }
    return buf_size(d, b)
  }
  [Symbol.dispose](): void {
    const b = this.buf
    if (b !== null) {
      buf_close(b)
    }
  }
}

class Twice {
  n: i32
  constructor() {
    this.n = 0
  }
  twice(): i32 {
    using c = new Chain()
    return slot_use(c.root, c.leaf) + c.use()
  }
}

export const chain = (): i32 => {
  using c = new Chain()
  using p = new Part(c)
  return c.use() + p.use(c)
}

export const buffer = (fail: i32): i32 => {
  using g = new Gpu(fail)
  using b = new Buffer(g, 7)
  return b.size(g)
}

export const twice = (): i32 => new Twice().twice()
