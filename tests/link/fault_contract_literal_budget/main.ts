// A check past the compile-time budget (docs/LANGUAGE.md, "Panic sites").
// `spinFault` never faults, but on `200000` its loop takes more steps than the
// 100 000 the compiler spends on one check, so the compiler gives up and the
// answer is unknown, not the empty string: the site stays unproven and
// `--deny-panics` (`args`) refuses it. The same call on `10` is proven.
import { checkSpin } from "./pool"

export const main = (): i32 => {
  checkSpin(10)
  checkSpin(200000)
  return 0
}
