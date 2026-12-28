// An array assigned to a local and stored into a field stays in the object.
import { Secret, secret, wipe } from "nish:secret";
class Holder {
  buf: u8[];
  constructor() {
    this.buf = [];
  }
}
export const main = (): i32 => {
  let raw: u8[] = [9];
  const h = new Holder();
  raw = [1, 2, 3];
  h.buf = raw;
  const key: Secret<u8[]> = secret(raw);
  wipe(key);
  return toI32(h.buf[0]);
};
