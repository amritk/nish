// HKDF-Expand-Label through the scratch answers `false` for a length outside
// 0 to 255, as `hkdfExpandLabelSha256` answers null: `HkdfLabel.length` is a
// uint16 the protocol keeps to a key or a hash. Exit 0.
import { HkdfHash, HkdfScratch, hkdfExpandLabelInto } from "nish/crypto/hkdf";

export const main = (): i32 => {
  const kdf = new HkdfScratch();
  const secret: u8[] = new Array<u8>(32);
  const none: u8[] = [];
  const out: u8[] = new Array<u8>(300);
  console.log("expanding 256 bytes");
  const ok: boolean = hkdfExpandLabelInto(kdf, HkdfHash.Sha256, secret, "key", none, toI32(0), toI32(0), out, toI32(0), toI32(256));
  console.log(`refused: ${!ok}`);
  return 0;
};
