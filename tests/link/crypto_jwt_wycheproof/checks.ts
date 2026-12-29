// Wycheproof's JSON Web Signature, Key and Crypto vectors through
// `oidcParseJwks` and `JwtVerifier.verify`, shared by `crypto_jwt_wycheproof`
// and `crypto_jwt_wycheproof_f64` so both number modes run every case.
//
// Each group's key goes through `oidcParseJwks` as a JWK Set, and each case's
// token through a `JwtVerifier` under the key that set gave. A set that gives
// no key refuses all its tokens. A symmetric key is refused in a set by design
// (`OIDC_ERR_PRIVATE`), so those sets are asserted refused and their tokens are
// verified under the same bytes given to `jwtHmacKey`, the way a program
// configures an HMAC key.
//
// The payloads are mostly not claims (`foo`, `Test`, nothing), so a token whose
// signature verified ends in `JWT_ERR_CLAIMS`: that counts as accepted, since
// `verify` reads the claims only after the signature.
//
// Every case is counted. One the library cannot run is counted by reason, and
// one where its answer is not the file's is named below with the reason;
// anything else that disagrees fails.
import { Suite } from "nish/testing";
import { Secret, secret, wipe } from "nish:secret";
import { base64urlDecode } from "nish/crypto/base64url";
import {
  JWT_ALG_HS256,
  JWT_ALG_HS384,
  JWT_ALG_HS512,
  JWT_ERR_CLAIMS,
  JWT_MAX_TOKEN,
  JWT_OK,
  JwtKey,
  JwtVerifier,
  jwtHmacKey,
} from "nish/crypto/jwt";
import { OIDC_ERR_KEY, OIDC_ERR_NO_KEYS, OIDC_ERR_PRIVATE, OIDC_OK, OidcKeySet, oidcParseJwks } from "nish/net/oidc";
import {
  WycheproofJwtCase,
  WycheproofJwtHmacKey,
  WycheproofJwtKey,
  wycheproofJwtCryptoCases,
  wycheproofJwtCryptoEncrypted,
  wycheproofJwtCryptoHmacKeys,
  wycheproofJwtCryptoKeys,
  wycheproofJwtKeyCases,
  wycheproofJwtKeyHmacKeys,
  wycheproofJwtKeyKeys,
  wycheproofJwtSignatureCases,
  wycheproofJwtSignatureHmacKeys,
  wycheproofJwtSignatureKeys,
} from "./vectors";

/** Typed zeros: a bare literal is an `f64` under `--number-mode f64`. */
const FROM: i32 = 0;
const NONE: i32 = 0;
const ONE: i32 = 1;

/** The time the tokens are checked at; no payload here carries a time claim. */
const NOW: i64 = 1700000000;

/** Which file a run is over. */
const SIGNATURE: i32 = 1;
const KEY: i32 = 2;
const CRYPTO: i32 = 3;

/** What one file's run found; the caller asserts every count. */
class Tally {
  /** Valid cases accepted. */
  accepted: i32 = 0;
  /** Invalid cases refused. */
  refused: i32 = 0;
  /** Cases whose key is for an algorithm Nish has not, by algorithm. */
  ps256: i32 = 0;
  ps384: i32 = 0;
  ps512: i32 = 0;
  es512: i32 = 0;
  /** Cases named in `exceptionReason` whose answer is the one it documents. */
  excepted: i32 = 0;
  /** Cases that disagree with the file and are not named. */
  mismatches: i32 = 0;
}

/**
 * Why case `id` of `file` is expected to answer the opposite of what the file
 * says, or `""` when it must agree.
 */
