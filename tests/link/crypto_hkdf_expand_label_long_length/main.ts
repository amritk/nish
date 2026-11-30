// A length past 255 answers `null`. RFC 8446 §7.1's `uint16 length` could carry
// more, but no TLS 1.3 or QUIC key, IV or secret is longer than 48 bytes, so the
// module stops at 255 and a caller's arithmetic slip derives no key.
// Exit 0.
import { hkdfExpandLabelSha256 } from "nish/crypto/hkdf";

/** The length of an answer, or -1 for `null`. */
const bytes = (okm: u8[] | null): i32 => (okm === null ? toI32(-1) : toI32(okm.length));

export const main = (): i32 => {
  const secret: u8[] = new Array<u8>(32);
  const most: i32 = 255;
  const over: i32 = 256;
  console.log(`a length of 255: ${bytes(hkdfExpandLabelSha256(secret, "key", [], most))} bytes`);
  const refused: u8[] | null = hkdfExpandLabelSha256(secret, "key", [], over);
  console.log(`refused: ${refused === null}`);
  return 0;
};
