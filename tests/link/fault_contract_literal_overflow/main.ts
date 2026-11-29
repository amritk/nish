// A soundness guard of a check run at compile time (docs/LANGUAGE.md,
// "Panic sites"): `a + 1` on the largest `i32` overflows, and a run that kept
// the sum unchecked would read 2^31, which is `> 0`, and prove the call. The
// local is untyped, so no annotation re-checks the sum's range: the run
// answers unknown only because the `+` itself does, the site stays unproven
// and `--deny-panics` (`args`) refuses it.
import { checkGuard } from "./pool"

export const main = (): i32 => {
  checkGuard(2147483647)
  return 0
}
