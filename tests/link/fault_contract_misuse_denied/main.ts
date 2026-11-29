// `fault_contract_misuse` under `--deny-misuse` (`args`): the `misuse` site of
// a call into a fault guard spelled with `misuse` is refused at the call, and
// the diagnostic names the fault check the caller did not run.
import { Limits, Pool } from "./pool"

const open = (limits: Limits): i32 => {
  const pool = new Pool(limits)
  return pool.slots
}

export const main = (): i32 => open(new Limits(4))
