// WP60: inferring `T` as `Shape` from a plain `Shape` argument is refused the
// same way as writing it.
interface Shape {
  area(): i32;
}

const measure = <T extends Shape>(s: T): i32 => s.area();

export const main = (s: Shape): i32 => measure(s);
