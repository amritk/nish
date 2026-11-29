// A direct caller of `hkdfExtractSha256`, `hkdfExpandSha256`,
// `Sha256.update`/`updateAll` and `base64Encode` under the default rule: each
// refusal on its path is a `Result`-shaped answer (`hkdfExpandSha256`'s
// `null`, `base64Encode`'s `null`) or `misuse`, which the default rule allows,
// so this compiles with no flag. `expected.panics` pins every function of the
// modules it imports: `std/crypto/sha256.ts` and `std/base64.ts` report none,
// and the sites `hkdf.ts`, `hmac.ts` and `sha512.ts` keep are in functions
// this program does not reach (`tests/std-panics.json`).
import { hkdfExtractSha256, hkdfExpandSha256 } from "nish/crypto/hkdf";
import { Sha256, sha256 } from "nish/crypto/sha256";
import { base64Encode } from "nish/base64";

/** `base64Encode`'s text, or a line saying it answered `null`, which `expected.out` holds nowhere. */
const shown = (text: string | null): string => {
  if (text !== null) {
    return text;
  }
  return "base64Encode answered null";
};

export const main = (): i32 => {
  const salt: u8[] = [1, 2, 3];
  const ikm: u8[] = [4, 5, 6];
  const prk: u8[] = hkdfExtractSha256(salt, ikm);
  const okm: u8[] | null = hkdfExpandSha256(prk, salt, 42);
  const h: Sha256 = new Sha256();
  h.update(ikm, 0, 3);
  h.updateAll(salt);
  console.log(shown(base64Encode(h.digest())));
  console.log(shown(base64Encode(sha256(ikm))));
  console.log(`${okm === null ? 0 : okm.length}`);
  return 0;
};
