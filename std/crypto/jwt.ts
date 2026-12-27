/**
 * `nish/crypto/jwt` — JSON Web Tokens in the JWS compact serialization: verify
 * one and check its claims, or sign one. RFC 7519 (JWT), RFC 7515 (JWS),
 * RFC 7518 (the HS, RS and ES algorithms), RFC 8037 (EdDSA), RFC 9964
 * (ML-DSA-65, verified and not signed) and the RFC 8725 best current practice.
 *
 *     import { Secret } from "nish:secret";
 *     import { JWT_ALG_HS256, JWT_MAX_TOKEN, JWT_OK, JwtKey, JwtVerifier, jwtHmacKey, jwtSignString } from "nish/crypto/jwt";
 *
 *     // secretKey: at least 32 random bytes, still the caller's to wipe; now: seconds since 1970
 *     const roundTrip = (secretKey: Secret<u8[]>, token: string, now: i64): string | null => {
 *       const key: JwtKey | null = jwtHmacKey(JWT_ALG_HS256, secretKey); // make once; null for a short key
 *       if (key === null) {
 *         return null;
 *       }
 *       const v = new JwtVerifier(JWT_MAX_TOKEN); // make once per thread
 *       v.issuer = "https://issuer.example";
 *       v.audience = "api";
 *       v.leeway = toI64(30);
 *       if (v.verifyString(key, token, now) === JWT_OK) {
 *         // v.claims[0 .. v.claimsLen) is the payload's JSON; v.exp, v.nbf, v.iat are read
 *       }
 *       const minted: string | null = jwtSignString(key, "{\"sub\":\"ana\"}");
 *       key.wipe();
 *       return minted;
 *     };
 *
 * **The key decides the algorithm, never the token.** A `JwtKey` is made for
 * one algorithm, and a token verifies only when its header's `alg` is that
 * algorithm's name, spelled exactly. `none` names no key, so a token that says
 * it is unsigned is refused like any other mismatch (`JWT_ERR_ALG`); an `HS256`
 * header in front of an RSA key is refused before any MAC is taken, so an RSA
 * public key can never be used as an HMAC secret (RFC 8725 §2.1, §3.1).
 *
 *  The header must hold `alg` exactly once, as a string; `typ` and `kid` at most
 *  once, as strings; and no `crit` and no `b64` (RFC 7515 §4.1.11, RFC 7797),
 *  since this verifier understands no extension and a header that names one must
 *  be refused. Other header members are skipped.
 *
 * **Nothing in the payload is read before the signature holds.** The verifier
 * reads the header, decodes the signature and checks it, and only then decodes
 * and parses the claims. The claims are then checked against the clock and the
 * verifier's settings:
 *
 * - `exp` (RFC 7519 §4.1.4): the token is good while `now - leeway < exp`.
 *   A token with no `exp` is refused unless `requireExp` is cleared.
 * - `nbf` (§4.1.5): good once `nbf <= now + leeway`.
 * - `iat` (§4.1.6): refused when it is later than `now + leeway`.
 * - `iss`, `sub` (§4.1.1, §4.1.2): when the verifier names one, the token must
 *   carry it, spelled exactly.
 * - `aud` (§4.1.3): one string or an array of strings. When the verifier names
 *   an audience, one of them must be it. A token that carries `aud` is refused
 *   by a verifier that names none, as §4.1.3 requires.
 *
 * Each registered claim may appear once; the time claims are integers
 * (seconds since 1970). `now` is the caller's, so a test passes its own clock.
 *
 * **Bounded once made.** A `JwtVerifier` holds its decode buffers, its
 * tokenizer and its results, sized once from the largest token it takes
 * (`JWT_MAX_TOKEN` by default, 8 KiB); a longer token is refused before a
 * byte is decoded. An HS token is checked against `HmacKey`'s pads, keyed
 * once when the key was made, through `hmacKeyedVerify`, and the tag is
 * compared in constant time: an HS verify allocates nothing past its arena
 * block. An RS, ES, EdDSA or ML-DSA-65 verify allocates the signed input's
 * copy and what the public-key check itself allocates (bignums, points,
 * polynomials), which no arena block of the caller's can release. A verifier
 * is one thread's: it is not safe to share while a `verify` runs.
 *
 * **Base64url is strict**, as `nish/crypto/base64url`: no padding, no
 * whitespace, no character outside `A-Z a-z 0-9 - _`, and no stray bits in the
 * last character, so each token has one spelling. The token itself is public,
 * so the decoder here branches freely.
 *
 * **Signing** covers HS256/384/512, ES256 and EdDSA, the algorithms the
 * standard library holds a signer for; `jwtSign` answers `null` for an RS,
 * ES384 or ML-DSA-65 key, which can verify only. The header written is
 * `{"alg":"…","typ":"JWT"}`, with a `kid` when one is given.
 *
 * **Secrets.** An HMAC key and a private key are `Secret<u8[]>`
 * (`nish:secret`). A `JwtKey` copies what it is handed and the caller still
 * owns, and wipes, its own; `JwtKey.wipe()` zeroes the key's copy and its HMAC
 * pads. The threat model and what was checked are in
 * `docs/security/crypto-jwt.md`.
 *
 * Private names carry the `jwt` prefix because a `std/` module's private
 * functions share the importing program's flat symbol namespace
 * (`docs/wp26-stdlib.md` §3e).
 */
import { HmacHash, HmacKey, hmacKeyedInto, hmacKeyedVerify } from "nish/crypto/hmac"
import {
  RSA_HASH_SHA256,
  RSA_HASH_SHA384,
  RSA_HASH_SHA512,
  RsaPublicKey,
  rsaParsePublicKey,
  rsaVerifyPkcs1v15,
} from "nish/crypto/rsa"
import {
  P256_POINT_SIZE,
  P256_SIGNATURE_SIZE,
  p256PublicKey,
  p256SignSha256,
  p256VerifySha256,
} from "nish/crypto/p256"
import { P384_POINT_SIZE, P384_SIGNATURE_SIZE, p384VerifySha384 } from "nish/crypto/p384"
import { ed25519PublicKey, ed25519Sign, ed25519Verify } from "nish/crypto/ed25519"
import { MLDSA65_PUBLIC_KEY_SIZE, MLDSA65_SIGNATURE_SIZE, mldsa65Verify } from "nish/crypto/mldsa"
import { base64urlEncode } from "nish/crypto/base64url"
import { Secret, expose, secret, wipe } from "nish:secret"

/** HMAC with SHA-256 (RFC 7518 §3.2). */
export const JWT_ALG_HS256: i32 = 1
/** HMAC with SHA-384. */
export const JWT_ALG_HS384: i32 = 2
/** HMAC with SHA-512. */
export const JWT_ALG_HS512: i32 = 3
/** RSASSA-PKCS1-v1_5 with SHA-256 (RFC 7518 §3.3). */
export const JWT_ALG_RS256: i32 = 4
/** RSASSA-PKCS1-v1_5 with SHA-384. */
export const JWT_ALG_RS384: i32 = 5
/** RSASSA-PKCS1-v1_5 with SHA-512. */
export const JWT_ALG_RS512: i32 = 6
/** ECDSA on P-256 with SHA-256 (RFC 7518 §3.4). */
export const JWT_ALG_ES256: i32 = 7
/** ECDSA on P-384 with SHA-384. */
export const JWT_ALG_ES384: i32 = 8
/** Ed25519 (RFC 8037 §3.1). */
export const JWT_ALG_EDDSA: i32 = 9
/** ML-DSA-65 with an empty context (RFC 9964), post-quantum; verified, not signed. */
export const JWT_ALG_ML_DSA_65: i32 = 10

/** The token verified and every claim check passed. */
export const JWT_OK: i32 = 0
/** The token is longer than the verifier takes, or its window is outside its array. */
export const JWT_ERR_SIZE: i32 = -1
/** Not three base64url parts joined by two dots. */
export const JWT_ERR_FORMAT: i32 = -2
/** The header is not a JSON object, repeats a member, or names `crit` or `b64`. */
export const JWT_ERR_HEADER: i32 = -3
/** The header's `alg` is missing, is not a string, or is not the key's algorithm (`none` included). */
export const JWT_ERR_ALG: i32 = -4
/** The signature is the wrong length or does not verify. */
export const JWT_ERR_SIGNATURE: i32 = -5
/** The payload is not a JSON object, repeats or mistypes a registered claim, or lacks `exp`. */
export const JWT_ERR_CLAIMS: i32 = -6
/** `exp` has passed. */
export const JWT_ERR_EXPIRED: i32 = -7
/** `nbf` has not come. */
export const JWT_ERR_NOT_YET: i32 = -8
/** `iat` is in the future. */
export const JWT_ERR_IAT: i32 = -9
/** `iss` is missing or not the verifier's issuer. */
export const JWT_ERR_ISSUER: i32 = -10
/** `aud` does not name the verifier's audience, or is present when the verifier names none. */
export const JWT_ERR_AUDIENCE: i32 = -11
/** `sub` is missing or not the verifier's subject. */
export const JWT_ERR_SUBJECT: i32 = -12
/** The header's `typ` is not the verifier's `typ`. */
export const JWT_ERR_TYPE: i32 = -13

/** The longest token a default `JwtVerifier` takes, in bytes. */
export const JWT_MAX_TOKEN: i32 = 8192
/** The longest token any `JwtVerifier` takes: 1 MiB. */
export const JWT_MAX_TOKEN_LIMIT: i32 = 1048576

