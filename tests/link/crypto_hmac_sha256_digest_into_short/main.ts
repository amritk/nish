// A tag window shorter than the tag (a 32-byte tag into a 31-byte
// array, where a truncated tag would verify against nothing) makes
// `HmacSha256.digestInto` answer `false` with nothing written, where it used to
// panic. The computation is left as it was: a later `digestInto` into a whole
// window writes the same tag as a fresh MAC over the same input.
import { HmacSha256 } from "nish/crypto/hmac";

export const main = (): i32 => {
  const key: u8[] = [1, 2, 3];
  const data: u8[] = [97, 98, 99];
  const start: i32 = 0;
  const at: i32 = 0;
  const size: i32 = 31;
  const mac = new HmacSha256(key);
  mac.update(data, start, toI32(data.length));
  const out: u8[] = new Array<u8>(size);
  console.log("writing a 32-byte tag into a 31-byte array");
  console.log(`digestInto: ${mac.digestInto(out, at)}`);
  let untouched: boolean = true;
  for (let i: i32 = 0; i < toI32(out.length); i += 1) {
    untouched = untouched && out[i] === 0;
  }
  console.log(`out untouched: ${untouched}`);
  const tag: u8[] = new Array<u8>(32);
  console.log(`digestInto a whole window: ${mac.digestInto(tag, start)}`);
  const fresh = new HmacSha256(key);
  fresh.update(data, start, toI32(data.length));
  const want: u8[] = fresh.digest();
  let same: boolean = toI32(want.length) === 32;
  for (let i: i32 = 0; i < 32 && i < toI32(want.length); i += 1) {
    same = same && tag[i] === want[i];
  }
  console.log(`matches a fresh MAC: ${same}`);
  return 0;
};
