// A hash named by its length no longer compiles: `hkdfExpandInto` takes an
// `HkdfHash`, so a length other than 32 or 48, which named no hash HKDF runs
// over and used to panic, is refused at the call site.
import { HkdfScratch, hkdfExpandInto } from "nish/crypto/hkdf";

export const main = (): i32 => {
  const kdf = new HkdfScratch();
  const prk: u8[] = new Array<u8>(64);
  const info: u8[] = [];
  const out: u8[] = new Array<u8>(16);
  const ok: boolean = hkdfExpandInto(kdf, toI32(64), prk, info, out, toI32(0), toI32(16));
  console.log(`answered ${ok}`);
  return 0;
};
