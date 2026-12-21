// WP93 S4: two closures of one arrow with different captures are different
// functions, so `===` on a closure type is refused (NL2887), even against a
// top-level function that captures nothing.
type F = (x: i32) => i32

const make = (k: i32): F => (x: i32): i32 => (x > k ? x : k)

const top = (x: i32): i32 => x

export const main = (): i32 => {
  const f = make(1)
  return f === top ? 1 : 0
}
