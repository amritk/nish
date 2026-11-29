// `nish/bytes` out of range: a big-endian 64-bit read at a negative offset
// panics in its window guard, naming the offset as written, after a read from
// the array's start has answered.
import { getU64BE } from "nish/bytes"

export const main = (): i32 => {
  // Read from an array, so the call has no constant argument the compiler
  // refuses (docs/LANGUAGE.md, "Contracts a call must meet"): it panics when run.
  const hidden: i32[] = [-1]
  const b: u8[] = [toU8(1), toU8(2), toU8(3), toU8(4), toU8(5), toU8(6), toU8(7), toU8(8), toU8(9)]
  console.log(`${getU64BE(b, 0)}`)
  console.log(`${getU64BE(b, hidden[0])}`)
  return 0
}
