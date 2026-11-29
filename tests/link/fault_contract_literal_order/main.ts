// A compound assignment in a check run at compile time (docs/LANGUAGE.md,
// "Panic sites"). `n += n++` reads the old `n` before its right side runs, so
// on `1` it stores 1 + 1 = 2 and `orderFault` faults: the site stays unproven
// and `--deny-panics` (`args`) refuses it. A run that read `n` after the `++`
// would store 3, answer the empty string and prove a call that panics.
import { checkOrder } from "./pool"

export const main = (): i32 => {
  checkOrder(1)
  return 0
}
