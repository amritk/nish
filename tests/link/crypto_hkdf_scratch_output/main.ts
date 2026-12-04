// An output window outside its array answers `false` from `hkdfExtractInto`
// before a byte is written: the PRK is HashLen bytes, and 32 do not fit at
// out[1] of 32. Exit 0.
import { HkdfHash, HkdfScratch, hkdfExtractInto } from "nish/crypto/hkdf";

export const main = (): i32 => {
  const kdf = new HkdfScratch();
  const salt: u8[] = [];
  const ikm: u8[] = [1, 2, 3];
  const out: u8[] = new Array<u8>(32);
  console.log("extracting 32 bytes at out[1] of 32");
  const ok: boolean = hkdfExtractInto(kdf, HkdfHash.Sha256, salt, ikm, out, toI32(1));
  console.log(`refused: ${!ok}`);
  return 0;
};