/** The longest signature, ML-DSA-65's; an 8192-bit RSA modulus takes 1024. */
const JWT_MAX_SIGNATURE: i32 = MLDSA65_SIGNATURE_SIZE
/** The base64url length of `JWT_MAX_SIGNATURE` bytes, 4412. */
const JWT_MAX_SIGNATURE_TEXT: i32 = ((JWT_MAX_SIGNATURE + 2) / 3) * 4
/** How deep a header or a payload may nest. */
const JWT_MAX_DEPTH: i32 = 32
/** The largest leeway, in seconds: about 68 years, which `now ± leeway` cannot overflow. */
const JWT_MAX_LEEWAY: i64 = 2147483647
/** The latest `now`: 2^62 seconds, so `now + leeway` stays inside `i64`. */
const JWT_MAX_NOW: i64 = 1073741824 * 1073741824 * 4
const JWT_DOT: i32 = 46

/**
 * The `alg` header value for `alg`, `""` for no algorithm this module knows.
 *
 * @param alg A `JWT_ALG_` constant.
 * @returns The name RFC 7518, RFC 8037 or RFC 9964 spells it with, such as `"HS256"`.
 */
export const jwtAlgName = (alg: i32): string => {
  if (alg === JWT_ALG_HS256) {
    return "HS256"
  }
  if (alg === JWT_ALG_HS384) {
    return "HS384"
  }
  if (alg === JWT_ALG_HS512) {
    return "HS512"
  }
  if (alg === JWT_ALG_RS256) {
    return "RS256"
  }
  if (alg === JWT_ALG_RS384) {
    return "RS384"
  }
  if (alg === JWT_ALG_RS512) {
    return "RS512"
  }
  if (alg === JWT_ALG_ES256) {
    return "ES256"
  }
  if (alg === JWT_ALG_ES384) {
    return "ES384"
  }
  if (alg === JWT_ALG_EDDSA) {
    return "EdDSA"
  }
  if (alg === JWT_ALG_ML_DSA_65) {
    return "ML-DSA-65"
  }
  return ""
}

/** Whether `alg` is one of the HS algorithms, checked with an HMAC key. */
const jwtIsHmac = (alg: i32): boolean =>
  alg === JWT_ALG_HS256 || alg === JWT_ALG_HS384 || alg === JWT_ALG_HS512

/** The signature length `alg` gives under `key`, in bytes. */
const jwtSignatureSize = (key: JwtKey): i32 => {
  const alg: i32 = key.alg
  const hmac: HmacKey | null = key.hmac
  if (hmac !== null) {
    return hmac.size()
  }
  const rsa: RsaPublicKey | null = key.rsa
  if (rsa !== null) {
    return toI32((toI64(rsa.bits) + toI64(7)) >> toI64(3))
  }
  if (alg === JWT_ALG_ES256) {
    return P256_SIGNATURE_SIZE
  }
  if (alg === JWT_ALG_ES384) {
    return P384_SIGNATURE_SIZE
  }
  if (alg === JWT_ALG_ML_DSA_65) {
    return MLDSA65_SIGNATURE_SIZE
  }
  return 64
}

const jwtCopy = (a: u8[]): u8[] => {
  const n: i32 = toI32(a.length)
  if (n <= 0) {
    return []
  }
  const out: u8[] = new Array<u8>(n)
  // Always true; the prover does not carry `out.length === n` from `new Array`.
  if (toI32(a.length) <= toI32(out.length)) {
    out.set(a, 0)
  }
  return out
}

const jwtLength = (a: u8[]): i32 => toI32(a.length)

/**
 * A key for one algorithm: what verifies its tokens and, for a key that can,
 * signs them. Make one with `jwtHmacKey`, `jwtRsaKey`, `jwtRsaKeyParts`,
 * `jwtEcKey`, `jwtEd25519Key`, `jwtMlDsa65Key`, `jwtEs256SigningKey` or
 * `jwtEd25519SigningKey`; `wipe()` it when it is done with. An HS key holds
 * its HMAC work hashers, so a key is one thread's, like a `JwtVerifier`: give
 * each worker its own.
 */
export class JwtKey {
  /** @internal An HS key's pads, keyed once; `null` for any other. */
  readonly hmac: HmacKey | null
  /** @internal An RS key; `null` for any other. */
  readonly rsa: RsaPublicKey | null
  /** @internal An ES key's uncompressed point, an EdDSA key's 32 bytes or an ML-DSA-65 key's 1952; empty for HS and RS. */
  readonly pub: u8[]
  /** @internal An ES256 or EdDSA signing key's private scalar or seed; empty for any other. */
  readonly priv: Secret<u8[]>
  /** @internal The one algorithm this key verifies, `JWT_ALG_*`. */
  readonly alg: i32
  /** @internal Whether `jwtSign` signs with this key. */
  readonly canSign: boolean
  /** @internal Whether the key is in use: `wipe()` clears it, and a wiped key signs and verifies nothing. */
  live: boolean

  /**
   * A key from its parts, checked for nothing: the `jwt…Key` functions are
   * the way to make one, and this exists for them and for tests that build a
   * key no function would. `hmac`, `rsa` and `pub` are kept as given; `priv`
   * is copied, and stays the caller's to wipe.
   *
   * @param alg The one algorithm the key verifies, a `JWT_ALG_` constant.
   * @param hmac An HS key's keyed pads, or `null`.
   * @param rsa An RS key, or `null`.
   * @param pub An ES key's uncompressed point, an EdDSA key's 32 bytes or an
   *   ML-DSA-65 key's 1952; empty for any other.
   * @param priv An ES256 private scalar or an EdDSA seed; empty for any other.
   * @param canSign Whether `jwtSign` signs with the key.
   */
  constructor(
    alg: i32,
    hmac: HmacKey | null,
    rsa: RsaPublicKey | null,
    pub: u8[],
    priv: Secret<u8[]>,
    canSign: boolean
  ) {
    this.alg = alg
    this.hmac = hmac
    this.rsa = rsa
    this.pub = pub
    this.priv = secret(expose(priv, jwtCopy))
    this.canSign = canSign
    this.live = true
  }

  /**
   * Zero the key's private copy and its HMAC pads. It neither signs nor
   * verifies after: its zeroed secret is one anyone could hold.
   */
  wipe(): void {
    this.live = false
    wipe(this.priv)
    const hmac: HmacKey | null = this.hmac
    if (hmac !== null) {
      hmac.wipe()
    }
  }

  /**
   * @internal For the vectors of `contracts/rfc9964-mldsa-jose.json`, never
   * for an application: it checks `token` under a new `JwtVerifier` with its
   * default settings, which accept any issuer, subject and `typ`, and it
   * answers a code and none of the claims.
   *
   * @param token The compact token.
   * @param now The current time, in seconds since 1970.
   * @returns `JwtVerifier.verifyString`'s answer, or `JWT_ERR_ALG` when the key
   *   is for any algorithm but ML-DSA-65.
   */
  verifyOnce(token: string, now: i64): i32 {
    if (this.alg !== JWT_ALG_ML_DSA_65) {
      return JWT_ERR_ALG
    }
    const verifier = new JwtVerifier(JWT_MAX_TOKEN)
    return verifier.verifyString(this, token, now)
  }
}

/** A key with no private half: the private slot is an empty array, made and wiped here. */
const jwtPublicKey = (
  alg: i32,
  hmac: HmacKey | null,
  rsa: RsaPublicKey | null,
  pub: u8[],
  canSign: boolean
): JwtKey => {
  const none: Secret<u8[]> = secret(new Array<u8>(0))
  const key = new JwtKey(alg, hmac, rsa, pub, none, canSign)
  wipe(none)
  return key
}

/**
 * An HS256, HS384 or HS512 key that verifies and signs. RFC 7518 §3.2 asks for
 * a key at least as long as the hash, so a shorter one answers `null`, as does
 * an `alg` that is not HS. The pads are keyed once, here; `key` stays the
 * caller's to wipe.
 *
 * @param alg `JWT_ALG_HS256`, `JWT_ALG_HS384` or `JWT_ALG_HS512`.
 * @param key The shared secret: at least 32, 48 or 64 bytes for the three.
 * @returns A new key that verifies and signs, or `null`.
 */
export const jwtHmacKey = (alg: i32, key: Secret<u8[]>): JwtKey | null => {
  let hash: HmacHash = HmacHash.Sha256
  let size: i32 = 32
  if (alg === JWT_ALG_HS384) {
    hash = HmacHash.Sha384
    size = 48
  } else if (alg === JWT_ALG_HS512) {
    hash = HmacHash.Sha512
    size = 64
  } else if (alg !== JWT_ALG_HS256) {
    return null
  }
  if (expose(key, jwtLength) < size) {
    return null
  }
  return jwtPublicKey(alg, new HmacKey(hash, key), null, new Array<u8>(0), true)
}

/**
 * An RS256, RS384 or RS512 key from the DER of a PKCS#1 `RSAPublicKey`
 * (`rsaParsePublicKey`'s input). A key that does not parse, which includes a
 * modulus below 2048 bits (RFC 7518 §3.3, `RSA_MIN_BITS`), or an `alg` that
 * is not RS answers `null`.
 *
 * @param alg `JWT_ALG_RS256`, `JWT_ALG_RS384` or `JWT_ALG_RS512`.
 * @param der The public key's DER, nothing before it and nothing after it.
 * @returns A new key that verifies only, or `null`.
 */
export const jwtRsaKey = (alg: i32, der: u8[]): JwtKey | null => {
  if (alg !== JWT_ALG_RS256 && alg !== JWT_ALG_RS384 && alg !== JWT_ALG_RS512) {
    return null
  }
  const rsa: RsaPublicKey | null = rsaParsePublicKey(der)
  if (rsa === null) {
    return null
  }
  return jwtPublicKey(alg, null, rsa, new Array<u8>(0), false)
}

/** Appends a DER length. */
const jwtDerLength = (out: u8[], n: i32): void => {
  if (n < 128) {
    out.push(toU8(n))
  } else if (n < 256) {
    out.push(toU8(0x81))
    out.push(toU8(n))
  } else {
    out.push(toU8(0x82))
    out.push(toU8(n >> 8))
    out.push(toU8(n & 255))
  }
}

