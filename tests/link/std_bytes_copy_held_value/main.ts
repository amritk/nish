// `copyBytes` given as a function value (std/bytes.ts). `apply(copyBytes, 9)`
// makes the instance `apply<copyBytes>`, whose one call names `copyBytes` for
// every caller, so `holdCallerContracts` in `src/analysis/panics.ts` keeps the contract
// all or nothing (its `passed` set) rather than held per call: the unproven
// count inside `apply` reaches the callee's `panic`, and so does `main`'s
// proven direct call. Both lines are errors (`expected.json`); without the
// `passed` exclusion the direct call is held and only the instance's line is
// left. `done.ts` is only the cross-module call every linked case makes.
import { copyBytes } from "nish/bytes"
import { done } from "./done"

const apply = (f: (dst: u8[], at: i32, src: readonly u8[], from: i32, count: i32) => void, count: i32): void => {
  const src: u8[] = [1, 2, 3, 4]
  const dst: u8[] = [0, 0, 0, 0]
  f(dst, 0, src, 0, count)
}

export const main = (): void => {
  const src: u8[] = [1, 2, 3, 4]
  const dst: u8[] = [0, 0, 0, 0]
  copyBytes(dst, 0, src, 0, 2)
  apply(copyBytes, 9)
  console.log(done())
}
