// HKDF-Expand-Label through the scratch answers `false` for a secret shorter
// than HashLen, as `hkdfExpandLabelSha384` answers null (RFC 5869 §2.3;
// docs/security/crypto-k1.md, K1-5). Exit 0.
import { HkdfHash, HkdfScratch, hkdfExpandLabelInto } from "nish/crypto/hkdf";

export const main = (): i32 => {
  const kdf = new HkdfScratch();
  const secret: u8[] = new Array<u8>(47);
  const none: u8[] = [];
  const out: u8[] = new Array<u8>(16);
  console.log("expanding a 47-byte secret over SHA-384");
  const ok: boolean = hkdfExpandLabelInto(kdf, HkdfHash.Sha384, secret, "key", none, toI32(0), toI32(0), out, toI32(0), toI32(16));
  console.log(`refused: ${!ok}`);
  return 0;
};
