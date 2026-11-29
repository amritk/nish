// `nish/bytes`'s `copyBytes` with a destination window past its end: the
// call panics before any byte of the destination is written. This fails if
// the contract's `count > toI32(dst.length) - at` clause is dropped
// (std/bytes.ts). `std_bytes_copy_outside` is a source window past its end.
import { copyBytes } from "nish/bytes"

export const main = (): i32 => {
  const src: u8[] = [toU8(1), toU8(2), toU8(3), toU8(4)]
  const dst: u8[] = [toU8(0), toU8(0), toU8(0), toU8(0)]
  copyBytes(dst, 0, src, 1, 3)
  console.log(`${dst[0]} ${dst[1]} ${dst[2]} ${dst[3]}`)
  copyBytes(dst, 2, src, 0, 3)
  console.log(`${dst[0]} ${dst[1]} ${dst[2]} ${dst[3]}`)
  return 0
}
