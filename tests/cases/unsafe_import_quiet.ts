// The wrapping functions of `nish:unsafe` are defined for every operand, so an
// import of them alone cannot break memory and NL9032 has nothing to say. The
// fourth that cannot, `cErrno`, has no definition under Node, where this program
// also runs, so `tests/suite/cases.js` compiles its import from a program of its own.
import { wrappingAdd, wrappingMul, wrappingSub } from "nish:unsafe"

export const main = (): number => {
  const most = 2147483647
  console.log(wrappingAdd(most, 1))
  console.log(wrappingSub(wrappingMul(most, 2), 1))
  return 0
}
