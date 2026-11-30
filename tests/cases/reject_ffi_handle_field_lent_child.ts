// WP89 S5b: the pointer of a handle a field owns is read by that handle's
// own methods, not as `this.chain.leaf`.
declare function slot_open(): CPtr
declare function slot_child(parent: CPtr): CPtr
declare function slot_close(p: CPtr): i32
declare function slot_use(parent: CPtr, p: CPtr): i32

class Chain {
  readonly root: CPtr
  readonly leaf: CPtr
  constructor() {
    this.root = slot_open()
    this.leaf = slot_child(this.root)
  }
  [Symbol.dispose](): void {
    slot_close(this.leaf)
    slot_close(this.root)
  }
}

class Part {
  readonly chain: Chain
  readonly p: CPtr
  constructor(chain: Chain) {
    this.chain = chain
    this.p = slot_open()
  }
  use(): i32 {
    return slot_use(this.chain.leaf, this.p)
  }
  [Symbol.dispose](): void {
    slot_close(this.p)
  }
}

export const main = (): i32 => 0
