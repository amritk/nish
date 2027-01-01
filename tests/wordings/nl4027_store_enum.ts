// An enum is an i32 in the module, and no enum crosses to JavaScript.
import { Rt, Signal, signal } from "nish/signals"

enum Hue {
  Red,
  Green,
}

export class Lamp {
  readonly hue: Signal<Hue>

  constructor(rt: Rt) {
    const start: Hue = Hue.Red
    this.hue = signal(rt, start)
  }
}
