// `Sha512.update` and `Sha384.update` under the default rule: a window outside
// `data`, and an `update` after `digest`, answer `false` with nothing
// absorbed, so these calls compile with no flag, and `expected.panics` pins
// `std/crypto/sha512.ts` with no site the report counts. Every window here is
// a constant inside `data`; none comes from input. Before, both were `panic`.
import { Sha384, Sha512 } from "nish/crypto/sha512";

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
  const whole: Sha512 = new Sha512();
  console.log(`whole: ${whole.update(data, 0, toI32(data.length))}`);
  console.log(hex(whole.digest()));
  const parts: Sha384 = new Sha384();
  console.log(`parts: ${parts.update(data, 0, 1) && parts.update(data, 1, 2)}`);
  console.log(hex(parts.digest()));
  return 0;
};
