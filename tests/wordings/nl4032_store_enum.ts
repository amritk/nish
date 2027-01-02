// A method follows the rule of a signal's value: no enum crosses to JavaScript.
import { Rt, Signal, signal } from "nish/signals"

enum Hue {
  Red,
  Green,
}

export class Lamp {
  readonly lit: Signal<boolean>

  constructor(rt: Rt) {
    this.lit = signal(rt, false)
  }

  paint(hue: Hue): void {
    this.lit.set(hue === Hue.Red)
  }
}
