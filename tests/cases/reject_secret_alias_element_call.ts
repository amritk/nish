// The function called is read out of an array, so no name says what it
// answers: here it is `kept`, which would still name the key.
import { Secret, secret, wipe } from "nish:secret";
export const main = (): i32 => {
  const kept: u8[] = [9, 9];
  const fns: (() => u8[])[] = [(): u8[] => kept];
  const key: Secret<u8[]> = secret(fns[0]());
  wipe(key);
  return toI32(kept[0]);
};
