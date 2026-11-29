// A context past 255 bytes answers `null` under SHA-384 and `--number-mode f64`:
// `opaque context<0..255>` (RFC 8446 §7.1) has room for no longer one.
// Exit 0.
import { hkdfExpandLabelSha384 } from "nish/crypto/hkdf";

/** The length of an answer, or -1 for `null`. */
const bytes = (okm: u8[] | null): i32 => (okm === null ? toI32(-1) : toI32(okm.length));

export const main = (): i32 => {
  const secret: u8[] = new Array<u8>(48);
  const len: i32 = 16;
  const most: u8[] = new Array<u8>(255);
  const over: u8[] = new Array<u8>(256);
  console.log(`255-byte context: ${bytes(hkdfExpandLabelSha384(secret, "key", most, len))} bytes`);
  const refused: u8[] | null = hkdfExpandLabelSha384(secret, "key", over, len);
  console.log(`refused: ${refused === null}`);
  return 0;
};
