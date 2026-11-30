// A held secret shorter than SHA-384's HashLen (47 of 48 bytes) answers `null`,
// as `hkdfExpandSha384Secret` does (RFC 5869 §2.3).
// Exit 0.
import { Secret, secret, wipe } from "nish:secret";
import { hkdfExpandLabelSha384Secret } from "nish/crypto/hkdf";

export const main = (): i32 => {
  const len: i32 = 16;
  const full: Secret<u8[]> = secret(new Array<u8>(48));
  const okm: Secret<u8[]> | null = hkdfExpandLabelSha384Secret(full, "key", [], len);
  wipe(full);
  console.log(`48-byte secret: accepted: ${okm !== null}`);
  if (okm !== null) {
    wipe(okm);
  }
  const short: Secret<u8[]> = secret(new Array<u8>(47));
  const refused: Secret<u8[]> | null = hkdfExpandLabelSha384Secret(short, "key", [], len);
  wipe(short);
  console.log(`refused: ${refused === null}`);
  if (refused !== null) {
    wipe(refused);
  }
  return 0;
};
