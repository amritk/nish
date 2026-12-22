// WP60 S2: a `Dyn<I>` field is a stored place, which stage 3 admits; refused until then.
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

class Holder {
  shape: Dyn<Shape>
  constructor(shape: Dyn<Shape>) {
    this.shape = shape
  }
}

export const test = (): number => {
  const h = new Holder(new Square(3))
  return h.shape.area()
}
