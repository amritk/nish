// A SHA-256 secret handed to the SHA-384 derivation answers `null`: 32 bytes is
// shorter than SHA-384's HashLen (RFC 5869 §2.3), as `hkdfExpandSha384` answers.
// Exit 0.
import { hkdfExpandLabelSha384 } from "nish/crypto/hkdf";

/** The length of an answer, or -1 for `null`. */
const bytes = (okm: u8[] | null): i32 => (okm === null ? toI32(-1) : toI32(okm.length));

export const main = (): i32 => {
  const secret: u8[] = new Array<u8>(48);
  const short: u8[] = new Array<u8>(32);
  const len: i32 = 16;
  console.log(`48-byte secret: ${bytes(hkdfExpandLabelSha384(secret, "key", [], len))} bytes`);
  const refused: u8[] | null = hkdfExpandLabelSha384(short, "key", [], len);
  console.log(`refused: ${refused === null}`);
  return 0;
};
