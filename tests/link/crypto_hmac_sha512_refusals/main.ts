// `HmacSha512.update` refuses two things rather than authenticating the wrong
// bytes: a window that runs past the end of its buffer (a tag over a short read
// looks exactly like a tag over the right bytes), and more message after
// `digest` (the inner hash has taken its padding). Each absorbs nothing and
// answers `false` (before, a panic), and the computation is left as it was, so
// the tag is hmacSha512(key, "abc"). Without the check either call would answer
// `true`.
import { HmacSha512, hmacSha512 } from "nish/crypto/hmac";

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
  const off: i32 = 1;
  const len: i32 = 3;
  const start: i32 = 0;
  const mac = new HmacSha512(key);
  console.log("authenticating data[1 .. 4) of a 3-byte buffer");
  console.log(`accepted: ${mac.update(data, off, len)}`);
  if (!mac.update(data, start, toI32(data.length))) {
    return 2;
  }
  const tag: u8[] = mac.digest();
  console.log(`accepted after the tag: ${mac.update(data, start, toI32(data.length))}`);
  console.log(`tag is hmacSha512(key, "abc"): ${same(tag, hmacSha512(key, data))}`);
  return 0;
};
