// A caller contract whose guard ends in `misuse`, imported under another name:
// `at` opens with `if (x < 0) { fail(..) }`, the shape a `panic` guard has,
// so every call must prove `x >= 0` and the `misuse` site is held by the
// contract. `main`'s call passes 3, so under `--deny-panics --deny-misuse`,
// which refuse a `misuse` like a `panic`, the program still compiles and
// exits 3 (`caller_contract_shapes` is the same guard with `panic`).
import { misuse as fail } from "nish:panic"
import { done } from "./done"

const at = (x: i32): i32 => {
  if (x < 0) {
    fail("at: x is negative")
  }
  return x
}

export const main = (): i32 => {
  console.log(done())
  return at(3)
}
