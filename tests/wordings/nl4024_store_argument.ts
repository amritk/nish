// The page calls `createStore(Todos)` and hands the constructor nothing.
import { Rt, Signal, signal } from "nish/signals"

export class Counter {
  readonly count: Signal<i32>

  constructor(rt: Rt, start: i32) {
    this.count = signal(rt, start)
  }
}
