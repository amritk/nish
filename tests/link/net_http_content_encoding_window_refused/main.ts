// `httpContentEncoding` with a constant end before its start breaks its
// caller contract (std/net/http-compress.ts), so the call is refused at build
// time with NL2828. This fails if the contract's `end < start` test is dropped.
import { httpContentEncoding } from "nish/net/http-compress"

export const main = (): i32 => {
  const value: u8[] = new Array<u8>(4)
  console.log(`${httpContentEncoding(value, 3, 1)}`)
  return 0
}
