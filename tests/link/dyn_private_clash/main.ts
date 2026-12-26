// WP60 S2 beside WP57 S3d: this module and `b.ts` each keep a private `Shape`
// and a private `Square` of their own. A `Dyn<Shape>` here switches over this
// module's classes, one there over the other's, and neither set holds a class
// of the other.
import { Dyn } from "nish:dyn"
import { other } from "./b"

interface Shape {
  side: i32
  area(): i32
}

class Square implements Shape {
  side: i32

  constructor(side: i32) {
    this.side = side
  }

  area(): i32 {
    return this.side
  }
}

class Line implements Shape {
  side: i32

  constructor(side: i32) {
    this.side = side
  }

  area(): i32 {
    return 0
  }
}

const areaOf = (shape: Dyn<Shape>): i32 => shape.area()

export const main = (): i32 => {
  console.log(`${areaOf(new Square(3))} ${areaOf(new Line(4))}`)
  console.log(other(false))
  console.log(other(true))
  return 0
}
