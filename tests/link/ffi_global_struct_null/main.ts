// WP99 S8: the name is the struct itself, whose address is never null.
declare class Point {
  x: i32;
  y: i32;
}
declare const origin: (Point | null) & CPtr;

export const main = (): i32 => {
  return 0;
};
