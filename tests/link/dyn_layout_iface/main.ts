// `Dyn<Point>` of an interface from another module that declares no method.
import { Dyn } from "nish:dyn"
import { Point } from "./shape"

const sum = (p: Dyn<Point>): i32 => 0

export const main = (): void => {
  console.log("unreached")
}
