// `HttpCompressor.compress` with a constant negative offset breaks its
// caller contract (std/net/http-compress.ts), so the call is refused at build
// time with NL2828. This fails if the contract's `off < 0` test is dropped.
import { HTTP_CODING_GZIP, HttpCompressor } from "nish/net/http-compress"

export const main = (): i32 => {
  const c: HttpCompressor = new HttpCompressor(6, 16, 65536)
  const body: u8[] = new Array<u8>(64)
  console.log(`${c.compress(HTTP_CODING_GZIP, body, -1, 8)}`)
  return 0
}
