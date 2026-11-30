// WP89 S5b: a lent handle's pointer may reach a `declare function`, but not
// the close its owner's dispose calls on it.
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

class User {
  n: i32
  constructor() {
    this.n = 0
  }
  drop(chain: Chain): i32 {
    return slot_close(chain.leaf)
  }
}

export const main = (): i32 => 0
