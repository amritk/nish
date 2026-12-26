// a plain `Shape` names no class, so it has no tag to become a `Dyn<Shape>`.
import { Dyn } from "nish:dyn"
import { Shape, Square } from "./shape"

const wrap = <T extends Shape>(s: T): i32 => {
  const plain: Shape = s
  const d: Dyn<Shape> = plain
  return d.area()
}

export const main = (): void => {
  console.log(wrap(new Square(2)))
}
