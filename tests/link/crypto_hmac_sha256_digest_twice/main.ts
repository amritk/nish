// A second `HmacSha256.digest` would feed the outer hash a second inner digest
// and answer a tag of nothing the caller sent. It answers an empty array
// instead, because the outer `Sha256`, which the first digest finished,
// refuses the inner digest; with that check removed it answers 32 bytes.
import { HmacSha256 } from "nish/crypto/hmac";

export const main = (): i32 => {
  const key: u8[] = [1, 2, 3];
  const data: u8[] = [97, 98, 99];
  const start: i32 = 0;
  const mac = new HmacSha256(key);
  mac.update(data, start, toI32(data.length));
  console.log(`first tag: ${toI32(mac.digest().length)} bytes`);
  console.log(`second tag: ${toI32(mac.digest().length)} bytes`);
  return 0;
};
