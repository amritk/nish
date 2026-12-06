// `nish/crypto/sha3` under the default rule: every export compiles with no
// flag, and `expected.panics` pins `std/crypto/sha3.ts` with no site the
// report counts. A `squeezeInto` window outside `out`, and an `absorb` after
// squeezing has begun, answer `false` and change nothing rather than panic,
// and a negative one-shot length gives no bytes, so no call here needs a
// guard to compile. The windows are constants and the last two calls answer
// `false`: what they print is checked in `tests/link/crypto_sha3`.
import { Shake128, Shake256, sha3_256, sha3_512, shake128, shake256 } from "nish/crypto/sha3";

const hex = (bytes: u8[]): string => {
  const digits: string = "0123456789abcdef";
  const parts: string[] = [];
  for (let i: i32 = 0; i < toI32(bytes.length); i++) {
    const hi: i32 = toI32(bytes[i]) >> 4;
    const lo: i32 = toI32(bytes[i]) & 15;
    parts.push(digits.substring(hi, hi + 1));
    parts.push(digits.substring(lo, lo + 1));
  }
  return parts.join("");
};

export const main = (): i32 => {
  const data: u8[] = [97, 98, 99];
  console.log(hex(sha3_256(data)));
  console.log(hex(sha3_512(data)));
  console.log(hex(shake128(data, 32)));
  console.log(hex(shake256(data, 64)));
  const x: Shake128 = new Shake128();
  x.absorb(data);
  const out: u8[] = new Array<u8>(32);
  x.squeezeInto(out, 0, 16);
  x.squeezeInto(out, 16, 16);
  console.log(hex(out));
  const y: Shake256 = new Shake256();
  y.absorb(data);
  const wide: u8[] = new Array<u8>(64);
  y.squeezeInto(wide, 0, 64);
  console.log(hex(wide));
  console.log(x.absorb(data) ? "absorb after squeeze: true" : "absorb after squeeze: false");
  console.log(x.squeezeInto(out, 30, 4) ? "window past the end: true" : "window past the end: false");
  x.reset();
  return 0;
};
