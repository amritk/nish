// NL2906: An interface that declares methods is no type argument for its own constraint, since a call through `T` needs a class.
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
