// WP60 S2: a `Dyn<Shape>` cannot become a `Dyn<Named>`: its tag indexes `Shape`'s dispatchers.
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

interface Named {
  area(): i32
}

export const test = (): number => {
  const s: Dyn<Shape> = new Square(2)
  const n: Dyn<Named> = s
  return n.area()
}
