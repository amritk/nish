// `digest` ends a SHA-512 computation: its engine has taken the padding, so
// bytes absorbed after it would be hashed as though they followed the padding.
// `Sha512Engine.absorbAll` (what `nish/crypto/hmac` and `nish/crypto/hkdf`
// feed a whole array through) answers `false` on a finished engine and absorbs
// nothing, as does `tryAbsorbAll`. Without the check it would answer `true`.
import { Sha512, sha512 } from "nish/crypto/sha512";

const same = (a: u8[], b: u8[]): boolean => {
  if (a.length !== b.length) {
    return false;
  }
  for (let i: i32 = 0; i < toI32(a.length); i += 1) {
    if (a[i] !== b[i]) {
      return false;
    }
  }
  return true;
};

export const main = (): i32 => {
  const data: u8[] = [97, 98, 99];
  const h = new Sha512();
  if (!h.engine.absorbAll(data)) {
    return 2;
  }
  const tag: u8[] = h.digest();
  console.log(`absorbed after the digest: ${h.engine.absorbAll(data)}`);
  console.log(`tryAbsorbAll after the digest: ${h.engine.tryAbsorbAll(data)}`);
  console.log(`digest is sha512("abc"): ${same(tag, sha512(data))}`);
  return 0;
};
