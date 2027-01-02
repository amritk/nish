// A region is an arena of its own, and the store's root storage outlives every arena but the heap's.
import { Rt, Signal, signal } from "nish/signals"
import { free, region } from "nish:region"

class Box {
  size: i32 = 7
}

const make = (): Box => new Box()

export const use = (): i32 => {
  const boxes = region(make)
  free(boxes)
  return 1
}

export class Counter {
  readonly count: Signal<i32>

  constructor(rt: Rt) {
    this.count = signal(rt, 0)
  }
}
