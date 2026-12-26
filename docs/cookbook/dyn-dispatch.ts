import { Dyn } from "nish:dyn"

interface Shape {
  area(): i32
}

class Square implements Shape {
  side: i32 = 3

  area(): i32 {
    return this.side * this.side
  }
}

class Strip implements Shape {
  long: i32 = 5

  area(): i32 {
    return this.long
  }
}

const pick = (wide: boolean): Dyn<Shape> => (wide ? new Strip() : new Square())

export const test = (wide: boolean): i32 => pick(wide).area()
