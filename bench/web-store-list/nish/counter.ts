/** The counter as a store class: a page makes it with `createStore` of `nish/store`. */
import { Rt, Signal, signal } from "nish/signals"

/** A count and the one action that changes it. */
export class Counter {
  readonly count: Signal<i32>

  /**
   * A counter at 0.
   * @param rt - what the store keeps its signals in
   */
  constructor(rt: Rt) {
    this.count = signal(rt, toI32(0))
  }

  /** Adds one to the count, which stops at a billion rather than overflowing. */
  increment(): void {
    const now = this.count.get()
    if (now >= 0 && now < 1000000000) {
      this.count.set(now + 1)
    }
  }
}
