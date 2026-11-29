// `toFixed` with a constant count below zero (std/text.ts): `--deny-panics`
// (`args`) refuses the call at the contract. The cap clause `toI64(digits) *
// toI64(digits) > toI64(10000)` is not proven false for -1, though its square
// is 1: this call is refused even with `digits < 0` dropped from the guard, and
// the case pins that a negative count stays refused.
// `std_text_to_fixed_negative_digits` is the check that fails when that clause
// is dropped. `done.ts` is only the cross-module call every linked case makes.
import { toFixed } from "nish/text"
import { done } from "./done"

export const main = (): void => {
  console.log(toFixed(1.5, -1))
  console.log(done())
}
