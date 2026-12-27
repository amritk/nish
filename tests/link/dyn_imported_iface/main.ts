// A `Dyn<Shape>` of an imported interface in a parameter and a return: pass 1
// reads these signatures before the import is bound, so the check waits for it.
import { Dyn } from "nish:dyn"
import { Rect, Shape, Square } from "./shape"

const pick = (wide: boolean): Dyn<Shape> => {
  if (wide) {
    return new Rect(2, 5)
  }
  return new Square(3)
}

const areaOf = (s: Dyn<Shape>): i32 => s.area()

export const main = (): void => {
  console.log(areaOf(pick(false)))
  console.log(areaOf(pick(true)))
}
