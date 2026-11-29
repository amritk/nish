// `toFixed` with a constant count below zero (std/text.ts): the call always
// panics, so it is refused with NL2828, naming `digits < 0`, the clause the
// count breaks. The cap clause `toI64(digits) * toI64(digits) > 10000` is
// false for -1, so this fails if `digits < 0` is dropped from the guard.
// `done.ts` is only the cross-module call every linked case makes.
import { toFixed } from "nish/text"
import { done } from "./done"

export const main = (): void => {
  console.log(toFixed(1.5, -1))
  console.log(done())
}
