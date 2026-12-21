// NL2906: An interface that declares methods is no type argument for its own constraint, since a call through `T` needs a class.
interface Shape {
  area(): i32;
}
const measure = <T extends Shape>(s: T): i32 => s.area();
export const main = (s: Shape): i32 => measure<Shape>(s);
