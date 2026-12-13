// The refused twin of `bounds_const_range`, with a divisor floor of 1 for its
// 2. The range `noteConstRange` records is the initialiser's own, and a
// quotient by one can be the least `i64`, so `q - 1` stays unproven and
// `--deny-panics` (`args`) refuses it. A rule that recorded a range the
// initialiser does not prove would build this case. `main` passes the least
// `i64`, so no caller's constant proves it.
const LEAST: i64 = -9223372036854775807 - 1

const quotientLess = (a: i64, d: i64): i64 => {
  if (d < 1 || d > 1000000000) {
    return 0
  }
  const q: i64 = a / d
  return q - 1
}

export const main = (): i32 => (quotientLess(LEAST, 1) < 0 ? 0 : 1)
