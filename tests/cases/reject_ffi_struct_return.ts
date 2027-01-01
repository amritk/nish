// WP27 S4.1: a bare class result would be a pointer to memory C keeps, so it is
// refused; WP99 S5 spells a struct C returns by value `ByValue<Point>`.
declare class Point {
  x: i32
}

declare function origin(): Point

export const main = (): number => {
  return 0
}
