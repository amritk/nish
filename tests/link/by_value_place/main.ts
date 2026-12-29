// `ByValue` says how a struct crosses to C, so it means nothing on a function
// written in Nish, a field or an alias: each is refused where it is
// written.
declare class Point {
  x: f64
  y: f64
}

type Alias = ByValue<Point>

class Holder {
  at: ByValue<Point>
  constructor(at: Point) {
    this.at = at
  }
}

const taken = (p: ByValue<Point>): f64 => p.x
const given = (): ByValue<Point> => new Point()

// Naming no struct is the same mistake there, not a second one.
const bare = (p: ByValue): void => {}

export const main = (): i32 => {
  return taken(given()) === 0 ? 0 : 1
}
