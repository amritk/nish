// A secret shorter than HashLen answers `null`, as `hkdfExpandSha256` does for
// it (RFC 5869 §2.3; docs/security/crypto-k1.md, finding K1-5).
// Exit 0.
import { hkdfExpandLabelSha256 } from "nish/crypto/hkdf";

/** The length of an answer, or -1 for `null`. */
const bytes = (okm: u8[] | null): i32 => (okm === null ? toI32(-1) : toI32(okm.length));

export const main = (): i32 => {
  const secret: u8[] = new Array<u8>(32);
  const short: u8[] = new Array<u8>(31);
  const len: i32 = 16;
  console.log(`32-byte secret: ${bytes(hkdfExpandLabelSha256(secret, "key", [], len))} bytes`);
  const refused: u8[] | null = hkdfExpandLabelSha256(short, "key", [], len);
  console.log(`refused: ${refused === null}`);
  return 0;
};
