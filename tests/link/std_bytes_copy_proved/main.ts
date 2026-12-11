// `copyBytes` with every call proven (std/bytes.ts): its range test is a caller
// contract (`src/analysis/caller-contract.ts`), so each call proves its own range and
// the callee's `panic` is listed as proven. `copy3` tests `at` and `from`
// against both lengths first, so the build needs no `--allow-panics` (`args`).
// `std_bytes_copy_unproven` is the same copy with no test. `done.ts` is only
// the cross-module call every linked case makes.
import { copyBytes } from "nish/bytes"
import { done } from "./done"

const copy3 = (dst: u8[], at: i32, src: u8[], from: i32): void => {
  if (at < 0 || from < 0 || at > toI32(dst.length) - 3 || from > toI32(src.length) - 3) {
    return
  }
  copyBytes(dst, at, src, from, 3)
}

export const main = (): void => {
  const src: u8[] = [1, 2, 3, 4]
  const dst: u8[] = [0, 0, 0, 0]
  copy3(dst, 0, src, 1)
  copy3(dst, 0, src, 2)
  console.log(`${dst[0]} ${dst[1]} ${dst[2]} ${dst[3]}`)
  console.log(done())
}
