// `ByValue` takes one class declared with `declare class`: C has a struct for
// nothing else. A nullable struct has no by-value form either, and C keeps the
// fields of an opaque one.
declare class Point {
  x: f64
  y: f64
}

declare class Opaque {}

class Mine {
  x: i32 = 0
}

declare function no_struct(p: ByValue): i32
declare function two_structs(p: ByValue<Point, Point>): i32
declare function scalar(p: ByValue<i32>): i32
declare function own_class(p: ByValue<Mine>): i32
declare function opaque(p: ByValue<Opaque>): i32
declare function nullable(p: ByValue<Point | null>): i32
declare function array_of(p: ByValue<Point[]>): i32
declare function nullable_outside(p: ByValue<Point> | null): i32
declare function result(): ByValue<Mine>

export const main = (): i32 => 0
