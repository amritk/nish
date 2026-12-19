// WP93 S4: a closure copies what it captures when it is made, so it may not
// read a `let` a later assignment could change (NL2889).
type F = (x: i32) => i32

export const main = (): i32 => {
  let k = 3
  const f: F = (x: i32): i32 => (x > k ? x : k)
  k = 4
  return f(1)
}
