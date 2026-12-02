// A label holding a character above U+007F answers `null` from
// `hkdfExpandLabelSha256` and `hkdfExpandLabelSha384`. The label is written
// one byte per UTF-16 code unit, so before the refusal "\u0161" kept only its
// low byte and derived the same key as "a". U+007F, the last ASCII code unit,
// derives; U+0080, the first past it, refuses. Exit 0.
import { hkdfExpandLabelSha256, hkdfExpandLabelSha384 } from "nish/crypto/hkdf";

/** The length of an answer, or -1 for `null`. */
const bytes = (okm: u8[] | null): i32 => (okm === null ? toI32(-1) : toI32(okm.length));

export const main = (): i32 => {
  const secret: u8[] = new Array<u8>(48);
  const len: i32 = 16;
  console.log(`"a": ${bytes(hkdfExpandLabelSha256(secret, "a", [], len))} bytes`);
  console.log(`"\\u007f": ${bytes(hkdfExpandLabelSha256(secret, "\u007f", [], len))} bytes`);
  console.log(`"\\u0161" refused: ${hkdfExpandLabelSha256(secret, "\u0161", [], len) === null}`);
  console.log(`"\\u0080" refused: ${hkdfExpandLabelSha256(secret, "\u0080", [], len) === null}`);
  console.log(`"key\\u0161" refused: ${hkdfExpandLabelSha256(secret, "key\u0161", [], len) === null}`);
  console.log(`sha384 "\\u0161" refused: ${hkdfExpandLabelSha384(secret, "\u0161", [], len) === null}`);
  return 0;
};
