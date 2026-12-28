// WP99 S15: An exported class's method cannot take a C struct layout where an N-API binding describes it.
declare class Point {
  x: i32
}

export class Reader {
  n: i32 = 0
  read(p: Point): i32 {
    return p.x + this.n
  }
}

export const main = (): number => {
  return 0
}
