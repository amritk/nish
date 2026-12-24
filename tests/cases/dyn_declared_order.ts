// Tags and a dispatcher's arms follow the order the classes are declared, with
// generic instances after them, and not the order the conversions are written:
// `pick` converts them in the opposite order.
import { Dyn } from "nish:dyn"

interface Shape {
  area(): i32
}

const pick = (k: i32): Dyn<Shape> => {
  if (k === 0) {
    return new Box<i64>(4)
  }
  if (k === 1) {
    return new C(3)
  }
  if (k === 2) {
    return new B(2)
  }
  return new A(1)
};

class Box<T> implements Shape {
  side: i32
  constructor(side: i32) {
    this.side = side
  }
  area(): i32 {
    return this.side
  }
}

class A implements Shape {
  side: i32
  constructor(side: i32) {
    this.side = side
  }
  area(): i32 {
    return this.side
  }
}

class B implements Shape {
  side: i32
  constructor(side: i32) {
    this.side = side
  }
  area(): i32 {
    return this.side
  }
}

class C implements Shape {
  side: i32
  constructor(side: i32) {
    this.side = side
  }
  area(): i32 {
    return this.side
  }
}

export const main = (): number => {
  for (let k: i32 = 0; k < 4; k++) {
    console.log(pick(k).area())
  }
  return 0
};
