// A label holding a character above U+007F answers `null` from the `Secret`
// forms of HKDF-Expand-Label, as it does from `hkdfExpandLabelSha256`, while
// an ASCII label derives. Exit 0.
import { Secret, secret, wipe } from "nish:secret";
import { hkdfExpandLabelSha256Secret, hkdfExpandLabelSha384Secret } from "nish/crypto/hkdf";

export const main = (): i32 => {
  const prk: Secret<u8[]> = secret(new Array<u8>(48));
  const context: u8[] = [];
  const kept: Secret<u8[]> | null = hkdfExpandLabelSha256Secret(prk, "a", context, toI32(16));
  console.log(`"a" derives: ${kept !== null}`);
  if (kept !== null) {
    wipe(kept);
  }
  const wide: Secret<u8[]> | null = hkdfExpandLabelSha256Secret(prk, "\u0161", context, toI32(16));
  console.log(`sha256 "\\u0161" refused: ${wide === null}`);
  if (wide !== null) {
    wipe(wide);
  }
  const high: Secret<u8[]> | null = hkdfExpandLabelSha384Secret(prk, "\u0080", context, toI32(16));
  console.log(`sha384 "\\u0080" refused: ${high === null}`);
  if (high !== null) {
    wipe(high);
  }
  wipe(prk);
  return 0;
};
