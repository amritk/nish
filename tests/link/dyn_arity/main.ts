// `Dyn` with two type arguments: it takes one interface.
import { Dyn } from "nish:dyn"
import { Shape, Square } from "./shape"

const areaOf = (s: Dyn<Shape, Shape>): i32 => 0

export const main = (): void => {
  console.log(new Square(2).side)
}
