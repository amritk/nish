// WP99 S15: an exported interface cannot have a layout field where a `.d.ts` describes its declaration.
declare class Point {
  x: i32
}

export interface Placed {
  p: Point
}

export const main = (): number => {
  return 0
}
