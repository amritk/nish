// A key window that runs past its array is refused by `HmacSha256Scratch.tryBegin`
// rather than keying HMAC with the bytes that are there: a tag under a short
// key looks exactly like a tag under the right one. `tryBegin` answers `false`,
// and `tryFinishInto` then writes no tag (it answers `false` too) until a `tryBegin`
// succeeds. After a good `tryBegin` the tag is hmacSha256(key, "abc"). Without the
// checks the short key would be used and the tag would differ.
import { HmacSha256Scratch, hmacSha256 } from "nish/crypto/hmac";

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
  const tag: u8[] = new Array<u8>(32);
  const mac = new HmacSha256Scratch();
  console.log("keying with key[1 .. 4) of a 3-byte key");
  console.log(`keyed: ${mac.tryBegin(key, toI32(1), toI32(3))}`);
  console.log(`tag written: ${mac.tryFinishInto(tag, start)}`);
  console.log(`keyed: ${mac.tryBegin(key, start, toI32(key.length))}`);
  if (!mac.tryUpdate(data, start, toI32(data.length))) {
    return 2;
  }
  console.log(`tag written: ${mac.tryFinishInto(tag, start)}`);
  console.log(`tag is hmacSha256(key, "abc"): ${same(tag, hmacSha256(key, data))}`);
  return 0;
};
