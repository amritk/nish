// An output window outside its array answers `false` from
// `hkdfExpandLabelHeldInto` before the held secret is read: 16 bytes do not
// fit at out[9] of 24, and `out` is left untouched. Exit 0.
import { Secret, secret, wipe } from "nish:secret";
import { HkdfHash, hkdfExpandLabelHeldInto } from "nish/crypto/hkdf";

export const main = (): i32 => {
  const prk: Secret<u8[]> = secret(new Array<u8>(32));
  const context: u8[] = [];
  const out: u8[] = new Array<u8>(24);
  console.log("expanding 16 bytes at out[9] of 24");
  const ok: boolean = hkdfExpandLabelHeldInto(HkdfHash.Sha256, prk, "quic key", context, out, toI32(9), toI32(16));
  console.log(`refused: ${!ok}`);
  wipe(prk);
  return 0;
};
