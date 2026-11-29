// A check the call does not settle (docs/LANGUAGE.md, "Panic sites"). The
// count is read from an array, so the compiler has no literal to run
// `slotsFault` on: the site stays unproven, and `--deny-panics` (`args`)
// refuses it. `contract_violation_fault` passes the literal `0`, which faults.
import { checkSlots } from "./pool"

export const main = (): i32 => {
  const counts: i32[] = [0]
  checkSlots(counts[0])
  return 0
}