const exceptionReason = (file: i32, id: i32): string => {
  if (file === SIGNATURE && (id === 367 || id === 370)) {
    // The token and the key are those of 357, which the file marks valid.
    return "upstream: marked invalid, byte for byte the valid case 357";
  }
  if (file === SIGNATURE && (id === 372 || id === 373)) {
    // RFC 7515 section 2: base64url has no `?`.
    return "upstream: marked valid, with a ? inside the base64url";
  }
  if ((file === KEY && id === 7) || (file === CRYPTO && id === 46)) {
    // The modulus has the ROCA fingerprint (CVE-2017-15361). Such a key is
    // accepted with a warning; docs/security/oidc.md records why.
    return "ROCA: a weak RSA key, accepted with a warning";
  }
  if ((file === KEY && (id === 1 || id === 4)) || (file === CRYPTO && id === 47)) {
    // A set mixing symmetric and asymmetric keys, or one repeating a `kid`. The
    // fault is the set's and `oidcParseJwks` refuses it; `jwtHmacKey` sees one key.
    return "the set is at fault and is refused; the HMAC key alone verifies";
  }
  return "";
};

/** The JWT algorithm `name` for an HMAC key, or 0 when it is not one. */
const hmacAlg = (name: string): i32 => {
  if (name === "HS256") {
    return JWT_ALG_HS256;
  }
  if (name === "HS384") {
    return JWT_ALG_HS384;
  }
  return name === "HS512" ? JWT_ALG_HS512 : NONE;
};

/** The bytes of `text`, which is ASCII. */
const bytesOf = (text: string): u8[] => {
  const out: u8[] = [];
  for (let i: i32 = 0; i < toI32(text.length); i += 1) {
    out.push(toU8(text.charCodeAt(i)));
  }
  return out;
};

/** How many symmetric keys the group key `at` holds. */
const hmacKeyCount = (keys: WycheproofJwtHmacKey[], at: i32): i32 => {
  let n: i32 = 0;
  for (const k of keys) {
    if (toI32(k.key) === at) {
      n += 1;
    }
  }
  return n;
};

/**
 * The symmetric key of the group key `at` that a token naming `kid` is verified
 * under, or null when none can be made. A group's only key needs no `kid`.
 */
const hmacKeyFor = (keys: WycheproofJwtHmacKey[], at: i32, kid: string): JwtKey | null => {
  const only: boolean = hmacKeyCount(keys, at) === ONE;
  for (const k of keys) {
    if (toI32(k.key) === at && (only || k.kid === kid)) {
      const bytes: u8[] | null = base64urlDecode(k.k);
      if (bytes === null) {
        return null;
      }
      const held: Secret<u8[]> = secret(bytes);
      const key: JwtKey | null = jwtHmacKey(hmacAlg(k.alg), held);
      wipe(held);
      return key;
    }
  }
  return null;
};

/** Whether `verify` answered a code it reaches only once the signature has verified. */
const signatureHeld = (code: i32): boolean => code === JWT_OK || code <= JWT_ERR_CLAIMS;

/** Counts `alg` when it is one Nish has not; answers whether it was. */
const lacked = (tally: Tally, alg: string): boolean => {
  if (alg === "PS256") {
    tally.ps256 += 1;
  } else if (alg === "PS384") {
    tally.ps384 += 1;
  } else if (alg === "PS512") {
    tally.ps512 += 1;
  } else if (alg === "ES521") {
    // The files' name for ES512: the JWK's `alg` is spelled so.
    tally.es512 += 1;
  } else {
    return false;
  }
  return true;
};

