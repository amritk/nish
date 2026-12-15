// `nish/crypto/mlkem` under the default rule: every export compiles with no
// flag, and `expected.panics` pins `std/crypto/mlkem.ts` with no site the
// report counts. A seed, ek, m, dk or ciphertext of the wrong size, an ek with
// a coefficient of q or more, and a dk whose stored H(ek) is wrong each answer
// `null` rather than panic, so no call here needs a guard to compile. What
// the calls answer is checked against the ACVP vectors in
// `tests/link/crypto_mlkem`; this program prints SHA3-256 of each output, and
// `specs/fips203-mlkem.kat.py` gives the same digests for seed 0..63, m 0..31.
import { Secret, expose, secret, wipe } from "nish:secret";
import {
  mlkem768Decaps,
  mlkem768DecapsulationKey,
  mlkem768EncapsCiphertext,
  mlkem768EncapsSharedSecret,
  mlkem768EncapsulationKey,
} from "nish/crypto/mlkem";
import { sha3_256 } from "nish/crypto/sha3";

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

const counting = (length: integer<0, 4096>): u8[] => {
  const out: u8[] = new Array<u8>(length);
  for (let i: i32 = 0; i < toI32(out.length); i++) {
    out[i] = toU8(i & 255);
  }
  return out;
};

const digest = (bytes: u8[]): u8[] => sha3_256(bytes);

const show = (label: string, key: Secret<u8[]> | null): void => {
  if (key === null) {
    console.log(label + ": null");
    return;
  }
  console.log(label + ": " + hex(expose(key, digest)));
};

export const main = (): i32 => {
  const seed: Secret<u8[]> = secret(counting(64));
  const ek: u8[] | null = mlkem768EncapsulationKey(seed);
  const dk: Secret<u8[]> | null = mlkem768DecapsulationKey(seed);
  wipe(seed);
  if (dk === null) {
    console.log("no dk");
    return 1;
  }
  if (ek === null) {
    console.log("no ek");
    wipe(dk);
    return 1;
  }
  console.log("ek: " + hex(sha3_256(ek)));
  const m: Secret<u8[]> = secret(counting(32));
  const ct: u8[] | null = mlkem768EncapsCiphertext(ek, m);
  const k: Secret<u8[]> | null = mlkem768EncapsSharedSecret(ek, m);
  wipe(m);
  show("K", k);
  if (k !== null) {
    wipe(k);
  }
  if (ct === null) {
    console.log("no ciphertext");
    wipe(dk);
    return 1;
  }
  const sent: u8[] = ct;
  console.log("c: " + hex(sha3_256(sent)));
  const good: Secret<u8[]> | null = mlkem768Decaps(dk, sent);
  show("Decaps(dk, c)", good);
  if (good !== null) {
    wipe(good);
  }
  const tampered: u8[] = counting(1088);
  for (let i: i32 = 0; i < toI32(tampered.length) && i < toI32(sent.length); i++) {
    tampered[i] = sent[i];
  }
  tampered[0] = toU8((toI32(tampered[0]) + 1) & 255);
  const rejected: Secret<u8[]> | null = mlkem768Decaps(dk, tampered);
  show("Decaps(dk, c with its first byte changed)", rejected);
  if (rejected !== null) {
    wipe(rejected);
  }
  const short: Secret<u8[]> | null = mlkem768Decaps(dk, counting(1087));
  show("Decaps(dk, a short c)", short);
  if (short !== null) {
    wipe(short);
  }
  wipe(dk);
  return 0;
};
