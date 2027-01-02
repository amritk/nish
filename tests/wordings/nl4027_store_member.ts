// An array of numbers reaches the page through a signal or not at all.
import { Rt, Signal, signal } from "nish/signals"

export class Counter {
  readonly count: Signal<i32>
  readonly past: i32[]

  constructor(rt: Rt) {
    this.count = signal(rt, 0)
    this.past = []
  }
}
