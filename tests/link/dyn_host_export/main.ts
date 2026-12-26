// A `Dyn<I>` parameter of a function a wasm32 host can call: the host cannot hold its tag.
import { Dyn } from "nish:dyn"
import { Shape, Square } from "./shape"

export const areaOf = (s: Dyn<Shape>): i32 => {
  return s.area()
}

export const main = (): void => {
  console.log(areaOf(new Square(2)))
}
