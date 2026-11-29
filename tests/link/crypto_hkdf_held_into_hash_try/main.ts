// A hash named by its length no longer compiles: `tryHkdfExpandLabelHeldInto` takes an
// `HkdfHash`, so a length other than 32 or 48, which named no hash HKDF runs
// over, is refused at the call site.
import { Secret, secret, wipe } from "nish:secret";
import { tryHkdfExpandLabelHeldInto } from "nish/crypto/hkdf";

export const main = (): i32 => {
  const prk: Secret<u8[]> = secret(new Array<u8>(64));
  const context: u8[] = [];
  const out: u8[] = new Array<u8>(16);
  const ok: boolean = tryHkdfExpandLabelHeldInto(toI32(64), prk, "quic key", context, out, toI32(0), toI32(16));
  console.log(`answered ${ok}`);
  wipe(prk);
  return 0;
};
