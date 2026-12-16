// WP93 S1: a generic function-type alias takes exactly its own count of type
// arguments; one too few is refused like a bare use.
type Derive<C, T> = (ctx: C) => T

const twice = (n: i32): i32 => n * 2

export const main = (): i32 => {
  const f: Derive<i32> = twice
  return f(1)
}
