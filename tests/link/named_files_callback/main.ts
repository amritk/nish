// The one call of `visit` the compiler sees proves its guard, and C calls it
// with -1 all the same: a function C is given is called from outside the
// program, so its `panic` stays unproven (`expected.panics`) and is reached.
import { visit } from "./util"

declare function cb_run(f: (i: i32) => void): void

export const main = (): i32 => {
  visit(1)
  cb_run(visit)
  return 0
}
