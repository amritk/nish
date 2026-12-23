// `nish/crypto/mldsa` under the default rule: `mldsa65Verify` compiles with no
// flag, and `expected.panics` pins `std/crypto/mldsa.ts` with no site the report
// counts. A key or signature of the wrong size and a context over 255 bytes each
// answer `false` rather than panic, so no call here needs a guard to compile.
// What the call answers is checked against the published vectors in
// `tests/link/crypto_mldsa`.
import { MLDSA65_PUBLIC_KEY_SIZE, MLDSA65_SIGNATURE_SIZE, mldsa65Verify } from "nish/crypto/mldsa";
import { fromHex } from "../crypto_mldsa/hex";
import { sampleMsg, samplePub, sampleSig } from "../crypto_mldsa/sample";

const show = (label: string, valid: boolean): void => {
  console.log(label + ": " + (valid ? "valid" : "refused"));
};

export const main = (): i32 => {
  const pub: u8[] = fromHex(samplePub());
  const msg: u8[] = fromHex(sampleMsg());
  const sig: u8[] = fromHex(sampleSig());
  const none: u8[] = [];
  show("a valid signature", mldsa65Verify(pub, msg, none, sig));
  show("another message", mldsa65Verify(pub, none, none, sig));
  show("no key", mldsa65Verify(none, msg, none, sig));
  show("no signature", mldsa65Verify(pub, msg, none, none));
  show("a 256-byte context", mldsa65Verify(pub, msg, new Array<u8>(256), sig));
  show("zeros of the right sizes", mldsa65Verify(new Array<u8>(MLDSA65_PUBLIC_KEY_SIZE), msg, none, new Array<u8>(MLDSA65_SIGNATURE_SIZE)));
  return 0;
};
