// WP60 S2 (§5.3): under `-g` a `Dyn<I>` is described as its tag and its object,
// and one whose interface has a single class in the program as that class's
// pointer, which is what the value is.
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
    return this.side * 2
  }
}

class Line implements Shape {
  area(): i32 {
    return 0
  }
}

interface Clock {
  now(): i32
}

class Fixed implements Clock {
  now(): i32 {
    return 7
  }
}

const areaOf = (s: Dyn<Shape>): i32 => s.area()
const read = (c: Dyn<Clock>): i32 => c.now()

export const main = (): i32 => {
  const square: Dyn<Shape> = new Square(3)
  const clock: Dyn<Clock> = new Fixed()
  console.log(`${areaOf(square)} ${areaOf(new Line())} ${read(clock)}`)
  return 0
}
