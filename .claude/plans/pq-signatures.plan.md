---
name: Post-quantum signatures — verify ML-DSA-65 in std/crypto, certificate chains and JWTs
priority: 390
overview: Add ML-DSA-65 (FIPS 204) signature verification to std/crypto, then accept it in X.509 chains (RFC 9881) and in JWTs (RFC 9964). Verify only, one parameter set, no signing, and no ML-DSA key for a TLS server. The design is docs/wp-pq-signatures.md, whose stages M1 to M3 these are.
spec: docs/wp-pq-signatures.md
issue: 3896
stages:
  - id: pqsig-m1-mldsa
    title: PQ signatures M1 — ML-DSA-65 verify in std/crypto/mldsa
    goal: nish/crypto/mldsa answers whether an ML-DSA-65 signature is valid, agrees with every NIST ACVP and Wycheproof verify vector it can reach, and never panics on any input.
    verification: node tests/run.js spec && node tests/run.js crypto_mldsa && node tests/run.js crypto-bench && node tests/run.js crypto_sha3 && node tests/run.js performance && WASI_SYSROOT=/usr node tests/run.js wasi && node scripts/security-scope.mjs && node scripts/gen-reference.mjs --check && node examples/break-web/build.mjs --check && node bench/run.mjs --instructions --check && node docs/check-links.mjs && npm run check && npm run lint && npm run lint:dead && node tests/self/goldens.js && node tests/nish-cmp.js --no-sidecars
    issue: 3897
    todos:
      - id: pqsig-m1-spec
        content: Write specs/fips204-mldsa.md with an independent reference implementation beside it, and generate contracts/fips204-mldsa.json and test/spec/fips204-mldsa.ts before any module code; done when spec check --run-sources passes — see PQ signatures M1
        status: pending
      - id: pqsig-m1-module
        content: Write std/crypto/mldsa.ts, verify only, with the two size constants and mldsa65Verify, and add it to src/checker/std-modules.ts and std/README.md; done when a --deny-panics caller compiles with no NL9007 and spec mutate leaves no survivor without a reason — see PQ signatures M1
        status: pending
      - id: pqsig-m1-vectors
        content: Add tests/link/crypto_mldsa with ACVP sigVer group 3 and all 210 Wycheproof mldsa_65_verify cases, plus the _f64 and _proven programs and a mutate.py that shows each refusal has a case that fails without it; done when node tests/run.js crypto_mldsa passes and mutate.py reports no survivor — see PQ signatures M1
        status: pending
      - id: pqsig-m1-record
        content: Write docs/security/crypto-mldsa.md and its index row, which name each refusal with its case and give the cost of one verify; done when scripts/security-scope.mjs passes — see PQ signatures M1
        status: pending
      - id: pqsig-m1-bench
        content: Add a bench/crypto family for ML-DSA-65 verify (family.json, README.md, main.ts, expected.txt written by --validate --write-expected, and each twin or the reason it has none), its row to bench/instructions.json and its name to CRYPTO_COUNTED in bench/run.mjs; done when the row is recorded and --instructions --check reports no other row the stage moved — see PQ signatures M1
        status: pending
      - id: pqsig-m1-docs
        content: Add the module to docs/guide/using-nish/standard-library.md with a runnable example, regenerate docs/reference and scalar.config.json, regenerate the checked goldens, and declare each new program in tests/nish-cmp.js; done when gen-reference --check, the goldens check and nish-cmp pass — see PQ signatures M1
        status: pending
  - id: pqsig-m2-x509
    title: PQ signatures M2 — ML-DSA-65 certificate chains in x509 and pki
    goal: pkiVerifyServer accepts a chain signed with ML-DSA-65 as RFC 9881 defines it, and refuses one whose signature, algorithm identifier, key length or key usage breaks that RFC.
    verification: node tests/run.js spec && node tests/run.js crypto_x509 && node tests/run.js crypto_pki && node tests/run.js net_tls_client_tcp && WASI_SYSROOT=/usr node tests/run.js wasi && node scripts/security-scope.mjs && node scripts/gen-reference.mjs --check && node examples/break-web/build.mjs --check && node bench/run.mjs --instructions --check && node docs/check-links.mjs && npm run check && npm run lint && npm run lint:dead && node tests/self/goldens.js && node tests/nish-cmp.js --no-sidecars
    issue: 3898
    todos:
      - id: pqsig-m2-spec
        content: Write specs/rfc9881-mldsa-x509.md over the two new exports of nish/crypto/x509, and generate its contract and test/spec pin before the module code; done when spec check --run-sources passes — see PQ signatures M2
        status: pending
      - id: pqsig-m2-parse
        content: Add X509_SIG_ML_DSA_65, X509_KEY_ML_DSA_65, x509VerifyMlDsa65 and x509MlDsaKeyUsageSound to std/crypto/x509.ts; done when node tests/run.js spec passes and spec mutate leaves no survivor without a reason — see PQ signatures M2
        status: pending
      - id: pqsig-m2-pki
        content: Add the ML-DSA-65 branch to pkiSignatureCode, the leaf key and its length to pkiSubscriberKeyCode, and the key usage check on the leaf and each intermediate in std/crypto/pki.ts; done when node tests/run.js crypto_pki passes — see PQ signatures M2
        status: pending
      - id: pqsig-m2-fixtures
        content: Add ML-DSA-65 chains made by an outside signer to tests/link/crypto_pki, one valid and one per refusal; done when each refusal has been run once with its check removed and failed — see PQ signatures M2
        status: pending
      - id: pqsig-m2-tls
        content: Add to tests/link/net_tls_client_tcp a P-256 leaf under an ML-DSA-65 issuer that tlsClientChain accepts and an ML-DSA-65 leaf that no offered scheme verifies; done when node tests/run.js net_tls_client_tcp passes — see PQ signatures M2
        status: pending
      - id: pqsig-m2-limbo
        content: Run rfc9881::ml-dsa-65 in tests/link/crypto_pki_limbo and keep the five other has-mldsa cases out under a reason that names their parameter set; done when node tests/run.js crypto_pki_limbo passes with 673 cases — see PQ signatures M2
        status: pending
      - id: pqsig-m2-record
        content: Update docs/security/crypto-x509.md, crypto-pki.md, tls.md and their index rows, with the measured cost of the largest chain that spends PKI_MAX_SIGNATURES on ML-DSA-65, the same through a TLS client, and the code size a TLS client gains; done when the figures are in crypto-pki.md and security-scope passes — see PQ signatures M2
        status: pending
      - id: pqsig-m2-docs
        content: Update docs/guide/using-nish/tls-certificates.md (the certificate key list, which issuers a TLS client now accepts, and that a TLS connection is still not protected from a quantum attacker, whatever signs its chain, because its leaf key is P-256, P-384 or RSA) and the x509 and pki rows of standard-library.md and std/README.md, and regenerate the reference, the checked goldens and the nish-cmp entries the edit moves; done when gen-reference --check, the goldens check and nish-cmp pass — see PQ signatures M2
        status: pending
  - id: pqsig-m3-jwt
    title: PQ signatures M3 — verify ML-DSA-65 JWTs
    goal: JwtVerifier accepts a JWT signed with alg ML-DSA-65 as RFC 9964 defines it, under a key made from the raw 1,952-byte public key, and refuses every other pairing of key and algorithm.
    verification: node tests/run.js spec && node tests/run.js crypto_jwt && node tests/run.js oidc && WASI_SYSROOT=/usr node tests/run.js wasi && node scripts/security-scope.mjs && node scripts/gen-reference.mjs --check && node examples/break-web/build.mjs --check && node bench/run.mjs --instructions --check && node docs/check-links.mjs && npm run check && npm run lint && npm run lint:dead && node tests/self/goldens.js && node tests/nish-cmp.js --no-sidecars
    issue: 3899
    todos:
      - id: pqsig-m3-spec
        content: Write specs/rfc9964-mldsa-jose.md over jwtMlDsa65Key read back through an internal method of JwtKey, and generate its contract and test/spec pin before the module code; done when spec check --run-sources passes — see PQ signatures M3
        status: pending
      - id: pqsig-m3-verify
        content: Add JWT_ALG_ML_DSA_65, its jwtAlgName and jwtSignatureSize answers, jwtMlDsa65Key, the verify branch and the internal method JwtKey.verifyOnce to std/crypto/jwt.ts, and raise JWT_MAX_SIGNATURE to 3309 with the text limit derived from it; done when node tests/run.js spec passes and spec mutate leaves no survivor without a reason — see PQ signatures M3
        status: pending
      - id: pqsig-m3-tests
        content: Add to tests/link/crypto_jwt a JWT from an outside signer that verifies and to crypto_jwt_refusals one case per refusal; done when each refusal has been run once with its check removed and failed — see PQ signatures M3
        status: pending
      - id: pqsig-m3-record
        content: Update docs/security/crypto-jwt.md and its index row, with the larger signature buffer, the cost of refusing one forged token, the open limit that an application can still call verifyOnce, and what the default token limit leaves for the claims; done when security-scope passes — see PQ signatures M3
        status: pending
      - id: pqsig-m3-docs
        content: Add ML-DSA-65 to the algorithm and key tables of docs/guide/using-nish/auth.md, the jwt entries of standard-library.md and std/README.md and the header of jwt.ts, and regenerate the reference, the checked goldens and the nish-cmp entries the edit moves; done when gen-reference --check, the goldens check and nish-cmp pass — see PQ signatures M3
        status: pending
