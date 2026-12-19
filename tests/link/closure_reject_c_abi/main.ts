// WP93 S4: C is handed a function's address and calls it with the arguments
// it passes, so a closure, whose captures travel beside its tag, is never a
// C callback; only a top-level function named at the call is.
type F = (x: i32) => i32

declare function c_take(f: F): void

const make = (k: i32): F => (x: i32): i32 => (x > k ? x : k)

export const main = (): i32 => {
  c_take(make(1))
  return 0
}
