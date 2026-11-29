// A fault guard spelled with `misuse` (docs/LANGUAGE.md, "Panic sites").
// `checkLimits` stops the program with `misuse` exactly when
// `limitsFault(limits)` finds a fault, so `new Pool(limits)` where nothing
// rules the fault out is a `misuse` site of its caller, not a `fault` one:
// `--deny-panics` (`args`) allows it, and `expected.panics` lists it as
// `misuse`. `checked` rules the fault out first, a proven `fault` site, as
// with `panic`. `fault_contract_misuse_denied` is the same call under
// `--deny-misuse`; `fault_contract_unproven` is the guard spelled with
// `panic`, refused.
import { Limits, limitsFault, Pool } from "./pool"

const open = (limits: Limits): i32 => {
  const pool = new Pool(limits)
  return pool.slots
}

const checked = (limits: Limits): i32 => {
  const fault = limitsFault(limits)
  if (fault.length > 0) {
    return -1
  }
  const pool = new Pool(limits)
  return pool.slots
}

export const main = (): i32 => {
  console.log(`${open(new Limits(4))}`)
  console.log(`${checked(new Limits(0))}`)
  return 0
}
