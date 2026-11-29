// `HmacSha384Scratch.update` refuses a message window that runs past the end
// of its buffer, and more message after `finishInto` has taken the inner
// hash's padding: each absorbs nothing and answers `false` (before, a panic).
// The refused window leaves the computation as it was, so the tag written is
// hmacSha384(key, "abc"). Without the check either call would answer `true`.
import { HmacSha384Scratch, hmacSha384 } from "nish/crypto/hmac";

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
  const out: u8[] = new Array<u8>(48);
  const mac = new HmacSha384Scratch();
  if (!mac.begin(key, start, toI32(key.length))) {
    return 2;
  }
  console.log("authenticating data[1 .. 4) of a 3-byte buffer");
  console.log(`accepted: ${mac.update(data, off, len)}`);
  if (!mac.update(data, start, toI32(data.length))) {
    return 2;
  }
  if (!mac.finishInto(out, start)) {
    return 2;
  }
  console.log(`accepted after the tag: ${mac.update(data, start, toI32(data.length))}`);
  console.log(`tag is hmacSha384(key, "abc"): ${same(out, hmacSha384(key, data))}`);
  return 0;
};
