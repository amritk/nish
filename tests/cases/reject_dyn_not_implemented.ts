// WP60 S2: `Circle` has an `area` of the right shape but does not declare `implements Shape`.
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

class Circle {
  r: i32
  constructor(r: i32) {
    this.r = r
  }
  area(): i32 {
    return 3 * this.r * this.r
  }
}

export const test = (): number => {
  const s: Dyn<Shape> = new Circle(2)
  return s.area()
}
