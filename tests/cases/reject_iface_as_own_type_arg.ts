// WP60: `Shape` declares a method, so it is no `T` in `<T extends Shape>`: a
// call through `T` needs a class, and a plain `Shape` names none.
interface Shape {
  area(): i32;
}

const measure = <T extends Shape>(s: T): i32 => s.area();

export const main = (s: Shape): i32 => measure<Shape>(s);
