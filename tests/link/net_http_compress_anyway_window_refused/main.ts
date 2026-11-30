// `HttpCompressor.compressAnyway` with a constant negative length breaks its
// caller contract (std/net/http-compress.ts), so the call is refused at build
// time with NL2828. This fails if the contract's `len < 0` test is dropped.
import { HTTP_CODING_GZIP, HttpCompressor } from "nish/net/http-compress"

export const main = (): i32 => {
  const c: HttpCompressor = new HttpCompressor(6, 16, 65536)
  const body: u8[] = new Array<u8>(64)
  console.log(`${c.compressAnyway(HTTP_CODING_GZIP, body, 0, -4)}`)
  return 0
}
