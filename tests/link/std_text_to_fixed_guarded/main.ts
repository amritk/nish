// `toFixed` with a digit count known only at run time (std/text.ts), under
// `--deny-panics` (`args`). `guarded` makes the comparisons the callee opens
// with, so its call is proved; `unguarded` makes none, so it alone is refused.
import { toFixed } from "nish/text"
import { done } from "./done"

const guarded = (x: f64, digits: i32): string => {
  if (digits < 0 || toI64(digits) * toI64(digits) > toI64(10000)) {
    return ""
  }
  return toFixed(x, digits)
}

const unguarded = (x: f64, digits: i32): string => toFixed(x, digits)

export const main = (): void => {
  console.log(guarded(1.5, 2))
  console.log(unguarded(1.5, 2))
  console.log(done())
}
