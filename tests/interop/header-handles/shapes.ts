// A handle class of a module the library's entry imports, owned by one of the
// entry's.
declare function slot_open(id: i32): CPtr
declare function slot_close(p: CPtr): void
declare function slot_read(p: CPtr): i32

/** A native slot, closed by one untested call. */
export class Slot {
  readonly p: CPtr
  constructor(id: i32) {
    this.p = slot_open(id)
  }
  read(): i32 {
    return slot_read(this.p)
  }
  [Symbol.dispose](): void {
    slot_close(this.p)
  }
}

export const openSlot = (id: i32): Slot => new Slot(id)
