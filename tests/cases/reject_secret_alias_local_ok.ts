// `Ok` is a local function here, not the builtin, so nothing says which array
// its answer holds: it is `kept`, which would still name the key after `secret`
// took it.
import { Secret, secret, wipe } from "nish:secret";
const run = (): Result<i32, string> => {
  const kept: u8[] = [9, 9];
  const Ok = (xs: u8[]): Result<u8[], string> => pick(kept);
  const key: Secret<u8[]> = secret(Ok([1, 2]).orReturn());
  wipe(key);
  return done(kept.length > 0 ? toI32(kept[0]) : 0);
};
const pick = (xs: u8[]): Result<u8[], string> => Ok(xs);
const done = (n: i32): Result<i32, string> => Ok(n);
export const main = (): i32 => {
  const r = run();
  return r.isOk() ? r.value : 99;
};