/** Appends `v` as a DER INTEGER: leading zero bytes dropped, one put back when the top bit is set. */
const jwtDerInteger = (out: u8[], v: u8[]): void => {
  let start: i32 = 0
  const last: i32 = toI32(v.length) - 1
  for (let i: i32 = 0; i < last && i < toI32(v.length); i += 1) {
    if (toI32(v[i]) !== 0) {
      break
    }
    start = i + 1
  }
  let pad: boolean = false
  if (start >= 0 && start < toI32(v.length)) {
    pad = (toI32(v[start]) & 0x80) !== 0
  }
  out.push(toU8(2))
  jwtDerLength(out, toI32(toI64(v.length) - toI64(start) + toI64(pad ? 1 : 0)))
  if (pad) {
    out.push(toU8(0))
  }
  for (let i: i32 = start; i >= 0 && i < toI32(v.length); i += 1) {
    out.push(v[i])
  }
}

/**
 * An RS key from its big-endian modulus and exponent, as a JWK's `n` and `e`
 * spell them once base64url-decoded (RFC 7518 §6.3.1). The same checks as
 * `jwtRsaKey`; parts too long for any key this module takes answer `null`.
 *
 * @param alg `JWT_ALG_RS256`, `JWT_ALG_RS384` or `JWT_ALG_RS512`.
 * @param n The modulus, big-endian; leading zero bytes are dropped.
 * @param e The public exponent, big-endian; leading zero bytes are dropped.
 * @returns A new key that verifies only, or `null`.
 */
export const jwtRsaKeyParts = (alg: i32, n: u8[], e: u8[]): JwtKey | null => {
  if (toI32(n.length) > 2048 || toI32(e.length) > 8 || toI32(n.length) === 0 || toI32(e.length) === 0) {
    return null
  }
  const body: u8[] = []
  jwtDerInteger(body, n)
  jwtDerInteger(body, e)
  const der: u8[] = [toU8(0x30)]
  jwtDerLength(der, toI32(body.length))
  for (const x of body) {
    der.push(x)
  }
  return jwtRsaKey(alg, der)
}

/**
 * An ES256 or ES384 verifying key from its uncompressed point, `04 ‖ x ‖ y`
 * (65 or 97 bytes). A point of the wrong length or form answers `null`; one
 * off the curve makes every verification fail.
 *
 * @param alg `JWT_ALG_ES256` or `JWT_ALG_ES384`.
 * @param point The public point, copied into the key.
 * @returns A new key that verifies only, or `null`.
 */
export const jwtEcKey = (alg: i32, point: u8[]): JwtKey | null => {
  let size: i32 = 0
  if (alg === JWT_ALG_ES256) {
    size = P256_POINT_SIZE
  } else if (alg === JWT_ALG_ES384) {
    size = P384_POINT_SIZE
  }
  if (size === 0 || toI32(point.length) !== size) {
    return null
  }
  if (toI32(point.length) < 1) {
    return null
  }
  if (toI32(point[0]) !== 4) {
    return null
  }
  return jwtPublicKey(alg, null, null, jwtCopy(point), false)
}

/**
 * An EdDSA (Ed25519) verifying key from its 32 bytes (RFC 8037 §2's `x`);
 * another length answers `null`.
 *
 * @param pub The public key, copied into the key.
 * @returns A new key that verifies only, or `null`.
 */
export const jwtEd25519Key = (pub: u8[]): JwtKey | null => {
  if (toI32(pub.length) !== 32) {
    return null
  }
  return jwtPublicKey(JWT_ALG_EDDSA, null, null, jwtCopy(pub), false)
}

/**
 * An ML-DSA-65 verifying key from its raw 1952 bytes (RFC 9964 §3's `pub`,
 * decoded); another length answers `null`.
 *
 * @param pub The public key, copied into the key.
 * @returns A new key that verifies only, or `null`.
 */
export const jwtMlDsa65Key = (pub: u8[]): JwtKey | null => {
  if (toI32(pub.length) !== MLDSA65_PUBLIC_KEY_SIZE) {
    return null
  }
  return jwtPublicKey(JWT_ALG_ML_DSA_65, null, null, jwtCopy(pub), false)
}

/**
 * An ES256 key that signs and verifies, from its 32-byte private scalar. A
 * scalar `p256PublicKey` refuses answers `null`. The key keeps a copy;
 * `priv` stays the caller's to wipe.
 *
 * @param priv The private scalar, big-endian.
 * @returns A new key that signs and verifies, or `null`.
 */
export const jwtEs256SigningKey = (priv: Secret<u8[]>): JwtKey | null => {
  const pub: u8[] | null = p256PublicKey(priv)
  if (pub === null) {
    return null
  }
  return new JwtKey(JWT_ALG_ES256, null, null, pub, priv, true)
}

/**
 * An EdDSA key that signs and verifies, from its 32-byte seed (RFC 8037 §2's
 * `d`). A seed of another length answers `null`. The key keeps a copy; `seed`
 * stays the caller's to wipe.
 *
 * @param seed The private seed.
 * @returns A new key that signs and verifies, or `null`.
 */
export const jwtEd25519SigningKey = (seed: Secret<u8[]>): JwtKey | null => {
  const pub: u8[] | null = ed25519PublicKey(seed)
  if (pub === null) {
    return null
  }
  return new JwtKey(JWT_ALG_EDDSA, null, null, pub, seed, true)
}

// ---- base64url --------------------------------------------------------------

/** The sextet `c` spells, or -1. */
const jwtSextet = (c: i32): i32 => {
  if (c >= 65 && c <= 90) {
    return c - 65
  }
  if (c >= 97 && c <= 122) {
    return c - 71
  }
  if (c >= 48 && c <= 57) {
    return c + 4
  }
  if (c === 45) {
    return 62
  }
  if (c === 95) {
    return 63
  }
  return -1
}

/**
 * Decodes the unpadded base64url `src[off .. off + len)` into `out` from 0 and
 * answers the byte count, or -1 for a length of 1 mod 4, a character outside
 * the alphabet, stray low bits in the last character, or more bytes than
 * `out` holds.
 */
const jwtDecode = (src: u8[], off: i32, len: i32, out: u8[]): i32 => {
  if (off < 0 || len < 0 || toI64(off) + toI64(len) > toI64(src.length)) {
    return -1
  }
  // The test above again, in the form the prover reads for `src[k]`.
  const stop: i32 = toI32(toI64(off) + toI64(len))
  if (stop > toI32(src.length)) {
    return -1
  }
  const tail: i32 = len & 3
  if (tail === 1) {
    return -1
  }
  // Unsigned: `len` is not negative, and three bytes per four characters fit a `u64`.
  let extra: i32 = 0
  if (tail !== 0) {
    extra = tail - 1
  }
  const size: u64 = toU64(toU32(len >> 2)) * toU64(3) + toU64(toU32(extra))
  if (size > toU64(toU32(toI32(out.length)))) {
    return -1
  }
  // Unsigned: `bits` stays below 14 and `acc` below 2^24, and neither can wrap.
  let acc: u32 = toU32(0)
  let bits: u32 = toU32(0)
  let at: i32 = 0
  for (let k: i32 = off; k < stop; k += 1) {
    const v: i32 = jwtSextet(toI32(src[k]))
    if (v < 0) {
      return -1
    }
    acc = ((acc << toU32(6)) | toU32(v)) & toU32(0xffffff)
    bits += toU32(6)
    if (bits >= toU32(8) && at >= 0 && at < toI32(out.length)) {
      bits -= toU32(8)
      out[at] = toU8((acc >> bits) & toU32(255))
      at += 1
    }
  }
  if ((acc & ((toU32(1) << bits) - toU32(1))) !== toU32(0)) {
    return -1
  }
  return at
}

// ---- JSON -------------------------------------------------------------------
//
// The header and the claims are read by `JwtJson`, a pull reader of RFC 8259
// written for this module, rather than by `nish/json-tokenizer`: that one
// steps over blanks and string runs with `nish/bytes`'s scan kernels, which
// `std/crypto` keeps out of (docs/security/bytes.md, BYTES-2). This one reads
// a byte at a time. It answers the token kinds `jwt.ts` asks about and one
// error, `JWT_JSON_ERR`; it has no string or number limits of its own, since
// the window it reads is a decoded token part of at most `maxToken` bytes.

/** The top-level value is complete and only blanks follow it. */
const JWT_JSON_END: i32 = 0
const JWT_JSON_OBJECT_BEGIN: i32 = 1
const JWT_JSON_OBJECT_END: i32 = 2
const JWT_JSON_ARRAY_BEGIN: i32 = 3
const JWT_JSON_ARRAY_END: i32 = 4
/** A member's name and its colon; the value is the next token. */
const JWT_JSON_KEY: i32 = 5
const JWT_JSON_STRING: i32 = 6
const JWT_JSON_NUMBER: i32 = 7
/** `true`, `false` or `null`. */
const JWT_JSON_LITERAL: i32 = 8
/** Anything RFC 8259 refuses, the window ending inside a value, or a container past the depth. */
const JWT_JSON_ERR: i32 = -1

/** What `next()` reads at the cursor. */
const JWT_JSON_WANT_VALUE: i32 = 0
const JWT_JSON_WANT_VALUE_OR_CLOSE: i32 = 1
const JWT_JSON_WANT_KEY: i32 = 2
const JWT_JSON_WANT_KEY_OR_CLOSE: i32 = 3
const JWT_JSON_WANT_COMMA_OR_CLOSE: i32 = 4
const JWT_JSON_WANT_NOTHING: i32 = 5

/** What the depth stack holds for an open container. */
const JWT_JSON_IN_OBJECT: i32 = 1
const JWT_JSON_IN_ARRAY: i32 = 2

