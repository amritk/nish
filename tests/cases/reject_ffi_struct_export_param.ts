// WP99 S15: A C header describes an exported function's layout parameter; an N-API binding cannot.
declare class Point {
  x: i32
}

export const readX = (p: Point): i32 => p.x

export const main = (): number => {
  return 0
}
