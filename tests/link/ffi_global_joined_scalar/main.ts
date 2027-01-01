// WP99 S8: `& CPtr` says a class is the struct itself, and an `i32` has no layout.
declare class Point {
  x: i32;
  y: i32;
}
declare const origin: i32 & CPtr;

export const main = (): i32 => {
  return 0;
};
