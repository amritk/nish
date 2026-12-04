// A fault guard's check run at compile time on a literal (docs/LANGUAGE.md,
// "Panic sites"). Each guard in `pool.ts` panics exactly when its check finds
// a fault, so each call below is a `fault` site. Nothing here runs a check
// first: the compiler runs the guard's check on the literal argument itself
// (a number, a string, a boolean, an object literal of literals, a `const`
// local and a module `const` bound to one) and, on the empty answer, lists the
// site as proven (`expected.panics`). `fault_contract_literal_fault` is the
// same call on a literal the check faults on.
import { checkFlag, checkLimits, checkName, checkSlots, Limits } from "./pool"

const DEFAULT_SLOTS: i32 = 8

export const main = (): i32 => {
  checkSlots(4)
  checkSlots(DEFAULT_SLOTS)
  checkName("pool")
  const name = "workers"
  checkName(name)
  checkFlag(true)
  const limits: Limits = { slots: 16, name: "jobs" }
  checkLimits(limits)
  checkLimits({ slots: 2, name: "io" })
  console.log("ok")
  return 0
}
