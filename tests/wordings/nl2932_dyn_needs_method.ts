// NL2932: `Dyn<X>` needs an interface that declares a method.
import { Dyn } from "nish:dyn"

interface Point {
  x: i32
  y: i32
}

const sum = (p: Dyn<Point>): i32 => 0

export const test = (): number => 0
