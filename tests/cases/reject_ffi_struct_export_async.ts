// WP99 S15: the promise addon refuses a layout parameter with no other output asking for it.
declare class Point {
  x: i32
}

export const readX = (p: Point): i32 => p.x

export const main = (): number => {
  return 0
}
