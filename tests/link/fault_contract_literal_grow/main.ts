// A check that builds more string than the compiler spends on one run
// (docs/LANGUAGE.md, "Panic sites"). `growFault` never faults, but on `21` it
// doubles "ab" into 4 MiB, past the 1 MiB of string one run may build, so
// the compiler gives up and the answer is unknown: the site stays unproven
// (`expected.panics`) and the program still compiles and runs. The same call
// on `4` builds 32 bytes and is proven.
import { checkGrow } from "./pool"

export const main = (): i32 => {
  checkGrow(4)
  checkGrow(21)
  console.log("ok")
  return 0
}
