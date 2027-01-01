// `named_files_callback_refused` for a guard that is a contract with its
// callers: the one call here proves it, and C can still call `guard` with any
// number, so the site stays `util.ts`'s own and `noPanic` refuses it.
import { guard } from "./util"

declare function cb_run(f: (i: i32) => void): void

export const main = (): i32 => {
  guard(1)
  cb_run(guard)
  return 0
}
