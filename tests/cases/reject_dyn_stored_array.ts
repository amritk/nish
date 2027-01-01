// WP60 S2: an array of `Dyn<I>` stores each element, which stage 3 admits; refused until then.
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
  const shapes: Dyn<Shape>[] = []
  shapes.push(new Square(2))
  return shapes.length
}