const JWT_CH_TAB: i32 = 9
const JWT_CH_NEWLINE: i32 = 10
const JWT_CH_RETURN: i32 = 13
const JWT_CH_SPACE: i32 = 32
const JWT_CH_QUOTE: i32 = 34
const JWT_CH_PLUS: i32 = 43
const JWT_CH_COMMA: i32 = 44
const JWT_CH_MINUS: i32 = 45
const JWT_CH_DOT: i32 = 46
const JWT_CH_0: i32 = 48
const JWT_CH_9: i32 = 57
const JWT_CH_COLON: i32 = 58
const JWT_CH_OPEN_BRACKET: i32 = 91
const JWT_CH_BACKSLASH: i32 = 92
const JWT_CH_CLOSE_BRACKET: i32 = 93
const JWT_CH_OPEN_BRACE: i32 = 123
const JWT_CH_CLOSE_BRACE: i32 = 125

/** The value of hex digit `b`, or `-1`. */
const jwtHexValue = (b: i32): i32 => {
  if (b >= 48 && b <= 57) {
    return b - 48
  }
  if (b >= 65 && b <= 70) {
    return b - 55
  }
  if (b >= 97 && b <= 102) {
    return b - 87
  }
  return -1
}

/** How many bytes code point `cp` takes in UTF-8. */
const jwtUtf8Width = (cp: i32): integer<1, 4> => {
  if (cp < 0x80) {
    return 1
  }
  if (cp < 0x800) {
    return 2
  }
  if (cp < 0x10000) {
    return 3
  }
  return 4
}

/** Byte `k` of the `width`-byte UTF-8 form of `cp`. */
const jwtUtf8Byte = (cp: i32, width: integer<1, 4>, k: integer<0, 3>): i32 => {
  if (width === 1) {
    return cp
  }
  let lead: i32 = 0xf0
  if (width === 2) {
    lead = 0xc0
  } else if (width === 3) {
    lead = 0xe0
  }
  // `k` is below `width`, so the shift is a whole number of six-bit groups.
  const shift: i32 = (width - k - 1) * 6
  const tail: i32 = 0x80
  return k === 0 ? lead | (cp >> shift) : tail | ((cp >> shift) & 0x3f)
}

/**
 * A pull reader of one JSON value in `src[off, off + len)`, a token per
 * `next()`, as strict as RFC 8259: UTF-8 checked, every escape and surrogate
 * pair checked, no control byte in a string, no trailing bytes. Keys and
 * strings compare decoded (`keyEquals`), so an escaped name is the name.
 */
class JwtJson {
  /** The current integer's magnitude, when `integral` holds. */
  private value: u64
  private src: u8[]
  private readonly stack: u8[]
  private pos: i32
  private end: i32
  private depth: i32
  private want: i32
  private kind: i32
  private failed: i32
  /** The current token's bytes, `src[tokStart, tokEnd)`; a string's and a key's include their quotes. */
  private tokStart: i32
  private tokEnd: i32
  /** The current key's or string's length once decoded. */
  private textBytes: i32
  /** Whether the current number has no fraction or exponent and fits an `i64`. */
  private integral: boolean

  /** A reader for values nested at most `maxDepth` containers deep; `reset` gives it a window. */
  constructor(src: u8[], maxDepth: i32) {
    this.value = toU64(0)
    this.src = src
    const stack: u8[] = []
    for (let i: i32 = 0; i < maxDepth; i += 1) {
      stack.push(toU8(0))
    }
    this.stack = stack
    this.pos = 0
    this.end = 0
    this.depth = 0
    this.want = JWT_JSON_WANT_VALUE
    this.kind = JWT_JSON_ERR
    this.failed = JWT_JSON_ERR
    this.tokStart = 0
    this.tokEnd = 0
    this.textBytes = 0
    this.integral = false
  }

  /** @internal Starts over on `src[off, off + len)`; a window outside `src` fails the first `next()`. */
  reset(src: u8[], off: i32, len: i32): void {
    this.src = src
    const inside: boolean = off >= 0 && len >= 0 && len <= toI32(src.length) - off
    this.pos = off
    // Inside, `off + len` is at most `src.length`; outside, the reader is
    // failed and `end` is never read.
    this.end = inside ? toI32(toI64(off) + toI64(len)) : off
    this.depth = 0
    this.want = JWT_JSON_WANT_VALUE
    this.kind = JWT_JSON_ERR
    this.failed = inside ? 0 : JWT_JSON_ERR
    this.integral = false
  }

  /** The byte at `i`, or `-1` past the window. */
  private at(i: i32): i32 {
    return i >= 0 && i < this.end && i < toI32(this.src.length) ? toI32(this.src[i]) : -1
  }

  /**
   * `a + b` for a position or a count. A sum past the `i32` range fails the
   * reader, which `next()`, `scanString`, `keyEquals` and `stringInto` then
   * answer as a refusal, and gives the largest `i32`, a position past every
   * window, so the loop that asked ends.
   */
  private step(a: i32, b: i32): i32 {
    const sum: i64 = toI64(a) + toI64(b)
    if (sum > toI64(2147483647) || sum < toI64(-2147483648)) {
      this.fail()
      return 2147483647
    }
    return toI32(sum)
  }

  /** Fails the reader for good. */
  private fail(): i32 {
    this.failed = JWT_JSON_ERR
    this.kind = JWT_JSON_ERR
    return JWT_JSON_ERR
  }

  /** Steps over the four blanks RFC 8259 §2 allows. */
  private skipBlanks(): void {
    let b: i32 = this.at(this.pos)
    while (b === JWT_CH_SPACE || b === JWT_CH_TAB || b === JWT_CH_NEWLINE || b === JWT_CH_RETURN) {
      this.pos = this.step(this.pos, toI32(1))
      b = this.at(this.pos)
    }
  }

  /** The kind of the innermost open container, or `-1` with none open. */
  private top(): i32 {
    const d: i32 = this.depth
    const stack: u8[] = this.stack
    if (d < 1 || d > toI32(stack.length)) {
      return -1
    }
    return toI32(stack[d - 1])
  }

  /** @internal The token after the current one, or `JWT_JSON_ERR`, answered again on every later call. */
  next(): i32 {
    const kind: i32 = this.advance()
    // A step that failed the reader refuses this token too.
    return this.failed !== 0 ? this.failed : kind
  }

  /** `next()`'s token, before the check for a failed step. */
  private advance(): i32 {
    if (this.failed !== 0) {
      return this.failed
    }
    this.skipBlanks()
    const want: i32 = this.want
    const b: i32 = this.at(this.pos)
    if (want === JWT_JSON_WANT_NOTHING) {
      if (b >= 0) {
        return this.fail()
      }
      this.kind = JWT_JSON_END
      return JWT_JSON_END
    }
    if (want === JWT_JSON_WANT_COMMA_OR_CLOSE) {
      if (b === JWT_CH_COMMA) {
        this.pos = this.step(this.pos, toI32(1))
        this.skipBlanks()
        const top: i32 = this.top()
        if (top < 0) {
          return this.fail()
        }
        return top === JWT_JSON_IN_OBJECT ? this.readKey() : this.readValue()
      }
      return this.readClose(b)
    }
    if (want === JWT_JSON_WANT_KEY_OR_CLOSE) {
      return b === JWT_CH_CLOSE_BRACE ? this.readClose(b) : this.readKey()
    }
    if (want === JWT_JSON_WANT_KEY) {
      return this.readKey()
    }
    if (want === JWT_JSON_WANT_VALUE_OR_CLOSE && b === JWT_CH_CLOSE_BRACKET) {
      return this.readClose(b)
    }
    return this.readValue()
  }

  /** `b`, the closer of the innermost container, popped. */
  private readClose(b: i32): i32 {
    const top: i32 = this.top()
    const d: i32 = this.depth
    if (top < 0 || d < 1) {
      return this.fail()
    }
    const inObject: boolean = top === JWT_JSON_IN_OBJECT
    if (b !== (inObject ? JWT_CH_CLOSE_BRACE : JWT_CH_CLOSE_BRACKET)) {
      return this.fail()
    }
    this.tokStart = this.pos
    this.pos = this.step(this.pos, toI32(1))
    this.tokEnd = this.pos
    this.depth = d - 1
    this.afterValue()
    this.kind = inObject ? JWT_JSON_OBJECT_END : JWT_JSON_ARRAY_END
    return this.kind
  }

  /** What follows a complete value: nothing at the top, else a comma or a closer. */
  private afterValue(): void {
    this.want = this.depth === 0 ? JWT_JSON_WANT_NOTHING : JWT_JSON_WANT_COMMA_OR_CLOSE
  }

  /** A member's name, its blanks and its colon. */
  private readKey(): i32 {
    if (this.at(this.pos) !== JWT_CH_QUOTE || !this.scanString()) {
      return this.fail()
    }
    this.skipBlanks()
    if (this.at(this.pos) !== JWT_CH_COLON) {
      return this.fail()
    }
    this.pos = this.step(this.pos, toI32(1))
    this.want = JWT_JSON_WANT_VALUE
    this.kind = JWT_JSON_KEY
    return JWT_JSON_KEY
  }

