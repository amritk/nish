// The field of an item follows the rule of a signal's value: no enum crosses to JavaScript.
import { ListSignal, Rt } from "nish/signals"

enum Hue {
  Red,
  Green,
}

class Lamp {
  readonly hue: Hue

  constructor(hue: Hue) {
    this.hue = hue
  }
}

export class Lamps {
  readonly all: ListSignal<Lamp>

  constructor(rt: Rt) {
    this.all = new ListSignal<Lamp>(rt)
  }
}
