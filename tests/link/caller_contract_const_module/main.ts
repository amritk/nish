// A module constant into caller contracts (docs/LANGUAGE.md, "Panic sites").
// `scale` panics on a negative factor, the `p < 0` contract, and `clamp` on a
// value above `LIMIT`. `FACTOR` and `LIMIT` are module `const`s the checker
// folds, so the call `scale(FACTOR)` proves `FACTOR >= 0` from its value as a
// literal would (`impliesNonNegative` reads `constantValue`), and
// `clamp(LIMIT)` proves `LIMIT <= LIMIT`. Every route into both is one of
// these calls, so their `panic`s are listed as proven (`expected.panics`).
// `done.ts` is only the cross-module call every linked case makes.
import { done } from "./done"

const FACTOR: i32 = 4
const LIMIT: i32 = 100

const scale = (factor: i32): i32 => {
  if (factor < 0) {
    panic("scale: a negative factor")
  }
  return factor
}

const clamp = (value: i32): i32 => {
  if (value > LIMIT) {
    panic("clamp: the value is above the limit")
  }
  return value
}

export const main = (): i32 => {
  console.log(`${scale(FACTOR)}`)
  console.log(`${clamp(LIMIT)}`)
  console.log(done())
  return 0
}
