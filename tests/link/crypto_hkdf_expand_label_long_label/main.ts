// A label past 249 bytes answers `null`: with the 6-byte `"tls13 "` prefix it
// would not fit `opaque label<7..255>` (RFC 8446 §7.1), and its length byte would wrap.
// Exit 0.
import { hkdfExpandLabelSha256 } from "nish/crypto/hkdf";
import { letters } from "../crypto_hkdf_expand_label/checks";

/** The length of an answer, or -1 for `null`. */
const bytes = (okm: u8[] | null): i32 => (okm === null ? toI32(-1) : toI32(okm.length));

export const main = (): i32 => {
  const secret: u8[] = new Array<u8>(32);
  const len: i32 = 16;
  const longest: string = letters(249);
  const over: string = `${longest}a`;
  console.log(`249-byte label: ${bytes(hkdfExpandLabelSha256(secret, longest, [], len))} bytes`);
  const refused: u8[] | null = hkdfExpandLabelSha256(secret, over, [], len);
  console.log(`refused: ${refused === null}`);
  return 0;
};
