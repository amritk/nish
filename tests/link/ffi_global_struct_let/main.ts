// WP99 S8: a struct variable is read by copying it out, never assigned, so
// `declare let` has nothing to allow.
declare class Point {
  x: i32;
  y: i32;
}
declare let origin: Point & CPtr;

export const main = (): i32 => {
  return 0;
};
