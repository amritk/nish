// A compound assignment in a check run at compile time (docs/LANGUAGE.md,
// "Contracts a call must meet"). `n += n++` reads the old `n` before its right
// side runs, so on `1` it stores 1 + 1 = 2 and `orderFault` faults: the call
// is refused with NL2829, quoting "n is two". A run that read `n` after the
// `++` would store 3, answer the empty string and prove a call that panics.
import { checkOrder } from "./pool"

export const main = (): i32 => {
  checkOrder(1)
  return 0
}
