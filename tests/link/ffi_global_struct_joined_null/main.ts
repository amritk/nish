// WP99 S8: the struct is joined with a `CPtr`, not with one that may be null.
declare class Point {
  x: i32;
  y: i32;
}
declare const origin: Point & (CPtr | null);

export const main = (): i32 => {
  return 0;
};
