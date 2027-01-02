// The program of `named_files_contract` with `helper.ts` named too. A host may
// call `positive` unguarded, so its guard is a panic and no contract.
import { positive } from "./helper"

export const main = (): i32 => {
  const n = parseInt("1")
  if (n < 0) {
    return 1
  }
  console.log(positive(n))
  return 0
}
