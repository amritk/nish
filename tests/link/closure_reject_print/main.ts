// WP93 S4: a closure is called, stored and passed, and never printed or turned
// into a string: JavaScript would print the arrow's source text.
type F = (x: i32) => i32

const make = (k: i32): F => (x: i32): i32 => (x > k ? x : k)

export const main = (): i32 => {
  const f = make(1)
  console.log(`${f}`)
  return 0
}
