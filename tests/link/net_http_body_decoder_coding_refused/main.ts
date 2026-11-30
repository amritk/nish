// `HttpBodyDecoder.decode` with a constant coding that is neither gzip nor
// deflate breaks its caller contract (std/net/http-compress.ts), so the call
// is refused at build time with NL2828. This fails if the contract's coding
// test is dropped.
import { HttpBodyDecoder } from "nish/net/http-compress"

export const main = (): i32 => {
  const decoder = new HttpBodyDecoder(4096)
  const body: u8[] = new Array<u8>(8)
  console.log(`${decoder.decode(7, body, 0, 8)}`)
  return 0
}
