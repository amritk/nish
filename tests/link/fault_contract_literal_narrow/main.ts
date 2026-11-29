// A soundness guard of a check run at compile time (docs/LANGUAGE.md,
// "Panic sites"): `toI32` of 2^32 is out of range, and a run that truncated
// it would read 0 and prove the call, so the run answers unknown, the site
// stays unproven and `--deny-panics` (`args`) refuses it.
import { checkGuard } from "./pool"

export const main = (): i32 => {
  checkGuard(4294967296)
  return 0
}
