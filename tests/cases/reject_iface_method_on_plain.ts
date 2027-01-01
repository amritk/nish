// WP60: a call on a plain `Shape` has no class to run the method of; the
// interface's methods are called through `<T extends Shape>`.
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

export const main = (): i32 => {
  const s: Shape = new Square(3);
  return s.area();
};
