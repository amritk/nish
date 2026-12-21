// A `copyBytes` call its caller proves, in a program that also makes one
// nothing proves (std/bytes.ts). `copy3` tests its range as
// `std_bytes_copy_proved` does, and `copyAny` does not. `holdCallerContracts`
// in `src/analysis/panics.ts` decides the held set per call: `copyAny`'s unproven call
// reaches the callee's `panic`, and `copy3`'s proven call still holds it, so
// `copyAny`'s line is the only error (`expected.json`). A std module with an
// untested call does the same to a program that imports it
// (`std_bytes_copy_held_gzip`). `done.ts` is only the cross-module call every
// linked case makes.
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