  /** A value at the cursor: an opener, a string, a number or a literal. */
  private readValue(): i32 {
    const b: i32 = this.at(this.pos)
    if (b === JWT_CH_OPEN_BRACE || b === JWT_CH_OPEN_BRACKET) {
      const d: i32 = this.depth
      const stack: u8[] = this.stack
      if (d < 0 || d >= toI32(stack.length)) {
        return this.fail()
      }
      const inObject: boolean = b === JWT_CH_OPEN_BRACE
      stack[d] = toU8(inObject ? JWT_JSON_IN_OBJECT : JWT_JSON_IN_ARRAY)
      this.depth = d + 1
      this.tokStart = this.pos
      this.pos = this.step(this.pos, toI32(1))
      this.tokEnd = this.pos
      this.want = inObject ? JWT_JSON_WANT_KEY_OR_CLOSE : JWT_JSON_WANT_VALUE_OR_CLOSE
      this.kind = inObject ? JWT_JSON_OBJECT_BEGIN : JWT_JSON_ARRAY_BEGIN
      return this.kind
    }
    let k: i32 = JWT_JSON_ERR
    if (b === JWT_CH_QUOTE) {
      k = this.scanString() ? JWT_JSON_STRING : JWT_JSON_ERR
    } else if (b === JWT_CH_MINUS || (b >= JWT_CH_0 && b <= JWT_CH_9)) {
      k = this.scanNumber() ? JWT_JSON_NUMBER : JWT_JSON_ERR
    } else if (this.scanWord("true") || this.scanWord("false") || this.scanWord("null")) {
      k = JWT_JSON_LITERAL
    }
    if (k < 0) {
      return this.fail()
    }
    this.afterValue()
    this.kind = k
    return k
  }

  /** Whether `word` is at the cursor, stepped over if so. */
  private scanWord(word: string): boolean {
    const n: i32 = toI32(word.length)
    for (let i: i32 = 0; i < n; i += 1) {
      if (this.at(this.step(this.pos, i)) !== toI32(word.charCodeAt(i))) {
        return false
      }
    }
    this.tokStart = this.pos
    this.pos = this.step(this.pos, n)
    this.tokEnd = this.pos
    return true
  }

  /**
   * The digits at the cursor, accumulated into the magnitude `value`, which
   * may not pass `limit`; whether there was one, and `integral` cleared past
   * the limit. The magnitude is unsigned and checked before each step, so it
   * never wraps.
   */
  private scanDigits(limit: u64): boolean {
    const ten: u64 = toU64(10)
    let any: boolean = false
    let b: i32 = this.at(this.pos)
    while (b >= 48 && b <= 57) {
      // `b` is an ASCII digit (JWT_CH_0 to JWT_CH_9): its low four bits are its value.
      const digit: u64 = toU64(toU32(b & 15))
      if (this.integral) {
        if (this.value > (limit - digit) / ten) {
          this.integral = false
        } else {
          this.value = this.value * ten + digit
        }
      }
      any = true
      this.pos = this.step(this.pos, toI32(1))
      b = this.at(this.pos)
    }
    return any
  }

  /**
   * A number of RFC 8259 §6: `-? (0 | [1-9][0-9]*) (. [0-9]+)? ([eE] [+-]? [0-9]+)?`.
   * `integral` says whether it has neither fraction nor exponent and fits an
   * `i64` for its sign: a magnitude up to 2^63 when negative, 2^63 - 1 when
   * not.
   */
  private scanNumber(): boolean {
    this.tokStart = this.pos
    const negative: boolean = this.at(this.pos) === JWT_CH_MINUS
    if (negative) {
      this.pos = this.step(this.pos, toI32(1))
    }
    // 2^63, built as 1 shifted up 63 bits. This code predates wide literals
    // in bodies, and the shift reads the same under Node's BigInt `u64`.
    const most: u64 = toU64(1) << toU64(63)
    const limit: u64 = negative ? most : most - toU64(1)
    this.value = toU64(0)
    this.integral = true
    const first: i32 = this.at(this.pos)
    if (first === JWT_CH_0) {
      this.pos = this.step(this.pos, toI32(1))
    } else if (!this.scanDigits(limit)) {
      return false
    }
    if (this.at(this.pos) === JWT_CH_DOT) {
      this.pos = this.step(this.pos, toI32(1))
      this.integral = false
      if (!this.scanDigits(limit)) {
        return false
      }
    }
    const e: i32 = this.at(this.pos)
    if (e === 101 || e === 69) {
      this.pos = this.step(this.pos, toI32(1))
      this.integral = false
      const sign: i32 = this.at(this.pos)
      if (sign === JWT_CH_PLUS || sign === JWT_CH_MINUS) {
        this.pos = this.step(this.pos, toI32(1))
      }
      if (!this.scanDigits(limit)) {
        return false
      }
    }
    this.tokEnd = this.pos
    return true
  }

  /**
   * The code point of the escape at `i` (a backslash), a surrogate pair
   * joined, or `-1` for one RFC 8259 §7 refuses or a lone surrogate.
   */
  private escapeCodePoint(i: i32): i32 {
    const c: i32 = this.at(this.step(i, toI32(1)))
    if (c === JWT_CH_QUOTE || c === JWT_CH_BACKSLASH || c === 47) {
      return c
    }
    if (c === 98) {
      return 8
    }
    if (c === 102) {
      return 12
    }
    if (c === 110) {
      return JWT_CH_NEWLINE
    }
    if (c === 114) {
      return JWT_CH_RETURN
    }
    if (c === 116) {
      return JWT_CH_TAB
    }
    if (c !== 117) {
      return -1
    }
    const hi: i32 = this.hex4(this.step(i, toI32(2)))
    if (hi < 0 || (hi >= 0xdc00 && hi <= 0xdfff)) {
      return -1
    }
    if (hi < 0xd800 || hi > 0xdbff) {
      return hi
    }
    if (this.at(this.step(i, toI32(6))) !== JWT_CH_BACKSLASH || this.at(this.step(i, toI32(7))) !== 117) {
      return -1
    }
    const lo: i32 = this.hex4(this.step(i, toI32(8)))
    if (lo < 0xdc00 || lo > 0xdfff) {
      return -1
    }
    // Each surrogate's low ten bits, so the sum stays below 0x110000.
    const high: i32 = (hi & 0x3ff) * 1024
    return high + (lo & 0x3ff) + 0x10000
  }

  /** The four hex digits at `i` as a number, or `-1`. */
  private hex4(i: i32): i32 {
    let v: i32 = 0
    for (let k: i32 = 0; k < 4; k += 1) {
      const d: i32 = jwtHexValue(this.at(this.step(i, k)))
      if (d < 0) {
        return -1
      }
      v = (v << 4) | d
    }
    return v
  }

  /** How many bytes the escape at `i` takes, given the code point it decodes to. */
  private escapeLength(i: i32, cp: i32): i32 {
    if (this.at(this.step(i, toI32(1))) !== 117) {
      return 2
    }
    return cp >= 0x10000 ? 12 : 6
  }

  /**
   * How many continuation bytes the lead byte at `i` takes, checked against
   * RFC 3629 §4 (no overlong form, no surrogate, nothing past U+10FFFF), or
   * `-1`.
   */
  private utf8Tail(i: i32): i32 {
    const b: i32 = this.at(i)
    let n: i32 = 0
    let lo: i32 = 0x80
    let hi: i32 = 0xbf
    if (b >= 0xc2 && b <= 0xdf) {
      n = 1
    } else if (b >= 0xe0 && b <= 0xef) {
      n = 2
      lo = b === 0xe0 ? 0xa0 : 0x80
      hi = b === 0xed ? 0x9f : 0xbf
    } else if (b >= 0xf0 && b <= 0xf4) {
      n = 3
      lo = b === 0xf0 ? 0x90 : 0x80
      hi = b === 0xf4 ? 0x8f : 0xbf
    } else {
      return -1
    }
    const second: i32 = this.at(this.step(i, toI32(1)))
    if (second < lo || second > hi) {
      return -1
    }
    for (let k: i32 = 2; k <= n; k += 1) {
      const c: i32 = this.at(this.step(i, k))
      if (c < 0x80 || c > 0xbf) {
        return -1
      }
    }
    return n
  }

  /** The string at the cursor, checked, stepped over, its decoded length in `textBytes`. */
  private scanString(): boolean {
    this.tokStart = this.pos
    let i: i32 = this.step(this.pos, toI32(1))
    let decoded: i32 = 0
    while (true) {
      const b: i32 = this.at(i)
      if (b < 0x20) {
        // A control byte, or `-1`: the window ended inside the string.
        return false
      }
      if (b === JWT_CH_QUOTE) {
        break
      }
      if (b === JWT_CH_BACKSLASH) {
        const cp: i32 = this.escapeCodePoint(i)
        if (cp < 0) {
          return false
        }
        decoded = this.step(decoded, jwtUtf8Width(cp))
        i = this.step(i, this.escapeLength(i, cp))
      } else if (b < 0x80) {
        decoded = this.step(decoded, toI32(1))
        i = this.step(i, toI32(1))
      } else {
        const tail: i32 = this.utf8Tail(i)
        if (tail < 0) {
          return false
        }
        decoded = this.step(decoded, this.step(tail, toI32(1)))
        i = this.step(i, this.step(tail, toI32(1)))
      }
    }
    this.pos = this.step(i, toI32(1))
    this.tokEnd = this.pos
    this.textBytes = decoded
    return this.failed === 0
  }

  /** Whether the current token is a key or a string. */
  private isText(): boolean {
    return this.kind === JWT_JSON_KEY || this.kind === JWT_JSON_STRING
  }

  /** @internal The current key's or string's length once decoded, or `-1`. */
  stringLength(): i32 {
    return this.isText() ? this.textBytes : -1
  }

