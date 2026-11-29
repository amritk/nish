// `HmacSha256.digestInto` ends the computation as `digest` does: a later
// `update` answers `false` and absorbs nothing rather than hashing message
// after the padding.
import { HmacSha256 } from "nish/crypto/hmac";

export const main = (): i32 => {
  const key: u8[] = [1, 2, 3];
  const data: u8[] = [97, 98, 99];
  const start: i32 = 0;
  const mac = new HmacSha256(key);
  mac.update(data, start, toI32(data.length));
  const out: u8[] = new Array<u8>(32);
  console.log(`digestInto: ${mac.digestInto(out, start)}`);
  console.log(`update after digestInto: ${mac.update(data, start, toI32(data.length))}`);
  return 0;
};
