// `httpAcceptEncoding` with a constant negative start breaks its caller
// contract (std/net/http-compress.ts), so the call is refused at build time
// with NL2828. This fails if the contract's `start < 0` test is dropped.
import { HTTP_OFFER_GZIP, httpAcceptEncoding } from "nish/net/http-compress"

export const main = (): i32 => {
  const value: u8[] = new Array<u8>(4)
  console.log(`${httpAcceptEncoding(value, -2, 4, HTTP_OFFER_GZIP)}`)
  return 0
}
