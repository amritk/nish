// The four functions of `nish:unsafe` that cannot break memory, imported alone:
// the wrapping three are defined for every operand and `cErrno` reads a number
// the runtime keeps, so NL9032 has nothing to say.
import { cErrno, wrappingAdd, wrappingMul, wrappingSub } from "nish:unsafe"

export const main = (): number => {
  const most = 2147483647
  console.log(wrappingAdd(most, 1))
  console.log(wrappingSub(wrappingMul(most, 2), 1))
  console.log(cErrno() >= 0)
  return 0
}
