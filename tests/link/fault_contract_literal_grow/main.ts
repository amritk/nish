// A check that builds more string than the compiler spends on one run
// (docs/LANGUAGE.md, "Panic sites"). `growFault` never faults, but on `21` it
// doubles "ab" into 2^22 UTF-16 code units, past the 2^20 one run may build, so
// the compiler gives up and the answer is unknown: the site stays unproven
// (`expected.panics`) and the program still compiles and runs. The same call
// on `4` builds 32 code units and is proven.
import { checkGrow } from "./pool"

export const main = (): i32 => {
  checkGrow(4)
  checkGrow(21)
  console.log("ok")
  return 0
}
