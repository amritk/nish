// A soundness guard of a check run at compile time (docs/LANGUAGE.md,
// "Panic sites"): `a * a` on 2^32 overflows an `i64`, and a run whose own
// 64-bit multiply wrapped would read 0 and prove the call, so the run answers
// unknown, the site stays unproven and `--deny-panics` (`args`) refuses it.
import { checkGuard } from "./pool"

export const main = (): i32 => {
  checkGuard(4294967296)
  return 0
}
