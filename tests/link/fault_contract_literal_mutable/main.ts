// A `const` local bound to an object literal whose interface leaves a field
// mutable (docs/LANGUAGE.md, "Panic sites"). `slots` is not `readonly`, so
// code that holds the object can write it before the call, and the literal the
// `const` is bound to says nothing about the value the guard gets. The
// compiler does not run the check on it: the site stays unproven and
// `--deny-panics` (`args`) refuses it. `fault_contract_literal_object` is the
// readonly twin.
import { checkLimits, Limits } from "./pool"

export const main = (): i32 => {
  const limits: Limits = { slots: 32, name: "workers" }
  checkLimits(limits)
  return 0
}
