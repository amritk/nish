// A store class with a method that panics, which needs `--allow-panics`: the
// store_class section reads that one panic ends every store of the entry
// (panics.drive.mjs).
import { Rt, Signal, signal } from "nish/signals"

export class Shelf {
  readonly picked: Signal<i32>
  private readonly slots: i32[]
  constructor(rt: Rt) {
    this.picked = signal(rt, toI32(0))
    this.slots = [1, 2, 3]
  }
  /** Panics for an index outside `slots`. */
  pick(i: i32): i32 {
    this.picked.set(i)
    return this.slots[i]
  }
}
