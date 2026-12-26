// WP60 S2: `===` and `!==` on two `Dyn<Shape>` compare the objects by
// identity, pointer and tag together: two `Square`s with the same side are
// still two objects. `dyn_eq_no_fields` is where the tag decides.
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

class Rect implements Shape {
  w: i32;
  h: i32;
  constructor(w: i32, h: i32) {
    this.w = w;
    this.h = h;
  }
  area(): i32 {
    return this.w * this.h;
  }
}

const pick = (wide: boolean, s: Square, r: Rect): Dyn<Shape> => {
  if (wide) {
    return r;
  }
  return s;
};

export const main = (): void => {
  const s = new Square(3);
  const twin = new Square(3);
  const r = new Rect(2, 5);
  const a: Dyn<Shape> = pick(false, s, r);
  const b: Dyn<Shape> = pick(false, s, r);
  const c: Dyn<Shape> = pick(true, s, r);
  const d: Dyn<Shape> = pick(false, twin, r);
  console.log(a === b);
  console.log(a === c);
  console.log(a !== c);
  console.log(a === d);
  console.log(a !== b);
};
