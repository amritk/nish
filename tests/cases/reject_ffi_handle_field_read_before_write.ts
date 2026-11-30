// WP89 S5b: in the constructor a native field is read only once an earlier
// statement wrote it; `leaf` is opened from `root` before `root` is open.
declare function slot_open(): CPtr
declare function slot_child(parent: CPtr): CPtr
declare function slot_close(p: CPtr): i32

class Chain {
  readonly leaf: CPtr
  readonly root: CPtr
  constructor() {
    this.leaf = slot_child(this.root)
    this.root = slot_open()
  }
  [Symbol.dispose](): void {
    slot_close(this.root)
    slot_close(this.leaf)
  }
}

export const main = (): i32 => 0
