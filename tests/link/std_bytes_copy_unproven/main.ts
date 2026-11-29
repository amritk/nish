// `copyBytes` with a call nothing proves (std/bytes.ts): `copy3` does not test
// `from`, so its call keeps the caller contract's site, the callee's `panic`
// stays its own, and `--deny-panics` (`args`) refuses the build.
// `std_bytes_copy_proved` is the same copy behind a test. `done.ts` is only the
// cross-module call every linked case makes.
import { copyBytes } from "nish/bytes"
import { done } from "./done"

const copy3 = (dst: u8[], src: u8[], from: i32): void => {
  if (toI32(dst.length) < 3) {
    return
  }
  copyBytes(dst, 0, src, from, 3)
}

export const main = (): void => {
  const src: u8[] = [1, 2, 3, 4]
  const dst: u8[] = [0, 0, 0, 0]
  copy3(dst, src, 1)
  console.log(done())
}
