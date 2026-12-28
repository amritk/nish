// A local assigned from a second one leaves the array with both names:
// `raw = alias` makes `alias` a second name for what `raw` holds.
import { Secret, secret, wipe } from "nish:secret";
export const main = (): i32 => {
  let raw: u8[] = [0];
  let alias: u8[] = [9];
  alias = [1, 2, 3];
  raw = alias;
  const key: Secret<u8[]> = secret(raw);
  wipe(key);
  return toI32(alias[0]);
};
