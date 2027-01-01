// `positive` opens with the comparison this call is guarded by, and is still
// refused (NL2458): it is an exported function of the root package, which a
// host may call unguarded, so its check is no caller contract.
import { positive } from "./helper"

export const main = (): i32 => {
  const n = parseInt("1")
  if (n < 0) {
    return 1
  }
  return positive(n)
}
