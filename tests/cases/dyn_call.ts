// WP60 S2: a `Dyn<Shape>` local holds any class that implements `Shape`, and
// `s.area()` on it is one call to the place's dispatcher: a switch on the tag
// with a direct call per member and the last member as the `default` arm.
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

class Tri implements Shape {
  b: i32;
  h: i32;
  constructor(b: i32, h: i32) {
    this.b = b;
    this.h = h;
  }
  area(): i32 {
    return (this.b * this.h) / 2;
  }
}

const areaOf = (s: Dyn<Shape>): i32 => s.area();

export const test = (): number => {
  let total = 0;
  for (let i = 0; i < 6; i++) {
    let s: Dyn<Shape> = new Square(i);
    if (i % 3 === 1) {
      s = new Rect(i, 2);
    } else if (i % 3 === 2) {
      s = new Tri(i, 4);
    }
    total = total + areaOf(s);
  }
  return total;
};
