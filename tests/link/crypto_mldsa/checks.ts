// `nish/crypto/mldsa` against the published answers: NIST ACVP's ML-DSA-65
// verification cases (`acvp.ts`), every case of Wycheproof's
// mldsa_65_verify_test.json (`wycheproof.ts`), and one valid signature altered
// in the places those files leave out.
import { MLDSA65_PUBLIC_KEY_SIZE, MLDSA65_SIGNATURE_SIZE, mldsa65Verify } from "nish/crypto/mldsa";
import { Suite } from "nish/testing";
import { acvpVerify } from "./acvp";
import { fromHex } from "./hex";
import { sampleMsg, samplePub, sampleSig } from "./sample";
import { wycheproofVerify } from "./wycheproof";

/** `bytes` with the low bit of the byte at `at` flipped, or unchanged where `at` is past its end. */
const flipped = (bytes: u8[], at: i32): u8[] => {
  const out: u8[] = [];
  for (let i: i32 = 0; i < toI32(bytes.length); i++) {
    out.push(i === at ? toU8(toU32(bytes[i]) ^ 1) : bytes[i]);
  }
  return out;
};

/**
 * A signature of the empty message under the all-zero key, with `commit` for
 * c~, no hints, and every coefficient of z zero except the first, which is
 * 2^19 - `bits`.
 */
const oneCoefficient = (commit: string, bits: u8): u8[] => {
  const out: u8[] = fromHex(commit);
  // Five bytes hold two 20-bit fields, and a zero coefficient is the field 2^19.
  const first: u8[] = [bits, 0, 0, 0, 128];
  for (const byte of first) {
    out.push(byte);
  }
  const zeros: u8[] = [0, 0, 8, 0, 128];
  for (let pair: i32 = 1; pair < 640; pair++) {
    for (const byte of zeros) {
      out.push(byte);
    }
  }
  while (out.length < 3309) {
    out.push(0);
  }
  return out;
};

export const mldsaChecks = (): i32 => {
  const t = new Suite("mldsa");
  t.eqI32("MLDSA65_PUBLIC_KEY_SIZE is 1952 bytes", MLDSA65_PUBLIC_KEY_SIZE, 1952);
  t.eqI32("MLDSA65_SIGNATURE_SIZE is 3309 bytes", MLDSA65_SIGNATURE_SIZE, 3309);

  acvpVerify(t);
  wycheproofVerify(t);

  // --- One valid signature, altered ------------------------------------------
  const pub: u8[] = fromHex(samplePub());
  const msg: u8[] = fromHex(sampleMsg());
  const sig: u8[] = fromHex(sampleSig());
  const none: u8[] = [];
  t.eqBool("the sample signature is valid", mldsa65Verify(pub, msg, none, sig), true);
  t.eqBool("it is still valid when the same arrays are passed again", mldsa65Verify(pub, msg, none, sig), true);
  t.eqBool("a flipped bit in the first byte of rho is refused", mldsa65Verify(flipped(pub, 0), msg, none, sig), false);
  t.eqBool("a flipped bit in the first byte of t1 is refused", mldsa65Verify(flipped(pub, 32), msg, none, sig), false);
  t.eqBool("a flipped bit in the last byte of the key is refused", mldsa65Verify(flipped(pub, 1951), msg, none, sig), false);
  t.eqBool("a flipped bit in the message is refused", mldsa65Verify(pub, flipped(msg, 0), none, sig), false);
  t.eqBool("a one-byte zero context is not the empty context", mldsa65Verify(pub, msg, [0], sig), false);
  t.eqBool("a flipped bit in the last byte of c~ is refused", mldsa65Verify(pub, msg, none, flipped(sig, 47)), false);
  t.eqBool("a flipped bit in the last byte of z is refused", mldsa65Verify(pub, msg, none, flipped(sig, 3247)), false);
  t.eqBool("a flipped bit in the last hint limit is refused", mldsa65Verify(pub, msg, none, flipped(sig, 3308)), false);
  t.eqBool("an empty signature is refused", mldsa65Verify(pub, msg, none, none), false);
  t.eqBool("an empty key is refused", mldsa65Verify(none, msg, none, sig), false);
  t.eqBool("an all-zero key and signature are refused", mldsa65Verify(new Array<u8>(1952), msg, none, new Array<u8>(3309)), false);

  // --- The largest coefficient of z ------------------------------------------
  // No published case has a coefficient of exactly gamma1 - beta = 524092 in a
  // signature that is valid otherwise. Under a key whose t1 is zero, c times t1
  // vanishes, so any z verifies with c~ = H(mu || w1Encode(HighBits(A z))) and
  // both c~ here are that hash, computed with specs/fips204-mldsa.kat.py. The
  // first case shows the construction is valid one step inside the bound.
  const zeroPub: u8[] = new Array<u8>(1952);
  const inside: u8[] = oneCoefficient(
    "ab6c983b4c76d8cd8860fbd1b8141bfdf5d80b6388811a8c07b70ce6b13152dbe9fa2effac2f445e2aa6f3af800487de",
    197,
  );
  const atBound: u8[] = oneCoefficient(
    "4de0e3f0a684a48d5e488006408784f07f80a90ad450e7834dceee16a63f919302af6f8fd9e26c57f248668ecb8c6625",
    196,
  );
  t.eqBool("a z coefficient of 524091 is accepted", mldsa65Verify(zeroPub, none, none, inside), true);
  t.eqBool("a z coefficient of 524092 is refused", mldsa65Verify(zeroPub, none, none, atBound), false);

  // --- Padding after no hints ------------------------------------------------
  // The published cases of non-zero padding all have at least one hint.
  t.eqBool("a non-zero first padding byte with no hints is refused", mldsa65Verify(zeroPub, none, none, flipped(inside, 3248)), false);

  return t.done();
};
