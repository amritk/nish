// A window that runs past the end of its buffer answers `false` and absorbs
// nothing, as the inner `Sha256.update` does, rather than authenticating the
// bytes that are there: a tag over a short read looks exactly like a tag over
// the right bytes. The tag after the refused window is the empty message's.
import { HmacSha256, hmacSha256 } from "nish/crypto/hmac";

export const main = (): i32 => {
  const key: u8[] = [1, 2, 3];
  const data: u8[] = [97, 98, 99];
  const off: i32 = 1;
  const len: i32 = 3;
  const mac = new HmacSha256(key);
  console.log(`update data[1 .. 4) of a 3-byte buffer: ${mac.update(data, off, len)}`);
  const got: u8[] = mac.digest();
  const empty: u8[] = hmacSha256(key, new Array<u8>(0));
  let same: boolean = got.length === empty.length;
  for (let i: i32 = 0; i < toI32(got.length) && i < toI32(empty.length); i += 1) {
    same = same && got[i] === empty[i];
  }
  console.log(`tag is the empty message's: ${same}`);
  return 0;
};
