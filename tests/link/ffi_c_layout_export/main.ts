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
export const main = (): i32 => 0
