// `give` is a local function, so nothing says which array it answers: here it
// is `kept`, which would still name the key after `secret` took it.
import { Secret, secret, wipe } from "nish:secret";
export const main = (): i32 => {
  const kept: u8[] = [9, 9];
  const give = (): u8[] => kept;
  const key: Secret<u8[]> = secret(give());
  wipe(key);
  return toI32(kept[0]);
};
