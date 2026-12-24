// NL2919: `Dyn` takes exactly one type argument.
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

const f = (s: Dyn<Shape, Shape>): i32 => 0
export const test = (): number => 0
