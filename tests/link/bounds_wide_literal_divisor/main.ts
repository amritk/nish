// `provesDivisor` (`src/analysis/bounds.ts`): a positive literal divisor of any width
// is neither zero nor `-1`, so `nanos / 60000000000`, a literal past the
// `i32` range, needs no check. Without the rule nothing reads a literal that
// wide, the division stays a panic site, and `--deny-panics` (`args`)
// refuses the build. `bounds_wide_literal_divisor_refused` divides by
// `-60000000000`, which the rule does not cover.
// `done.ts` is only the cross-module call every linked case makes.
import { done } from "./done"

const minutes = (nanos: i64): i64 => nanos / 60000000000

export const main = (): i32 => {
  console.log(`${minutes(-120000000000)} ${minutes(59999999999)}`)
  console.log(done())
  return 0
}
