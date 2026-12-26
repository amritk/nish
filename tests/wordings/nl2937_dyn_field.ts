// NL2937: A `Dyn<I>` reaches only its interface's methods, not a class's fields.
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
  const s: Dyn<Shape> = new Square(2)
  return s.side
}
