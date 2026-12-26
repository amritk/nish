// WP60 S2: the direct form of dyn_set_of_one, whose IR it must equal.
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

const areaOf = (s: Square): i32 => s.area();

export const test = (): number => areaOf(new Square(7));
