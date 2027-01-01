// WP60 S2: a `Dyn<Shape>` that only ever holds `Square` has a set of one, and
// its call is the direct call: the IR equals dyn_set_of_one_direct's.
import { Dyn } from "nish:dyn";

interface Shape {
  area(): i32;
}

class Square implements Shape {
  side: i32;
  constructor(side: i32) {
    this.side = side;
  }
  area(): i32 {
    return this.side * this.side;
  }
}

const areaOf = (s: Dyn<Shape>): i32 => s.area();

export const test = (): number => areaOf(new Square(7));
