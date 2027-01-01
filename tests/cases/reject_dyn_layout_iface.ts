// WP60 S2: `Point` declares no method, so a `Dyn<Point>` has nothing to dispatch.
import { Dyn } from "nish:dyn"

interface Point {
  x: i32
  y: i32
}

const sum = (p: Dyn<Point>): i32 => 0

export const test = (): number => 0
