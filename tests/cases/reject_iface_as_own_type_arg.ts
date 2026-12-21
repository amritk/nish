// WP60: `Shape` declares a method, so it is no `T` in `<T extends Shape>`: a
// call through `T` needs a class, and a plain `Shape` names none.
interface Shape {
  area(): i32;
}

class Holder<T extends Shape> {
  item: T;
  constructor(item: T) {
    this.item = item;
  }
}

export const run = (h: Holder<Shape>): i32 => h.item.area();
