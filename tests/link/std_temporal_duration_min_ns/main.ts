// The least `i64` as nanoseconds is refused by `durationOf` with a
// `RangeError`, as std_temporal_duration_min shows for microseconds: its
// negation does not fit, so `negated` and `abs` could not answer it. One above
// it as microseconds is a duration.
import { durationOf } from "nish/temporal"

export const main = (): i32 => {
  const big: i64 = -4503599627370496
  const least: i64 = big * 2048
  const above = durationOf(0, 0, 0, 0, 0, 0, 0, 0, least + 1)
  console.log(above.ok ? `above ${above.value.microseconds}` : above.error)
  const refused = durationOf(0, 0, 0, 0, 0, 0, 0, 0, 0, least)
  console.log(refused.ok ? `not refused ${refused.value.nanoseconds}` : refused.error)
  return 0
}
