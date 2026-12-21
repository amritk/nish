// WP93 S4: an assignment to a capture would change only the closure's own
// copy, so it is refused (NL2890).
type F = (x: i32) => i32

export const main = (): i32 => {
  let k = 3
  const f: F = (x: i32): i32 => {
    k = x
    return x
  }
  return f(1)
}
