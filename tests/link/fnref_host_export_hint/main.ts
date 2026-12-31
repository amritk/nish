// #4383: `run`'s own signature is only numbers, but `ops.ts` and `pick.ts`
// export what this file imports, and a library build lets a host call every
// export of the package. NL2733 names each export, its file and the two ways out.
import { Stage } from "./ops"
import { pick } from "./pick"

export const run = (n: i32): i32 => new Stage(pick()).op(n)

export const main = (): void => {
  console.log("built")
}
