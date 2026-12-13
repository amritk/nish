// The refused twin of `bounds_quotient_argument`: `toI32(a * 2)` for its
// `toI32(a / 2)`. Only a conversion of a quotient passes the value's range
// through (`identityConversionOf`), so the product gives `bump`'s `p` no
// bound, `p + 1` stays unproven, and `--deny-panics` (`args`) refuses it. A
// rule that looked through every `toI32` would build this case.
const bump = (p: i32): i32 => p + 1

const twice = (a: i32): i32 => {
  if (a < 0 || a > 1000) {
    return 0
  }
  return bump(toI32(a * 2))
}

export const main = (): i32 => (twice(1000) > 0 ? 0 : 1)
