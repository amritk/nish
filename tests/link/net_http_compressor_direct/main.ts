// `HttpCompressor`'s constructor, `compress` and `compressAnyway`, called
// directly with windows their guards prove, so none of the three reaches its
// own caller contract (std/net/http-compress.ts). It builds with panics
// allowed, not strict: the constructor's chain still reaches the `Deflater`
// level check (std/compress/deflate.ts) through `GzipCompressor`, and
// `compress` reaches `std/compress/checksum.ts`'s window check, both outside
// WP80 S9's files. This fails if a guarded call stops compressing the body,
// or if a body shorter than `minLength` is compressed by `compress`.
import { HTTP_CODING_DEFLATE, HTTP_CODING_GZIP, HttpCompressor } from "nish/net/http-compress"

/** The bytes of `s`, one per character; `s` is ASCII. */
const ascii = (s: string): u8[] => {
  const out: u8[] = new Array<u8>(s.length)
  for (let i: i32 = 0; i < toI32(out.length) && i < s.length; i++) {
    out[i] = toU8(s.charCodeAt(i))
  }
  return out
}

export const main = (): i32 => {
  const c: HttpCompressor = new HttpCompressor(6, 16, 65536)
  const once: u8[] = ascii("a body worth compressing, ")
  const text: u8[] = new Array<u8>(260)
  for (let i: i32 = 0; i < toI32(text.length) && toI32(once.length) > 0; i++) {
    text[i] = once[i % toI32(once.length)]
  }
  if (toI32(text.length) >= 260) {
    console.log(`gzip: ${c.compress(HTTP_CODING_GZIP, text, 0, 260) > 0}`)
  }
  if (toI32(text.length) >= 260) {
    console.log(`deflate: ${c.compress(HTTP_CODING_DEFLATE, text, 0, 260) > 0}`)
  }
  if (toI32(text.length) >= 8) {
    console.log(`short: ${c.compress(HTTP_CODING_GZIP, text, 0, 8)}`)
  }
  if (toI32(text.length) >= 8) {
    console.log(`short anyway: ${c.compressAnyway(HTTP_CODING_GZIP, text, 0, 8) > 0}`)
  }
  return 0
}
