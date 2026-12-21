// `noteConstRange` (`src/analysis/bounds.ts`): a `const` integer keeps its
// initialiser's range for the lines that read it (`State.rangeVar`). `q` is a
// quotient by a divisor of at least two, so it is at least half the least
// `i64`, and `q - 1` cannot overflow; nothing but the recorded range says so,
// because `q` is read as a local, not as the division. `--deny-panics`
// (`args`) refuses the build when the rule is gone, before the output is
// compared. `bounds_const_range_refused` is the same `const` with a divisor
// floor of one, whose range proves nothing.
// `done.ts` is only the cross-module call every linked case makes.
import { done } from "./done"

const LEAST: i64 = -9223372036854775807 - 1

const quotientLess = (a: i64, d: i64): i64 => {
  if (d < 2 || d > 1000000000) {
    return 0
  }
  const q: i64 = a / d
  return q - 1
}

export const main = (): i32 => {
  console.log(`${quotientLess(LEAST, 2)} ${quotientLess(7, 2)}`)
  console.log(done())
  return 0
}
