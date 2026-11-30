// WP89 S5b: a lent handle's pointer goes straight only to a `declare
// function`; a `new` is a Nish call, whose object could keep it.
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

class Holder {
  readonly p: CPtr
  constructor(p: CPtr) {
    this.p = p
  }
}

class User {
  n: i32
  constructor(chain: Chain) {
    const h = new Holder(chain.leaf)
    this.n = 0
  }
}

export const main = (): i32 => 0
