// A `switch` with no `default` that names no `case` for some member is
// refused in the root package (NL2860) and compiled in a dependency, whose
// findings are its author's. The case it matches with no clause keeps the
// members no label named.
import { Kind, unmatched } from "dep_switch"

export const main = (): void => {
  console.log(`${unmatched(Kind.C)} ${unmatched(Kind.A)}`)
}
