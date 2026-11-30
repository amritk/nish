// A held secret shorter than HashLen (31 of 32 bytes) answers `null`, as
// `hkdfExpandSha256Secret` does (RFC 5869 §2.3).
// Exit 0.
import { Secret, secret, wipe } from "nish:secret";
import { hkdfExpandLabelSha256Secret } from "nish/crypto/hkdf";

export const main = (): i32 => {
  const len: i32 = 16;
  const full: Secret<u8[]> = secret(new Array<u8>(32));
  const okm: Secret<u8[]> | null = hkdfExpandLabelSha256Secret(full, "key", [], len);
  wipe(full);
  console.log(`32-byte secret: accepted: ${okm !== null}`);
  if (okm !== null) {
    wipe(okm);
  }
  const short: Secret<u8[]> = secret(new Array<u8>(31));
  const refused: Secret<u8[]> | null = hkdfExpandLabelSha256Secret(short, "key", [], len);
  wipe(short);
  console.log(`refused: ${refused === null}`);
  if (refused !== null) {
    wipe(refused);
  }
  return 0;
};
