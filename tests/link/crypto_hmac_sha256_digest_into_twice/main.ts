// A second `HmacSha256.digestInto` would feed the outer hash a second inner
// digest and write a tag of nothing the caller sent. It answers `false` and
// leaves `out` as it was instead, because the outer `Sha256`, which the first
// call finished, refuses the inner digest.
import { HmacSha256 } from "nish/crypto/hmac";

export const main = (): i32 => {
  const key: u8[] = [1, 2, 3];
  const data: u8[] = [97, 98, 99];
  const start: i32 = 0;
  const mac = new HmacSha256(key);
  mac.update(data, start, toI32(data.length));
  const out: u8[] = new Array<u8>(32);
  console.log(`first digestInto: ${mac.digestInto(out, start)}`);
  const first: u8[] = out.slice(0, 32);
  console.log(`second digestInto: ${mac.digestInto(out, start)}`);
  let same: boolean = true;
  for (let i: i32 = 0; i < 32 && i < toI32(out.length) && i < toI32(first.length); i += 1) {
    same = same && out[i] === first[i];
  }
  console.log(`out unchanged: ${same}`);
  return 0;
};
