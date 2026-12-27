// WP99 S15: A C header describes an exported class holding a C struct layout; an N-API binding cannot.
declare class Point {
  x: i32
}

export class Holder {
  p: Point
  constructor() {
    this.p = new Point()
  }
}

export const main = (): number => {
  return 0
}
