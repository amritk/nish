// A store inside a compound assignment in a check run at compile time
// (docs/LANGUAGE.md, "Contracts a call must meet"). `n += n++` would answer one
// way when `n` is read before the step and another when it is read after, and
// the checker refuses it (NL2945) before the fault function is ever run.
import { checkOrder } from "./pool"

export const main = (): i32 => {
  checkOrder(1)
  return 0
}
