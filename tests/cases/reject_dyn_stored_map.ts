// WP60 S2: a `Map` value of `Dyn<I>` is a stored place, which stage 3 admits; refused until then.
import { Dyn } from "nish:dyn"

interface Shape {
  area(): i32
}

class Square implements Shape {
  side: i32
  constructor(side: i32) {
    this.side = side
  }
  area(): i32 {
    return this.side * this.side
  }
}

export const test = (): number => {
  const byName = new Map<string, Dyn<Shape>>()
  byName.set("a", new Square(2))
  return byName.size
}
