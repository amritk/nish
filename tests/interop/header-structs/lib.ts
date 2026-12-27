// Every place an export may put a `declare class`: a parameter, a result, a
// `| null`, a `Result` arm, a field and a method of an exported class, and a
// field of a private one. `Hidden` is reached by none, so the header omits it.
import { dial, makePacket, packetSum } from "./shapes"

declare class Point {
  x: i32
  y: i64
}

declare class OnlyInField {
  small: i8
  wide: u64
}

declare class Hidden {
  h: i32
}

export class Box {
  at: Point
  extra: OnlyInField

  constructor(at: Point) {
    this.at = at
    this.extra = new OnlyInField()
    this.extra.wide = toU64(5)
  }

  move(by: Point): i32 {
    this.at.x = this.at.x + by.x
    return this.at.x
  }
}

class Holder {
  held: Point
  constructor() {
    this.held = new Point()
  }
}

export const point = (x: i32): Point => {
  const p = new Point()
  p.x = x
  p.y = toI64(x) * 2
  return p
}

export const xOr = (p: Point | null, other: i32): i32 => (p === null ? other : p.x)

export const checked = (x: i32): Result<Point, string> => (x < 0 ? Err("negative") : Ok(point(x)))

export const hold = (): Holder => new Holder()

export const dialled = (): i32 => dial(1)

export const relay = (b: f64): f64 => packetSum(makePacket(4, b))

export const hidden = (): i32 => {
  const h = new Hidden()
  h.h = 3
  return h.h
}

// C's headers have these names, and the macros among them replace a field too.
declare class SIZE_MAX {
  NULL: i32
  SIZE_MAX: i64
  type: i32
}
declare class info {
  size_t: i32
}

export const included = (s: SIZE_MAX, i: info): i64 => toI64(s.NULL) + s.SIZE_MAX + toI64(i.size_t)

// The first of each pair has to move, and the second has its place.
declare class Twins {
  NULL: i32
  NULL_: i32
  int: i32
  int_: i32
}

export const twins = (t: Twins): i32 => t.NULL * 1000 + t.NULL_ * 100 + t.int * 10 + t.int_
