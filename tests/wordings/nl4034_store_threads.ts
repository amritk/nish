// The refusal is the program's: no field of the store names what `nish/threads` exports.
import { Rt, Signal, signal } from "nish/signals"
import { AtomicI32 } from "nish/threads"

export const use = (): i32 => {
  const seen = new AtomicI32(0)
  return seen.load()
}

export class Counter {
  readonly count: Signal<i32>

  constructor(rt: Rt) {
    this.count = signal(rt, 0)
  }
}
