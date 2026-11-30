// `HmacSha256.digest` ends the computation: the inner hash has taken its
// padding, so more message after it would be hashed as though it followed the
// padding. A later `update` answers `false` and absorbs nothing, as the inner
// `Sha256.update` does.
import { HmacSha256 } from "nish/crypto/hmac";

export const main = (): i32 => {
  const key: u8[] = [1, 2, 3];
  const data: u8[] = [97, 98, 99];
  const start: i32 = 0;
  const mac = new HmacSha256(key);
  mac.update(data, start, toI32(data.length));
  console.log(`tag: ${toI32(mac.digest().length)} bytes`);
  console.log(`update after digest: ${mac.update(data, start, toI32(data.length))}`);
  return 0;
};
