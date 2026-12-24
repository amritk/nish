// NL2922: A plain interface value names no class, so it has no tag to become a `Dyn<I>`.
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

const wrap = <T extends Shape>(s: T): i32 => {
  const plain: Shape = s
  const d: Dyn<Shape> = plain
  return d.area()
}

export const test = (): number => wrap(new Square(2))
