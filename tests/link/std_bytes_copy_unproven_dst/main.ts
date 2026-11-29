// `copyBytes` with every contract clause proven but the `dst` window
// (std/bytes.ts): `copy3` tests `at` and `from` against zero and `from`
// against `src`'s length, but not `at` against `dst`'s, so the clause
// `count > toI32(dst.length) - at` stays open and `--deny-panics` (`args`)
// refuses the build. This fails if that clause is dropped from the contract.
// `done.ts` is only the cross-module call every linked case makes.
import { copyBytes } from "nish/bytes"
import { done } from "./done"

const copy3 = (dst: u8[], at: i32, src: u8[], from: i32): void => {
  if (at < 0 || from < 0 || from > toI32(src.length) - 3) {
    return
  }
  copyBytes(dst, at, src, from, 3)
}

export const main = (): void => {
  const src: u8[] = [1, 2, 3, 4]
  const dst: u8[] = [0, 0, 0, 0]
  copy3(dst, 0, src, 1)
  console.log(done())
}
