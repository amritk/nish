// The page sends any i32, and nothing but a panic could refuse one outside the range.
import { Rt, Signal, signal } from "nish/signals"

export class Counter {
  readonly count: Signal<i32>

  constructor(rt: Rt) {
    this.count = signal(rt, 0)
  }

  put(percent: integer<0, 100>): void {
    this.count.set(percent)
  }
}
