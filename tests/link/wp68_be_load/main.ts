// The big-endian loads that read through `nish/bytes`'s `getU32BE` (WP68 S4),
// each at a value whose top bit is set and at the last offset its array holds:
// SHA-1's message words, zlib's Adler-32, HTTP/2's error codes and setting
// values, and WebSocket's mask key.
import { SHA1_SIZE, Sha1, sha1 } from "nish/crypto/sha1";
import { DEFLATE_ERR_TRUNCATED } from "nish/compress/deflate";
import { ZLIB_ERR_ADLER, ZlibCompressor, ZlibDecompressor } from "nish/compress/zlib";
import { H2_SETTING_SIZE, Http2Frame, http2ParseFrame, http2ReadHeader, http2SettingValue } from "nish/net/http2-frame";
import { WS_OP_BINARY, websocketWriteFrame } from "nish/net/websocket";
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

  // One whole block of 0xff, so its last word ends where the array does.
  const block: u8[] = new Array<u8>(64);
  block.fill(255);
  console.log(`sha1 ${hex(sha1(block))}`);
  // `digestInto` reads the block from `block` itself, `sha1` from a copy.
  const digest: u8[] = new Array<u8>(SHA1_SIZE);
  console.log(`sha1 in place ${new Sha1().digestInto(block, 0, 64, digest, 0)} ${hex(digest)}`);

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

  // RST_STREAM on stream 1, its error code the frame's last four bytes.
  const frame: Http2Frame = new Http2Frame();
  const rst: u8[] = [0, 0, 4, 3, 0, 0, 0, 0, 1, 255, 1, 2, 3];
  console.log(`h2 rst ${http2ReadHeader(frame, rst, 0, 13)} ${http2ParseFrame(frame, rst, 0, 16384)} code ${frame.errorCode}`);
  // SETTINGS with one setting, whose value ends the array.
  const settings: u8[] = [0, 0, 6, 4, 0, 0, 0, 0, 0, 0, 4, 128, 0, 0, 1];
  console.log(`h2 settings ${http2ReadHeader(frame, settings, 0, 15)} ${http2ParseFrame(frame, settings, 0, 16384)} size ${H2_SETTING_SIZE}`);
  console.log(`h2 value ${http2SettingValue(frame, settings, 0)}`);

  // Zero bytes masked, so the payload is the key itself, a byte at a time.
  const zeros: u8[] = new Array<u8>(6);
  const key: u8[] = [255, 1, 2, 131];
  const sent: u8[] = new Array<u8>(12);
  console.log(`ws ${websocketWriteFrame(sent, 0, true, WS_OP_BINARY, zeros, 0, 6, key)} ${hex(sent)}`);
  return 0;
};
