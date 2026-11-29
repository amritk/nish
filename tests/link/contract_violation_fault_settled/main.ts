// A call whose own caller has already run the fault check is not refused
// (docs/LANGUAGE.md, "Contracts a call must meet"). `slotsFault(0)` answers
// "bad", but `main` runs `slotsFault(slots)` first and returns before
// `checkSlots(slots)` when it answers a message, so the guard settles that
// call and it never panics: the compile builds it (`--allow-panics`, `args`)
// and it exits 1. `contract_violation_fault` is the same call with no check.
import { checkSlots, slotsFault } from "./pool"

export const main = (): i32 => {
  const slots: i32 = 0
  const f = slotsFault(slots)
  if (f.length > 0) {
    return 1
  }
  checkSlots(slots)
  return 0
}
