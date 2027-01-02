// The loader answers the page's reads of `memory` itself, so a class of that name has no place.
import { Rt, Signal, signal } from "nish/signals"

export class memory {
  readonly count: Signal<i32>

  constructor(rt: Rt) {
    this.count = signal(rt, 0)
  }
}
