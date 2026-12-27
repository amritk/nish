// The one check each published ML-DSA-65 case runs, called from the generated
// `acvp.ts` and `wycheproof.ts` with the case's hex fields.
import { mldsa65Verify } from "nish/crypto/mldsa";
import { Suite } from "nish/testing";
import { fromHex } from "./hex";

/** `mldsa65Verify` answers `want` for the key, message, context and signature. */
export const checkVerify = (t: Suite, name: string, want: boolean, pub: string, msg: string, ctx: string, sig: string): void => {
  t.eqBool(name, mldsa65Verify(fromHex(pub), fromHex(msg), fromHex(ctx), fromHex(sig)), want);
};
