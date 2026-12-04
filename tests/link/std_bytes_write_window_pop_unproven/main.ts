// A fixed-width write whose window a quiet conversion's argument shrinks
// (std/bytes.ts, "Byte windows"): `put` tests `b.length >= 4`, the window at
// offset 0, but the value is `toU32(b.pop())`. The `toU32` calls nothing,
// and its argument still runs first: the `pop` leaves `b` only 3 long, so
// the window site stays unproven and `--deny-panics` (`args`) refuses it.
// `std_bytes_write_window_proved` is the same write with a value that
// changes no length. `done.ts` is only the cross-module call every linked
// case makes.
import { setU32LE } from "nish/bytes"
import { done } from "./done"

const put = (b: u8[]): i32 => {
  if (b.length >= 4) {
    setU32LE(b, 0, toU32(b.pop()))
    return 0
  }
  return 1
}

export const main = (): void => {
  const buf: u8[] = [0, 0, 0, 0, 9]
  console.log(`${put(buf)} ${buf.length}`)
  console.log(done())
}
