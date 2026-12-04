// HKDF's hash is the `HkdfHash` enum, not an i32 hash length: a number that
// happens to be a hash's length names no hash, so the call does not compile
// (before, `hkdfExpandInto` panicked on any length but 32 or 48).
import { HkdfScratch, hkdfExpandInto } from "nish/crypto/hkdf";

export const test = (): i32 => {
  const kdf = new HkdfScratch();
  const prk: u8[] = new Array<u8>(32);
  const out: u8[] = new Array<u8>(16);
  const ok: boolean = hkdfExpandInto(kdf, 32, prk, [], out, 0, 16);
  kdf.wipe();
  return ok ? 0 : 1;
};
