// WP89 S5b: in the constructor a native field is read only once an earlier
// statement wrote it; the write the read stands in has not happened yet.
declare function slot_open(): CPtr
declare function slot_child(parent: CPtr): CPtr
declare function slot_close(p: CPtr): i32

class Loop {
  readonly root: CPtr
  constructor() {
    this.root = slot_child(this.root)
  }
  [Symbol.dispose](): void {
    slot_close(this.root)
  }
}

export const main = (): i32 => 0
