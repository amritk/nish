// `nish/bytes` out of range: a big-endian 64-bit read at a constant negative
// offset breaks the read's window guard at compile time, so the call is
// refused with NL2828, naming the offset as written (docs/LANGUAGE.md,
// "Contracts a call must meet").
import { getU64BE } from "nish/bytes"

export const main = (): i32 => {
  const b: u8[] = [toU8(1), toU8(2), toU8(3), toU8(4), toU8(5), toU8(6), toU8(7), toU8(8), toU8(9)]
  console.log(`${getU64BE(b, 0)}`)
  console.log(`${getU64BE(b, -1)}`)
  return 0
}
