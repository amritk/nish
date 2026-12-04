// `new HttpCompressor` with a constant level past 9 breaks its constructor's
// caller contract (std/net/http-compress.ts), the level `Deflater` takes, so
// the call is refused at build time with NL2828 rather than reached. This
// fails if the contract's `level * level > 81` test is dropped.
import { HttpCompressor } from "nish/net/http-compress"

export const main = (): i32 => {
  const c: HttpCompressor = new HttpCompressor(12, 256, 65536)
  console.log(`${c.minLength}`)
  return 0
}
