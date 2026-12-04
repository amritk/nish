// `http1WriteChunk` with a constant negative offset breaks its caller
// contract (std/net/http1-codec.ts), so the call is refused at build time
// with NL2828. This fails if the contract's `off < 0` test is dropped.
import { http1WriteChunk } from "nish/net/http1-codec"

export const main = (): i32 => {
  const out: u8[] = new Array<u8>(64)
  const data: u8[] = new Array<u8>(4)
  console.log(`${http1WriteChunk(out, 0, data, -1, 2)}`)
  return 0
}
