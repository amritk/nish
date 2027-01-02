// The generated module names each `X` of a `Store<X>`, and can import no generic class it was not handed.
import { Rt, Signal, signal, Store } from "nish/signals"

class Box<T> {
  readonly value: T

  constructor(value: T) {
    this.value = value
  }
}

export class Counter {
  readonly count: Signal<i32>

  constructor(rt: Rt, boxes: Store<Box<i32>>) {
    this.count = signal(rt, 0)
  }
}
