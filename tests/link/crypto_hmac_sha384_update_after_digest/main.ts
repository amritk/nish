// `HmacSha384.digest` ends the computation: the inner hash has taken its padding,
// so more message after it would be hashed as though it followed the padding.
// A later `update` absorbs nothing and answers `false` (before, it panicked),
// and the tag already taken is hmacSha384(key, "abc"). Without the check the
// inner hash would take the bytes after its padding.
import { HmacSha384, hmacSha384 } from "nish/crypto/hmac";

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
  const key: u8[] = [1, 2, 3];
  const data: u8[] = [97, 98, 99];
  const start: i32 = 0;
  const mac = new HmacSha384(key);
  if (!mac.update(data, start, toI32(data.length))) {
    return 2;
  }
  const tag: u8[] = mac.digest();
  console.log(`accepted after the tag: ${mac.update(data, start, toI32(data.length))}`);
  console.log(`tag is hmacSha384(key, "abc"): ${same(tag, hmacSha384(key, data))}`);
  return 0;
};
