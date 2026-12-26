// a `Dyn<I>` field is a stored place, which stage 3 admits; refused until then.
import { Dyn } from "nish:dyn"
import { Shape, Square } from "./shape"

class Holder {
  shape: Dyn<Shape>
  constructor(shape: Dyn<Shape>) {
    this.shape = shape
  }
}

export const main = (): void => {
  console.log(run())
}

const run = (): i32 => {
  const h = new Holder(new Square(3))
  return h.shape.area()
}
