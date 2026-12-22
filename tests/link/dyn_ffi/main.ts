// a `Dyn<I>` parameter of an exported function: C cannot hold its tag.
import { Dyn } from "nish:dyn"
import { Shape, Square } from "./shape"

export function areaOf(s: Dyn<Shape>): i32 {
  return s.area()
}

export const main = (): void => {
  console.log(areaOf(new Square(2)))
}
