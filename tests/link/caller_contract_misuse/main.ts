// A caller contract spelled with `misuse` (docs/LANGUAGE.md, "Panic sites").
// `sum` starts with `if (test) { misuse(m) }` on comparisons of its own
// parameters, so a call into it that nothing proves is a `misuse` site of its
// caller, not a `contract` one: `--deny-panics` (`args`) allows it, and
// `expected.panics` lists it as `misuse`. The call over the whole array is a
// proven `contract` site, as with `panic`, and `sum`'s own `misuse` is held by
// its callers. `caller_contract_misuse_denied` is the same call under
// `--deny-misuse`; `caller_contract_unproven` is the contract spelled with
// `panic`, refused. `done.ts` is only the cross-module call every linked
// case makes.
import { done } from "./done"
import { misuse } from "nish:panic"

const sum = (xs: i32[], start: i32, end: i32): i32 => {
  if (start < 0 || end < start || end > toI32(xs.length)) {
    misuse("sum: the range is outside the array")
  }
  return end - start
}

const whole = (xs: i32[]): i32 => sum(xs, 0, toI32(xs.length))

const pick = (xs: i32[], end: i32): i32 => sum(xs, 1, end)

export const main = (): i32 => {
  const xs: i32[] = [1, 2, 3, 4]
  console.log(`${whole(xs)}`)
  console.log(`${pick(xs, 3)}`)
  console.log(done())
  return 0
}
