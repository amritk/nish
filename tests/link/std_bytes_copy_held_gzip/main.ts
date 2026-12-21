// A `copyBytes` call its caller proves, in a program that imports a std
// module whose own calls into `copyBytes` nothing proves (std/bytes.ts,
// std/compress/gzip.ts). `copy3` tests its range as `std_bytes_copy_proved`
// does. The held decision is per call (`holdCallerContracts` in
// `src/analysis/panics.ts`), so gzip's untested calls keep `copyBytes`'s `panic` theirs
// and `copy3`'s call still holds it: the program compiles under
// `--deny-panics`. `done.ts` is only the cross-module call every linked case
// makes.
import { copyBytes } from "nish/bytes"
import { gzipFixedBound } from "nish/compress/gzip"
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
  console.log(dst[0])
  console.log(dst[2])
  console.log(gzipFixedBound(10))
  console.log(done())
}
