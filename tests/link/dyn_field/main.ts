// A field read through `Dyn<Shape>`: only `Shape`'s methods are reachable.
import { Dyn } from "nish:dyn"
import { Shape, Square } from "./shape"

export const main = (): void => {
  const s: Dyn<Shape> = new Square(2)
  console.log(s.side)
}