  /**
   * Whether the current key or string, decoded, is exactly `name`'s bytes;
   * `false` when the token is neither. Under Node, `charCodeAt` is a UTF-16
   * code unit, so only an ASCII name answers as it does natively, as with
   * `nish/json-tokenizer`'s `keyEquals`.
   * @internal
   */
  keyEquals(name: string): boolean {
    const n: i32 = toI32(name.length)
    if (!this.isText() || n !== this.textBytes) {
      return false
    }
    const end: i32 = this.step(this.tokEnd, toI32(-1))
    let i: i32 = this.step(this.tokStart, toI32(1))
    let o: i32 = 0
    while (i < end) {
      const b: i32 = this.at(i)
      if (b !== JWT_CH_BACKSLASH) {
        if (o >= n) {
          return false
        }
        if (b !== toI32(name.charCodeAt(o))) {
          return false
        }
        o += 1
        i = this.step(i, toI32(1))
        continue
      }
      const cp: i32 = this.escapeCodePoint(i)
      const width: integer<1, 4> = jwtUtf8Width(cp)
      for (let k: i32 = 0; k < width; k += 1) {
        if (o >= n) {
          return false
        }
        if (jwtUtf8Byte(cp, width, k) !== toI32(name.charCodeAt(o))) {
          return false
        }
        o += 1
      }
      i = this.step(i, this.escapeLength(i, cp))
    }
    return o === n && this.failed === 0
  }

  /**
   * Writes the current key's or string's decoded bytes to `out` from `at` and
   * answers how many; `-1`, writing nothing, when the token is neither or
   * `out` has too little room, and `-1` when a step failed the reader.
   * @internal
   */
  stringInto(out: u8[], at: i32): i32 {
    if (!this.isText() || at < 0 || toI64(at) > toI64(out.length) - toI64(this.textBytes)) {
      return -1
    }
    const end: i32 = this.step(this.tokEnd, toI32(-1))
    let i: i32 = this.step(this.tokStart, toI32(1))
    let o: i32 = at
    while (i < end) {
      const b: i32 = this.at(i)
      if (b !== JWT_CH_BACKSLASH) {
        if (o >= 0 && o < toI32(out.length)) {
          out[o] = toU8(b)
        }
        o = this.step(o, toI32(1))
        i = this.step(i, toI32(1))
        continue
      }
      const cp: i32 = this.escapeCodePoint(i)
      const width: integer<1, 4> = jwtUtf8Width(cp)
      for (let k: i32 = 0; k < width; k += 1) {
        if (o >= 0 && o < toI32(out.length)) {
          out[o] = toU8(jwtUtf8Byte(cp, width, k))
        }
        o = this.step(o, toI32(1))
      }
      i = this.step(i, this.escapeLength(i, cp))
    }
    if (this.failed !== 0) {
      return -1
    }
    return toI32(toI64(o) - toI64(at))
  }

  /** @internal Whether the current token is a number without fraction or exponent that fits an `i64`. */
  isInteger(): boolean {
    return this.kind === JWT_JSON_NUMBER && this.integral
  }

  /** @internal The current number as an `i64` when `isInteger()` holds, else `0`. */
  numberI64(): i64 {
    if (!this.isInteger()) {
      return toI64(0)
    }
    const magnitude: u64 = this.value
    if (this.at(this.tokStart) !== JWT_CH_MINUS || magnitude === toU64(0)) {
      return toI64(magnitude)
    }
    // A negative number's magnitude is at most 2^63 (the scan's limit), so one
    // less fits an `i64` and its negation less one is the value, -2^63 included.
    const lessMagnitude: u64 = magnitude - toU64(1)
    const less: i64 = toI64(lessMagnitude)
    if (less < 0) {
      return toI64(0)
    }
    return -less - 1
  }

  /**
   * Steps over the value the current token starts: after a key, its value;
   * after an opener, everything through its closer; after a scalar or a
   * closer, nothing. Answers the kind of the last token read, or `JWT_JSON_ERR`.
   * @internal
   */
  skipValue(): i32 {
    if (this.failed !== 0) {
      return this.failed
    }
    let k: i32 = this.kind
    if (k === JWT_JSON_KEY) {
      k = this.next()
    }
    if (k !== JWT_JSON_OBJECT_BEGIN && k !== JWT_JSON_ARRAY_BEGIN) {
      return k
    }
    const d: i32 = this.depth
    if (d < 1) {
      return this.fail()
    }
    const outer: i32 = d - 1
    while (true) {
      k = this.next()
      if (k < 0 || this.depth === outer) {
        return k
      }
    }
  }
}

// ---- verify -----------------------------------------------------------------

/** `v` held to `[lo, hi]`. */
const jwtClamp = (v: i64, lo: i64, hi: i64): i64 => {
  if (v < lo) {
    return lo
  }
  return v > hi ? hi : v
}

/** The bytes `[off, off + len)` of `src` as a fresh array, or `null` for a window outside `src`. */
const jwtSlice = (src: u8[], off: i32, len: i32): u8[] | null => {
  if (off < 0 || len < 0 || toI64(off) + toI64(len) > toI64(src.length)) {
    return null
  }
  // The test above again, in the form the prover reads for `src[k]`.
  const stop: i32 = toI32(toI64(off) + toI64(len))
  if (stop > toI32(src.length)) {
    return null
  }
  return src.filter((_b: u8, k: number): boolean => toI32(k) >= off && toI32(k) < stop)
}

/**
 * Whether `sig[0 .. sigLen)` is `key`'s public-key signature over
 * `src[off .. off + len)`. The verifiers take whole arrays, so the message and
 * the signature are copied, and the RSA, P-256, P-384, Ed25519 and ML-DSA-65
 * verifiers store allocations of their own, which no arena block may release
 * around (NL2424): what a public-key verify allocates outlives the call (JWT-1).
 * Only HMAC verifies allocation-free (`hmacKeyedVerify`).
 */
const jwtVerifyPublic = (key: JwtKey, src: u8[], off: i32, len: i32, sig: u8[], sigLen: i32): boolean => {
  const msg: u8[] | null = jwtSlice(src, off, len)
  const s: u8[] | null = jwtSlice(sig, 0, sigLen)
  if (msg === null || s === null) {
    return false
  }
  const alg: i32 = key.alg
  const rsa: RsaPublicKey | null = key.rsa
  if (rsa !== null) {
    let hash: i32 = RSA_HASH_SHA512
    if (alg === JWT_ALG_RS256) {
      hash = RSA_HASH_SHA256
    } else if (alg === JWT_ALG_RS384) {
      hash = RSA_HASH_SHA384
    }
    return rsaVerifyPkcs1v15(rsa, hash, msg, s)
  }
  if (alg === JWT_ALG_ES256) {
    return p256VerifySha256(key.pub, msg, s)
  }
  if (alg === JWT_ALG_ES384) {
    return p384VerifySha384(key.pub, msg, s)
  }
  if (alg === JWT_ALG_EDDSA) {
    return ed25519Verify(key.pub, msg, s)
  }
  if (alg === JWT_ALG_ML_DSA_65) {
    // RFC 9964 §5: the context is the empty string.
    return mldsa65Verify(key.pub, msg, [], s)
  }
  return false
}

/**
 * Verifies compact JWS tokens and checks their claims, reusing its buffers:
 * make one per thread and call `verify` per token. The settings are public
 * fields, read on every `verify`. After `JWT_OK`, `claims[0 .. claimsLen)`
 * is the payload's JSON for the caller's own claims, and `exp`, `nbf` and
 * `iat` hold the time claims when `hasExp`, `hasNbf` and `hasIat` say so.
 * `claims` and `sig` are the verifier's own buffers, not copies: the next
 * `verify` overwrites them.
 */
export class JwtVerifier {
  /** Seconds of clock skew allowed to `exp`, `nbf` and `iat`; held to `[0, 2^31 - 1]`. */
  leeway: i64
  /** The `iss` a token must carry, or `null` for any. */
  issuer: string | null
  /** The audience a token's `aud` must name, or `null` to refuse a token with any `aud`. */
  audience: string | null
  /** The `sub` a token must carry, or `null` for any. */
  subject: string | null
  /** The header `typ` a token must carry (RFC 8725 §3.11), or `null` for any. */
  typ: string | null
  /** The decoded payload of the last token, `claimsLen` bytes of it valid after `JWT_OK`. */
  readonly claims: u8[]
  /** The last token's `exp`, in seconds since 1970; meaningful only when `hasExp`. */
  exp: i64
  /** The last token's `nbf`, in seconds since 1970; meaningful only when `hasNbf`. */
  nbf: i64
  /** The last token's `iat`, in seconds since 1970; meaningful only when `hasIat`. */
  iat: i64
  private readonly part: u8[]
  /**
   * The last token's signature, decoded, at the front; `JWT_MAX_SIGNATURE`
   * bytes long, whatever the signature's own length. It is written only once
   * the header passes, so after a refusal before that it still holds an
   * earlier token's bytes.
   */
  readonly sig: u8[]
  private readonly text: u8[]
  private readonly tok: JwtJson
  /** The largest token taken, in bytes. */
  readonly maxToken: i32
  /** How many bytes of `claims` are the payload: its length after `JWT_OK`, 0 after any refusal. */
  claimsLen: i32
  /** Whether a token without `exp` is refused; on by default. */
  requireExp: boolean
  /**
   * Whether the last token's payload carried `exp`; false after any refusal,
   * which also leaves `exp`, `nbf` and `iat` at 0.
   */
  hasExp: boolean
  /** Whether the last token's payload carried `nbf`, as `hasExp`. */
  hasNbf: boolean
  /** Whether the last token's payload carried `iat`, as `hasExp`. */
  hasIat: boolean

