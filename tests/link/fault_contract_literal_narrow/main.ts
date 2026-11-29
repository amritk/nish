// A soundness guard of a check run at compile time (docs/LANGUAGE.md,
// "Panic sites"): `toI32` of 2^32 is out of range, and a run that kept the
// value unchecked would read 2^32, which is `> 0`, and prove the call. The
// local is untyped, so no annotation re-checks the range: the run answers
// unknown only because `toI32` itself does, the site stays unproven and
// `--deny-panics` (`args`) refuses it.
import { checkGuard } from "./pool"

export const main = (): i32 => {
  checkGuard(4294967296)
  return 0
}
