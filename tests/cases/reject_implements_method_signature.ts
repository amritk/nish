// WP60: the class's method takes and returns what the interface declares.
interface Shape {
  area(): i32;
}

export class Square implements Shape {
  side: f64;

  constructor(side: f64) {
    this.side = side;
  }

  area(): f64 {
    return this.side * this.side;
  }
}
