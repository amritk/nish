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

const doubled = <T extends Shape>(s: T): i32 => s.area() * 2;

export const test = (): i32 => doubled(new Square(3));
