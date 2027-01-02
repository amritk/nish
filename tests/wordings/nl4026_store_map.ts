// A private field as well: the store is kept between two calls from the page.
import { Rt, Signal, signal } from "nish/signals"

export class Counter {
  readonly count: Signal<i32>
  private readonly seen: Map<string, i32>

  constructor(rt: Rt) {
    this.count = signal(rt, 0)
    this.seen = new Map<string, i32>()
  }
}
