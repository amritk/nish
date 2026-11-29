// A `const` local bound to an object literal whose fields are module
// `const`s, read through an interface whose fields are all `readonly`
// (docs/LANGUAGE.md, "Panic sites"). Nothing can write `limits.slots` or
// `limits.name`, so the object the call gets is the literal the `const` is
// bound to: the compiler runs `limitsFault` on it, gets the empty answer, and
// lists the site as proven (`expected.panics`). `fault_contract_literal_mutable`
// is the same call through a mutable field.
import { checkLimits, Limits } from "./pool"

const SLOTS: i32 = 32
const NAME = "workers"

export const main = (): i32 => {
  const limits: Limits = { slots: SLOTS, name: NAME }
  checkLimits(limits)
  console.log(`${limits.slots}`)
  return 0
}
