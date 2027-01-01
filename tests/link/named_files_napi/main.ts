// Named alone, this file is all the addon offers, so `util.ts`'s overloads
// (NL2802) and its functions over a C struct do not refuse the build.
import { area, packetOf, sizeOf } from "./util"

export const square = (n: f64): f64 => area(n)

export const main = (): i32 => {
  console.log(square(3))
  console.log(area(2, 5))
  console.log(sizeOf(packetOf(4)))
  return 0
}
