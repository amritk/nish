// `toFixed`, `asciiUpper` and `asciiLower` under `--deny-panics` (`args`),
// std/text.ts: `toFixed` tests its digit count as a caller contract
// (`src/analysis/caller-contract.ts`), so a call with a constant count proves it, and
// `asciiUpper` and `asciiLower` build their string from the whole buffer, so
// the build needs no `--allow-panics`. `std_text_to_fixed_unproven` is a count
// nothing bounds. `done.ts` is only the cross-module call every linked case
// makes.
import { asciiLower, asciiUpper, toFixed } from "nish/text"
import { done } from "./done"

export const main = (): void => {
  console.log(toFixed(1.5, 2))
  console.log(toFixed(2.5, 0))
  console.log(`${toFixed(1.5, 100).length}`)
  console.log(asciiUpper("Mixed Case"))
  console.log(asciiLower("Mixed Case"))
  console.log(done())
}
