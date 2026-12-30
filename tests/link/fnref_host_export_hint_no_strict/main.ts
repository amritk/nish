// #4383: under `--no-strict-exports` a host can call every function of the
// package, the private `pick` of `ops.ts` and the exported one of `pick.ts`
// alike. Dropping an `export` would change nothing, so NL2733 does not offer it.
import { flipped } from "./ops"
import { choose } from "./pick"

export const run = (n: i32): i32 => flipped(n) + choose(n)

export const main = (): void => {
  console.log("built")
}