  /**
   * A verifier for tokens of up to `maxToken` bytes; outside
   * `[16, JWT_MAX_TOKEN_LIMIT]` panics. Every buffer is allocated here, once.
   *
   * @param maxToken The longest token taken, in bytes; `JWT_MAX_TOKEN` is the
   *   usual choice.
   */
  constructor(maxToken: i32) {
    if (maxToken < 16 || maxToken > JWT_MAX_TOKEN_LIMIT) {
      panic("JwtVerifier: maxToken outside [16, JWT_MAX_TOKEN_LIMIT]")
    }
    this.leeway = toI64(0)
    this.issuer = null
    this.audience = null
    this.subject = null
    this.typ = null
    this.requireExp = true
    this.maxToken = maxToken
    const decoded: i32 = (maxToken >> 2) * 3 + 2
    this.claims = new Array<u8>(decoded)
    this.claimsLen = 0
    this.exp = toI64(0)
    this.nbf = toI64(0)
    this.iat = toI64(0)
    this.hasExp = false
    this.hasNbf = false
    this.hasIat = false
    this.part = new Array<u8>(decoded)
    this.sig = new Array<u8>(JWT_MAX_SIGNATURE)
    this.text = new Array<u8>(maxToken)
    this.tok = new JwtJson(this.part, JWT_MAX_DEPTH)
  }

  /** Forgets the last token's claims: before a token is read, and once its claims are refused. */
  private clearClaims(): void {
    this.claimsLen = 0
    this.exp = toI64(0)
    this.nbf = toI64(0)
    this.iat = toI64(0)
    this.hasExp = false
    this.hasNbf = false
    this.hasIat = false
  }

  /**
   * `verify` on the bytes of `token`, copied into the verifier's own buffer
   * first; a token longer than `maxToken` is refused before the copy.
   *
   * @param key The key to verify with; it alone decides the algorithm.
   * @param token The compact token; a character above U+007F answers
   *   `JWT_ERR_FORMAT`.
   * @param now The current time, in seconds since 1970.
   * @returns `JWT_OK`, or the reason the token was refused, as `verify`.
   */
  verifyString(key: JwtKey, token: string, now: i64): i32 {
    this.clearClaims()
    if (toI32(token.length) > this.maxToken) {
      return JWT_ERR_SIZE
    }
    const n: i32 = toI32(token.length)
    const text: u8[] = this.text
    for (let i: i32 = 0; i < n && i < toI32(text.length); i += 1) {
      const c: i32 = toI32(token.charCodeAt(i))
      // No token character is above 0x7F; where a string holds UTF-16 code
      // units, cutting one to its low byte could make it a base64url one.
      if (c > 0x7f) {
        return JWT_ERR_FORMAT
      }
      text[i] = toU8(c)
    }
    return this.verify(key, text, toI32(0), n, now)
  }

  /**
   * Verifies the token `src[off .. off + len)` under `key` and checks its
   * claims at `now` (seconds since 1970): `JWT_OK`, or the first `JWT_ERR_*`
   * that applies, in this order:
   * - the window (`JWT_ERR_SIZE`);
   * - the three parts and the header's base64url (`JWT_ERR_FORMAT`);
   * - the header's members in the order written (`JWT_ERR_HEADER`,
   *   `JWT_ERR_ALG`), then a missing `alg` and, when the verifier names a
   *   `typ`, a missing or other one;
   * - signature text too long for any signature (`JWT_ERR_SIGNATURE`);
   * - the signature's base64url (`JWT_ERR_FORMAT`);
   * - its length, the key's fit and the signature itself (`JWT_ERR_SIGNATURE`);
   * - the payload's base64url (`JWT_ERR_FORMAT`);
   * - the payload's members in the order written and, while `requireExp` is set
   *   (the default), a missing `exp` (`JWT_ERR_CLAIMS`);
   * - and then `exp`, `nbf`, `iat`, `iss`, `aud` and `sub`, in that order.
   *
   * @param key The key to verify with; it alone decides the algorithm, and a
   *   wiped one verifies nothing.
   * @param src The bytes that hold the token; they are read, not kept.
   * @param off Where the token starts in `src`.
   * @param len The token's length in bytes.
   * @param now The current time, in seconds since 1970; held to `[0, 2^62]`.
   * @returns `JWT_OK`, or the reason the token was refused.
   */
  verify(key: JwtKey, src: u8[], off: i32, len: i32, now: i64): i32 {
    this.clearClaims()
    if (len < 0 || len > this.maxToken || off < 0 || off > toI32(src.length) - len) {
      return JWT_ERR_SIZE
    }
    let d1: i32 = -1
    let d2: i32 = -1
    const stop: i32 = toI32(toI64(off) + toI64(len))
    for (let i: i32 = off; i < stop && i < toI32(src.length); i += 1) {
      if (toI32(src[i]) === JWT_DOT) {
        if (d1 < 0) {
          d1 = i
        } else if (d2 < 0) {
          d2 = i
        } else {
          return JWT_ERR_FORMAT
        }
      }
    }
    if (d2 < 0) {
      return JWT_ERR_FORMAT
    }
    const part: u8[] = this.part
    const headerLen: i32 = jwtDecode(src, off, toI32(toI64(d1) - toI64(off)), part)
    if (headerLen <= 0) {
      return JWT_ERR_FORMAT
    }
    const header: i32 = this.checkHeader(key, headerLen)
    if (header !== JWT_OK) {
      return header
    }
    const sigText: i64 = toI64(stop) - toI64(d2) - toI64(1)
    const sigSize: i32 = jwtSignatureSize(key)
    if (sigText > toI64(JWT_MAX_SIGNATURE_TEXT)) {
      return JWT_ERR_SIGNATURE
    }
    const sig: u8[] = this.sig
    const sigLen: i32 = jwtDecode(src, toI32(toI64(d2) + toI64(1)), toI32(sigText), sig)
    if (sigLen < 0) {
      return JWT_ERR_FORMAT
    }
    if (sigLen !== sigSize) {
      return JWT_ERR_SIGNATURE
    }
    const hmac: HmacKey | null = key.hmac
    // The check follows the algorithm: an HS name with an HMAC key, any other name without one.
    if (!key.live || jwtIsHmac(key.alg) !== (hmac !== null)) {
      return JWT_ERR_SIGNATURE
    }
    const good: boolean =
      hmac !== null
        ? hmacKeyedVerify(hmac, src, off, toI32(toI64(d2) - toI64(off)), sig, 0)
        : jwtVerifyPublic(key, src, off, toI32(toI64(d2) - toI64(off)), sig, sigLen)
    if (!good) {
      return JWT_ERR_SIGNATURE
    }
    const claims: u8[] = this.claims
    const claimsLen: i32 = jwtDecode(
      src,
      toI32(toI64(d1) + toI64(1)),
      toI32(toI64(d2) - toI64(d1) - toI64(1)),
      claims
    )
    if (claimsLen < 0) {
      return JWT_ERR_FORMAT
    }
    const code: i32 = this.checkClaims(claimsLen, jwtClamp(now, toI64(0), toI64(JWT_MAX_NOW)))
    if (code !== JWT_OK) {
      this.clearClaims()
    }
    return code
  }

  /** The header in `part[0 .. len)` checked against `key`'s algorithm and the verifier's `typ`. */
  private checkHeader(key: JwtKey, len: i32): i32 {
    const tok: JwtJson = this.tok
    tok.reset(this.part, toI32(0), len)
    if (tok.next() !== JWT_JSON_OBJECT_BEGIN) {
      return JWT_ERR_HEADER
    }
    let seenAlg: boolean = false
    let seenTyp: boolean = false
    let seenKid: boolean = false
    let typOk: boolean = false
    const name: string = jwtAlgName(key.alg)
    const typ: string | null = this.typ
    while (true) {
      const k: i32 = tok.next()
      if (k === JWT_JSON_OBJECT_END) {
        break
      }
      if (k !== JWT_JSON_KEY) {
        return JWT_ERR_HEADER
      }
      if (tok.keyEquals("alg")) {
        if (seenAlg) {
          return JWT_ERR_HEADER
        }
        seenAlg = true
        if (tok.next() !== JWT_JSON_STRING || !tok.keyEquals(name)) {
          return JWT_ERR_ALG
        }
      } else if (tok.keyEquals("typ") || tok.keyEquals("kid")) {
        const isTyp: boolean = tok.keyEquals("typ")
        if ((isTyp && seenTyp) || (!isTyp && seenKid)) {
          return JWT_ERR_HEADER
        }
        if (tok.next() !== JWT_JSON_STRING) {
          return JWT_ERR_HEADER
        }
        if (isTyp) {
          seenTyp = true
          typOk = typ !== null && tok.keyEquals(typ)
        } else {
          seenKid = true
        }
      } else if (tok.keyEquals("crit") || tok.keyEquals("b64")) {
        return JWT_ERR_HEADER
      } else if (tok.skipValue() < 0) {
        return JWT_ERR_HEADER
      }
    }
    if (tok.next() !== JWT_JSON_END) {
      return JWT_ERR_HEADER
    }
    if (!seenAlg) {
      return JWT_ERR_ALG
    }
    if (typ !== null && !typOk) {
      return JWT_ERR_TYPE
    }
    return JWT_OK
  }

