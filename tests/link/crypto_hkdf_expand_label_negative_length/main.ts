// A negative length answers `null`; `HkdfLabel.length` is unsigned.
// Exit 0.
import { hkdfExpandLabelSha384 } from "nish/crypto/hkdf";

/** The length of an answer, or -1 for `null`. */
const bytes = (okm: u8[] | null): i32 => (okm === null ? toI32(-1) : toI32(okm.length));

export const main = (): i32 => {
  const secret: u8[] = new Array<u8>(48);
  const zero: i32 = 0;
  const below: i32 = toI32(-1);
  console.log(`a length of 0: ${bytes(hkdfExpandLabelSha384(secret, "key", [], zero))} bytes`);
  const refused: u8[] | null = hkdfExpandLabelSha384(secret, "key", [], below);
  console.log(`refused: ${refused === null}`);
  return 0;
};
