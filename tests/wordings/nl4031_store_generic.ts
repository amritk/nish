// The page has no type argument to give, so a method with type parameters stays inside.
import { Rt, Signal, signal } from "nish/signals"

export class Counter {
  readonly count: Signal<i32>

  constructor(rt: Rt) {
    this.count = signal(rt, 0)
  }

  first<T>(a: T, _b: T): T {
    return a
  }
}
