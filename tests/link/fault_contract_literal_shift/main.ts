// A soundness guard of a check run at compile time (docs/LANGUAGE.md, "Panic
// sites"): `eight >> a` by 33 is past the width of an `i32`, and a run that
// shifted in 64 bits would read 0 and prove the call, so the run answers
// unknown, the site stays unproven and `--deny-panics` (`args`) refuses it.
import { checkGuard } from "./pool"

export const main = (): i32 => {
  checkGuard(33)
  return 0
}
