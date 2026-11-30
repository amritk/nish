// `http1Chunk` with a constant negative length breaks its caller contract
// (std/net/http1-codec.ts), so the call is refused at build time with NL2828.
// This fails if the contract's `len < 0` test is dropped.
import { http1Chunk } from "nish/net/http1-codec"

export const main = (): i32 => {
  const data: u8[] = new Array<u8>(4)
  console.log(`${toI32(http1Chunk(data, 0, -3).length)}`)
  return 0
}
