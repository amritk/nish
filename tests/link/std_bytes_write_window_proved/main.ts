// A caller that tests its window before a fixed-width write (std/bytes.ts,
// "Byte windows"): `setU32LE` checks its 4 bytes through `bytesWindow`, as
// `getU32LE` does, and `put` tests `b.length >= 4` before writing at offset
// 0, so the call's window site is proven and `--deny-panics` (`args`) builds
// it. The value is `toU32(...)`, a builtin conversion that calls nothing
// (`callsNothing` in `src/analysis/bounds.ts`): were it taken for a call, it would
// drop the length fact the window is proven by before the write's check
// reads it. `std_bytes_write_window_unproven` writes at offset 1 under the
// same test. `done.ts` is only the cross-module call every linked case makes.
import { setU32LE } from "nish/bytes"
import { done } from "./done"

const put = (b: u8[]): i32 => {
  if (b.length >= 4) {
    setU32LE(b, 0, toU32(0x04030201))
    return 0
  }
  return 1
}

export const main = (): void => {
  const buf: u8[] = [0, 0, 0, 0, 9]
  const short: u8[] = [0, 0, 0]
  console.log(`${put(buf)} ${buf[0]} ${buf[1]} ${buf[2]} ${buf[3]} ${buf[4]}`)
  console.log(`${put(short)} ${short[0]}`)
  console.log(done())
}
