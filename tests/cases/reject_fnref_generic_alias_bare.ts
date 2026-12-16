// WP93 S1: a generic function-type alias is written with its type arguments.
// A bare `Derive` has nothing to put in for `C` and `T`.
type Derive<C, T> = (ctx: C) => T

const twice = (n: i32): i32 => n * 2

export const main = (): i32 => {
  const f: Derive = twice
  return f(1)
}
