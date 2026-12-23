// A `Secret` is made where its wipe is in sight: a holder's field is assigned
// in its constructor, never by an initializer that runs before it.
import { Secret, secret, wipe } from "nish:secret";

const fresh = (): Secret<u8[]> => secret([toU8(1), toU8(2)]);

class Holder {
  readonly k: Secret<u8[]> = fresh();

  wipe(): void {
    wipe(this.k);
  }
}

export const main = (): i32 => 0;
