// Every case of Wycheproof's ed25519_test.json through `ed25519Verify`, for
// `crypto_ed25519` and `crypto_ed25519_f64`. A valid case must verify and an
// invalid one must not. Upstream marks its 29 signatures under a public key of
// small or mixed order "acceptable", leaving the answer to the module; this
// one follows RFC 8032, which does not refuse such a key, so all 29 must
// verify. That is the decision docs/security/crypto-ecc.md records as ECC-5,
// and a change to it fails here.
import { Suite } from "nish/testing";
import { ed25519Verify } from "nish/crypto/ed25519";
import { fromHex } from "../crypto_x25519/hex";
import { WYCHEPROOF_ED25519_TOTAL, WycheproofEd25519Case, wycheproofEd25519Cases } from "../crypto_wycheproof/ed25519_verify";

/** Whether the case's signature verifies. */
const verifies = (c: WycheproofEd25519Case): boolean => ed25519Verify(fromHex(c.pub), fromHex(c.msg), fromHex(c.sig));

/** Runs the file into `t`: a line for each case that answers wrongly, then one line for each expected result and one for the total. */
export const wycheproofEd25519 = (t: Suite): void => {
  let valid: i32 = 0;
  let validVerified: i32 = 0;
  let invalid: i32 = 0;
  let invalidRefused: i32 = 0;
  let smallOrder: i32 = 0;
  let smallOrderVerified: i32 = 0;
  let mixedOrder: i32 = 0;
  let mixedOrderVerified: i32 = 0;
  let unknown: i32 = 0;
  for (const c of wycheproofEd25519Cases()) {
    const verified: boolean = verifies(c);
    const one: i32 = verified ? 1 : 0;
    if (c.result === "valid") {
      valid += 1;
      validVerified += one;
    } else if (c.result === "invalid") {
      invalid += 1;
      invalidRefused += 1 - one;
    } else if (c.result === "acceptable" && c.flag === "SmallOrderPublicKey") {
      smallOrder += 1;
      smallOrderVerified += one;
    } else if (c.result === "acceptable" && c.flag === "MixedOrderPublicKey") {
      mixedOrder += 1;
      mixedOrderVerified += one;
    } else {
      unknown += 1;
      t.fail(`wycheproof ed25519 tcId ${c.tcId}`, `no rule for ${c.result} with ${c.flag}`);
    }
    if (verified === (c.result === "invalid")) {
      t.fail(`wycheproof ed25519 tcId ${c.tcId} (${c.result}, ${c.flag})`, verified ? "verified" : "refused");
    }
  }
  t.ok(`Wycheproof ed25519: ${validVerified} of ${valid} valid cases verify`, valid === 117 && validVerified === valid);
  t.ok(`Wycheproof ed25519: ${invalidRefused} of ${invalid} invalid cases are refused`, invalid === 64 && invalidRefused === invalid);
  t.ok(
    `Wycheproof ed25519: ${smallOrderVerified} of ${smallOrder} acceptable cases under a small-order key verify (ECC-5)`,
    smallOrder === 8 && smallOrderVerified === smallOrder
  );
  t.ok(
    `Wycheproof ed25519: ${mixedOrderVerified} of ${mixedOrder} acceptable cases under a mixed-order key verify (ECC-5)`,
    mixedOrder === 21 && mixedOrderVerified === mixedOrder
  );
  const ran: i32 = valid + invalid + smallOrder + mixedOrder;
  t.ok(
    `Wycheproof ed25519: ${ran} of ${WYCHEPROOF_ED25519_TOTAL} cases ran, ${unknown} skipped`,
    ran === WYCHEPROOF_ED25519_TOTAL && unknown === 0
  );
};
