// An empty label answers `null`: `opaque label<7..255>` (RFC 8446 §7.1) needs at
// least one byte after the 6-byte `"tls13 "` prefix.
// Exit 0.
import { hkdfExpandLabelSha384 } from "nish/crypto/hkdf";

/** The length of an answer, or -1 for `null`. */
const bytes = (okm: u8[] | null): i32 => (okm === null ? toI32(-1) : toI32(okm.length));

export const main = (): i32 => {
  const secret: u8[] = new Array<u8>(48);
  const len: i32 = 12;
  console.log(`one-byte label: ${bytes(hkdfExpandLabelSha384(secret, "k", [], len))} bytes`);
  const refused: u8[] | null = hkdfExpandLabelSha384(secret, "", [], len);
  console.log(`refused: ${refused === null}`);
  return 0;
};
