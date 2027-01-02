// `named_files_callback` with `util.ts` under `noPanic`: C can call `visit`
// with any number, so the one call the compiler proves does not keep the
// promise.
import { visit } from "./util"

declare function cb_run(f: (i: i32) => void): void

export const main = (): i32 => {
  visit(1)
  cb_run(visit)
  return 0
}