---

# Post-quantum signatures: verify ML-DSA-65

## Context

`std` protects a TLS connection's key exchange against a quantum computer (ML-KEM-768, [`post-quantum.plan.md`](post-quantum.plan.md)), but every signature it verifies is RSA, ECDSA or Ed25519, and a quantum computer breaks all three. [`docs/wp-pq-signatures.md`](../../docs/wp-pq-signatures.md) weighed the replacements and recommends ML-DSA-65, verify first.

The owner chose on 2026-12-23 to file the note's three verify stages. Signing (the note's M4) and TLS (M5) are not part of this plan, so after it `std` can check an ML-DSA-65 signature and still cannot make one.

## Approach

M1 adds the primitive. M2 and M3 each use it in one consumer, need only M1, and can run side by side. Each stage is one PR.

- **One parameter set.** ML-DSA-65 only. ML-DSA-44 and ML-DSA-87 stay unknown algorithms and are refused.
- **Spec first.** [`contracts/README.md`](../../contracts/README.md) asks for a contract before a `std/` file may cite an RFC. FIPS 204, RFC 9881 and RFC 9964 each get their `specs/`, `contracts/` and `test/spec/` files in the stage that implements them. No new line goes into the pre-rule part of [`scripts/rfc-unspecified.txt`](../../scripts/rfc-unspecified.txt).
- **What a spec stage installs and commits.** Each RFC is a cited source, listed in the spec's `normative:` and the contract's `sources`, not its main source (`vector-main-RFC…`), so the stage answers for the sentences its spec writes and not for every MUST in the RFC. The stage installs kramdown-rfc and xml2rfc at the versions `scripts/build-spec.sh` pins, runs it once with `--fetch`, and commits the new `.refcache/` entries, the RFC's text in `rfcs/` and its line under "IETF RFCs" in [`THIRD_PARTY_NOTICES.md`](../../THIRD_PARTY_NOTICES.md).
- **When mutation runs.** `vector spec mutate --base <a ref without the module's lines>` changes the module's own lines, so it runs after the module is written. A survivor that no contract case can reach goes in `contracts/<name>.survivors.json` with its reason.
- **What a contract can call.** A contract calls only exports of the module it names, and it builds a class argument only through a maker that same module exports (`/* make … */`, `/* project … */` in vector 0.8.1's `docs/guide/guides/writing-a-spec.md`). `X509Certificate` has fields and no methods, so M2 adds the two exports its contract needs. A `JwtKey` is opaque, and a contract can project a class through a method (`specs/rfc9636-tzif.md` does), so M3 adds an `@internal` method and no export. Each section names them.
- **Untrusted input.** Every byte these functions read is an attacker's. A wrong length, a malformed hint or an out-of-range coefficient answers `false`, never a panic.
- **Accepting is not protection.** A client that also trusts one RSA or ECDSA root can still be shown a chain forged under that root, whatever ML-DSA chains it accepts. So M2 protects the chain only when every root the caller trusts, and every CA under them, signs with ML-DSA. **Even then it does not protect a TLS connection:** the TLS client accepts only P-256, P-384 and RSA leaf keys, so whoever breaks the leaf's key can present the real chain and sign the handshake as the server. That lasts until the note's M5. A JWT key names its one algorithm, so M3 protects a caller whose issuer's keys are all ML-DSA. The guide and the records say all of this, the TLS limit first, and none of them calls Nish's TLS quantum-safe.
- **No secrets.** A verifier holds none, so no stage needs `Secret`, `wipe` or a `ct_asm_*` case. Each security record says so. The outside signers' private keys are thrown away, and no fixture commits one.

## Files more than one stage touches

**Shared (append-only):** `tests/nish-cmp/**` (each stage declares in a new file of its own) · `tests/suite/**` · `scripts/split-suite.mjs` (a new top-level block of `tests/suite/` is named in its `AREAS`) · `docs/security/README.md` · `std/README.md` · `docs/guide/using-nish/standard-library.md` · `bench/instructions.json` · `bench/instructions-exempt.txt` · `THIRD_PARTY_NOTICES.md` · `.refcache/**` · `rfcs/**` · `scripts/rfc-unspecified.txt` · `scripts/old-idioms.txt` · `scripts/no-regress.mjs` · `tests/std-panics.json` · `tests/speed-link.txt` · `tests/runner-costs.json` · `tests/shard-costs.json` · `docs/wp48-layout-survey.txt` · `docs/wp68-shared-libraries.md` · `docs/wp95-adoption.md`

A stage adds its own entries to these. It also edits the entries that already belong to a module it owns, and no others: M2 the `x509` and `pki` rows and line pins, M3 the `jwt` ones. A conflict in a generated file is settled by regenerating it.

## PQ signatures M1 — ML-DSA-65 verify in std/crypto/mldsa

**Owns:** `std/crypto/mldsa.ts` · `std/crypto/sha3.ts` · `specs/fips204-mldsa.*` · `contracts/fips204-mldsa*` · `test/spec/fips204-mldsa.ts` · `tests/link/crypto_mldsa/**` · `tests/link/crypto_mldsa_f64/**` · `tests/link/crypto_mldsa_proven/**` · `tests/link/crypto_sha3/**` · `tests/link/crypto_sha3_f64/**` · `tests/link/crypto_sha3_proven/**` · `docs/security/crypto-mldsa.md` · `docs/security/crypto-sha3.md` · `bench/crypto/mldsa/**` · `bench/crypto/README.md` · `bench/run.mjs` · `src/checker/std-modules.ts`

A new module, `std/crypto/mldsa.ts`, with these exports and no others:

```ts
export const MLDSA65_PUBLIC_KEY_SIZE: i32 = 1952
export const MLDSA65_SIGNATURE_SIZE: i32 = 3309
/** Pure ML-DSA-65 verify (FIPS 204 Algorithm 3) under context `ctx`, at most 255 bytes. */
export const mldsa65Verify = (pub: u8[], msg: u8[], ctx: u8[], sig: u8[]): boolean
```

**What it does.** FIPS 204 Algorithms 3 and 8 for the ML-DSA-65 parameters: a 6 × 5 matrix, q = 8,380,417, γ1 = 2^19, γ2 = (q − 1)/32, τ = 49, β = 196, ω = 55. HashML-DSA and the external-μ interface are out of scope.

- `false` for a key that is not 1,952 bytes, a signature that is not 3,309 bytes, or a context over 255 bytes.
- `HintBitUnpack` refuses a limit that goes backwards or passes ω, positions that are not strictly increasing within a polynomial, and non-zero padding. It checks each limit before it indexes with it: Wycheproof has limits of 62 and 255, which overread the buffer in an implementation that checks late.
- `false` when any coefficient of z is at or above γ1 − β.
- The message is absorbed after the bytes 0, |ctx| and ctx without copying it.

**Reuse.** `Shake128` and `Shake256` from [`std/crypto/sha3.ts`](../../std/crypto/sha3.ts), with `absorb` and `squeezeInto`. ExpandA squeezes one 168-byte block at a time into a scratch array. If M1 needs an addition to `sha3.ts`, it owns only that addition. ML-KEM's transform is a 7-layer one modulo 3,329, so ML-DSA's 8-layer one modulo 8,380,417 is its own code.

**Arithmetic.** Coefficients stay below 2^23, so a product of two fits `i64` with no wrap. A reduction that wraps by design uses `wrappingMul` from `nish:unsafe`. Every index has a bound `src/analysis/bounds.ts` proves.

**Spec.** `specs/fips204-mldsa.md`. The reference that `spec check --run-sources` runs is written apart from the module, as [`specs/fips203-mlkem.kat.py`](../../specs/fips203-mlkem.kat.py) is for ML-KEM.

**Vectors.**

- NIST ACVP `ML-DSA-sigVer-FIPS204`, group 3 (ML-DSA-65, external, pure): 15 cases. The file's other ML-DSA-65 groups test pre-hash or internal interfaces the module does not export. The test's header says so.
- Wycheproof `testvectors_v1/mldsa_65_verify_test.json`: all 210 cases, among them 9 with a malformed hint encoding, 52 with z out of range, 5 with a context over 255 bytes. Two valid cases have a context that is not empty, of 7 and 255 bytes.

Both files' notices go in [`THIRD_PARTY_NOTICES.md`](../../THIRD_PARTY_NOTICES.md) if they are not there yet.

**What moves.** The module is listed in [`src/checker/std-modules.ts`](../../src/checker/std-modules.ts), whose own golden moves, and in [`std/README.md`](../../std/README.md). `tests/link/crypto_mldsa`, `crypto_mldsa_f64` and `crypto_mldsa_proven` are new programs, so each needs its `DECLARED` entry in a file of its own under [`tests/nish-cmp/`](../../tests/nish-cmp/README.md), and the module needs its checked golden. The bench is a new family directory under `bench/crypto` with one kernel, `mldsa65-verify`, laid out as [`bench/crypto/README.md`](../../bench/crypto/README.md) asks and as [`bench/crypto/kem`](../../bench/crypto/kem) is. At least one twin that is not Nish must agree with its checksums, and a twin that has no ML-DSA gives its reason in `family.json`. `CRYPTO_COUNTED` names it `crypto-mldsa65-verify`. Its row in [`bench/instructions.json`](../../bench/instructions.json) also changes the program count in the header of [`bench/run.mjs`](../../bench/run.mjs).

**Record.** `docs/security/crypto-mldsa.md` names each refusal with the case that fails without it, and says that verify handles no secret. It gives the instruction count of one verify, which M2 uses for its budget.

## PQ signatures M2 — ML-DSA-65 certificate chains in x509 and pki

**Owns:** `std/crypto/x509.ts` · `std/crypto/pki.ts` · `specs/rfc9881-mldsa-x509.*` · `contracts/rfc9881-mldsa-x509*` · `test/spec/rfc9881-mldsa-x509.ts` · `tests/link/crypto_pki/**` · `tests/link/crypto_pki_f64/**` · `tests/link/crypto_pki_limbo/**` · `tests/link/crypto_pki_malformed/**` · `tests/link/crypto_pki_dns_constraint/**` · `tests/link/crypto_x509/**` · `tests/link/crypto_x509_f64/**` · `tests/link/crypto_x509_malformed/**` · `tests/link/net_tls_client_tcp/**` · `docs/security/crypto-x509.md` · `docs/security/crypto-pki.md` · `docs/security/tls.md` · `docs/guide/using-nish/tls-certificates.md`

**Merge order:** after M1, and after any other run that holds `x509.ts` or `pki.ts` in an unmerged stage.

Needs M1. The profile is RFC 9881, the algorithm identifiers for ML-DSA in X.509 certificates.

**In [`std/crypto/x509.ts`](../../std/crypto/x509.ts), which holds everything that is RFC 9881's:**

- `X509_SIG_ML_DSA_65` = 9 and `X509_KEY_ML_DSA_65` = 5, both for OID 2.16.840.1.101.3.4.3.18. The new branches go beside the Ed25519 ones in `x509SignatureAlgorithm` and `x509KeyType`. Parameters must be absent: an explicit NULL is not this algorithm. The key is the BIT STRING's 1,952 raw bytes.
- `x509VerifyMlDsa65(cert, issuer): boolean`, the counterpart of `x509VerifySignature`: whether `cert`'s signature over its TBS bytes verifies under `issuer`'s ML-DSA-65 key with an empty context. `false` for any other algorithm or key.
- `x509MlDsaKeyUsageSound(cert): boolean`, RFC 9881 §5: when an ML-DSA key's certificate has a keyUsage, it has at least one of digitalSignature, nonRepudiation, keyCertSign and cRLSign, and none of keyEncipherment, dataEncipherment, keyAgreement, encipherOnly and decipherOnly. `true` for any other key and for an absent keyUsage.

HashML-DSA and the other parameter sets stay `X509_SIG_UNKNOWN`.

**The contract** (`specs/rfc9881-mldsa-x509.md`) reaches both functions, because `x509ParseCertificate` is in the same module:

```ts
export const x509VerifyMlDsa65 = (cert: X509Certificate /* make x509ParseCertificate(der: u8[]) */, issuer: X509Certificate /* make x509ParseCertificate(issuerDer: u8[]) */): boolean
export const x509MlDsaKeyUsageSound = (cert: X509Certificate /* make x509ParseCertificate(der: u8[]) */): boolean
```

A contract for `nish/crypto/pki` could not build a certificate, since that module does not export the parser. That is why the rules live in `x509.ts`. `pki.ts` calls the two functions and does not implement the RFC itself; if a comment there names RFC 9881, `scripts/rfc-unspecified.txt` gets a `cites:` line. RFC 9881 Appendix C.3 has a self-signed ML-DSA-65 certificate to use as the known answer. The RFC prints it only as PEM, and a vector 0.8.1 literal is a string or hex, so it cannot be a `cite` source: the spec's own section holds the DER in hex, and the vector's source is a `command` that runs M1's separate reference over it.

**In [`std/crypto/pki.ts`](../../std/crypto/pki.ts):**

- `pkiSignatureCode` gains an ML-DSA branch shaped like its Ed25519 one: `PKI_ERR_UNSUPPORTED_ALGORITHM` when the issuer's key is another kind, then `PKI_OK` or `PKI_ERR_BAD_SIGNATURE`.
- An ML-DSA certificate whose key usage is unsound is refused with `PKI_ERR_KEY_USAGE`, at the leaf and at each intermediate. A root's keyUsage is not read today, and that stays: a root is trusted because the caller put it in the store. RFC 9881 §5 covers a root's certificate too, so `crypto-pki.md` lists this under "Choices left to the implementer".
- `pkiSubscriberKeyCode` accepts an ML-DSA-65 leaf key, as the design note recommends and as it does for Ed25519. The TLS client still refuses such a leaf in [`std/net/tls/verify.ts`](../../std/net/tls/verify.ts). The parser stores the key at whatever length it has and nothing verifies a signature under a leaf's key here, so this function also requires 1,952 bytes, and answers `PKI_ERR_BAD_SIGNATURE` for any other length, as it does for an RSA key that does not parse.
- `PKI_MAX_SIGNATURES` (64) stays. Every verify hashes the whole signed part of the certificate, and one certificate may fill most of the 1 MiB chain, so a chain can make 64 verifies hash tens of megabytes with SHAKE256. The stage measures the worst chain the limits allow, not a small one: 64 issuers of the same name, and a leaf that fills the bytes left under `PKI_MAX_CHAIN_BYTES`. It runs the same shape under each algorithm accepted today, in the same run, and records time and peak memory. If ML-DSA-65 costs more than twice the slowest of them in either, the stage stops and asks the owner before it merges.

**What changes for TLS.** `tlsClientChain` calls `pkiVerifyServer`, so this stage changes TLS connections even though the client refuses an ML-DSA leaf:

- A TLS client now accepts a P-256, P-384 or RSA leaf whose intermediate, or whose root in the trust store, signs with ML-DSA-65.
- Any server can make a client run ML-DSA verifies. `pkiExtend` searches from the leaf up, so it checks signatures under the server's own certificates before it reaches a root. `PKI_MAX_SIGNATURES` caps the count, and `TLS_MAX_HANDSHAKE_MESSAGE` (65,536 bytes) caps the bytes. The stage measures the worst chain that fits in one such message as well.
- `docs/security/tls.md` and the guide say both. `tests/link/net_tls_client_tcp` gets two cases: `tlsClientChain` accepts a P-256 leaf under an ML-DSA-65 issuer, and `tlsVerifyCertificateVerify` answers `false` for an ML-DSA-65 leaf under every scheme the client offers.

**Tests.**

- x509-limbo has six ML-DSA cases and only `rfc9881::ml-dsa-65` is ML-DSA-65, so one joins the 672 run today. The other five use ML-DSA-44 or ML-DSA-87. `generate.mjs` keeps leaving them out, under a reason that names the parameter set, and `docs/security/crypto-pki.md` says the same.
- Limbo's failing ML-DSA cases are all ML-DSA-44, so the stage makes its own for ML-DSA-65: a bad signature, a NULL parameter, a leaf key one byte short, an intermediate's key one byte short, an ML-DSA-65 signature under another kind of issuer key, and an ECDSA signature under an ML-DSA-65 issuer key.
- The key usage cases need the bit the old checks ask for as well as the forbidden one, or an older check refuses them first: a leaf with digitalSignature and keyEncipherment, a leaf with digitalSignature and keyAgreement, and an intermediate with keyCertSign and keyEncipherment.
- The chains come from an outside signer that has ML-DSA (OpenSSL 3.5 or later is one), never from this repository's code. The commands that made them go in the fixture file's header. CI reads the committed bytes and needs no signer.

**What moves.** Line pins on `x509.ts` and `pki.ts` in tests and docs, the checked goldens, the `crypto-x509-parse` row of `bench/instructions.json` (a rise is recorded with `--update --raise crypto-x509-parse --why`, after a run on the base commit in the same container shows the rise is the stage's), and `docs/site/break/` if its game reaches either file. Every TLS client links `pki`, so the stage measures how much larger a client binary gets and records it.

## PQ signatures M3 — verify ML-DSA-65 JWTs

**Owns:** `std/crypto/jwt.ts` · `specs/rfc9964-mldsa-jose.*` · `contracts/rfc9964-mldsa-jose*` · `test/spec/rfc9964-mldsa-jose.ts` · `tests/link/crypto_jwt/**` · `tests/link/crypto_jwt_f64/**` · `tests/link/crypto_jwt_refusals/**` · `tests/link/crypto_jwt_reuse/**` · `tests/fuzz/targets/jwt.ts` · `docs/security/crypto-jwt.md` · `docs/guide/using-nish/auth.md`

**Merge order:** after M1, and after any other run that holds `jwt.ts` in an unmerged stage. It does not wait for M2.

Needs M1. The profile is RFC 9964, "ML-DSA for JOSE and COSE".

**In [`std/crypto/jwt.ts`](../../std/crypto/jwt.ts):**

- `JWT_ALG_ML_DSA_65` = 10. `jwtAlgName` answers `"ML-DSA-65"`. `jwtSignatureSize` answers 3,309; today it falls through to 64 for an algorithm it does not name, so this needs its own branch.
- `jwtMlDsa65Key(pub: u8[]): JwtKey | null` takes the raw 1,952 bytes, as `jwtEd25519Key` takes 32, and answers `null` for any other length. The key verifies and never signs.
- The verify branch calls `mldsa65Verify` with an empty context, which RFC 9964 requires.
- `JWT_MAX_SIGNATURE` goes from 1,024 to 3,309, and the literal text limit `1368` becomes 4,412. Every `JwtVerifier` holds 2,285 more bytes, whatever key it checks. The design note leaves sizing the buffer per key as the other choice. This plan takes the constant because a verifier is made once and checks tokens under any key, and the record states the cost.
- `JwtKey` gains one method marked `@internal`, `verifyOnce(token: string, now: i64): i32`, which makes a verifier with the default limits and returns `verifyString`'s code. It answers `JWT_ERR_ALG` for a key of any algorithm but ML-DSA-65. It is there for the contract, and `gen-reference.mjs` leaves `@internal` members out of the reference.

**Why a method and not an export.** The contract (`specs/rfc9964-mldsa-jose.md`) reads the key back through it:

```ts
export const jwtMlDsa65Key = (pub: u8[]): JwtKey | null /* project .verifyOnce(token: string, now: i64): i32 */
```

A public one-call helper would be a trap. With the default limits a verifier accepts any issuer, subject and `typ`, and the call returns a code and no claims, so its caller could not check them either. An application makes a `JwtVerifier` and sets what it expects. `@internal` keeps the method out of the reference, but the compiler does not enforce it: an application that calls it still compiles. So the method's comment says that it is not for applications and why, `docs/security/crypto-jwt.md` records it as an open limit, and it refuses every key but an ML-DSA-65 one, so no key in use today gains a shortcut. If the pinned vector cannot project through this method, the stage stops and asks, and does not export the helper.

A vector case fails when the function it projects through answers `null`, so the contract cannot state that `jwtMlDsa65Key` refuses a key of the wrong length. Nor can it reach `verifyOnce`'s refusal of another algorithm's key, since its maker makes only ML-DSA-65 ones. `crypto_jwt_refusals` covers both, and the mutants of the two checks go in `contracts/rfc9964-mldsa-jose.survivors.json` with those reasons.

**Tests.**

- RFC 9964 Appendix A has an ML-DSA-65 signature with its public key. Its payload is plain text, not a claims set, so it is not a valid JWT. It is a known answer for `mldsa65Verify` over the signing input. In the contract, it shows that a good signature and a changed one get different codes. The RFC prints the key in base64url and the token across several lines, and prints no result code, so these are `command` sources too, with the key in hex and the token as one string in the spec's own section.
- A JWT with a JSON claims set, made by an outside signer, verifies. The command that made it goes in the test's header.
- Refusals: a changed signature, a signature one byte short and one byte long, a key of the wrong length, `alg` `ML-DSA-44` and `ML-DSA-87`, an ML-DSA-65 token under an Ed25519 key, and an EdDSA token under an ML-DSA-65 key.
- `jwtSign` and `jwtSignString` answer `null` for a key from `jwtMlDsa65Key`.
- An RSA-8192 token still verifies, and signature text one character over the new limit is still refused before it is decoded.

**Limits to record.** The default `JWT_MAX_TOKEN` (8,192) leaves 3,780 characters for the header, the claims and the two dots. The guide says so. `crypto-jwt.md` also gives the cost of refusing one well-formed token with a forged signature, beside the same figure for ES256 and EdDSA, because anyone can send one.

**What moves.** Line pins on `jwt.ts`, the checked goldens, and the `crypto-jwt-verify` row of `bench/instructions.json` (a rise is recorded with `--update --raise crypto-jwt-verify --why`).

## Acceptance criteria

Derived from this plan's goals. Each is settled on `main` once the last stage has merged.

1. A program outside the repository that imports `mldsa65Verify` from `nish/crypto/mldsa` prints `true` for a published ML-DSA-65 test vector, and `false` after one byte of the message, the context, the key or the signature is changed.
2. `node tests/run.js crypto_mldsa` exits 0, and its output shows every ACVP `sigVer` ML-DSA-65 case the signature can reach and all 210 Wycheproof `mldsa_65_verify` cases ran.
3. A program that calls `mldsa65Verify` compiles with `--deny-panics`, and answers `false` without a panic for an empty, a short and an over-long key and signature and for a context longer than 255 bytes.
4. `pkiVerifyServer` accepts a certificate chain signed with ML-DSA-65 by a tool that is not Nish, and refuses the same chain after one signature byte is changed.
5. A TLS client written in Nish completes a handshake with a server whose P-256 leaf was issued by an ML-DSA-65 authority it trusts, and refuses a server that presents an ML-DSA-65 leaf.
6. `JwtVerifier` accepts an `ML-DSA-65` token under a key made from the raw 1,952-byte public key, and refuses it under a key of any other algorithm, and refuses a token of another algorithm under that key.
7. A reader finds the new module on its guide page and reference page, copies the guide's example, and it compiles and prints what the page says. The TLS certificate page says that a connection is still not protected from a quantum attacker.
8. `docs/security/` has a record for the module that states the cost of one verify, and the `pki` record states the cost of the most expensive ML-DSA-65 chain. `node scripts/security-scope.mjs` exits 0.

## Out of scope

- **Signing and key generation** (the note's M4), including `jwtMlDsa65SigningKey`. The owner starts it.
- **TLS** (the note's M5): the client keeps refusing an ML-DSA leaf and does not offer the algorithm.
- **ML-DSA-44, ML-DSA-87 and HashML-DSA.**
- **SLH-DSA**, deferred until one of the triggers in the note's section 6.
- **ML-DSA keys in a JWK set**: [`std/net/oidc.ts`](../../std/net/oidc.ts) keeps skipping `kty` `AKP`.

## Tests

Each stage's section lists its vectors and refusals. In every stage a refusal is cited only with a case that fails when that check is removed, and the `_f64` and `_proven` programs run where the module has them.

## Verification

Each stage's `verification:` line.

```bash
node tests/run.js spec
```

```bash
node bench/run.mjs --instructions --check
```

In a cloud container the instruction counts can differ from the committed ones for reasons outside the change, so read `--check` against a run on the base commit ([`.claude/evidence.md`](../evidence.md#instruction-counts)). Then CI's nine `test` shards green on the PR's head with each shard's skip count read.
