// The checks each ACVP ML-KEM-768 test case runs, called from the generated
// `acvp.ts` with the case's hex fields. A refusal reads as "null" through
// `toHex`, so a wrong refusal and a wrong answer both show in the diff.
import { Suite } from "nish/testing";
import { fromHex, toHex } from "./hex";
import { ctPlain, decapsPlain, dkPlain, ekPlain, ssPlain } from "./plain";

/** A ciphertext of the right length, for the input checks, which never read it. */
const zeroCt = (): u8[] => new Array<u8>(1088);

/** A message m of the right length, for the encapsulation-key check. */
const zeroM = (): u8[] => new Array<u8>(32);

/** keyGen: d || z gives the published ek and dk. */
export const checkKeyGen = (t: Suite, id: string, seed: string, ek: string, dk: string): void => {
  const s: u8[] = fromHex(seed);
  t.eqStr("ACVP keyGen tcId " + id + ": ek", toHex(ekPlain(s)), ek);
  t.eqStr("ACVP keyGen tcId " + id + ": dk", toHex(dkPlain(s)), dk);
};

/** encapsulation: (ek, m) gives the published c and K, and dk decapsulates c to K. */
export const checkEncaps = (t: Suite, id: string, ek: string, dk: string, m: string, c: string, k: string): void => {
  const e: u8[] = fromHex(ek);
  const r: u8[] = fromHex(m);
  t.eqStr("ACVP encapsulation tcId " + id + ": c", toHex(ctPlain(e, r)), c);
  t.eqStr("ACVP encapsulation tcId " + id + ": K", toHex(ssPlain(e, r)), k);
  t.eqStr("ACVP encapsulation tcId " + id + ": Decaps(dk, c) is K", toHex(decapsPlain(fromHex(dk), fromHex(c))), k);
};

/** decapsulation: a valid c gives K, a modified one the implicit-rejection key. */
export const checkDecaps = (t: Suite, id: string, reason: string, dk: string, c: string, k: string): void => {
  t.eqStr("ACVP decapsulation tcId " + id + " (" + reason + ")", toHex(decapsPlain(fromHex(dk), fromHex(c))), k);
};

/** encapsulationKeyCheck (FIPS 203 §7.2): a key that fails the modulus check is refused by both halves. */
export const checkEkCheck = (t: Suite, id: string, reason: string, ek: string, passes: boolean): void => {
  const e: u8[] = fromHex(ek);
  t.eqBool("ACVP encapsulationKeyCheck tcId " + id + " (" + reason + "): c", ctPlain(e, zeroM()) !== null, passes);
  t.eqBool("ACVP encapsulationKeyCheck tcId " + id + " (" + reason + "): K", ssPlain(e, zeroM()) !== null, passes);
};

/** decapsulationKeyCheck (FIPS 203 §7.3): a key whose stored H(ek) is wrong is refused. */
export const checkDkCheck = (t: Suite, id: string, reason: string, dk: string, passes: boolean): void => {
  t.eqBool("ACVP decapsulationKeyCheck tcId " + id + " (" + reason + ")", decapsPlain(fromHex(dk), zeroCt()) !== null, passes);
};
