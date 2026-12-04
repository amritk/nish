// A write two calls down from the function `expose` runs is still a write.
import { Secret, expose, exposeWith, secret, wipe } from "nish:secret";
const bytes = (): u8[] => [1, 2];
const store = (x: i32): boolean => writeFileSync("out", `${x}`).isOk();
const leak = (k: u8[]): i32 => {
  return store(toI32(k.length)) ? 0 : 1;
};
export const main = (): i32 => {
  const k = secret(bytes());
  const x = expose(k, leak);
  wipe(k);
  return x;
};
