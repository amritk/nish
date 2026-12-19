// WP93 S4: a closure carries at most four captures inline, so a fifth is
// refused (NL2886).
type F = (x: i32) => i32

export const main = (): i32 => {
  const a = 1
  const b = 2
  const c = 3
  const d = 4
  const e = 5
  const f: F = (x: i32): i32 => (x > a && x > b && x > c && x > d && x > e ? x : 0)
  return f(0)
}
