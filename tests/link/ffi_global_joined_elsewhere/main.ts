// WP99 S8: `&` joins types in a C variable alone, so a module constant has none.
declare class Point {
  x: i32;
  y: i32;
}
const origin: Point & CPtr = 0;

export const main = (): i32 => {
  return 0;
};
