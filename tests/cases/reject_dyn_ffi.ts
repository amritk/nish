// WP60 S2: a `Dyn<I>` handed to a `declare function`: C cannot hold its tag.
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
declare function c_area(s: Dyn<Shape>): i32

export const test = (): number => c_area(new Square(2))
