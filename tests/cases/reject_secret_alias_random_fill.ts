// `crypto.getRandomValues`'s `Ok` is its argument, so the `Result` is a second reference to it.
import { Secret, secret, wipe } from "nish:secret";
export const main = (): i32 => {
  const raw = new Array<u8>(32);
  const r = crypto.getRandomValues(raw);
  if (r.isErr()) {
    return 1;
  }
  const key: Secret<u8[]> = secret(raw);
  const leak: u8[] = r.expect("filled");
  wipe(key);
  return toI32(leak[0]);
};
