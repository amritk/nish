// The least `i64` as microseconds or nanoseconds is refused by `durationOf`
// with a `RangeError`: its negation does not fit, so `negated` and `abs` could
// not answer it. One above it is a duration.
import { durationOf } from "nish/temporal"

export const main = (): i32 => {
  const big: i64 = -4503599627370496
  const least: i64 = big * 2048
  const above = durationOf(0, 0, 0, 0, 0, 0, 0, 0, 0, least + 1)
  console.log(above.ok ? `above ${above.value.negated().nanoseconds}` : above.error)
  const refused = durationOf(0, 0, 0, 0, 0, 0, 0, 0, least)
  console.log(refused.ok ? `not refused ${refused.value.microseconds}` : refused.error)
  return 0
}
