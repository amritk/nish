// `arithmeticSiteFacts` (`src/analysis/bounds.ts`): an `i32` argument written as
// `toI32(a / 2)`, a conversion of a quotient that is already an `i32`, hands
// its parameter the quotient's range, as the bare `a / 2` would. `a` is in
// `[0, 1000]` at the only call, so `bump`'s `p` is at most 500 and `p + 1`
// cannot overflow. `bump` is not exported, so that call is every route into
// it. Without the rule the conversion hides the quotient, `p` is any `i32`,
// and `--deny-panics` (`args`) refuses the build. `bounds_quotient_argument_refused`
// passes `toI32(a * 2)`, which is not a quotient.
// `done.ts` is only the cross-module call every linked case makes.
import { done } from "./done"

const bump = (p: i32): i32 => p + 1

const half = (a: i32): i32 => {
  if (a < 0 || a > 1000) {
    return 0
  }
  return bump(toI32(a / 2))
}

export const main = (): i32 => {
  console.log(`${half(1000)} ${half(7)} ${half(-1)}`)
  console.log(done())
  return 0
}
