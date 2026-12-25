# Post-quantum signatures: ML-DSA and SLH-DSA

**Status: accepted for M1 to M3, verify only, on 2026-12-23** (see
[§8](#8-the-owners-decision)). Nothing here is built. The three stages are
planned in [`pq-signatures.plan.md`](../.claude/plans/pq-signatures.plan.md),
filed as #3897, #3898 and #3899 under #3896. This note is stage S6 of the
post-quantum run (#2831, issue #2714). S1 to S5 of that run have merged: the 2048-bit RSA floor (#2833), SHA-3 and SHAKE (#2834),
ML-KEM-768 (#2992), X25519MLKEM768 on the TLS client (#3050), and on the TLS
server and QUIC (#3082). Those protect traffic recorded today. This note asks the matching question for
signatures: which post-quantum signature `std/crypto` adds, whether it signs
or only verifies, and where it plugs into `nish/crypto/x509`,
`nish/crypto/pki`, `nish/net/tls/verify` and `nish/crypto/jwt`.

## 0. The recommendation in brief

1. **Add ML-DSA-65 (FIPS 204). Defer SLH-DSA (FIPS 205)**, with the trigger
   that would bring it back named in §6.
2. **Verify first, sign later.** Stages M1 to M3 verify only: the module, then
   certificate chains, then JWTs. Signing is M4, a separate stage the owner
   starts on its own.
3. **TLS leaf keys wait for a peer.** M5, an ML-DSA CertificateVerify on the client and
   an ML-DSA signature from the server, starts only when CI can run a TLS
   peer that offers it.
4. **Reuse S2's SHAKE as it ships.** ML-DSA needs nothing from
   `std/crypto/sha3.ts` beyond `Shake128` and `Shake256` with `absorb` and
   `squeezeInto`.

Unlike key exchange, a signature is not exposed to "harvest now, decrypt
later". A recorded handshake signed with ECDSA today cannot be forged after
the fact, because its verifier has already checked it. What a quantum
computer threatens is a signature made *after* it runs, under a key that is
still trusted then: a long-lived root, a JWT issuer's key, a firmware key.
That is why this stage designs and does not build. It also explains the
order in §5: it starts where a key lives longest and where `std` controls
both ends.

Accepting ML-DSA is not protection by itself. A client that also trusts one
RSA or ECDSA root can still be shown a chain forged under that root. So M2
protects the chain only when every root the caller trusts, and every CA under
them, signs with ML-DSA. Even then it does not protect a TLS connection. The
TLS client accepts only P-256, P-384 and RSA leaf keys, so whoever breaks the
leaf's key can present the real chain and sign the handshake as the server.
That lasts until M5. A JWT key names its one algorithm, so M3 protects a
caller whose issuer's keys are all ML-DSA.

## 1. What `std` signs and verifies today

| Consumer | Verifies | Signs | Where |
| --- | --- | --- | --- |
| `nish/crypto/x509` | parses `X509_SIG_ECDSA_SHA256`/`384`, `RSA_PKCS1_SHA256`/`384`/`512`, `RSA_PSS`, `ED25519`, and `RSA_PKCS1_SHA1` (named so it can be refused); keys `P256`, `P384`, `RSA`, `ED25519` | `x509MintSelfSigned`, P-256 only | `std/crypto/x509.ts` constants at the top, `x509SignatureAlgorithm`, `x509KeyType` |
| `nish/crypto/pki` | chain signatures: ECDSA, RSA PKCS#1 and PSS, Ed25519; a leaf key of RSA, P-256, P-384 or Ed25519 | nothing | `pkiSignatureCode`, `pkiSubscriberKeyCode` in `std/crypto/pki.ts` |
| `nish/net/tls/verify` | a CertificateVerify under ECDSA P-256, ECDSA P-384 or RSA-PSS. An Ed25519 leaf is refused with `bad_certificate` | nothing | `tlsVerifyCertificateVerify`, `tlsVerifyKeyUsable` |
| TLS server (`nish/net/tls`) | nothing | CertificateVerify with P-256 or RSA-PSS | `std/net/tls.ts`, the `sign(priv, content)` methods |
| `nish/crypto/jwt` | HS, RS, ES and EdDSA | HS256/384/512, ES256 and EdDSA | `JWT_ALG_*`, `jwtEd25519Key`, `jwtEd25519SigningKey`, `jwtSignKid` |

Three facts from this table shape the design:

- **Every signature `std` verifies today is at most 1,024 bytes** (RSA-8192,
  `RSA_MAX_BITS` in `std/crypto/rsa.ts`), and every one it signs at most 512
  (RSA-4096, `RSA_SIGN_MAX_BITS`). Ed25519 and P-256 signatures are 64 bytes
  (`ED25519_SIGNATURE_SIZE`, `P256_SIGNATURE_SIZE`). §2's signatures are about
  2.4 to 49 times the verify ceiling (2,420 / 1,024 to 49,856 / 1,024), and §4
  checks each limit they meet.
- **The TLS client already refuses a key kind that `pki` accepts.** An
  Ed25519 leaf passes `pkiSubscriberKeyCode` but fails `tlsVerifyKeyUsable`.
  ML-DSA can take the same route. The chain can accept it before TLS does, and
  a TLS client still refuses an ML-DSA leaf with `bad_certificate` until M5.
  The issuers above the leaf are `pki`'s to judge, so from M2 a TLS client
  accepts a P-256, P-384 or RSA leaf under an ML-DSA-65 issuer.
- **x509-limbo already has ML-DSA cases that `std` skips.**
  `tests/link/crypto_pki_limbo/cases.ts` lists "6 for an ML-DSA key" among
  the cases `generate.mjs` leaves out (its `has-mldsa` feature). Only one of
  the six, `rfc9881::ml-dsa-65`, uses ML-DSA-65. The other five use ML-DSA-44
  or ML-DSA-87, and every failing case is an ML-DSA-44 one. So limbo gives M2
  one passing chain, and M2 makes its own ML-DSA-65 chains to refuse.

## 2. ML-DSA-65 and SLH-DSA, side by side

Sizes are in bytes, from FIPS 204 Table 2 and FIPS 205 Table 2. The
security category is NIST's: 1 is at least as hard to break as AES-128, 3
as AES-192, 5 as AES-256.

| Scheme | Category | Public key | Signature | Private key |
| --- | --- | --- | --- | --- |
| Ed25519 (today) | (none: broken by Shor) | 32 | 64 | 32 (seed) |
| ML-DSA-44 | 2 | 1,312 | 2,420 | 2,560 (32-byte seed) |
| **ML-DSA-65** | 3 | 1,952 | 3,309 | 4,032 (32-byte seed) |
| ML-DSA-87 | 5 | 2,592 | 4,627 | 4,896 (32-byte seed) |
| SLH-DSA-128s | 1 | 32 | 7,856 | 64 |
| SLH-DSA-128f | 1 | 32 | 17,088 | 64 |
| SLH-DSA-192s | 3 | 48 | 16,224 | 96 |
| SLH-DSA-192f | 3 | 48 | 35,664 | 96 |
| SLH-DSA-256s | 5 | 64 | 29,792 | 128 |
| SLH-DSA-256f | 5 | 64 | 49,856 | 128 |

Each SLH-DSA row has a SHA2 and a SHAKE variant with the same sizes.

**What each rests on.**

- **ML-DSA** rests on Module-LWE and a Module-SIS variant over the ring
  Z_q[X]/(X^256 + 1), q = 8,380,417. It also treats SHAKE as a random oracle.
  These lattice assumptions are newer than hash assumptions, and lattice
  attacks still improve. This is the same family that ML-KEM (S3) already
  bets `std`'s key exchange on.
- **SLH-DSA** rests only on its hash function: SHA-256 or SHA-512 for the
  SHA2 variants, SHAKE256 for the SHAKE variants. The assumptions are the
  hash's preimage and second-preimage resistance and its use as a PRF. That
  is the most conservative assumption on offer, which is why it is the usual
  choice for a root key meant to outlive several algorithm generations.

**What each costs.** Nothing is measured here, since nothing is built. The
work each verify does follows from the parameters:

- **ML-DSA-65 verify** expands a 6 × 5 matrix of polynomials from the public
  seed with SHAKE128 (ExpandA). It then runs 18 256-point transforms (forward NTTs of z, c and
  t1 · 2^d, which is 5 + 1 + 6, and 6 inverse NTTs back to w′),
  hashes the message once with SHAKE256 and samples the challenge
  (SampleInBall). Two loops run a variable number of times: ExpandA's
  rejection sampling, driven by the public key, and SampleInBall's, driven by
  the signature's c̃. Both read only public input, and the rest is
  fixed-size work.
- **SLH-DSA verify** walks WOTS+ hash chains through d hypertree layers. That
  is at most len · (w − 1) · d chain steps: 35 · 15 · 7 = 3,675 for 128s and
  35 · 15 · 22 = 11,550 for 128f. On top come the FORS trees and the Merkle
  authentication paths. Each step is one hash of a short input.
- **SLH-DSA-128s signing** rebuilds each layer's Merkle tree of 2^9 WOTS+
  keys. That is 7 · 512 · 35 · 15 = 1,881,600 chain steps before FORS, which
  makes it the slowest of all these operations by orders of magnitude.
- **ML-DSA signing** is a rejection loop. It draws a masking vector y,
  computes the candidate signature, and starts over when a norm check fails,
  on average about five times for ML-DSA-65 (FIPS 204's expected repetition
  count for that set). Its timing must not leak the candidates it rejects.

**Choice: ML-DSA-65.**

- It is what the certificate and protocol profiles name first:
  RFC 9881 for X.509, draft-ietf-tls-mldsa for TLS 1.3, and RFC 9964 for JOSE
  and COSE.
- It is category 3, which matches ML-KEM-768 in S3.
- Its signature (3,309 bytes) fits the chain and handshake limits `std` has
  today, but not two signature-size bounds that §4 names: the JWT
  decoder's 1,024-byte buffer and its 1,368-character text check, which M3
  raises. The TLS server also estimates its flight's size from a 72-byte
  signature (`TLS_ECDSA_SIGNATURE_MAX`). That is a first allocation, not a
  limit: the buffer already grows for a 512-byte RSA-PSS signature, and M5
  updates the estimate. SLH-DSA-192f and SLH-DSA-256f also overflow the TLS
  handshake limit; 128f fits it.

ML-DSA-44 and ML-DSA-87 are the same algorithm with other table entries (k,
l, η, γ1, γ2, τ, ω). Verifying them too is cheap in code but doubles the
vector set. M1 to M3 take ML-DSA-65 alone (§8). FN-DSA (Falcon, FIPS 206)
stays out too. This note's reason, not the plan's: its signer samples with
floating-point arithmetic that is hard to make constant-time.

## 3. Verify only, or also sign

**Verify first.** A verifier holds no secret: there is no `Secret<u8[]>`, no
`wipe` and no constant-time obligation, so its record is short and its test
is a vector file. It also serves the two consumers in §1 that need no TLS
peer: `nish/crypto/x509` with `nish/crypto/pki`, for a chain from a private
CA, and `nish/crypto/jwt`, for a token from an issuer that `std` does not
run.

**Sign as its own stage (M4).** A signer brings with it everything that
`docs/security/README.md` and CLAUDE.md's "Secret material in `std/crypto`"
ask for:

- The private key and the per-signature intermediates (s1, s2, t0, y, ρ″ and
  the rejected candidates) are `Secret` and are wiped before return.
- The rejection loop runs under the same `tests/ct-asm.js` checks that S3
  adds for ML-KEM's decapsulation.
- Signing is hedged with 32 bytes of caller randomness, the FIPS 204 default,
  taken as a parameter. This follows how `TlsClient` takes all its randomness
  from the caller.

The only consumer that would sign with ML-DSA is `jwtSignKid`. TLS server signing
waits for M5. `x509MintSelfSigned` stays P-256 only: a self-signed
development certificate gains nothing from a post-quantum signature.

## 4. Where ML-DSA-65 plugs in, and the limits it meets

### `nish/crypto/x509` (M2)

- A new `X509_SIG_ML_DSA_65` and `X509_KEY_ML_DSA_65`, both for id-ml-dsa-65,
  OID 2.16.840.1.101.3.4.3.18, with parameters absent. The new branches go
  in `x509SignatureAlgorithm` and `x509KeyType`, beside their
  `x509OidEd25519()` branches.
- The public key in the BIT STRING is the raw 1,952-byte encoding: no inner
  DER, as with Ed25519.
- The HashML-DSA OIDs and those of the other parameter sets stay
  `X509_SIG_UNKNOWN`. The certificate profile (RFC 9881) signs with pure
  ML-DSA under an empty context string.
- RFC 9881 §5 limits the key usage of an ML-DSA certificate: when keyUsage is
  present it names a signing use and no encryption or key agreement use.
  Nothing in `x509` or `pki` checks that today, so M2 adds it.
- Size: one ML-DSA-65 certificate carries 1,952 + 3,309 = 5,261 bytes of key
  and signature before its names and extensions. `PKI_MAX_CHAIN_BYTES` (1 MiB)
  holds 199 of those, well above `PKI_MAX_CHAIN_CERTS` (128).

### `nish/crypto/pki` (M2)

- `pkiSignatureCode` gains an ML-DSA branch shaped like its Ed25519 one:
  `PKI_ERR_UNSUPPORTED_ALGORITHM` when the issuer's key is not
  `X509_KEY_ML_DSA_65`, and a length check against the key size before the
  verify.
- `PKI_MAX_SIGNATURES` (64) already caps the work an attacker's chain can
  ask for. ML-DSA's verify is fixed-size work apart from two rejection
  loops over public input (§2), and a hash of the whole signed part of the
  certificate, which a 1 MiB chain lets grow. The cap should need no change.
  M2 measures the largest chain the limits allow at the cap, and the largest
  one TLS can carry (`TLS_MAX_HANDSHAKE_MESSAGE`), and records both. A TLS
  server chooses the chain, so it can ask a client for this work.
- **Decision for M2:** whether `pkiSubscriberKeyCode` accepts an ML-DSA leaf
  key. The recommendation is yes, as for Ed25519: `pki` judges the chain, and
  `tls/verify` keeps refusing the key until M5.
- `tests/link/crypto_pki_limbo/generate.mjs` runs `rfc9881::ml-dsa-65`, which
  joins the 672 cases it runs now, and leaves the other five `has-mldsa` cases
  out for their parameter set.
- `docs/security/crypto-pki.md` changes "no ML-DSA key" in its list of what
  limbo's run leaves out to say the same.

### `nish/crypto/jwt` (M3 verify, M4 sign)

- A new `JWT_ALG_ML_DSA_65`, whose `jwtAlgName` is `"ML-DSA-65"`, the JOSE
  name in RFC 9964.
- A new `jwtMlDsa65Key(pub)` takes the raw 1,952 bytes, as `jwtEd25519Key`
  takes 32. M4 adds `jwtMlDsa65SigningKey(seed)`.
- `JwtVerifier` decodes a signature into a buffer of `JWT_MAX_SIGNATURE`
  (1,024 bytes, private to `std/crypto/jwt.ts`, sized for RSA-8192) and
  refuses longer signature text before decoding it, against the literal 1368
  (that size in base64url). M3 raises both to 3,309 and 4,412. That grows
  every verifier's buffer by 2,285 bytes, whatever key it checks; M3 records
  that in `crypto-jwt.md` or sizes the buffer per key instead.
- Size: a 3,309-byte signature is 4,412 base64url characters. The default
  `JWT_MAX_TOKEN` (8,192) leaves 3,780 bytes for the encoded header, the
  claims and the two dots. That is enough for an access token. A verifier that expects
  more raises `maxToken`, up to `JWT_MAX_TOKEN_LIMIT` (1 MiB).
- SLH-DSA-128s's 7,856-byte signature would be 10,475 characters, over the
  default before any claims. That is one more reason it is not the first
  choice.

### `nish/net/tls/verify` and the TLS server (M5, gated)

- `tlsVerifyCertificateVerify` and `tlsVerifyKeyUsable` gain the
  draft-ietf-tls-mldsa scheme for ML-DSA-65, code point 0x0905.
- The client's `signature_algorithms` list, written in `std/net/tls/codec.ts`
  beside the five schemes it offers today, gains that scheme.
- The server's `sign` dispatch in `std/net/tls.ts` gains an ML-DSA signer,
  so it needs M4.
- `tlsFlightCapacity` in `std/net/tls.ts` estimates the server's first
  flight with a 72-byte signature (`TLS_ECDSA_SIGNATURE_MAX`). The estimate
  only sizes the first allocation: the buffer already grows past it for a
  512-byte RSA-PSS signature. M5 updates the estimate to 3,309 bytes for an
  ML-DSA key.
- Size: a Certificate message with a leaf and one intermediate is about two
  of the 5,261-byte bodies above. Its CertificateVerify adds 3,309 bytes, and
  `TLS_MAX_HANDSHAKE_MESSAGE` (65,536) holds all of it. The same limit is
  what rules SLH-DSA's large sets out of TLS. Two certificates signed with
  SLH-DSA-192f carry 2 · 35,664 = 71,328 bytes of signature, and with
  SLH-DSA-256f 2 · 49,856 = 99,712. Both are past 65,536 before any key or
  name.
- **Gate:** the stage starts only when CI can run a TLS peer that offers the
  scheme, as S4 and S5 test against Go. Until then, an ML-DSA leaf stays
  `bad_certificate`, as an Ed25519 leaf is today. Web PKI issues no ML-DSA
  certificates yet, so this costs no public server.

## 5. The stages a build would take

Each stage is one PR, and each needs S2 (SHA-3) merged.

| Stage | What it adds | Gate |
| --- | --- | --- |
| **M1** | `std/crypto/mldsa.ts`, verify only. Spec first: `specs/fips204-mldsa.md`, `contracts/fips204-mldsa.json` and `test/spec/fips204-mldsa.ts`, before any code, as S2 and S3 do. NIST ACVP ML-DSA sigVer vectors, plus Wycheproof's `mldsa_65_verify_test.json`, which covers the malformed-hint and out-of-range z cases. `tests/link/crypto_mldsa`, `docs/security/crypto-mldsa.md` with its index row, a `bench/instructions.json` row, and the guide and reference pages. | S2 merged; the contract's `check` and `mutate` pass |
| **M2** | x509 and pki as §4 says, spec first for RFC 9881, the one ML-DSA-65 limbo case, and refused chains from an outside signer | M1; the records `crypto-x509.md` and `crypto-pki.md` updated |
| **M3** | jwt verify, spec first for RFC 9964: `JWT_ALG_ML_DSA_65`, `jwtMlDsa65Key`, `JWT_MAX_SIGNATURE` raised to 3,309, and the 1,368-character signature-text check raised to 4,412 | M1; `crypto-jwt.md` updated |
| **M4** | KeyGen and Sign: `Secret` seed and key, hedged randomness as a parameter, every intermediate wiped, `tests/ct-asm.js` cases for the rejection loop, ACVP keyGen and sigGen vectors; `jwtMlDsa65SigningKey` | M1, and the owner starting it |
| **M5** | TLS: client verify, `signature_algorithms`, server signing, and `tlsFlightCapacity`'s signature estimate updated to 3,309 bytes | M2 and M4, and a peer CI can run |

The M1 API sketch, shaped like `ed25519Verify`:

```ts
export const MLDSA65_PUBLIC_KEY_SIZE: i32 = 1952
export const MLDSA65_SIGNATURE_SIZE: i32 = 3309
/** Pure ML-DSA-65 verify (FIPS 204 Algorithm 3) under context `ctx`, at most 255 bytes. */
export const mldsa65Verify = (pub: u8[], msg: u8[], ctx: u8[], sig: u8[]): boolean
```

**What M1 takes from S2.**

- ML-DSA uses SHAKE256 for H, which gives tr = H(pk), μ = H(tr ‖ M′) and the
  commitment hash c̃. It also uses SHAKE256 for SampleInBall, and SHAKE128
  for ExpandA. S2's `Shake128` and `Shake256`, with `absorb` and
  `squeezeInto`, cover all of these.
- `absorb` matters for verify. μ is hashed over the 0, |ctx|, ctx prefix and
  then the message, so a 1 MiB chain's tbs streams through without a copy.
- ExpandA's rejection sampler reads 3 bytes per candidate. It squeezes a
  168-byte block at a time into a scratch array rather than calling
  `squeezeInto` per candidate.
- If M1 needs anything more from `sha3.ts`, such as a squeeze into a window,
  it owns only that addition, as S3 does.
- SLH-DSA's SHAKE variants would reuse the same classes. Its SHA2 variants
  would reuse `std/crypto/sha256.ts`, `sha512.ts` and `hmac.ts` instead.

**What M1 does not take from S3.** ML-KEM's NTT is a 7-layer, incomplete
transform modulo 3,329. ML-DSA's is a complete 8-layer one modulo 8,380,417.
They share a shape, not code.

- ML-DSA's coefficients stay below 2^23, so a product of two fits in `i64`
  with room to spare. Montgomery reduction then needs no wrap.
- Where a reduction does wrap by design, it is `wrappingMul` from
  `nish:unsafe` (CLAUDE.md, "A wrap is spelled, never cast").
- Every coefficient index goes through `bounds.ts`, so a `--deny-panics`
  caller sees no NL9007.

## 6. SLH-DSA: deferred, and what would bring it back

SLH-DSA is deferred for these reasons:

- Its signatures are 2.4 to 15 times ML-DSA-65's.
- Its 192f and 256f sets overflow the TLS handshake limit (§4), and even its
  smallest signature (128s) overflows the default JWT limit.
- Its small sets sign very slowly (§2).
- None of the five consumers in §1 is a case where its one advantage, a
  hash-only assumption, is what a caller has asked for.

That advantage is real for a root key that must stay trustworthy for
decades. It comes back when a caller needs one of these:

- **A long-lived root or firmware key verified by `std`.** That means
  SLH-DSA-SHA2-128s or SLH-DSA-SHAKE-128s, verify only. It would be one
  stage: spec first, ACVP vectors, and an x509 OID from
  draft-ietf-lamps-x509-slhdsa, with M2's pki branch.
- **A lattice result that weakens ML-DSA.** Then SLH-DSA is the fallback,
  and this note is revisited.

## 7. Questions for the owner

1. Accept ML-DSA-65 with M1 to M3 (verify only), or defer the whole package?
   **Answered: accept** (§8).
2. Verify ML-DSA-44 and ML-DSA-87 too, in M1, or only when a caller names
   one? **Not asked. The filed stages take ML-DSA-65 alone.**
3. Start M4 (signing) after M3, or only when a JWT issuer or a TLS server
   asks for it? **M4 is not filed.** It waits for the owner to start it.
4. Is the deferral of SLH-DSA, with §6's triggers, the right call? **Not
   asked. The deferral stands.**

## 8. The owner's decision

On 2026-12-23 the owner chose to file M1, M2 and M3 as stages ready to build:
ML-DSA-65, verify only. The plan is
[`pq-signatures.plan.md`](../.claude/plans/pq-signatures.plan.md). M4
(signing) and M5 (TLS) are not filed, so `std` still signs nothing with
ML-DSA after M3.
