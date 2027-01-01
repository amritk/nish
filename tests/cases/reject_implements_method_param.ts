// WP60: a parameter's type is part of the signature the class must match.
interface Shape {
  scale(by: i32): i32;
}

export class Square implements Shape {
  side: i32;

  constructor(side: i32) {
    this.side = side;
  }

  scale(by: f64): i32 {
    return this.side * toI32(by);
  }
}
