// An array assigned to one local and read by another's initialiser has both names.
import { Secret, secret, wipe } from "nish:secret";
export const main = (): i32 => {
  let raw: u8[] = [9];
  raw = [1, 2, 3];
  const alias: u8[] = raw;
  const key: Secret<u8[]> = secret(raw);
  wipe(key);
  return toI32(alias[0]);
};
