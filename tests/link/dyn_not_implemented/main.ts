// `Circle` has an `area` of the right shape but does not declare `implements Shape`.
import { Dyn } from "nish:dyn"
import { Shape } from "./shape"

class Circle {
  r: i32
  constructor(r: i32) {
    this.r = r
  }
  area(): i32 {
    return 3 * this.r * this.r
  }
}

export const main = (): void => {
  console.log(run())
}

const run = (): i32 => {
  const s: Dyn<Shape> = new Circle(2)
  return s.area()
}
