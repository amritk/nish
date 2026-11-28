// A `copyBytes` call its caller proves, in a program that also makes one
// nothing proves (std/bytes.ts). `copy3` tests its range as
// `std_bytes_copy_proved` does, and `copyAny` does not. Today `src/panics.ts`'s
// `holdCallerContracts` drops a caller contract from its held set when any one
// call in the program leaves it unproven, so the callee's `panic` comes back
// for every caller and `copy3`'s proven call is refused too. A std module with
// an untested call (`nish/compress/gzip`, serve, postgres, the HTTP server)
// does the same to any program that imports it. This pins that result until
// stage s1b of std panics downstream (#2471) fixes it, when the first error
// line goes. `done.ts` is only the cross-module call every linked case makes.
import { copyBytes } from "nish/bytes"
import { done } from "./done"

const copy3 = (dst: u8[], at: i32, src: u8[], from: i32): void => {
  if (at < 0 || from < 0 || at > toI32(dst.length) - 3 || from > toI32(src.length) - 3) {
    return
  }
  copyBytes(dst, at, src, from, 3)
}

const copyAny = (dst: u8[], src: u8[], count: i32): void => {
  copyBytes(dst, 0, src, 0, count)
}

export const main = (): void => {
  const src: u8[] = [1, 2, 3, 4]
  const dst: u8[] = [0, 0, 0, 0]
  copy3(dst, 0, src, 1)
  copyAny(dst, src, 1)
  console.log(done())
}
