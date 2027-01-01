// A store class with a method that panics, which needs `--allow-panics`: the
// store_class section reads what a signal with a range writes, whose `set` can
// panic on any target, and that one panic ends every store of the entry
// (panics.drive.mjs).
import { Rt, Signal, signal, Store } from "nish/signals"

type Percent = integer<0, 100>

export class Shelf {
  readonly picked: Signal<i32>
  readonly full: Signal<Percent>
  private readonly slots: i32[]
  constructor(rt: Rt, fulls: Store<Signal<Percent>>) {
    const none: Percent = 0
    this.full = signal(rt, none)
    this.picked = signal(rt, toI32(0))
    this.slots = [1, 2, 3]
  }
  /** What was full before, and `percent` when it is one. */
  fill(percent: i32): Percent {
    const before = this.full.get()
    if (percent >= 0 && percent <= 100) this.full.set(percent)
    return before
  }
  /** Panics for an index outside `slots`. */
  pick(i: i32): i32 {
    this.picked.set(i)
    return this.slots[i]
  }
}