/** Every JWS case of one file. A case that disagrees is named by its `tcId`. */
const runCases = (
  t: Suite,
  name: string,
  file: i32,
  keys: WycheproofJwtKey[],
  hmac: WycheproofJwtHmacKey[],
  cases: WycheproofJwtCase[]
): Tally => {
  const tally = new Tally();
  const verifier = new JwtVerifier(JWT_MAX_TOKEN);
  const kidBytes: u8[] = new Array<u8>(256);
  const sets: OidcKeySet[] = [];
  for (const k of keys) {
    sets.push(oidcParseJwks(bytesOf(k.jwks)));
  }
  for (const c of cases) {
    const at: i32 = toI32(c.key);
    const id: i32 = toI32(c.tcId);
    if (at < 0 || at >= toI32(keys.length) || at >= toI32(sets.length)) {
      t.fail(`wycheproof ${name} tcId ${id}`, "names no key");
      tally.mismatches += 1;
      continue;
    }
    const jwk: WycheproofJwtKey = keys[at];
    const set: OidcKeySet = sets[at];
    const token: u8[] = bytesOf(c.jws);
    const length: i32 = toI32(token.length);
    const symmetric: boolean = hmacKeyCount(hmac, at) > NONE;
    let key: JwtKey | null = null;
    if (symmetric) {
      if (set.error !== OIDC_ERR_PRIVATE) {
        t.fail(`wycheproof ${name} tcId ${id}`, `a set with a symmetric key answered ${set.error}`);
        tally.mismatches += 1;
        continue;
      }
      const n: i32 = verifier.peekKid(token, FROM, length, kidBytes);
      key = hmacKeyFor(hmac, at, n < 0 ? "" : String.fromBytes(kidBytes, 0, n));
    } else if (set.error === OIDC_OK && set.count() === ONE) {
      const taken: JwtKey[] = set.keys;
      if (toI32(taken.length) > 0) {
        key = taken[0];
      }
    } else if (set.error !== OIDC_ERR_NO_KEYS && set.error !== OIDC_ERR_KEY) {
      t.fail(`wycheproof ${name} tcId ${id}`, `the set answered ${set.error} with ${set.count()} keys`);
      tally.mismatches += 1;
      continue;
    }
    if (lacked(tally, jwk.alg)) {
      // The set skips the key, so no token can be tried under it.
      if (key !== null || set.error !== OIDC_ERR_NO_KEYS) {
        t.fail(`wycheproof ${name} tcId ${id}`, `a ${jwk.alg} key was not skipped`);
        tally.mismatches += 1;
      }
      continue;
    }
    const code: i32 = key === null ? NONE : verifier.verify(key, token, FROM, length, NOW);
    const accepted: boolean = key !== null && signatureHeld(code);
    const agrees: boolean = accepted === (c.result === "valid");
    if (agrees === (exceptionReason(file, id) !== "")) {
      t.fail(
        `wycheproof ${name} tcId ${id}`,
        `the file says ${c.result}; the set answered ${set.error}, verify ${code}, accepted ${accepted}`
      );
      tally.mismatches += 1;
    } else if (!agrees) {
      console.log(`wycheproof ${name} tcId ${id}: ${c.result} there, ${accepted ? "accepted" : "refused"} here (${exceptionReason(file, id)})`);
      tally.excepted += 1;
    } else if (accepted) {
      tally.accepted += 1;
    } else {
      tally.refused += 1;
    }
  }
  console.log(
    `wycheproof ${name}: ${toI32(cases.length)} JWS cases, ${tally.accepted} valid accepted, ${tally.refused} invalid refused, ${tally.excepted} named exceptions`
  );
  return tally;
};

/** The ids of the cases of `cases` whose set lists a weak RSA key, in the file's order: `7,46`. */
const weakCases = (keys: WycheproofJwtKey[], cases: WycheproofJwtCase[]): string => {
  const ids: string[] = [];
  for (const c of cases) {
    const at: i32 = toI32(c.key);
    if (at >= 0 && at < toI32(keys.length) && toI32(oidcParseJwks(bytesOf(keys[at].jwks)).weakKids.length) > 0) {
      ids.push(`${toI32(c.tcId)}`);
    }
  }
  return ids.join(",");
};

/** What `oidcParseJwks` answers for the set case `id` of `cases` names. */
const setAnswer = (keys: WycheproofJwtKey[], cases: WycheproofJwtCase[], id: i32): i32 => {
  for (const c of cases) {
    const at: i32 = toI32(c.key);
    if (toI32(c.tcId) === id && at >= 0 && at < toI32(keys.length)) {
      return oidcParseJwks(bytesOf(keys[at].jwks)).error;
    }
  }
  return OIDC_OK;
};

