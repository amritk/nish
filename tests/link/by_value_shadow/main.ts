// `ByValue` is a global type, not a reserved word: a class, an interface, an
// alias or an enum a program declares or imports under the name keeps its own
// meaning, with type arguments and without.
import { distance } from "./alias"
import { ByValue, unbox } from "./box"
import { wholePart } from "./fields"
import { turnedOff } from "./kinds"
import { written } from "./opaque"
import { picked } from "./pick"
import { foundNone } from "./same"
import { grownFrom } from "./shape"

const next = (box: ByValue<i32>): ByValue<i32> => new ByValue<i32>(box.held + 1)

export const main = (): i32 => {
  console.log(`${unbox(next(new ByValue<i32>(4)))} ${picked(21)}`)
  console.log(`${wholePart(2.5)} ${written()} ${turnedOff(true)} ${grownFrom(8)}`)
  console.log(`${distance(9, 2)} ${foundNone()}`)
  return 0
}
