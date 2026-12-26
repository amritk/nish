// WP60 S2: a `Dyn<I>` parameter of an exported function, which a host can call: C cannot hold its tag.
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

export const areaOf = (s: Dyn<Shape>): i32 => {
  return s.area()
}

export const test = (): number => areaOf(new Square(2))