/** Every case of the three files, in both number modes. Answers `t.done()`. */
export const jwtWycheproofChecks = (): i32 => {
  const t = new Suite("jwt wycheproof");

  const signatureKeys = wycheproofJwtSignatureKeys();
  const signatureCases = wycheproofJwtSignatureCases();
  const s: Tally = runCases(t, "json_web_signature", SIGNATURE, signatureKeys, wycheproofJwtSignatureHmacKeys(), signatureCases);
  t.eqI32("json_web_signature: every case agrees or is a named exception", s.mismatches, NONE);
  t.eqI32("json_web_signature: PS256 cases left out, no such algorithm", s.ps256, 50);
  t.eqI32("json_web_signature: PS384 cases left out, no such algorithm", s.ps384, 5);
  t.eqI32("json_web_signature: PS512 cases left out, no such algorithm", s.ps512, 20);
  t.eqI32("json_web_signature: ES512 cases left out, no such algorithm", s.es512, 2);
  t.eqI32("json_web_signature: named exceptions", s.excepted, 4);
  t.eqI32(
    "json_web_signature: every case is counted once",
    s.accepted + s.refused + s.excepted + s.ps256 + s.ps384 + s.ps512 + s.es512,
    401
  );
  // Each is the only key of its set, so a set with no key is a key not taken.
  const unusable: i32[] = [353, 354, 355, 356];
  for (const id of unusable) {
    t.eqI32(
      `json_web_signature ${id}: a key for encryption is not taken`,
      setAnswer(signatureKeys, signatureCases, id),
      OIDC_ERR_NO_KEYS
    );
  }
  t.eqStr("json_web_signature: no set lists a weak RSA key", weakCases(signatureKeys, signatureCases), "");

  const keyKeys = wycheproofJwtKeyKeys();
  const keyCases = wycheproofJwtKeyCases();
  const k: Tally = runCases(t, "json_web_key", KEY, keyKeys, wycheproofJwtKeyHmacKeys(), keyCases);
  t.eqI32("json_web_key: every case agrees or is a named exception", k.mismatches, NONE);
  t.eqI32("json_web_key: ES512 cases left out, no such algorithm", k.es512, ONE);
  t.eqI32("json_web_key: named exceptions", k.excepted, 3);
  t.eqI32("json_web_key: every case is counted once", k.accepted + k.refused + k.excepted + k.es512, 26);
  const skipped: i32[] = [6, 19, 20, 21];
  for (const id of skipped) {
    t.eqI32(`json_web_key ${id}: the key is not taken`, setAnswer(keyKeys, keyCases, id), OIDC_ERR_NO_KEYS);
  }
  const broken: i32[] = [8, 9, 23, 24];
  for (const id of broken) {
    t.eqI32(`json_web_key ${id}: the key is refused`, setAnswer(keyKeys, keyCases, id), OIDC_ERR_KEY);
  }
  // The point is off the curve. The set does not check that; `runCases` has
  // shown that the token is refused under the key it makes.
  t.eqI32("json_web_key 22: a point off the curve is taken", setAnswer(keyKeys, keyCases, 22), OIDC_OK);
  t.eqStr("json_web_key: only the ROCA case's set lists a weak RSA key", weakCases(keyKeys, keyCases), "7");

  const cryptoCases = wycheproofJwtCryptoCases();
  const cryptoKeys = wycheproofJwtCryptoKeys();
  const c: Tally = runCases(t, "json_web_crypto", CRYPTO, cryptoKeys, wycheproofJwtCryptoHmacKeys(), cryptoCases);
  const encrypted: i32 = toI32(wycheproofJwtCryptoEncrypted().length);
  t.eqI32("json_web_crypto: every case agrees or is a named exception", c.mismatches, NONE);
  t.eqI32("json_web_crypto: JWE cases left out, no JWE", encrypted, 34);
  t.eqI32("json_web_crypto: named exceptions", c.excepted, 2);
  t.eqI32("json_web_crypto: every case is counted once", c.accepted + c.refused + c.excepted + encrypted, 83);
  t.eqStr("json_web_crypto: only the ROCA case's set lists a weak RSA key", weakCases(cryptoKeys, cryptoCases), "46");
  return t.done();
};
