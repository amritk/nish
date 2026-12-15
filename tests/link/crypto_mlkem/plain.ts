// The plain-bytes view of `nish/crypto/mlkem` the test programs are written
// against: seeds, messages and keys as `u8[]`, so a vector reads as ACVP prints
// it. Each call goes through the module's real surface — the seed, m and dk
// wrapped in a `Secret`, a shared secret or dk read back through `expose` — and
// wipes every `Secret` before it returns, so the adapter is itself held to
// every rule `nish:secret` makes (docs/LANGUAGE.md, "Secrets").
import { Secret, expose, secret, wipe } from "nish:secret";
import {
  mlkem768Decaps,
  mlkem768DecapsulationKey,
  mlkem768EncapsCiphertext,
  mlkem768EncapsSharedSecret,
  mlkem768EncapsulationKey,
} from "nish/crypto/mlkem";

/** A fresh copy of `bytes`: what a `Secret` is made from, and how one is read back. */
export const copyOf = (bytes: u8[]): u8[] => {
  const out: u8[] = new Array<u8>(bytes.length);
  for (let i: i32 = 0; i < toI32(out.length) && i < toI32(bytes.length); i++) {
    out[i] = bytes[i];
  }
  return out;
};

/** `mlkem768EncapsulationKey` on a plain seed d || z. */
export const ekPlain = (seed: u8[]): u8[] | null => {
  const s: Secret<u8[]> = secret(copyOf(seed));
  const ek: u8[] | null = mlkem768EncapsulationKey(s);
  wipe(s);
  return ek;
};

/** `mlkem768DecapsulationKey` on a plain seed d || z, answering the key's bytes. */
export const dkPlain = (seed: u8[]): u8[] | null => {
  const s: Secret<u8[]> = secret(copyOf(seed));
  const dk: Secret<u8[]> | null = mlkem768DecapsulationKey(s);
  wipe(s);
  if (dk === null) {
    return null;
  }
  const out: u8[] = expose(dk, copyOf);
  wipe(dk);
  return out;
};

/** `mlkem768EncapsCiphertext` on a plain m. */
export const ctPlain = (ek: u8[], m: u8[]): u8[] | null => {
  const s: Secret<u8[]> = secret(copyOf(m));
  const ct: u8[] | null = mlkem768EncapsCiphertext(ek, s);
  wipe(s);
  return ct;
};

/** `mlkem768EncapsSharedSecret` on a plain m, answering the shared secret's bytes. */
export const ssPlain = (ek: u8[], m: u8[]): u8[] | null => {
  const s: Secret<u8[]> = secret(copyOf(m));
  const k: Secret<u8[]> | null = mlkem768EncapsSharedSecret(ek, s);
  wipe(s);
  if (k === null) {
    return null;
  }
  const out: u8[] = expose(k, copyOf);
  wipe(k);
  return out;
};

/** `mlkem768Decaps` on a plain dk, answering the shared secret's bytes. */
export const decapsPlain = (dk: u8[], ct: u8[]): u8[] | null => {
  const s: Secret<u8[]> = secret(copyOf(dk));
  const k: Secret<u8[]> | null = mlkem768Decaps(s, ct);
  wipe(s);
  if (k === null) {
    return null;
  }
  const out: u8[] = expose(k, copyOf);
  wipe(k);
  return out;
};
