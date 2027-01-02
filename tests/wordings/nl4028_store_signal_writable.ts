// The page watches the signal the constructor made.
import { Rt, Signal, signal } from "nish/signals"

export class Counter {
  count: Signal<i32>

  constructor(rt: Rt) {
    this.count = signal(rt, 0)
  }
}
