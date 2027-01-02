// A method of the page's store takes and gives what one call can carry.
import { Rt, Signal, signal } from "nish/signals"

export class Counter {
  readonly count: Signal<i32>

  constructor(rt: Rt) {
    this.count = signal(rt, 0)
  }

  addAll(values: i32[]): void {
    for (const value of values) this.count.set(value)
  }
}
