// `nish/crypto/mlkem` against the published answers: every ML-KEM-768 case of
// NIST's ACVP vectors (`acvp.ts`), the accumulated vector, and the length
// refusals the vectors do not reach.
//
// The accumulated vector is the one Go's crypto/mlkem and the C2SP CCTV
// project pin for the final FIPS 203: SHAKE128 of the empty string is read as
// a stream, and each of 10,000 iterations takes from it a 64-byte seed, a
// 32-byte m and a 1088-byte random ciphertext. The iteration absorbs into a
// second SHAKE128 the ek of KeyGen(seed), then c || K of Encaps(ek, m), then
// Decaps(dk, random ciphertext), which is an implicit rejection; the answer is
// the first 32 bytes squeezed from it. It runs the KEM on 10,000 keys, where
// the ACVP files hold 25.
import { Suite } from "nish/testing";
import { Shake128 } from "nish/crypto/sha3";
import {
  MLKEM768_CT_SIZE,
  MLKEM768_DK_SIZE,
  MLKEM768_EK_SIZE,
  MLKEM768_SEED_SIZE,
  MLKEM768_SS_SIZE,
} from "nish/crypto/mlkem";
import { acvpDecaps, acvpDkCheck, acvpEkCheck, acvpEncaps, acvpKeyGen } from "./acvp";
import { toHex } from "./hex";
import { copyOf, ctPlain, decapsPlain, dkPlain, ekPlain, ssPlain } from "./plain";

/** `length` bytes from `xof`, or no bytes where the squeeze is refused. */
const next = (xof: Shake128, length: i32): u8[] => {
  const out: u8[] = new Array<u8>(length);
  if (!xof.squeezeInto(out, 0, length)) {
    return [];
  }
  return out;
};

/** The answer bytes, or an empty array for a refusal, which the accumulator then misses. */
const orEmpty = (bytes: u8[] | null): u8[] => (bytes === null ? [] : bytes);

/** One iteration of the accumulated vector: draws its inputs from `stream` and absorbs its outputs into `acc`. */
const accumulateOne = (stream: Shake128, acc: Shake128): void => {
  const seed: u8[] = next(stream, MLKEM768_SEED_SIZE);
  const ek: u8[] = orEmpty(ekPlain(seed));
  const dk: u8[] = orEmpty(dkPlain(seed));
  acc.absorb(ek);
  const m: u8[] = next(stream, 32);
  acc.absorb(orEmpty(ctPlain(ek, m)));
  acc.absorb(orEmpty(ssPlain(ek, m)));
  acc.absorb(orEmpty(decapsPlain(dk, next(stream, MLKEM768_CT_SIZE))));
};

/** The accumulated vector over `iterations` keys, as hex. */
const accumulated = (iterations: i32): string => {
  const stream: Shake128 = new Shake128();
  stream.absorb([]);
  const acc: Shake128 = new Shake128();
  for (let i: i32 = 0; i < iterations; i++) {
    accumulateOne(stream, acc);
  }
  return toHex(next(acc, 32));
};

/** `bytes` with one more byte on the end. */
const longer = (bytes: u8[]): u8[] => {
  const out: u8[] = copyOf(bytes);
  out.push(0);
  return out;
};

/** `bytes` without its last byte. */
const shorter = (bytes: u8[]): u8[] => {
  const out: u8[] = new Array<u8>(bytes.length - 1);
  for (let i: i32 = 0; i < toI32(out.length) && i < toI32(bytes.length); i++) {
    out[i] = bytes[i];
  }
  return out;
};

/** `ek` with its first 12-bit coefficient set to `value` (the low byte, then the low nibble of the next). */
const withCoefficient = (ek: u8[], value: u32): u8[] => {
  const out: u8[] = copyOf(ek);
  if (out.length < 2) {
    return out;
  }
  out[0] = toU8(value & 0xff);
  out[1] = toU8((toU32(out[1]) & 0xf0) | ((value >> 8) & 0x0f));
  return out;
};

/** `bytes` with the byte at `at` complemented, or unchanged where `at` is past its end. */
const flipped = (bytes: u8[], at: i32): u8[] => {
  const out: u8[] = copyOf(bytes);
  if (at >= 0 && at < toI32(out.length)) {
    out[at] = out[at] ^ 0xff;
  }
  return out;
};

