// The refused twin of `bounds_temporal_forms`'s `quotientLess`, with a
// divisor floor of 1 for its 2. `dividedRange` divides the dividend's range by
// the divisor's ends, so a divisor of one leaves the quotient as low as the
// least `i64` and the `- 1` step unproven: `--deny-panics` (`args`) refuses it.
// A `dividedRange` that halved the dividend's range for every divisor, as only
// one of at least two allows, would prove the step wrongly and this case would
// build. `main` passes the least `i64`, so no caller's constant proves it.
const LEAST: i64 = -9223372036854775807 - 1

const quotientLess = (a: i64, d: i64): i64 => {
  if (d < 1 || d > 1000000000) {
    return 0
  }
  return a / d - 1
}

export const main = (): i32 => (quotientLess(LEAST, 1) < 0 ? 0 : 1)
