// WP60: an object literal typed as an interface that declares methods would
// be a plain object under Node, with none of them; such a value is made by
// `new` of a class that implements it.
interface Shape {
  sides: i32;
  area(): i32;
}

class Square implements Shape {
  sides: i32;

  constructor() {
    this.sides = 4;
  }

  area(): i32 {
    return 9;
  }
}

export const main = (): i32 => {
  const s: Shape = { sides: 4 };
  return s.sides + new Square().area();
};
