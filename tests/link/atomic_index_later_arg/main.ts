// A `store` whose second argument would rebind the index `j` its first one
// reads: the assignment is refused where it is written (NL2952), so no later
// argument of an atomic call can move the index the call checks.
import { AtomicI32Array } from "nish/threads"
import { poke } from "./use"

export const main = (): i32 => {
  return poke(new AtomicI32Array(4), parseInt("1000000"), parseInt("0"))
}
