// WP99 S6: a C header describes a struct by its fields alone, so one whose
// layout is stated with a marker cannot be part of an export, itself or held.
declare class Tight implements CPacked {
  tag: u8
  id: i32
}

declare class Outer {
  inner: Tight
}

class Keeper {
  at: Tight
  constructor(at: Tight) {
    this.at = at
  }
}

export const direct = (t: Tight): i32 => t.id
export const nested = (o: Outer): i32 => o.inner.id
export const listed = (all: Keeper[]): i32 => all.length
// These hold: a struct C would lay out from its fields, and a class of Nish's.
declare class Loose {
  id: i32
}

class Own {
  id: i32 = 0
}

export const loose = (l: Loose): i32 => l.id
export const own = (o: Own): i32 => o.id

// A tagged union's class is a layout no list of fields states either.
enum Tag {
  A = 1,
  B = 2,
}
interface IsA {
  readonly type: Tag.A
  a: i32
}
interface IsB {
  readonly type: Tag.B
  b: i32
}
declare class Event {
  type: i32
  data: IsA | IsB
}
export const tagged = (e: Event): i32 => e.type

export const main = (): i32 => 0
