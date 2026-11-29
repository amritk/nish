// `nish/bytes` out of range: a negative offset panics in the read's window guard.
import { getU16BE } from "nish/bytes"

export const main = (): i32 => {
  // Read from an array, so the call has no constant argument the compiler
  // refuses (docs/LANGUAGE.md, "Contracts a call must meet"): it panics when run.
  const hidden: i32[] = [-1]
  const b: u8[] = [toU8(1), toU8(2), toU8(3), toU8(4)]
  console.log(`${getU16BE(b, 2)}`)
  console.log(`${getU16BE(b, hidden[0])}`)
  return 0
}
