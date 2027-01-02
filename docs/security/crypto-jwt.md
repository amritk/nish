# Security record: JSON Web Tokens

The record of `nish/crypto/jwt` (#1114): verifying and signing JSON Web
Tokens in the JWS compact serialization (RFC 7519, RFC 7515), over the
algorithms of RFC 7518, RFC 8037 and, to verify only, RFC 9964's ML-DSA-65,
with the checks RFC 8725 recommends. It also covers the keyed-state API this
module added to `nish/crypto/hmac` (`HmacKey`). It sets down what the module
refuses and why, what it does not claim, and the test that pins each property.
It is written with the code rather than after an audit, so that the audit
starts from evidence.

Anchors are function names in `std/crypto/jwt.ts` and `std/crypto/hmac.ts` on
the head that merges this record, which branches from `73e4282`. ML-DSA-65
(#3899) was added later, from `d34466d`: JWT-12 to JWT-15 and JWT-P10.

**Result.** RFC 7515 A.1 (HS256), A.2 (RS256) and A.3 (ES256) and RFC 8037
A.4 (EdDSA) verify, and a flipped signature or payload byte in each fails.
The two classic JWT forgeries are closed by construction: a key is made for
one algorithm and the header's `alg` must name it exactly, so `alg: none`
(JWT-P1) and an HS256 header in front of an RSA key (JWT-P2) are refused
before any signature is computed. ML-DSA-65 tokens signed by another
implementation verify under a key made from the raw public key, and under no
other key (JWT-P10).

A duplicate `alg`, spelled plainly or with a JSON escape, `crit` and `b64` are
refused (JWT-P3). The claims are read only after the signature holds, and
`exp`, `nbf`, `iat` (with a bounded leeway), `iss`, `aud` and `sub` are checked
as RFC 7519 §4.1 says (JWT-P5, JWT-P6). The HMAC tag is compared in constant
time (JWT-P7), and base64url is strict, so each token has one spelling
(JWT-P4).

Review found two faults, both fixed with a test that failed before the fix: a
wiped key still computed tags under its zeroed pads, which anyone can reproduce
(JWT-6, Medium), and a `JwtKey` built by hand could pair an RS name with an
HMAC check (JWT-7, Low). Four properties are recorded rather than changed,
JWT-2 to JWT-5, all Low and accepted: the token is processed in variable time,
unregistered members may repeat, `peekKid` is unauthenticated, and what the
wipes cannot reach. Two findings are open, both Low: a caller that keeps its
key or its verifier between tokens cannot free what a public-key verify
allocates (JWT-1), and `verifyOnce`, which exists for the RFC 9964 vectors, can
be called by an application (JWT-14).

## Scope

| File | Functions |
| --- | --- |
| `std/crypto/jwt.ts` | `JwtVerifier` (`verify`, `verifyString`, `checkHeader`, `checkClaims`, `peekKid`), `JwtKey` and its `wipe` and `verifyOnce`, the key constructors `jwtHmacKey`, `jwtRsaKey`, `jwtRsaKeyParts`, `jwtEcKey`, `jwtEd25519Key`, `jwtMlDsa65Key`, `jwtEs256SigningKey`, `jwtEd25519SigningKey`, the signers `jwtSignKid`, `jwtSign`, `jwtSignString`, and everything they reach: `jwtAlgName`, `jwtSignatureSize`, `jwtDecode`, `jwtSextet`, `jwtVerifyPublic`, `jwtPublicKey`, `jwtDerLength`, `jwtDerInteger`, `jwtClamp`, `jwtSlice`, `jwtCopy`, `jwtIsObject`, `jwtKidFits`, `jwtBytesOf` |
| `std/crypto/hmac.ts` | The "A key held keyed" section: `HmacHash`, `HmacKey` (constructor, `size`, `wipe`), `hmacTagSize`, `hmacMidstates`, `hmacMidstates512`, `hmacCopyWords`, `hmacResume256`, `hmacResume512`, `hmacKeyedTag`, `hmacKeyedInto`, `hmacKeyedVerify` |

Out of scope: the rest of `hmac.ts`, `sha256.ts`, `sha512.ts`, `ct.ts` and
`base64url.ts` ([crypto-k1.md](crypto-k1.md)); the signature checks this
module calls, `rsaVerifyPkcs1v15` and `rsaParsePublicKey`
([crypto-rsa.md](crypto-rsa.md)), `p256VerifySha256`, `p256SignSha256` and the
Ed25519 functions ([crypto-ecc.md](crypto-ecc.md)), `p384VerifySha384`
([crypto-p384.md](crypto-p384.md)) and `mldsa65Verify`
([crypto-mldsa.md](https://github.com/amritk/nish/blob/main/docs/security/crypto-mldsa.md)); and fetching or caching a provider's JWK
set, which the caller does. The JSON reader for the header and the claims,
`JwtJson`, is in `jwt.ts` and in scope (JWT-8).

## Threat model

The attacker controls every byte of the token, its length, and the window of
the caller's array it sits in. They may also hold valid tokens from the same
issuer for other audiences, subjects or times, and they know every public
key. They do not hold an HMAC secret or a private key. An attacker with a
quantum computer is covered only as far as the caller's keys allow: a verifier
that still accepts an RS, ES or EdDSA key is as weak as that key, whatever its
other tokens are signed with. A win is any of:

- a token accepted that the key's holder did not sign (forgery), including by
  persuading the verifier to use another algorithm than the key's;
- a token accepted outside its lifetime, for another audience, issuer or
  subject than the verifier requires;
- two readings of one token, where this verifier checks one value of a
  registered claim and the caller reads another;
- a panic, an unbounded loop, or work or memory growing with anything but
  the verifier's fixed limit;
- the secret, or a keyed HMAC state, which forges tags as well as the secret
  does, left readable in memory after the key is wiped.

**Secrets.** An HMAC secret, an ES256 private scalar and an Ed25519 seed are
`Secret<u8[]>` (`nish:secret`). `JwtKey` copies the one it is handed inside
`expose` and holds the copy as a `Secret`; the caller still owns and wipes its
own. An ML-DSA-65 key is a public key, so checking one of its tokens holds no
secret. `HmacKey` keys the inner and outer pads once and holds the four
midstates as one `Secret<u64[]>`. Every intermediate a keyed tag makes (the
copied midstate, the inner digest, the tag before it is written out, the
hashers' blocks and schedules) is wiped before the function returns, and
`JwtKey.wipe()` zeroes the key's copy and its pads (JWT-P8).

EdDSA signing in a `--profile speed` build of 0.20.0 to 0.79.0 gave its key away
to someone who could watch its branches: ECC-17 in
[crypto-ecc.md](crypto-ecc.md), fixed.

## Method

**Specifications.** RFC 7515 §4.1, §5.2, §7.1 and Appendix A; RFC 7519 §4.1,
§7.2; RFC 7518 §3.2 to §3.5 (key sizes, the HS, RS and ES algorithms);
RFC 8037 §2, §3.1 and A.4; RFC 9964 §3 and §5; RFC 8725 §2.1, §2.2, §3.1,
§3.2, §3.9, §3.11.

**Design.** The verifier reads in the order RFC 7515 §5.2 gives, and refuses
at the first step that fails: the window and the size limit, exactly two
dots, the header decoded and checked, the signature decoded and its length
compared with the key's, the signature checked, and only then the claims
decoded and checked. The header's `alg` is compared with `jwtAlgName` of the
key's algorithm; the token never selects a code path.

JSON is read with `JwtJson`, the module's own RFC 8259 reader, one byte at a
time; its keys compare decoded, so an escaped member name is the member it
spells. HMAC goes through `HmacKey`, whose keyed midstates are copied per token
rather than recomputed from the secret, so an HS verify touches the secret's
derived state only through SHA-2's compression and a constant-time compare.

**Tests.** `tests/link/crypto_jwt` (132 checks), and the same checks under
`--number-mode f64` in `tests/link/crypto_jwt_f64`;
`tests/link/crypto_jwt_refusals` (59 checks) is one well-formed token or key
for each refusal; `tests/link/crypto_jwt_reuse` (30 checks) is a verifier used
again after a refusal. `specs/rfc9964-mldsa-jose.md` states RFC 9964's rules
with 13 vectors, checked by the `spec` section. The ML-DSA-65 token was signed
outside Nish, by the `jose` package; the repository holds the token and its
public key and no private key. Each refusal has a check
that the refusal answers its own code; the known-bad tokens were minted with
an independent HMAC implementation under RFC 7515 A.1's key, so they reach
the step under test with a valid MAC. Wycheproof's JSON Web Signature, Key and
Crypto vectors run through `JwtVerifier.verify` in
`tests/link/crypto_jwt_wycheproof`; the counts and the named exceptions are in
[oidc.md](oidc.md#wycheproof).

**Wipes.** `tests/wipes/crypto.js` counts, after `opt -O2`, the volatile
wipes reached from each `HmacKey` and `JwtKey` root. The counts are exact, so
deleting one wipe, or making it an ordinary store, fails the group; wipes
in `hmac.ts`'s keyed section were deleted to show it.

**Fuzzing.** `tests/fuzz/targets/jwt.ts`, from 14 seeds in
`tests/fuzz/corpus/jwt/`, verifies each input twice under one of four keys
(HS256, RS256, EdDSA and ML-DSA-65; no seed is an ML-DSA-65 token)
and several verifier settings, reads its `kid`, and signs the input as
claims, then verifies what it signed. It checks that every answer is a code,
that two verifies agree, and that a token `jwtSign` minted never fails on its
form, header, algorithm or signature. libFuzzer was not available where the
target was written, so it was run under a replay-and-mutate driver linked to
the same `LLVMFuzzerTestOneInput`: one million mutations of the corpus, with
no panic and no disagreement; that run came before the ML-DSA-65 key, which has
had only a replay of the corpus. CI replays the corpus on every PR and runs the
target under libFuzzer weekly.

## Findings

| ID | Severity | Where | Finding | Status |
| --- | --- | --- | --- | --- |
| JWT-1 | Low | `jwtVerifyPublic` | **A caller that keeps its key or its verifier cannot free what a public-key verify allocates.** Only an HS verify is allocation-free past its arena block. An RS, ES, EdDSA or ML-DSA-65 verify copies the signed input and the signature and allocates what the signature check allocates (bignums, points, polynomials). This row used to say that the caller releases it with `using a = arena()` around the request; NL2424 refuses that block around `verify` and `verifyString`. `nish:region` refuses the call when the key, the verifier or the token's bytes come from outside the region (NL2610, NL2615). It accepts a call whose key, verifier and copy of the token are all made inside `regionWith`, in a program built with `--allow-panics`, and freeing that region frees everything: under ML-DSA-65, 32,000 tokens left the process no larger than 2,000 did. Measured on x86-64 Linux, 8,000 refused tokens against 2,000: about 6.5 KB kept a token under ES256, and about 13 KB under EdDSA and under ML-DSA-65 (of which about 8 KB is MLDSA-5 in [crypto-mldsa.md](https://github.com/amritk/nish/blob/main/docs/security/crypto-mldsa.md)), still held when the call has returned. The amount a token is bounded by the verifier's `maxToken` and the key's size; the number of tokens is not. | **Open.** It was accepted on the arena advice, which does not hold. A region for each token bounds the memory, but makes the key and the verifier again every time, and the guide's pattern of one key and one verifier for the whole program cannot use it. An API that takes the caller's scratch in each public-key module would close it. |
| JWT-2 | Low | `JwtVerifier.verify`, `jwtDecode`, `checkHeader`, `checkClaims` | The token is decoded and parsed in variable time: the base64url decoder, the JSON reader and the claim checks branch on its bytes, and the RS, ES, EdDSA and ML-DSA-65 checks run in variable time over the public key and signature. | Accepted: every one of those values is public, sent by the attacker or published by the key's owner. The value derived from a secret, the HMAC tag, is compared with `timingSafeEqualAt` (JWT-P7). |
| JWT-3 | Low | `checkHeader`, `checkClaims` | A header member other than `alg`, `typ`, `kid`, `crit` and `b64`, and a claim other than the seven registered ones, may appear more than once: they are skipped, not refused. A caller that reads its own claims from `claims` with a last-wins parser could read a different value than another reader of the same token would. | Accepted: RFC 7519 §4 lets a parser either refuse duplicates or keep the last, and every member this verifier decides on is refused when repeated, plainly or escaped. The guide tells the caller to read private claims first-wins or refusing duplicates. |
| JWT-4 | Low | `JwtVerifier.peekKid` | `peekKid` reads the header's `kid` before any signature is checked, so its answer is the attacker's. | Accepted: it is documented as choosing the key only. A `kid` naming a key the attacker does not hold fails `verify`; one naming a key of another algorithm fails on `alg` (JWT-P1, JWT-P2). |
| JWT-5 | Low | `JwtKey`, `HmacKey`, `jwtSignKid` | What the wipes cannot reach: the caller's own `Secret` (the key copies it, and the caller wipes theirs); a `JwtKey` or `HmacKey` the program never wipes; the compression functions' working variables in registers and spill slots; and the scalar and nonce arithmetic inside `p256SignSha256` and `ed25519Sign`, which is those modules' and is recorded in [crypto-ecc.md](crypto-ecc.md). A minted token and the HS tag in it are public and are not wiped. | Accepted: recorded rather than claimed. |
| JWT-6 | Medium | `HmacKey.wipe`, `hmacKeyedTag`, `JwtKey.wipe`, `jwtSignKid` | `wipe()` zeroed an `HmacKey`'s pads, but the key went on computing tags: resumed from all-zero chaining values, which anyone can resume from too. A program that wiped an HS key at rotation while a handler still held it accepted any token forged under the zero state, and `jwtSign` minted tokens under it. A wiped ES256 or EdDSA signing key likewise signed with a zeroed scalar or seed. | Fixed: `HmacKey` and `JwtKey` carry `live`, which `wipe()` clears; `hmacKeyedVerify` then answers `false`, `hmacKeyedInto` answers `false` (it panicked until KDF S1), `verify` answers `JWT_ERR_SIGNATURE` and `jwtSignKid` answers `null`. Before the fix "a wiped key refuses a token forged from its zeroed pads" and "a wiped key signs nothing" failed; after it they pass. |
| JWT-7 | Low | `JwtVerifier.verify` | `JwtKey`'s constructor is public, and `verify` chose the HMAC check by whether `hmac` was set, not by `alg`. A key built by hand as `new JwtKey(JWT_ALG_RS256, someHmacKey, …)` therefore accepted an RS256 header over an HMAC tag: the confusion JWT-P2 rules out for keys from the factories. | Fixed: `verify` refuses a key whose `alg` and `hmac` disagree (`JWT_ERR_SIGNATURE`) before any check runs. "a hand-built RS256 key holding an HMAC key refuses an HMAC-signed RS256 token" failed before and passes after. |
| JWT-8 | Low | `JwtVerifier`, `jwtIsObject` | The header and claims were read with `std/json-tokenizer.ts`, which skips string bodies with `nish/bytes`' scan kernels. Those kernels branch on where a byte falls in a block, so the module's IR named `nish_bytes_skip_*`, which BYTES-2 ([crypto-k1.md](crypto-k1.md)) refuses anywhere in `std/crypto`; the claims are not secret, but the rule is checked on the IR, per module, not argued per call. | Fixed: `JwtJson`, a reader in `jwt.ts` that reads a byte at a time, replaces it. It is strict RFC 8259 (no trailing comma, no leading zero, no raw control byte, no lone surrogate, UTF-8 checked to RFC 3629's ranges) and caps nesting at `JWT_MAX_DEPTH`, for signing as for verifying. "std/crypto: no module's IR calls a variable-time scan kernel" failed before and passes after. |
| JWT-9 | None (a change after this audit, recorded) | `std/crypto/jwt.ts` by name: `jwtDecode`, `jwtSlice`, `jwtCopy`, `JwtJson`, the DER reader behind `JwtVerifier.verify` | **Every panic site the prover could not discharge is proven or refused, outside `JwtVerifier`'s constructor** (WP83 S3). `node tests/run.js std-panics` counted 7 array-length, 7 index, 74 overflow and 1 explicit-panic sites in the file; it now counts the constructor's 3 array-length sites and 1 explicit panic. `jwtDecode` answers -1 for a window outside its source and sums its size in `u64`; `jwtSlice` answers `null` for a window outside its array, and `jwtVerifyPublic` then answers `false`; the DER signature's lengths are summed in `i64` and its pad byte read after a length check. `JwtJson` reads a number's magnitude as a `u64`, fails the reader on a step past the `i32` range or a read of an empty depth stack, and every read after a failure answers failure. | **Recorded.** The record does not claim the removed sites were unreachable; it states what the code does now: a window or step outside its array is refused through the verifier's existing error codes instead of stopping the program. Malformed tokens keep their codes: "a short signature is refused" and "b64 is refused" pass as before. `node tests/run.js crypto_jwt` (crypto_jwt and crypto_jwt_f64): 80 passed, 0 failed. |
| JWT-10 | None (a change after this audit, recorded) | `HmacHash`, `new HmacKey`, `hmacKeyedInto`, `hmacKeyedVerify`, `jwtHmacKey`, `jwtSignKid` | **`HmacKey`'s panics are refusals, and its hash is an enum** (KDF S1, #2517). `new HmacKey` took the hash as an `i32` (`HMAC_SHA256`, `HMAC_SHA384`, `HMAC_SHA512`) and panicked on any other number; it now takes `HmacHash`, so a number that names no hash does not compile (`tests/cases/reject_hmac_hash_i32`: "Argument 1 of `new HmacKey`: expected HmacHash, got i32"). `hmacKeyedInto` returned nothing and panicked on a wiped key or a data or output window outside its array; it now answers `false` there and writes nothing, and `jwtSignKid` answers `null` on that answer. `hmacKeyedVerify` answers `false` for a data window outside its array, as it already did for a tag window. | **Recorded.** "HmacKey: hmacKeyedInto answers true for a window that fits", "HmacKey: hmacKeyedInto and hmacKeyedVerify answer false for a window that does not fit, and write nothing" and "HmacKey: hmacKeyedInto answers false once the key is wiped" (`tests/link/crypto_jwt`, and `crypto_jwt_f64` over the same checks) each fail when one of `hmacKeyedInto`'s three guards is removed: without the data-window or the output-window guard the second answers `true` for a window that does not fit, and without the `live` check the third finds a tag written by a wiped key (each guard removed and the run read, KDF S1). `node tests/run.js crypto_jwt`: 121 passed in each. |
| JWT-11 | Low | `JwtVerifier.verifyString`, `JwtVerifier.verify` | A verifier used again holds the claims of the last token it accepted, or none: a refused token leaves no claims (JWT-P6), whichever entry point refused it. | **Fixed.** `verifyString` clears the claims before it reads the token, as `verify` does, both through `clearClaims`, and `verify` clears them again when the claims themselves are refused; the times go back to 0 with their flags. For a token that is too long, one that is not ASCII, one that has no parts, one that has expired and one with a time that is not a number, "and no claims are left" and "nor any time claim" (`tests/link/crypto_jwt_reuse`) check it; the test failed before and passes after. |
| JWT-12 | None (a change after this audit, recorded) | `new JwtVerifier`, `JWT_MAX_SIGNATURE` | **The signature buffer is ML-DSA-65's size for every verifier.** It was 1,024 bytes, an 8192-bit RSA modulus, and is 3,309, so each `JwtVerifier` holds 2,285 bytes more whichever algorithm its keys use. | Accepted: a verifier is made once and checks tokens under any key, so its size cannot follow one key. The bound on the signature's text moved with it, from 1,368 characters to 4,412, and a signature must still be exactly the key's size: "a verifier that checked an ML-DSA-65 token checks another algorithm's", "ML-DSA-65: a signature one byte long is refused". |
| JWT-13 | None (a change after this audit, recorded) | `JwtVerifier.verify`, `jwtVerifyPublic` | **What refusing one forged token costs.** A token with the right `alg` and a signature of the right size is refused only after the whole signature check. For one such token whose payload was changed, Valgrind counts about 2.4 million instructions under ML-DSA-65, 3.7 million under EdDSA and 4.6 million under ES256 (tokens of 4,538, 143 and 202 characters). An ML-DSA-65 token costs its sender more bytes and the verifier fewer instructions than either. | Accepted: a public-key check cannot be skipped before it is made, and ML-DSA-65 does not raise the most a forger can cost. A server that takes tokens from strangers needs a rate limit whatever the algorithm. |
| JWT-14 | Low | `JwtKey.verifyOnce` | **An application can call `verifyOnce`.** It exists so that the vectors of `contracts/rfc9964-mldsa-jose.json` can check a token in one call. It verifies under a new `JwtVerifier` with the default settings, which accept any issuer, subject and `typ`, and answers a code and no claims. `@internal` keeps it out of the documentation, not out of reach: the language has no export that only a test can call. | **Open.** It is narrowed: a key for any other algorithm is refused ("verifyOnce: an Ed25519 key's own token is refused"), a token naming an audience is refused ("ML-DSA-65: verifyOnce names no audience, so it refuses the token's"), and `exp` is required and checked as in `verify`. No check fails when an application calls it. |
| JWT-15 | None (a limit, recorded) | `JWT_MAX_TOKEN` | **The default limit leaves an ML-DSA-65 token less room.** An ML-DSA-65 signature is 4,412 characters of the token, so of the default 8,192 there are 3,780 for the header, the claims and the two dots. A token over the limit is refused before a byte is decoded ("a token over maxToken is refused before decoding"). | Accepted: a caller whose issuer puts more in its claims makes the verifier with a larger limit, up to `JWT_MAX_TOKEN_LIMIT`. |

## Properties verified

| ID | Property | Tests |
| --- | --- | --- |
| JWT-P1 | `alg` must equal the key's algorithm's name exactly; `none`, a lower-case spelling, a missing `alg` and a non-string `alg` are refused (`JWT_ERR_ALG`), even when a valid MAC follows. | "none: an unsigned token is refused", "none: alg none with a valid MAC is refused", "alg is spelled exactly: hs256 is refused", "a header without alg is refused", "an alg that is not a string is refused" |
| JWT-P2 | No algorithm confusion: an RS256 token under an HS256 key, an HS256 token under an RSA key (the RSA key is never used as an HMAC secret), an ES256 token under an EdDSA key, and an RS256 header over an HS256 MAC are refused by `alg` before any signature is computed. | "confusion: an RS256 token under an HS256 key is refused by alg", "confusion: an HS256 token under an RSA key is refused by alg", "confusion: an ES256 token under an EdDSA key is refused by alg", "alg RS256 over an HS256 MAC is refused" |
| JWT-P3 | The header holds `alg` exactly once, including when the second is spelled with a JSON escape, and no `crit` or `b64`; a header that is not one JSON object, or has trailing JSON, is refused (`JWT_ERR_HEADER`). | "alg twice is refused, even agreeing", "alg twice, the second none, is refused", "alg twice, the second spelled with an escape, is refused", "crit is refused", "b64 is refused", "a typ that is not a string is refused", "a header that is an array is refused", "a header with trailing JSON is refused" |
| JWT-P4 | One spelling per token: exactly three parts, strict base64url (no padding, no `+`, no byte outside ASCII, no stray bits), a signature of exactly the key's size, a size cap applied before decoding, and only the given window read. | "two parts are refused", "four parts are refused", "a + in the header is refused", "a character outside ASCII is refused", "padding is refused", "a stray bit in the signature's last character is refused", "an empty header is refused", "a short signature is refused", "an empty signature is refused", "a token over maxToken is refused before decoding", "a window outside its array is refused", "verify reads only its window" |
| JWT-P5 | The time claims: each registered claim at most once (an escaped duplicate too), the times integers, `exp` required by default, `nbf` and `iat` checked, leeway applied at its boundary, a negative leeway read as 0 and a huge one clamped so `now - leeway` cannot overflow. | "claims: every registered claim checked and passed", "claims: nbf and iat are read", "claims: expired", "claims: not yet valid", "claims: issued in the future", "claims: no exp", "claims: exp twice", "claims: exp twice, the second spelled with an escape", "claims: exp as a string", "claims: exp with a fraction", "claims: no exp, with requireExp cleared", "leeway 0: one second before exp", "leeway 0: at exp", "leeway 30: 29 seconds after exp", "leeway 30: 30 seconds after exp", "leeway 1000: nbf 1000 seconds ahead", "leeway 1000: nbf 1001 seconds ahead", "a negative leeway is read as 0", "a huge leeway is held, and now - leeway cannot overflow", "RFC 7515 A.1: after exp it has expired" |
| JWT-P6 | `iss`, `aud`, `sub` and `typ`: each compared exactly when the verifier names one; `aud` one string or an array of strings; a token with `aud` refused by a verifier that names no audience (RFC 7519 §4.1.3); a payload that is not one JSON object refused; and a refused token leaves no claims. | "claims: the wrong issuer", "claims: no issuer when one is required", "claims: aud as one string", "claims: the wrong audience", "claims: no audience when one is required", "claims: an aud the verifier names none for (RFC 7519 4.1.3)", "claims: an aud array holding a number", "claims: the wrong subject", "claims: a payload that is an array", "claims: a payload that is not JSON", "claims: a refused token leaves claimsLen 0", the 30 checks of `tests/link/crypto_jwt_reuse`, "typ: the required typ", "typ: no typ when one is required" |
| JWT-P7 | Signatures: the RFC vectors verify, a flipped byte fails under every algorithm, the HMAC tag from `HmacKey`'s copied midstates equals `hmacSha256`/`384`/`512`'s at every block boundary, and `hmacKeyedVerify` compares in constant time and refuses a tag window that does not fit. | "RFC 7515 A.1: HS256 verifies", "RFC 7515 A.2: RS256 verifies", "RFC 7515 A.3: ES256 verifies", "RFC 8037 A.4: a flipped signature byte fails", "RFC 7515 A.2: a flipped signature byte fails", "RFC 7515 A.3: a flipped signature byte fails", "RFC 7515 A.1: a flipped signature byte fails", "RFC 7515 A.1: a flipped payload byte fails", "HmacKey: the keyed tag is hmacSha256/384/512's, at every block boundary", "HmacKey: hmacKeyedVerify accepts the tag it made", "HmacKey: hmacKeyedVerify refuses a flipped bit and a tag window that does not fit", "one verifier answers the same over 200 tokens" |
| JWT-P9 | The JSON reader is strict and bounded: invalid UTF-8, a lone surrogate escape, a raw control byte, a trailing comma, a leading zero, a truncated literal, nesting past `JWT_MAX_DEPTH`, an `exp` past the i64 range and an `exp` with an exponent are refused (`JWT_ERR_CLAIMS`); nesting at the cap, surrogate pairs, `\/` and the literals are read, and a `sub` spelled with escapes compares decoded. The module's IR names no variable-time scan kernel. | "json: an overlong UTF-8 form in a string", "json: a lone surrogate escape", "json: a raw control byte in a string", "json: a trailing comma", "json: a number with a leading zero", "json: a truncated literal", "json: nesting one past JWT_MAX_DEPTH", "json: nesting at JWT_MAX_DEPTH", "json: an exp past the i64 range", "json: an exp with an exponent", "json: escapes, a surrogate pair and literals; sub compared decoded", "std/crypto: no module's IR calls a variable-time scan kernel" |
| JWT-P8 | Keys: an HMAC secret shorter than its hash (RFC 7518 §3.2) and an RSA modulus below 2048 bits (§3.3) are refused, as are a key for the wrong family and malformed key bytes; a verify-only key and an RS key cannot sign; the signer refuses claims that are not one object, `jwtSignString` claims outside ASCII and a `kid` needing an escape; and a wiped key, HS, ES256 or EdDSA, signs and verifies nothing. The wipes survive `opt -O2`. | "jwtHmacKey: a key shorter than the hash is refused (RFC 7518 3.2)", "jwtHmacKey: an alg that is not HS is refused", "jwtRsaKeyParts: an alg that is not RS is refused", "jwtRsaKeyParts: a 1024-bit modulus is refused (RFC 7518 3.3)", "jwtRsaKey: DER that does not parse is refused", "jwtEcKey: a P-256 point under ES384 is refused", "jwtEd25519Key: 31 bytes are refused", "jwtSign: an RS key cannot sign", "jwtSign: a verify-only EdDSA key cannot sign", "jwtSign: claims that are not one object are refused", "jwtSignKid: a kid needing an escape is refused", "jwtSignString: claims outside ASCII are refused", "a wiped key verifies nothing", "a wiped key refuses a token forged from its zeroed pads", "a wiped key signs nothing", "a wiped EdDSA key signs nothing", "a wiped EdDSA key verifies nothing", "a wiped ES256 key signs nothing", "crypto_jwt: the wipes survive opt -O2 (HmacKey's keyed pads, midstate copy, inner digest, tag and hashers; JwtKey's private copy)" |
| JWT-P10 | ML-DSA-65 (RFC 9964): a token another implementation signed verifies, over the empty context; a key is exactly 1,952 bytes and a signature exactly 3,309; `alg` names `ML-DSA-65` and neither other parameter set; the key takes no other algorithm's token and no other algorithm's key takes its token; and the key signs nothing. | "ML-DSA-65: a JWT signed by jose verifies, its claims checked", "ML-DSA-65: exp is read", "ML-DSA-65: at exp it has expired", "ML-DSA-65: the key signs nothing", "a wiped ML-DSA-65 key verifies nothing", "jwtMlDsa65Key: one byte short and one byte long are refused", "ML-DSA-65: the token verifies", "ML-DSA-65: a changed signature is refused", "ML-DSA-65: a signature one byte short is refused", "ML-DSA-65: a signature one byte long is refused", "ML-DSA-65: another payload under the same signature is refused", "ML-DSA-65: alg ML-DSA-44 is refused", "ML-DSA-65: alg ML-DSA-87 is refused", "ML-DSA-65: its token under an Ed25519 key is refused", "ML-DSA-65: its token under an HS256 key is refused", "ML-DSA-65: an EdDSA token under its key is refused", "jwtMlDsa65Key: the key less its last byte is refused", "jwtMlDsa65Key: the key and one more byte is refused", and the 13 vectors of `specs/rfc9964-mldsa-jose.md` |

## Tests

- `tests/link/crypto_jwt`, `tests/link/crypto_jwt_f64` and
  `tests/link/crypto_jwt_refusals`: the checks named above, plus "jwtAlgName
  names RFC 7518's algorithms", "jwtAlgName names RFC 9964's ML-DSA-65", "jwtHmacKey
  takes RFC 7515 A.1's 64-byte key", "the RFC 7515 A.2, A.3 and RFC 8037 A.2
  keys load", "RFC 7515 A.1: exp is read", "RFC 7515 A.1: the claims are left
  in the buffer", "jwtSignString: HS256", "jwtSignKid: HS256 with a kid",
  "peekKid reads the kid", "peekKid: no kid answers -1", "jwtSignString:
  HS384", "jwtSignString: HS512", "HS512 verifies its own token",
  "jwtSignString: EdDSA under RFC 8037 A.1's key", "EdDSA: the verify-only key
  takes the signed token" and "ES256: RFC 7515 A.3's key signs, and its
  public key verifies".
- `node tests/run.js spec`: `contracts/rfc9964-mldsa-jose.json` against
  `std/crypto/jwt.ts`.
- `tests/link/crypto_jwt_wycheproof` and `tests/link/crypto_jwt_wycheproof_f64`:
  Wycheproof's JWS cases ([oidc.md](oidc.md#wycheproof)).
- `tests/wipes/crypto.js`: "crypto_jwt: the wipes survive opt -O2 (HmacKey's
  keyed pads, midstate copy, inner digest, tag and hashers; JwtKey's private
  copy)".
- `tests/run.js`: "std/crypto: no module's IR calls a variable-time scan
  kernel" (BYTES-2) compiles `jwt.ts` with the rest of `std/crypto`.
- `tests/fuzz/targets/jwt.ts`, corpus `tests/fuzz/corpus/jwt/`.
