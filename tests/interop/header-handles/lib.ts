// WP99 S15: every way an export names a handle class, called by host.c, which
// also holds the C side the handles close.
import { openSlot, Slot } from "./shapes"

declare class Gate {}
declare function gate_open(id: i32): Gate | null
declare function gate_close(g: Gate): void

/** Two owned fields, one that may be none and one that is another handle. */
export class Pair {
  readonly gate: Gate | null
  readonly slot: Slot
  constructor(id: i32, slot: Slot) {
    this.gate = gate_open(id)
    this.slot = slot
  }
  open(): boolean {
    const g = this.gate
    return g !== null
  }
  [Symbol.dispose](): void {
    const g = this.gate
    if (g !== null) {
      gate_close(g)
    }
  }
}

export const makePair = (id: i32, slot: i32): Pair => new Pair(id, openSlot(slot))
export const maybePair = (id: i32, slot: i32): Pair | null => {
  if (id < 0) {
    return null
  }
  return new Pair(id, openSlot(slot))
}
export const tryPair = (id: i32, slot: i32): Result<Pair, i32> => {
  if (id < 0) {
    return Err(id)
  }
  return Ok(new Pair(id, openSlot(slot)))
}

export const isOpen = (p: Pair): boolean => p.open()
export const isThere = (p: Pair | null): boolean => p !== null
export const readSlot = (s: Slot): i32 => s.read()
export const makeSlot = (id: i32): Slot => new Slot(id)

/** Kept in the module: the header offers no free for it, so names none. */
class Hidden {
  readonly p: CPtr
  constructor() {
    this.p = hidden_open()
  }
  [Symbol.dispose](): void {
    hidden_close(this.p)
  }
}
declare function hidden_open(): CPtr
declare function hidden_close(p: CPtr): void
export const hidden = (): i32 => {
  using h = new Hidden()
  return 7
}

/** Named as a typedef <stddef.h> has. */
export class size_t {
  readonly p: CPtr
  constructor() {
    this.p = hidden_open()
  }
  [Symbol.dispose](): void {
    hidden_close(this.p)
  }
}
export const makeSize = (): size_t => new size_t()
