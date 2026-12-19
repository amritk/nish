// WP93 S4: each capture fits one 8-byte slot, and a function reference, which
// may itself be a closure, does not (NL2888).
type F = (x: i32) => i32

export const main = (): i32 => {
  const k = 3
  const f: F = (x: i32): i32 => (x > k ? x : k)
  const g: F = (x: i32): i32 => f(x)
  return g(1)
}
