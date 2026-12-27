// NL2935: A `Dyn<I>` lives in locals, parameters and returns, not in a stored place.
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