export const mlkemChecks = (): i32 => {
  const t = new Suite("mlkem");

  // --- Sizes (FIPS 203 Table 3) ----------------------------------------------
  t.eqI32("MLKEM768_SEED_SIZE is 64 bytes", MLKEM768_SEED_SIZE, 64);
  t.eqI32("MLKEM768_EK_SIZE is 1184 bytes", MLKEM768_EK_SIZE, 1184);
  t.eqI32("MLKEM768_DK_SIZE is 2400 bytes", MLKEM768_DK_SIZE, 2400);
  t.eqI32("MLKEM768_CT_SIZE is 1088 bytes", MLKEM768_CT_SIZE, 1088);
  t.eqI32("MLKEM768_SS_SIZE is 32 bytes", MLKEM768_SS_SIZE, 32);

  // --- ACVP ------------------------------------------------------------------
  acvpKeyGen(t);
  acvpEncaps(t);
  acvpDecaps(t);
  acvpEkCheck(t);
  acvpDkCheck(t);

  // --- Lengths ---------------------------------------------------------------
  const seed: u8[] = new Array<u8>(64);
  const ek: u8[] = orEmpty(ekPlain(seed));
  const dk: u8[] = orEmpty(dkPlain(seed));
  const m: u8[] = new Array<u8>(32);
  const ct: u8[] = orEmpty(ctPlain(ek, m));
  t.eqI32("a zero seed gives an ek of MLKEM768_EK_SIZE bytes", toI32(ek.length), MLKEM768_EK_SIZE);
  t.eqI32("a zero seed gives a dk of MLKEM768_DK_SIZE bytes", toI32(dk.length), MLKEM768_DK_SIZE);
  t.eqI32("Encaps gives a ciphertext of MLKEM768_CT_SIZE bytes", toI32(ct.length), MLKEM768_CT_SIZE);
  t.eqStr("Decaps of Encaps' ciphertext is Encaps' shared secret", toHex(decapsPlain(dk, ct)), toHex(ssPlain(ek, m)));
  t.eqStr("a 63-byte seed has no ek", toHex(ekPlain(shorter(seed))), "null");
  t.eqStr("a 65-byte seed has no dk", toHex(dkPlain(longer(seed))), "null");
  t.eqStr("a 1183-byte ek has no ciphertext", toHex(ctPlain(shorter(ek), m)), "null");
  t.eqStr("a 1185-byte ek has no shared secret", toHex(ssPlain(longer(ek), m)), "null");
  t.eqStr("a 31-byte m has no ciphertext", toHex(ctPlain(ek, shorter(m))), "null");
  t.eqStr("a 33-byte m has no shared secret", toHex(ssPlain(ek, longer(m))), "null");
  t.eqStr("a 2399-byte dk is refused", toHex(decapsPlain(shorter(dk), ct)), "null");
  t.eqStr("a 2401-byte dk is refused", toHex(decapsPlain(longer(dk), ct)), "null");
  t.eqStr("a 1087-byte ciphertext is refused", toHex(decapsPlain(dk, shorter(ct))), "null");
  t.eqStr("a 1089-byte ciphertext is refused", toHex(decapsPlain(dk, longer(ct))), "null");

  // --- The §7.2 and §7.3 checks at their edges --------------------------------
  t.eqStr("an ek whose first coefficient is exactly q (3329) has no ciphertext", toHex(ctPlain(withCoefficient(ek, 3329), m)), "null");
  t.eqI32(
    "an ek whose first coefficient is q - 1 (3328) has a ciphertext",
    toI32(orEmpty(ctPlain(withCoefficient(ek, 3328), m)).length),
    MLKEM768_CT_SIZE
  );
  t.eqStr("a dk with a byte of its embedded ek flipped is refused", toHex(decapsPlain(flipped(dk, 1152), ct)), "null");

  // --- Accumulated vector ----------------------------------------------------
  t.eqStr(
    "the accumulated vector over 10,000 keys (Go crypto/mlkem, C2SP CCTV)",
    accumulated(10000),
    "8a518cc63da366322a8e7a818c7a0d63483cb3528d34a4cf42f35d5ad73f22fc"
  );

  return t.done();
};
