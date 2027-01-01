// `nish/bytes`'s `getU32BE` (WP68 S4), and zlib's Adler-32 trailer, which reads
// through it, at a value whose top bit is set and at the last offset its array
// holds.
import { DEFLATE_ERR_TRUNCATED } from "nish/compress/deflate";
import { ZLIB_ERR_ADLER, ZlibCompressor, ZlibDecompressor } from "nish/compress/zlib";
import { loads } from "./loads";

/** `b` in lowercase hex. */
const hex = (b: u8[]): string => {
  const digits: string = "0123456789abcdef";
  const parts: string[] = [];
  for (const x of b) {
    const v: i32 = toI32(x);
    parts.push(`${digits.slice(v >> 4, (v >> 4) + 1)}${digits.slice(v & 15, (v & 15) + 1)}`);
  }
  return parts.join("");
};

export const main = (): i32 => {
  loads();

  // 0xff bytes whose Adler-32 has its top bit set.
  const data: u8[] = new Array<u8>(20);
  data.fill(255);
  const stream: u8[] = new Array<u8>(64);
  const end: i32 = new ZlibCompressor(6).compress(data, 0, 20, stream, 0);
  if (end < 0) {
    return 1;
  }
  const whole: u8[] = stream.slice(0, end);
  const back: u8[] = new Array<u8>(20);
  const z: ZlibDecompressor = new ZlibDecompressor();
  console.log(`zlib trailer ${hex(whole.slice(end - 4, end))}`);
  console.log(`zlib whole ${z.decompress(whole, 0, end, back, 0, 20)}`);
  const cut: i32 = z.decompress(whole.slice(0, end - 1), 0, end - 1, back, 0, 20);
  console.log(`zlib one byte short is truncated ${cut === DEFLATE_ERR_TRUNCATED}`);
  // The same cut where the array goes on past the stream's end.
  const short: i32 = z.decompress(whole, 0, end - 1, back, 0, 20);
  console.log(`zlib range one byte short is truncated ${short === DEFLATE_ERR_TRUNCATED}`);
  // Each trailer byte is read, and in its own place.
  for (let k: i32 = 1; k <= 4; k += 1) {
    const bad: u8[] = whole.slice(0, end);
    if (end - k >= 0 && end - k < toI32(bad.length)) {
      bad[end - k] = toU8(toI32(bad[end - k]) ^ 1);
    }
    console.log(`zlib trailer byte -${k} changed ${z.decompress(bad, 0, end, back, 0, 20) === ZLIB_ERR_ADLER}`);
  }
  return 0;
};
