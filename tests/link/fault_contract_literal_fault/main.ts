// A literal the guard's check faults on (docs/LANGUAGE.md, "Panic sites").
// The compiler runs `slotsFault` on `0` as it does on `4` in
// `fault_contract_literal_proven`, and the answer is a fault, not the empty
// string: the call would panic, so the site stays unproven and
// `--deny-panics` (`args`) refuses it.
import { checkSlots } from "./pool"

export const main = (): i32 => {
  checkSlots(0)
  return 0
}
