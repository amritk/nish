// An array assigned to a local and handed to a function that keeps its
// parameter stays with the function.
import { Secret, secret, wipe } from "nish:secret";
class Holder {
  buf: u8[];
  constructor() {
    this.buf = [];
  }
}
const keep = (h: Holder, b: u8[]): void => {
  h.buf = b;
};
export const main = (): i32 => {
  let raw: u8[] = [9];
  const h = new Holder();
  raw = [1, 2, 3];
  keep(h, raw);
  const key: Secret<u8[]> = secret(raw);
  wipe(key);
  return toI32(h.buf[0]);
};
