// WP60 S3: a `Dyn<Shape>[]` holds each element as one word, the object's
// address with its class's tag in the 16 bits above it. The store joins the
// two, the load takes them apart again, and the object each element names is
// the one that was put there.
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

const makeShape = (i: i32): Dyn<Shape> => {
  if (i % 2 === 0) {
    return new Square(i);
  }
  return new Rect(i, 2);
};

const sumOf = (shapes: Dyn<Shape>[]): i32 => {
  let total = 0;
  for (let i = 0; i < shapes.length; i++) {
    total = total + shapes[i].area();
  }
  return total;
};

export const test = (): number => {
  const first: Dyn<Shape> = new Square(3);
  const shapes: Dyn<Shape>[] = [first, new Rect(4, 5)];
  for (let i = 0; i < 6; i++) {
    shapes.push(makeShape(i));
  }
  let total = sumOf(shapes);
  for (const shape of shapes) {
    total = total + shape.area();
  }
  shapes[1] = new Square(10);
  const last = shapes.pop();
  return total * 1000 + shapes[1].area() + last.area() * 100 + shapes.indexOf(first);
};
