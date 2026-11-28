// `toFixed` with a digit count nothing bounds (std/text.ts): `show` passes its
// own parameter on, so its call keeps the caller contract's site, the callee's
// `panic` stays its own, and `--deny-panics` (`args`) refuses the build.
// `std_text_to_fixed_proved` is the same call with constant counts. `done.ts`
// is only the cross-module call every linked case makes.
import { toFixed } from "nish/text"
import { done } from "./done"

const show = (x: f64, digits: i32): string => toFixed(x, digits)

export const main = (): void => {
  console.log(show(1.5, 2))
  console.log(done())
}
