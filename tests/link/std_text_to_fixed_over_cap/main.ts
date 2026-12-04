// `toFixed` with a constant count one past its cap (std/text.ts): the caller
// contract's cap is `toI64(digits) * toI64(digits) > 10000`, which holds for
// 101, so the call always panics and is refused with NL2828. This fails if
// the cap is loosened past 100. `std_text_to_fixed_proved` passes 100.
// `done.ts` is only the cross-module call every linked case makes.
import { toFixed } from "nish/text"
import { done } from "./done"

export const main = (): void => {
  console.log(toFixed(1.5, 101))
  console.log(done())
}
