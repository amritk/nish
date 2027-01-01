// WP60: the number of parameters is part of the signature the class must match.
interface Shape {
  scale(by: f64): f64;
}

export class Square implements Shape {
  side: f64;

  constructor(side: f64) {
    this.side = side;
  }

  scale(by: f64, again: f64): f64 {
    return this.side * by * again;
  }
}
