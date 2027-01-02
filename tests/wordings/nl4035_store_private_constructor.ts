// The page calls the constructor, which `private` keeps for the class itself.
import { Rt, Signal, signal } from "nish/signals"

export class Counter {
  readonly count: Signal<i32>

  private constructor(rt: Rt) {
    this.count = signal(rt, 0)
  }
}
