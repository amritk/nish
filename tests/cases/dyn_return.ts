// WP60 S2: a function returns `Dyn<Shape>`, chosen at run time, and its caller
// dispatches on the value it gets back; a method that takes an argument.
import { Dyn } from "nish:dyn";

interface Shape {
  scaled(by: i32): i32;
}

class Square implements Shape {
  side: i32;
  constructor(side: i32) {
    this.side = side;
  }
  scaled(by: i32): i32 {
    return this.side * this.side * by;
  }
}

class Line implements Shape {
  len: i32;
  constructor(len: i32) {
    this.len = len;
  }
  scaled(by: i32): i32 {
    return this.len + by;
  }
}

const pick = (i: i32): Dyn<Shape> => {
  if (i % 2 === 0) {
    return new Square(i);
  }
  return new Line(i);
};

export const test = (): number => {
  let total = 0;
  for (let i = 0; i < 5; i++) {
    total = total + pick(i).scaled(10);
  }
  return total;
};
