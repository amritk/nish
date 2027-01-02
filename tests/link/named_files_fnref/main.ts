// The program of `fnref_host_export_hint` with no second file named. No host is
// offered `Stage` or `pick`, so a function reference may cross between them
// (NL2733 refuses it when the command names their files).
import { Stage } from "./ops"
import { pick } from "./pick"

export const run = (n: i32): i32 => new Stage(pick()).op(n)

export const main = (): i32 => {
  console.log(run(4))
  return 0
}
