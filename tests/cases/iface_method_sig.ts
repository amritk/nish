// WP60 S1: an interface declares method signatures beside its fields, and a
// class that `implements` it defines each one. `total` reaches `area` through
// `T extends Shape`, which is a direct call to the bound class's method.
interface Shape {
  sides: i32;
  area(): i32;
  scale(by: i32): i32;
}

class Square implements Shape {
  sides: i32;
  side: i32;

  constructor(side: i32) {
    this.sides = 4;
    this.side = side;
  }

  area(): i32 {
    return this.side * this.side;
  }

  scale(by: i32): i32 {
    this.side = this.side * by;
    return this.side;
  }
}

class Strip implements Shape {
  sides: i32;
  long: i32;

  constructor(long: i32) {
    this.sides = 2;
    this.long = long;
  }

  area(): i32 {
    return this.long;
  }

  scale(by: i32): i32 {
    this.long = this.long + by;
    return this.long;
  }
}

const total = <T extends Shape>(s: T, by: i32): i32 => {
  s.scale(by);
  return s.area() + s.sides;
};

export const test = (): number => total(new Square(3), 2) * 100 + total(new Strip(5), 1);
