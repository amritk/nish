// `Square` defines `area` with another return type than `Shape` declares, so
// it does not implement it: a call through `<T extends Shape>` would read an
// `f64` where it expects an `i32`.
interface Shape {
  area(): i32;
}

class Square implements Shape {
  side: f64;
  constructor(side: f64) {
    this.side = side;
  }
  area(): f64 {
    return this.side * this.side;
  }
}

export const main = (): void => {
  console.log(new Square(2).side);
};
