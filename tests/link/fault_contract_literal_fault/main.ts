// A literal the guard's check faults on (docs/LANGUAGE.md, "Contracts a call
// must meet"). The compiler runs `slotsFault` on `0` as it does on `4` in
// `fault_contract_literal_proven`, and the answer is a fault, not the empty
// string: the call always panics, so it is refused with NL2829, which quotes
// the fault.
import { checkSlots } from "./pool"

export const main = (): i32 => {
  checkSlots(0)
  return 0
}
