// A check under `--number-mode f64` (docs/LANGUAGE.md, "Panic sites"), where a
// string's `.length` is an `f64`. The loop over `charCodeAt` still runs at
// compile time, so `checkName("ab")` is proven. `"abc".length / 2` is 1.5, not
// the 1 an `i32` division gives, so the compiler does not divide a `.length`
// there: `checkPair("abc")` stays unproven and `--deny-panics` (`args`)
// refuses it.
import { checkName, checkPair } from "./pool"

export const main = (): i32 => {
  checkName("ab")
  checkPair("abc")
  return 0
}
