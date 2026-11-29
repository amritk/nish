// `HmacKey`'s hash is the `HmacHash` enum, not an i32: a number that happens
// to be one of its members' values names no hash, so the call does not
// compile (before, the constructor panicked on any other number).
import { secret } from "nish:secret";
import { HmacKey } from "nish/crypto/hmac";

export const test = (): i32 => {
  const key = new HmacKey(1, secret([1, 2, 3]));
  key.wipe();
  return 0;
};
