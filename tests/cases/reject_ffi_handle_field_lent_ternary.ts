// WP89 S5b: a lent handle's pointer goes straight to a `declare function`;
// a conditional that yields it is a second name for it.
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
  constructor(chain: Chain, leaf: boolean) {
    this.n = slot_use(chain.root, leaf ? chain.leaf : chain.root)
  }
}

export const main = (): i32 => 0
