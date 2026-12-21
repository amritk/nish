// NL2907: A method called on a plain interface value names no class to run; call it through `<T extends I>`.
interface Shape {
  area(): i32;
}
export const main = (s: Shape): i32 => s.area();
