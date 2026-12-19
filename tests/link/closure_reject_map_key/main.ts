// WP93 S4: a closure is never a Map key: two closures of one arrow with
// different captures are different functions, and a key is hashed and
// compared by value. The general key rule refuses every function type.
type F = (x: i32) => i32

const make = (k: i32): F => (x: i32): i32 => (x > k ? x : k)

export const main = (): i32 => {
  const m = new Map<F, i32>()
  m.set(make(1), 1)
  return m.size
}
