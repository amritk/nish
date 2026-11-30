// A soundness guard of a check run at compile time (docs/LANGUAGE.md,
// "Panic sites"): `ten / a` on `0` divides by zero, and a run that called
// the quotient 0 would prove the call, so the run answers unknown, the site
// stays unproven and `--deny-panics` (`args`) refuses it.
import { checkGuard } from "./pool"

export const main = (): i32 => {
  checkGuard(0)
  return 0
}
