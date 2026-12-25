// WP99 S8: the struct is joined with a `CPtr` and nothing else.
declare class Point {
  x: i32;
  y: i32;
}
declare const origin: Point & CPtr & Point;

export const main = (): i32 => {
  return 0;
};
