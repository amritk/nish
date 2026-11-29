// A soundness guard of a check run at compile time (docs/LANGUAGE.md,
// "Panic sites"): `a + 1` on the largest `i32` overflows, and a run that
// wrapped it would read a negative and prove the call, so the run answers
// unknown, the site stays unproven and `--deny-panics` (`args`) refuses it.
import { checkGuard } from "./pool"

export const main = (): i32 => {
  checkGuard(2147483647)
  return 0
}