  /** The payload in `claims[0 .. len)` parsed and checked at `now`. */
  private checkClaims(len: i32, now: i64): i32 {
    const tok: JwtJson = this.tok
    tok.reset(this.claims, toI32(0), len)
    if (tok.next() !== JWT_JSON_OBJECT_BEGIN) {
      return JWT_ERR_CLAIMS
    }
    const issuer: string | null = this.issuer
    const audience: string | null = this.audience
    const subject: string | null = this.subject
    let hasIss: boolean = false
    let hasSub: boolean = false
    let hasAud: boolean = false
    let issOk: boolean = false
    let subOk: boolean = false
    let audOk: boolean = false
    while (true) {
      const k: i32 = tok.next()
      if (k === JWT_JSON_OBJECT_END) {
        break
      }
      if (k !== JWT_JSON_KEY) {
        return JWT_ERR_CLAIMS
      }
      if (tok.keyEquals("exp") || tok.keyEquals("nbf") || tok.keyEquals("iat")) {
        let which: i32 = 2
        let seen: boolean = this.hasIat
        if (tok.keyEquals("exp")) {
          which = 0
          seen = this.hasExp
        } else if (tok.keyEquals("nbf")) {
          which = 1
          seen = this.hasNbf
        }
        if (seen || tok.next() !== JWT_JSON_NUMBER || !tok.isInteger()) {
          return JWT_ERR_CLAIMS
        }
        const v: i64 = tok.numberI64()
        if (which === 0) {
          this.exp = v
          this.hasExp = true
        } else if (which === 1) {
          this.nbf = v
          this.hasNbf = true
        } else {
          this.iat = v
          this.hasIat = true
        }
      } else if (tok.keyEquals("iss") || tok.keyEquals("sub")) {
        const isIss: boolean = tok.keyEquals("iss")
        if ((isIss && hasIss) || (!isIss && hasSub) || tok.next() !== JWT_JSON_STRING) {
          return JWT_ERR_CLAIMS
        }
        if (isIss) {
          hasIss = true
          issOk = issuer !== null && tok.keyEquals(issuer)
        } else {
          hasSub = true
          subOk = subject !== null && tok.keyEquals(subject)
        }
      } else if (tok.keyEquals("aud")) {
        if (hasAud) {
          return JWT_ERR_CLAIMS
        }
        hasAud = true
        const v: i32 = tok.next()
        if (v === JWT_JSON_STRING) {
          audOk = audience !== null && tok.keyEquals(audience)
        } else if (v === JWT_JSON_ARRAY_BEGIN) {
          while (true) {
            const e: i32 = tok.next()
            if (e === JWT_JSON_ARRAY_END) {
              break
            }
            if (e !== JWT_JSON_STRING) {
              return JWT_ERR_CLAIMS
            }
            if (audience !== null && tok.keyEquals(audience)) {
              audOk = true
            }
          }
        } else {
          return JWT_ERR_CLAIMS
        }
      } else if (tok.skipValue() < 0) {
        return JWT_ERR_CLAIMS
      }
    }
    if (tok.next() !== JWT_JSON_END) {
      return JWT_ERR_CLAIMS
    }
    if (this.requireExp && !this.hasExp) {
      return JWT_ERR_CLAIMS
    }
    const leeway: i64 = jwtClamp(this.leeway, toI64(0), toI64(JWT_MAX_LEEWAY))
    // `verify` holds `now` to [0, 2^62]: the floors here let src/analysis/bounds.ts
    // prove `now - leeway`, and a claim is compared past `now + leeway` as
    // its distance from `now`, which cannot overflow.
    if (now < 0 || leeway < 0) {
      return JWT_ERR_CLAIMS
    }
    if (this.hasExp && !(now - leeway < this.exp)) {
      return JWT_ERR_EXPIRED
    }
    const nbf: i64 = this.nbf
    if (this.hasNbf && nbf > now && nbf - now > leeway) {
      return JWT_ERR_NOT_YET
    }
    const iat: i64 = this.iat
    if (this.hasIat && iat > now && iat - now > leeway) {
      return JWT_ERR_IAT
    }
    if (issuer !== null && !issOk) {
      return JWT_ERR_ISSUER
    }
    if (hasAud ? !audOk : audience !== null) {
      return JWT_ERR_AUDIENCE
    }
    if (subject !== null && !subOk) {
      return JWT_ERR_SUBJECT
    }
    this.claimsLen = len
    return JWT_OK
  }

  /**
   * The header's `kid` of the token `src[off .. off + len)`, written at
   * `out[0 ..)`: its length, or -1 when the token is malformed, has no `kid`
   * or its `kid` does not fit `out`. This reads the header **before** any
   * signature is checked, so it only chooses which key to verify with; the
   * `kid` proves nothing until `verify` answers `JWT_OK` under that key.
   *
   * @param src The bytes that hold the token.
   * @param off Where the token starts in `src`.
   * @param len The token's length in bytes.
   * @param out Where the `kid` is written, unescaped.
   * @returns The `kid`'s length in bytes, or -1.
   */
  peekKid(src: u8[], off: i32, len: i32, out: u8[]): i32 {
    if (len < 0 || len > this.maxToken || off < 0 || off > toI32(src.length) - len) {
      return -1
    }
    let d1: i32 = -1
    const stop: i32 = toI32(toI64(off) + toI64(len))
    for (let i: i32 = off; i < stop && i < toI32(src.length) && d1 < 0; i += 1) {
      if (toI32(src[i]) === JWT_DOT) {
        d1 = i
      }
    }
    if (d1 < 0) {
      return -1
    }
    const n: i32 = jwtDecode(src, off, toI32(toI64(d1) - toI64(off)), this.part)
    if (n <= 0) {
      return -1
    }
    const tok: JwtJson = this.tok
    tok.reset(this.part, toI32(0), n)
    if (tok.next() !== JWT_JSON_OBJECT_BEGIN) {
      return -1
    }
    while (true) {
      const k: i32 = tok.next()
      if (k !== JWT_JSON_KEY) {
        return -1
      }
      if (tok.keyEquals("kid")) {
        if (tok.next() !== JWT_JSON_STRING || tok.stringLength() > toI32(out.length)) {
          return -1
        }
        return tok.stringInto(out, toI32(0))
      }
      if (tok.skipValue() < 0) {
        return -1
      }
    }
  }
}

// ---- sign -------------------------------------------------------------------

/** Whether `src[0 .. len)` is one JSON object and nothing more. */
const jwtIsObject = (src: u8[]): boolean => {
  const tok = new JwtJson(src, JWT_MAX_DEPTH)
  tok.reset(src, toI32(0), toI32(src.length))
  if (tok.next() !== JWT_JSON_OBJECT_BEGIN || tok.skipValue() !== JWT_JSON_OBJECT_END) {
    return false
  }
  return tok.next() === JWT_JSON_END
}

/** Whether `kid` is 1 to 256 printable ASCII characters without `"` or `\`, so it needs no JSON escape. */
const jwtKidFits = (kid: string): boolean => {
  if (kid.length === 0 || kid.length > 256) {
    return false
  }
  for (let i: i32 = 0; i < toI32(kid.length); i += 1) {
    const c: i32 = toI32(kid.charCodeAt(i))
    if (c < 0x20 || c > 0x7e || c === 34 || c === 92) {
      return false
    }
  }
  return true
}

/** Whether every code unit of `text` is ASCII, so `jwtBytesOf` keeps it whole. */
const jwtIsAscii = (text: string): boolean => {
  for (let i: i32 = 0; i < toI32(text.length); i += 1) {
    if (toI32(text.charCodeAt(i)) > 0x7f) {
      return false
    }
  }
  return true
}

/** The code units of `text` as bytes; the caller has checked they are ASCII. */
const jwtBytesOf = (text: string): u8[] => {
  const n: i32 = toI32(text.length)
  const out: u8[] = []
  for (let i: i32 = 0; i < n; i += 1) {
    out.push(toU8(text.charCodeAt(i)))
  }
  return out
}

/**
 * A compact JWS over the JSON object `claims`, signed with `key`, with a
 * `kid` header member when `kid` is not `null`. Answers `null` when `key`
 * cannot sign (RS, ES384 or a verify-only key), when `claims` is not one JSON
 * object, or when `kid` is empty, longer than 256 bytes, or holds a byte that
 * would need a JSON escape. The claims are signed as given: this function
 * neither adds nor checks any claim.
 *
 * @param key The key to sign with; a wiped one answers `null`.
 * @param kid The key id to name in the header, or `null` for none.
 * @param claims The payload: one JSON object, in bytes.
 * @returns The token, a new string, or `null`.
 */
export const jwtSignKid = (key: JwtKey, kid: string | null, claims: u8[]): string | null => {
  if (!key.canSign || !key.live || !jwtIsObject(claims)) {
    return null
  }
  let header: string = '{"alg":"' + jwtAlgName(key.alg) + '"'
  if (kid !== null) {
    if (!jwtKidFits(kid)) {
      return null
    }
    header = header + ',"kid":"' + kid + '"'
  }
  header = header + ',"typ":"JWT"}'
  const input: string = base64urlEncode(jwtBytesOf(header)) + "." + base64urlEncode(claims)
  const msg: u8[] = jwtBytesOf(input)
  const hmac: HmacKey | null = key.hmac
  let sig: u8[] | null = null
  if (hmac !== null) {
    const tag: u8[] = []
    const size: i32 = hmac.size()
    for (let i: i32 = 0; i < size; i += 1) {
      tag.push(toU8(0))
    }
    // `false` once the `HmacKey` itself is wiped.
    if (!hmacKeyedInto(hmac, msg, 0, toI32(msg.length), tag, 0)) {
      return null
    }
    sig = tag
  } else if (key.alg === JWT_ALG_ES256) {
    sig = p256SignSha256(key.priv, msg)
  } else if (key.alg === JWT_ALG_EDDSA) {
    sig = ed25519Sign(key.priv, msg)
  }
  if (sig === null) {
    return null
  }
  return input + "." + base64urlEncode(sig)
}

/**
 * `jwtSignKid` with no `kid`.
 *
 * @param key The key to sign with.
 * @param claims The payload: one JSON object, in bytes.
 * @returns The token, or `null` as `jwtSignKid` answers it.
 */
export const jwtSign = (key: JwtKey, claims: u8[]): string | null => jwtSignKid(key, null, claims)

/**
 * `jwtSign` over the bytes of the string `claims`. Answers `null` for claims
 * outside ASCII, as `verifyString` refuses them: escape such text (`\u00e9`)
 * or pass its UTF-8 bytes to `jwtSign`.
 *
 * @param key The key to sign with.
 * @param claims The payload: one JSON object, ASCII.
 * @returns The token, or `null` as `jwtSignKid` answers it.
 */
export const jwtSignString = (key: JwtKey, claims: string): string | null =>
  jwtIsAscii(claims) ? jwtSignKid(key, null, jwtBytesOf(claims)) : null
