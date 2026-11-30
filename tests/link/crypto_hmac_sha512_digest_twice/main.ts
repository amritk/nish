// A second `HmacSha512.digest` would feed the outer hash a second inner digest
// and answer a tag of nothing the caller sent. It answers an empty array
// instead (before, it panicked), because the outer `Sha512`, which the first digest finished,
// refuses the inner digest; with that check removed it answers 64 bytes.
// The empty answer is never mistaken for the tag: a constant-time compare
// against the first, 64-byte tag answers not equal.
import { HmacSha512 } from "nish/crypto/hmac";
import { timingSafeEqual } from "nish/crypto/ct";

export const main = (): i32 => {
  const key: u8[] = [1, 2, 3];
  const data: u8[] = [97, 98, 99];
  const start: i32 = 0;
  const mac = new HmacSha512(key);
  mac.update(data, start, toI32(data.length));
  const tag: u8[] = mac.digest();
  const again: u8[] = mac.digest();
  console.log(`first tag: ${toI32(tag.length)} bytes`);
  console.log(`second tag: ${toI32(again.length)} bytes`);
  console.log(`second matches first: ${timingSafeEqual(again, tag)}`);
  return 0;
};
