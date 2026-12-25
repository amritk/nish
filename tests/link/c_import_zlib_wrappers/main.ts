// WP99 S9: zlib through `nish c-import`. `stream.ts` and its companion
// `stream.c` are generated from `c/stream.h` and `c/stream.json` (the module's
// `Regenerate:` line): `deflateInit` is a macro, called through the companion,
// and the `z_stream` is a handle class that `using` closes.
import { stream_closed, stream_inflate_inline, z_stream_s } from "./stream"

/** Deflates `input` at `level` and inflates it again: the packed size, or -1. */
const roundTrip = (input: u8[], level: i32): i32 => {
  using zs = new z_stream_s()
  if (zs.deflateInit(level) !== 0) {
    return -1
  }
  const packed = new Array<u8>(256)
  const size = zs.stream_deflate(input, packed)
  if (size < 0) {
    return -1
  }
  const back = new Array<u8>(256)
  // zlib stops at the end of the stream, before the zeros that follow it.
  const got = stream_inflate_inline(packed, toU32(packed.length), back, toU32(back.length))
  if (got !== input.length) {
    return -1
  }
  for (let i = 0; i < input.length && i < back.length; i++) {
    if (back[i] !== input[i]) {
      return -1
    }
  }
  return size
}

export const main = (): i32 => {
  const input = new Array<u8>(200)
  input.fill(7)
  const best = roundTrip(input, 9)
  console.log(best > 0 && best < 30 ? "packed" : `size ${best}`)
  console.log(stream_closed())
  // Level 0 stores: the bytes are all there, with a header and a checksum.
  console.log(roundTrip(input, 0) > input.length ? "stored" : "not stored")
  console.log(stream_closed())
  // zlib refuses the level, and the stream is closed all the same.
  console.log(roundTrip(input, 77))
  console.log(stream_closed())
  return 0
}
