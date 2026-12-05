// A fixed-width write whose window its caller's test does not cover
// (std/bytes.ts, "Byte windows"): `put` tests `b.length >= 4`, which is the
// window at offset 0, but writes 4 bytes at offset 1, which needs
// `b.length >= 5`. The call's window site stays unproven and
// `--deny-panics` (`args`) refuses it. `std_bytes_write_window_proved` is
// the write at offset 0 under the same test. `done.ts` is only the
// cross-module call every linked case makes.
import { setU32LE } from "nish/bytes"
import { done } from "./done"

const put = (b: u8[]): i32 => {
  if (b.length >= 4) {
    setU32LE(b, 1, toU32(0x04030201))
    return 0
  }
  return 1
}

export const main = (): void => {
  const buf: u8[] = [0, 0, 0, 0, 9]
  console.log(`${put(buf)} ${buf[1]}`)
  console.log(done())
}
