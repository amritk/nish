// `alias = raw` after `raw = [1, 2, 3]` gives `alias` the array `raw` holds, which `secret(raw)` cannot move.
import { Secret, secret, wipe } from "nish:secret";
export const main = (): i32 => {
  let raw: u8[] = [9];
  let alias: u8[] = [0];
  raw = [1, 2, 3];
  alias = raw;
  const key: Secret<u8[]> = secret(raw);
  wipe(key);
  return toI32(alias[0]);
};
