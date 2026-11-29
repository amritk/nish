// `Sha256.update` and `updateAll` under the default rule: a window outside
// `data`, and an `update` after `digest`, are `update`'s `misuse`
// (`nish:panic`), which the default rule allows, so these calls compile with
// no flag, and `expected.panics` pins `std/crypto/sha256.ts` with no site the
// report counts. Every window here is a constant inside `data`; none comes
// from input. Before, both were `panic` and this was NL2458.
// `crypto_sha256_update_after_digest_denied` refuses the `misuse` under
// `--deny-misuse`.
import { Sha256 } from "nish/crypto/sha256";

const hex = (bytes: u8[]): string => {
  const digits: string = "0123456789abcdef";
  let out: string = "";
  for (let i: i32 = 0; i < toI32(bytes.length); i++) {
    const hi: i32 = toI32(bytes[i]) >> 4;
    const lo: i32 = toI32(bytes[i]) & 15;
    out = out + digits.substring(hi, hi + 1) + digits.substring(lo, lo + 1);
  }
  return out;
};

export const main = (): i32 => {
  const data: u8[] = [97, 98, 99];
  const whole: Sha256 = new Sha256();
  whole.update(data, 0, toI32(data.length));
  console.log(hex(whole.digest()));
  const parts: Sha256 = new Sha256();
  if (data.length >= 3) {
    parts.update(data, 0, 1);
  }
  if (data.length >= 3) {
    parts.update(data, 1, 2);
  }
  console.log(hex(parts.digest()));
  const all: Sha256 = new Sha256();
  all.updateAll(data);
  console.log(hex(all.digest()));
  return 0;
};
