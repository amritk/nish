// The key a constructor just stored into a field, bound to a local, would
// have a second owner.
import { Secret, secret, wipe } from "nish:secret";
class Holder {
  readonly k: Secret<u8[]>;
  constructor() {
    this.k = secret([toU8(1), toU8(2)]);
    const x = this.k;
    wipe(x);
  }
  wipe(): void {
    wipe(this.k);
  }
}
export const main = (): i32 => {
  const h = new Holder();
  h.wipe();
  return 0;
};
