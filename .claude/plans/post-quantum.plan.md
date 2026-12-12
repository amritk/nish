---
name: Post-quantum key exchange in TLS, and a 2048-bit RSA floor
overview: std/net/tls offers only x25519 and secp256r1, so every handshake it makes today can be recorded now and decrypted once a quantum computer runs Shor's algorithm. This adds SHA-3 and ML-KEM-768 to std/crypto, offers and accepts the hybrid X25519MLKEM768 group on the TLS client, the TLS server and QUIC, raises the RSA parser's floor from 1024 to 2048 bits, and leaves ML-DSA signatures to a design stage.
priority: -25
labels: [ready]
issue: 2708
stages:
  - id: pq-s1-rsa-floor
    title: PQ S1 — raise the RSA public-key floor to 2048 bits
    goal: A direct caller of rsaParsePublicKey gets the same 2048-bit floor that pki, tls/verify and jwt already enforce, and pki still reports a short key as a weak key, not a bad signature.
    verification: node tests/run.js crypto_rsa && node tests/run.js crypto_pki && node tests/run.js crypto_jwt && node tests/run.js tls && node scripts/gen-reference.mjs --check && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs
    issue: 2709
    todos:
      - id: pq-s1-floor
        content: Raise RSA_MIN_BITS to 2048 in std/crypto/rsa.ts and add rsaParsePublicKeyBits for callers that must tell a short key from a malformed one — see PQ S1
        status: completed
      - id: pq-s1-callers
        content: Move std/crypto/pki.ts and std/net/tls/verify.ts onto rsaParsePublicKeyBits so PKI_ERR_WEAK_KEY still fires on a 1024-bit key, and drop jwt.ts's now-redundant bits check — see PQ S1
        status: completed
      - id: pq-s1-tests
        content: Update tests/link/crypto_rsa (expected.out, mutate.py, suite.ts) and the 1024-bit fixtures in crypto_jwt, crypto_pki and net_tls_rsa_server so each refusal is pinned by a check that fails without the floor — see PQ S1
        status: completed
      - id: pq-s1-docs
        content: Update docs/security/crypto-rsa.md (RSA-3, the floor paragraph), docs/guide/using-nish/standard-library.md, std/README.md and regenerate docs/reference — see PQ S1
        status: completed
  - id: pq-s2-sha3
    title: PQ S2 — SHA-3 and SHAKE (FIPS 202) in std/crypto/sha3
    goal: std/crypto/sha3 gives SHA3-256, SHA3-512, SHAKE128 and SHAKE256 (streaming squeeze), spec-first, with NIST vectors, and no panic site a deny-panics caller can reach.
    verification: node tests/run.js spec && node tests/run.js crypto_sha3 && node tests/run.js wasi && node scripts/security-scope.mjs && node scripts/gen-reference.mjs --check && npm run check && npm run lint && npm run lint:dead
    issue: 2710
    todos:
      - id: pq-s2-spec
        content: Write specs/fips202-sha3.md and generate contracts/fips202-sha3.json and test/spec/fips202-sha3.ts from it before any code — see PQ S2
        status: completed
      - id: pq-s2-module
        content: Add std/crypto/sha3.ts with Keccak-f[1600] on u64 lanes, one-shot sha3_256 and sha3_512, and Shake128 and Shake256 with absorb and squeezeInto — see PQ S2
        status: completed
      - id: pq-s2-tests
        content: Add tests/link/crypto_sha3 and crypto_sha3_f64 with NIST CAVP short, long and Monte-Carlo vectors and a SHAKE squeeze split across calls — see PQ S2
        status: completed
      - id: pq-s2-record
        content: Add docs/security/crypto-sha3.md with its README row, a bench/instructions.json row, the guide entry and the reference page — see PQ S2
        status: completed
  - id: pq-s3-mlkem
    title: PQ S3 — ML-KEM-768 (FIPS 203) in std/crypto/mlkem
    goal: std/crypto/mlkem does ML-KEM-768 KeyGen, Encaps and Decaps with implicit rejection, the decapsulation key and shared secret held as Secret and wiped, constant time by the project's discipline and fixture, and passes the NIST ACVP and C2SP accumulated vectors.
    verification: node tests/run.js spec && node tests/run.js crypto_mlkem && node tests/run.js crypto_sha3 && node tests/run.js ct_asm && node tests/run.js secret && WASI_SYSROOT=/usr node tests/run.js wasi && node tests/run.js performance && node scripts/security-scope.mjs && node scripts/gen-reference.mjs --check && npm run check && npm run lint && npm run lint:dead
    issue: 2711
    todos:
      - id: pq-s3-spec
        content: Write specs/fips203-mlkem.md and generate its contract and test/spec pin before any code — see PQ S3
        status: pending
      - id: pq-s3-module
        content: Add std/crypto/mlkem.ts with NTT over Z_3329, compress and decompress, the byte encodings, K-PKE and the ML-KEM-768 KeyGen, Encaps and Decaps, deterministic forms taking their randomness — see PQ S3
        status: pending
      - id: pq-s3-checks
        content: Add the encapsulation-key modulus check and the decapsulation-key hash check of FIPS 203 §7.2 and §7.3 as refusals, each with a failing case — see PQ S3
        status: pending
      - id: pq-s3-ct
        content: Make Decaps compare the re-encrypted ciphertext by OR-folding every byte difference into one u32 and taking ctEq of it with zero, choose K or K-bar word by word with ctSelect on that mask, and add a tests/ct-asm.js fixture that fails on a branching compare — see PQ S3
        status: pending
      - id: pq-s3-vectors
        content: Add tests/link/crypto_mlkem and crypto_mlkem_f64 with ACVP keyGen, encap and decap vectors, the C2SP 10000-iteration accumulated vector, and a mutate.py that kills each refusal — see PQ S3
        status: pending
      - id: pq-s3-sha3-secret
        content: Close docs/security/crypto-sha3.md SHA3-3 before any secret flows through std/crypto/sha3 — a wipe that survives -O2 (or a Secret-taking form) for the sponge state ML-KEM feeds its seed and shared secret through, pinned by a check that fails without it, and SHA3-2's ct_asm coverage — see PQ S3
        status: pending
      - id: pq-s3-register
        content: Register crypto/mlkem in src/std-modules.ts (alphabetical, between crypto/jwt and crypto/p256) so nish/crypto/mlkem resolves — see PQ S3
        status: pending
      - id: pq-s3-record
        content: Add docs/security/crypto-mlkem.md with its README row, a bench row, the guide entry and the reference page — see PQ S3
        status: pending
  - id: pq-s4-tls-client
    title: PQ S4 — X25519MLKEM768 on the TLS client
    goal: The TLS client offers X25519MLKEM768 (0x11EC) first by default with an x25519 fallback, sends its hybrid share in the first ClientHello, handles a HelloRetryRequest onto either group, and completes a handshake against a Go crypto/tls server restricted to the hybrid group.
    verification: node tests/run.js tls && node tests/run.js net_tls_client && node tests/run.js fetch && WASI_SYSROOT=/usr node tests/run.js wasi && node bench/run.mjs --instructions --check && node scripts/security-scope.mjs && node scripts/gen-reference.mjs --check && node examples/break-web/build.mjs --check && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs
    issue: 2712
    todos:
      - id: pq-s4-codec
        content: Add TLS_GROUP_X25519MLKEM768 and its share lengths (1216 out, 1120 back) to std/net/tls/codec.ts and accept them in the key_share reader — see PQ S4
        status: pending
      - id: pq-s4-client
        content: Teach std/net/tls/client.ts to generate the hybrid share from 64 more bytes of entropy, split the server share ML-KEM first then x25519, derive the 64-byte shared secret, and wipe the ML-KEM key when the server picks another group — see PQ S4
        status: pending
      - id: pq-s4-entropy
        content: Change the TlsClient constructor so it takes the 64-byte ML-KEM seed beside the x25519 and p256 keys, and move its 19 callers in std/net (fetch, tls-tcp, postgres-carrier, tls/record-client), tests/link and tests/fuzz — see PQ S4
        status: pending
      - id: pq-s4-default
        content: Make the hybrid group the default first share in the client config, keeping x25519 and secp256r1 offered — see PQ S4
        status: pending
      - id: pq-s4-pins
        content: Drop the classical-only groups pin in std/net/postgres-carrier.ts so Postgres gets the hybrid default, and add a tests/run.js check that fails when any std/ TlsClientConfig leaves X25519MLKEM768 out of its groups — see PQ S4
        status: pending
      - id: pq-s4-interop
        content: Add a tests/run.js check that builds a Go crypto/tls server offering only X25519MLKEM768 and completes a handshake with std/net/tls, a counted skip without Go, failing when the group is removed — see PQ S4
        status: pending
      - id: pq-s4-record
        content: Update docs/security/tls.md, fetch.md and postgres.md with the new share, its lengths and the wipe, and the guide's TLS page — see PQ S4
        status: pending
  - id: pq-s5-tls-server
    title: PQ S5 — X25519MLKEM768 on the TLS server and QUIC
    goal: The TLS server on TCP and under QUIC picks X25519MLKEM768 whenever a client lists it, asking with a HelloRetryRequest when the client sent no hybrid share, encapsulates to its share and answers with a 1120-byte share, and a ClientHello that spans two QUIC Initial packets is reassembled and accepted.
    verification: node tests/run.js tls && node tests/run.js quic && node tests/run.js net_http3_server && node tests/run.js net_loopback && node tests/run.js wasi && node tests/run.js performance && node bench/run.mjs --instructions --check && node scripts/security-scope.mjs && node scripts/gen-reference.mjs --check && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs
    issue: 2713
    todos:
      - id: pq-s5-server
        content: Accept and prefer the hybrid group in std/net/tls.ts's group choice, encapsulate with 32 bytes of server entropy, and send a HelloRetryRequest for it when the client listed it without a share, even if an x25519 share came — see PQ S5
        status: pending
      - id: pq-s5-quic
        content: Grow QUIC_CONN_ENTROPY_SIZE in std/net/quic.ts for the encapsulation randomness and move every pin of 104 — see PQ S5
        status: pending
      - id: pq-s5-initial
        content: Add a check that a hybrid ClientHello split across two Initial packets is reassembled and handshakes, and that the server's amplification limit still holds with the larger flight — see PQ S5
        status: pending
      - id: pq-s5-interop
        content: Add a Go crypto/tls client check against the nish TLS server over TCP restricted to X25519MLKEM768, failing when the group is removed — see PQ S5
        status: pending
      - id: pq-s5-record
        content: Update docs/security/tls.md, quic.md and http3.md, the guide's server pages, and bench/instructions.json for the handshake rows — see PQ S5
        status: pending
  - id: pq-s6-signatures
    title: PQ S6 — design post-quantum signatures (ML-DSA, SLH-DSA)
    goal: A design note settles which of ML-DSA-65 and SLH-DSA std/crypto adds, verify-only or also sign, and where they plug in (x509, pki, tls/verify, jwt), and the owner accepts or defers it.
    verification: node docs/check-links.mjs && npm run lint
    issue: 2714
    todos:
      - id: pq-s6-design
        content: Write docs/wp-pq-signatures.md weighing ML-DSA-65 and SLH-DSA against what certificates and JWTs carry today, the SHAKE reuse from S2, and the stages a build would take — see PQ S6
        status: completed
---

# Post-quantum key exchange in TLS, and a 2048-bit RSA floor

## Context

[`std/net/tls/client.ts`](../../std/net/tls/client.ts) offers only `x25519` and `secp256r1` (lines 188–216), and [`std/net/tls.ts`](../../std/net/tls.ts) accepts only those two (line 1860). A passive attacker who records a handshake today can decrypt it once Shor's algorithm runs on a large enough quantum computer ("harvest now, decrypt later"). Chrome, Firefox, Cloudflare and Go's `crypto/tls` already default to the hybrid group X25519MLKEM768 (codepoint `0x11EC`, draft-ietf-tls-ecdhe-mlkem). Current NSA and NIST guidance asks for exactly that.

`std/` has no SHA-3 (no `keccak` anywhere in `std/` or `src/`), and ML-KEM is built on SHA3-256, SHA3-512, SHAKE128 and SHAKE256, so SHA-3 comes first.

Separately, [`std/crypto/rsa.ts:81`](../../std/crypto/rsa.ts) lets `rsaParsePublicKey` accept a 1024-bit modulus. Every caller in `std/` enforces 2048 itself (`pki.ts:168`, `tls/verify.ts:93`, `jwt.ts:374`), but a user calling `nish/crypto/rsa` directly does not get that floor.

Classical asymmetric algorithms stay: hybrid mode needs X25519, and nothing here removes or warns on X25519, P-256, Ed25519 or ECDSA. We decided against compiler warnings on quantum-vulnerable primitives: a user has nothing to switch to, and hard refusals are stronger than warnings for what is actually broken.

## Approach

- **Floor plus a sized parser, not a legacy entry point.** `RSA_MIN_BITS` becomes 2048. `pki.ts` and `tls/verify.ts` tell a short key (`PKI_ERR_WEAK_KEY`) from a malformed one, so they move to a new `rsaParsePublicKeyBits(der, minBits)` and pass 1024 internally, then check 2048 themselves. That keeps their error codes. No exported way to accept a 1024-bit key for verification remains.
- **ML-KEM-768 only.** It is the parameter set the hybrid group uses. ML-KEM-1024 (CNSA 2.0) can be added as a parameter later; the module is written over `k` so that is a table, not a rewrite.
- **Hybrid is the default first share.** That's what browsers do. A ClientHello grows by about 1.2 kB; the TCP client is unaffected. QUIC's ClientHello then spans two Initial packets, which S5 tests on the server side.
- **Interop peer is Go.** The container's and CI's OpenSSL is 3.0.13, which has no ML-KEM. CI already installs Go 1.26 (`.github/workflows/ci.yml:379`), and its `crypto/tls` speaks X25519MLKEM768. Without Go the check is a counted skip.
- **Spec-first even though FIPS 202 and 203 are not RFCs.** Both modules get a `specs/` file, a contract and a `test/spec` pin, as [`contracts/README.md`](../../contracts/README.md) requires for RFC modules. S4 and S5 cite draft-ietf-tls-ecdhe-mlkem, and `scripts/rfc-specs.mjs` only reads `RFC` citations, so no `rfc-unspecified.txt` line is needed.

## Ownership

Stages run in this order: S1, S2 and S6 at once; S3 once S2 has merged; S4 once S3 has merged; S5 once S4 has merged. (Run 2, 2026-12-10: S1 #2833, S2 #2834 and S6 #2832 are merged; S3 starts now, S4 and S5 each once the owner has merged the stage before.) S2 merges after S1 (a merge-order edge, not a development one), so S2 takes S1's changes to the shared files below in its update before merging.

**Shared files (each stage adds or edits only its own entries, rows or sentences, and a conflict in them is resolved by keeping both sides):** `tests/run.js`, `tests/nish-cmp.js` (`DECLARED` entries for the stage's own IR moves), `tests/shard-costs.json`, `bench/instructions.json` (the stage's own rows; a raise only with `--raise … --why`), `docs/security/README.md` (the stage's own Areas row and footnote), `std/README.md` (the stage's module rows), `docs/guide/using-nish/standard-library.md` (the stage's module rows and examples), `scripts/undocumented.txt` (removals only).

**Generated (regenerate with the repo's tooling, never hand-edit or hand-merge):** `tests/self/goldens/checked/**`, `tests/differential/goldens/**`, `docs/reference/**` and its `scalar.config.json` routes, `docs/IR_COOKBOOK.md`, `tests/wordings/*.err`, `tests/link/*/expected.caps.json`, `tests/link/*/expected.panics`, `docs/reference/diagnostics/**`, `examples/break-web/help.ts`, `docs/site/break/**`.

## PQ S1 — raise the RSA public-key floor to 2048 bits

**Owns:** `std/crypto/rsa.ts`, `std/crypto/pki.ts`, `std/crypto/jwt.ts`, `std/net/tls/verify.ts`, `tests/link/crypto_rsa*/**`, `tests/link/crypto_jwt*/**`, `tests/link/crypto_pki*/**`, `tests/link/net_tls_rsa_server/**`, `tests/link/net_tls_client_tcp/**`, `docs/security/crypto-rsa.md`, `docs/security/crypto-pki.md`, `docs/security/crypto-jwt.md`, `docs/guide/using-nish/tls-certificates.md`, `docs/guide/using-nish/auth.md`, the docs that quote these files' line numbers (`docs/wp48-layout-survey.txt`, `docs/wp68-shared-libraries.md`), its own entries in the shared files, and the generated files.

- In [`std/crypto/rsa.ts`](../../std/crypto/rsa.ts), set `RSA_MIN_BITS = 2048` and add `rsaParsePublicKeyBits(der: u8[], minBits: i32): RsaPublicKey | null` (minBits clamped to 1024–8192). `rsaParsePublicKey(der)` becomes `rsaParsePublicKeyBits(der, RSA_MIN_BITS)`.
- [`std/crypto/pki.ts`](../../std/crypto/pki.ts) (619, 1219) and [`std/net/tls/verify.ts`](../../std/net/tls/verify.ts) (191, 216) call it with 1024, so a 1024-bit key still answers `PKI_ERR_WEAK_KEY` and not a bad signature.
- [`std/crypto/jwt.ts:374`](../../std/crypto/jwt.ts): the `bits < 2048` test is now covered by the parser; keep it or delete it, whichever keeps the mutate run killing every guard.
- Tests: `tests/link/crypto_rsa/expected.out` ("RSA_MIN_BITS is 1024" becomes 2048), its `mutate.py` "min bits" mutant, and a new check that a 1024-bit key is refused by `rsaParsePublicKey` and accepted by `rsaParsePublicKeyBits(der, 1024)`. Re-read the 1024-bit fixtures in `crypto_jwt`, `crypto_pki` and `net_tls_rsa_server`.
- Commit as `fix!(crypto)`: the change refuses keys at runtime that used to be accepted.

## PQ S2 — SHA-3 and SHAKE (FIPS 202) in std/crypto/sha3

**Owns:** `std/crypto/sha3.ts` (new), `specs/fips202-sha3.md` (new), `contracts/fips202-sha3.json` (new), `test/spec/fips202-sha3.ts` (new), `tests/link/crypto_sha3*/**` (new), `tests/cases/sha3_*` (new), `bench/crypto/hash/**`, `docs/security/crypto-sha3.md` (new), `docs/BENCHMARKS.md` (a SHA-3 row, if the bench is recorded there), its own entries in the shared files, and the generated files.

- `std/crypto/sha3.ts`: Keccak-f[1600] on 25 `u64` lanes (wrapping by type, so no `nish:unsafe`), sponge with rate 136 or 72 (SHA3-256, SHA3-512), 168 or 136 (SHAKE128, SHAKE256), domain bytes `0x06` and `0x1F`.
- API sketch, mirroring `sha256.ts`:

```ts
export const sha3_256 = (message: u8[]): u8[]
export const sha3_512 = (message: u8[]): u8[]
export class Shake128 { absorb(data: u8[]): void; squeezeInto(out: u8[], at: i32, length: i32): void; reset(): void }
export class Shake256 { /* same */ }
```

- No branch on data; only lengths and round numbers. The index proofs go through `bounds.ts`, so a deny-panics caller sees no NL9007.
- Vectors: NIST CAVP `SHA3_256ShortMsg`, `LongMsg`, `Monte`, and `SHAKE128VariableOut`, built into the contract by `specs/fips202-sha3.md`.

## PQ S3 — ML-KEM-768 (FIPS 203) in std/crypto/mlkem

**Owns:** `std/crypto/mlkem.ts` (new), `std/crypto/sha3.ts` (only what ML-KEM needs from it: the SHA3-3 wipe or `Secret` form, an absorb or squeeze window), `src/std-modules.ts` (the `crypto/mlkem` entry only), `specs/fips203-mlkem.*` (new: the `.md` and its `.xml`, as `specs/fips202-sha3.*`), `contracts/fips203-mlkem.json` (new), `test/spec/fips203-mlkem.ts` (new), `tests/link/crypto_mlkem*/**` (new: `crypto_mlkem`, `crypto_mlkem_f64`, `crypto_mlkem_proven`, as S2's three), `tests/link/crypto_sha3*/**`, `tests/cases/ct_asm_mlkem*` (new), `tests/cases/mlkem_*` (new), `tests/ct-asm.js`, `tests/ct-asm-runtime.js`, `bench/crypto/**` (an ML-KEM row), `docs/security/crypto-mlkem.md` (new), `docs/security/crypto-sha3.md`, `docs/security/ct-verification.md`, `docs/security/secret.md`, `docs/BENCHMARKS.md`, its own entries in the shared files, and the generated files.

- `std/crypto/mlkem.ts`: q = 3329, n = 256, k = 3, η1 = η2 = 2, du = 10, dv = 4. NTT and inverse NTT with Barrett and Montgomery reduction on `i32`, `SamplePolyCBD`, `SampleNTT` from SHAKE128, `ByteEncode` and `ByteDecode`, K-PKE, then ML-KEM.
- API sketch:

```ts
export const MLKEM768_EK_SIZE: i32 = 1184
export const MLKEM768_CT_SIZE: i32 = 1088
export const mlkem768KeyGen = (seed: Secret<u8[]> /* d || z, 64 */): MlKem768KeyPair
export const mlkem768Encaps = (ek: u8[], m: Secret<u8[]> /* 32 */): MlKemEncapsulation | null
export const mlkem768Decaps = (dk: Secret<u8[]>, ct: u8[]): Secret<u8[]>   // implicit rejection, never null on a well-sized ct
```

- `Encaps` answers `null` on an encapsulation key whose coefficients are not all below q (§7.2). `Decaps` refuses a `dk` whose embedded hash H(ek) does not match (§7.3), and a ciphertext of the wrong length.
- Decaps re-encrypts and compares the two 1088-byte ciphertexts without a branch: OR every byte difference into one `u32`, then `ctEq(diff, 0)` gives the mask. `ctEq` and `ctSelect` are scalar builtins (`u32 | u64`, [`runtime/nish.d.ts`](../../runtime/nish.d.ts)), so K or J(z‖c) is chosen word by word with `ctSelect(mask, …)`. Never `timingSafeEqual`'s `boolean`, which hands the optimiser a branch. Every intermediate holding the secret (s-hat, the message m', the re-encryption's noise) is wiped before return, per `nish:secret`.
- Vectors: NIST ACVP ML-KEM keyGen, encapDecap (AFT and VAL); C2SP CCTV "accumulated" 10,000-iteration vector; the "unlucky" vector that needs many SampleNTT rejections; and a modified-ciphertext vector that must take the implicit-rejection path.
- Record: `docs/security/crypto-mlkem.md` names what was checked (the §7.2 and §7.3 refusals, the implicit-rejection branch, the wipe), each with the check that fails without it.
- **SHA-3 as merged (S2, #2834).** `std/crypto/sha3.ts` gives `sha3_256`, `sha3_512`, `shake128(message, length)`, `shake256(message, length)`, and `Shake128` / `Shake256` with `absorb(data): boolean`, `squeezeInto(out, at, length): boolean` (incremental: 10 then 20 bytes equals 30) and `reset()`. SampleNTT and the PRF need nothing more in shape; `absorb` takes only a whole `u8[]`, so a window or `Secret` form is added only if ML-KEM needs it. Its record leaves this stage a gate: **SHA3-3** (`docs/security/crypto-sha3.md`) says no secret (the ML-KEM seed, the shared secret) may pass through the module until a `Secret`-taking form or a wipe that survives `-O2` ships, because `reset` and the internal clear are plain stores an optimiser may delete; it names this stage as the one that fixes it. **SHA3-2** asks for the `ct_asm` coverage once a secret first flows through. Close both here, with the checks that fail without them, and move them to the record's fixed rows.
- **Registering the module.** `src/std-modules.ts` lists `crypto/sha3` (line 105); `crypto/mlkem` goes in alphabetically. That is a `src/` change, so the stage also runs `WASI_SYSROOT=/usr node tests/run.js wasi` and `node tests/run.js performance`, and regenerates `tests/self/goldens/checked/`.

## PQ S4 — X25519MLKEM768 on the TLS client

**Owns:** `std/net/tls/codec.ts`, `std/net/tls/client.ts`, `std/net/tls/record-client.ts`, `std/net/tls-tcp.ts`, `std/net/fetch.ts`, `std/net/postgres-carrier.ts`, `std/crypto/mlkem.ts` (only what the client needs from it), `tests/link/net_tls_*/**`, `tests/link/httparena_entry/**`, `tests/link/net_fetch*/**`, `tests/link/std_postgres*/**`, `tests/fuzz/targets/tls-*.ts`, `tests/fuzz/**` corpora for those targets, `tests/interop/**` (the Go server program goes there), `docs/security/tls.md`, `docs/security/fetch.md`, `docs/security/postgres.md`, `docs/guide/using-nish/tls-client.md`, `docs/guide/using-nish/http-client.md`, `docs/guide/using-nish/postgres.md`, `docs/guide/using-nish/networking.md`, `docs/wp48-layout-survey.txt` (only its lines quoting the files above), its own entries in the shared files, and the generated files.

- **Run 3 pre-flight (2026-12-11, `main` @ 318280a2).** Every `Owns` glob resolves (`tests/interop/` exists and holds no Go program yet; the fuzz targets are `tls-client-hello.ts`, `tls-record.ts`, `tls-server-flight.ts`). The 19 `new TlsClient(` sites are all inside `Owns` (std/README.md, a shared file, mentions the signature at line 236; `docs/reference/net/tls/*.md` is generated). `docs/wp48-layout-survey.txt` quotes line numbers of `codec.ts`, `client.ts`, `fetch.ts` and `tls-tcp.ts`, so it is owned for those lines. No `expected.panics` pins these modules; no `tests/run.js` check pins ClientHello bytes. The client's line references below still hold. `std/crypto/mlkem.ts` as merged (S3, #2992) exports `MLKEM768_SEED_SIZE` (64), `MLKEM768_EK_SIZE` (1184), `MLKEM768_CT_SIZE` (1088), `MLKEM768_SS_SIZE` (32), `mlkem768EncapsulationKey(seed: Secret<u8[]>): u8[] | null`, `mlkem768DecapsulationKey(seed: Secret<u8[]>): Secret<u8[]> | null` and `mlkem768Decaps(dk: Secret<u8[]>, ct: u8[]): Secret<u8[]> | null`; the client needs no Encaps. The server-share size check (`client.ts:890`) and the codec's group-from-key-length inference (`codec.ts:1507`) are both two-way today, and `codec.ts` has share-size constants only for x25519 and P-256, so S4 adds the hybrid's. The handshake is heavier by design: `bench/run.mjs --instructions --check` is in the verification line, and a TLS-client row that rises is recorded with `--raise … --why` and its measurement. The Go check is the first in `tests/run.js` (CI's `test` job installs Go 1.26 at `ci.yml:391` for every shard).
- `std/net/tls/codec.ts`: `TLS_GROUP_X25519MLKEM768 = 0x11EC`; client share is `ek (1184) || x25519 public (32)` = 1216 bytes; server share is `ct (1088) || x25519 public (32)` = 1120 bytes. ML-KEM comes first for this codepoint (unlike the other hybrids in the draft).
- `std/net/tls/client.ts`: `tlsClientKnowsGroup` takes the new group. The client draws 64 more bytes of entropy for the ML-KEM seed. The shared secret fed to the key schedule is `K_mlkem (32) || x25519 secret (32)`. A HelloRetryRequest onto x25519 or P-256 wipes the ML-KEM decapsulation key, as `wipeUnpicked` does today for the unpicked key.
- **The constructor changes.** `new TlsClient(config, clientRandom, x25519Private, p256Private)` ([`client.ts:382`](../../std/net/tls/client.ts)) takes all its randomness from the caller, so the ML-KEM seed (`d ‖ z`, 64 bytes) is a new parameter, held as `Secret<u8[]>` and wiped with the unpicked keys. That moves 17 call sites plus 2 doc comments (counted on `main` at bf14f16a: `std/net/fetch.ts:1964`, `std/net/tls-tcp.ts:1126`, `std/net/postgres-carrier.ts:1793`, the doc comments in `client.ts:8` and `std/net/tls/record-client.ts:8`, and the `std/README.md:235` mention), plus `tests/link` (`net_tls_rsa_server`, `net_tls_client_refusals`, `net_tls_p256`, `net_tls_client_handshake`, `net_tls_client_record`, `httparena_entry`) and `tests/fuzz/targets/tls-server-flight.ts`. It is a public signature change, so the commit is `feat!(net)` and the guide's TLS page shows the new call.
- Default config: `groups = [X25519MLKEM768, X25519, SECP256R1]`, `shareGroup = X25519MLKEM768`. Today the constructor sets `groups = [TLS_GROUP_X25519]` and `shareGroup = TLS_GROUP_X25519` (`client.ts:206-207`), and every group-dependent branch is two-way (`client.ts:457`, `:887-890`, `:963-981`, `:1000`, `:1018`, `tlsClientKnowsGroup` at `:215`), so each gets a third arm.
- **No `std/` caller pins a classical-only list.** [`std/net/postgres-carrier.ts:1792`](../../std/net/postgres-carrier.ts) sets `config.groups = [TLS_GROUP_X25519, TLS_GROUP_SECP256R1]`, which would silently keep Postgres classical once the default moves. This is the same trap as rustls's `default-features = false`, which lost `prefer-post-quantum` without telling anyone. Drop the line, since the default already offers both. A `tests/run.js` check then compiles each `std/` module that builds a `TlsClientConfig` and fails when the offered groups lack `0x11EC`. It reads the ClientHello each writes, not the source text, so a multi-line or renamed assignment is still caught. Test programs under `tests/link` that narrow groups on purpose stay as they are.
- `TLS_MAX_HANDSHAKE_MESSAGE` (65536) already covers the larger messages; check the client's own outbound buffer.
- Interop: a Go program under `tests/` with `CurvePreferences: []tls.CurveID{tls.X25519MLKEM768}`, built with `GOTOOLCHAIN=local` like `bench/crypto/*/go`. CI's `test` job installs Go 1.26 (`ci.yml:379`), so the check runs in the shards; `tests/run.js` has no Go check yet, so this is the first. It proves success by its exit status, not its message text (`.claude/testing.md`).

## PQ S5 — X25519MLKEM768 on the TLS server and QUIC

**Owns:** `std/net/tls.ts`, `std/net/tls/**` (only what the server needs), `std/net/tls-tcp.ts`, `std/net/http1-server.ts`, `std/net/http2-tls.ts` and `std/net/http-server.ts` (only the server handshake's entropy draw and the `accept` that carries it), `std/net/quic.ts`, `std/net/quic-*.ts`, `std/net/http3*.ts`, `std/crypto/mlkem.ts` (only what the server needs from it), `tests/link/net_*/**`, `tests/link/crypto_x509/**` and `tests/link/std_postgres_tls/**` (their server `accept` calls), `tests/fuzz/**` (TLS and QUIC targets and corpora), `tests/interop/**`, `tests/wipes/tls.js`, `tests/wipes/quic.js`, `tests/wipes/quic-server.js`, `tests/runtime-budgets.js` (the TLS and HTTP/3 server startup ceilings), `tests/std-panics.json` and `tests/speed-link.txt` (their TLS and QUIC rows), `bench/**` (the handshake programs whose rows move), `docs/security/tls.md`, `docs/security/quic.md`, `docs/security/quic-multicore.md`, `docs/security/http3.md`, `docs/guide/using-nish/http-server.md`, `docs/guide/using-nish/tls-certificates.md`, `docs/guide/using-nish/networking.md`, `docs/http-one-handler.md`, `docs/BENCHMARKS.md`, `docs/wp15-performance.md`, the docs that quote the owned files' line numbers or the server's x25519-only choice (`docs/wp48-layout-survey.txt`, `docs/wp34-network-stack.md`, `docs/wp38-simd.md`, `docs/wp39-http-server.md`, `docs/wp68-shared-libraries.md`, `docs/wp-pq-signatures.md`, only those lines), its own entries in the shared files, and the generated files.

- `std/net/tls.ts` group choice, in `TlsServer.answerClientHello` (on `main` at 95a3d228: the offers at 1858–1862, `preferred` and `group` at 1889–1896, `hasShare` at 1897–1899, the HelloRetryRequest at 1900–1934, the share-length check at 1935–1938; the ClientHello view in `tls/codec.ts` parses only `hasX25519Share` and `hasP256Share`, 470–472 and 697–702; the exchange is `exchangeKeys`, 2280–2337, over the free function at 851–943; the server's ephemeral key is one 32-byte `Secret`, 1236 and 1384, wiped at 1549–1557 and after the ServerHello in `tls/record-server.ts:66`): pick the hybrid group whenever the client lists it in `supported_groups`. With a hybrid share, use it. Without one, send a HelloRetryRequest for `0x11EC`, even when an x25519 share came (decided 2026-12-05). Go and BoringSSL take the x25519 share instead to save the round trip, but rustls 0.23.48 always prefers PQ, and we follow that: a client that can do PQ always gets it. The round trip only costs clients that list the group without sending its share, since browsers, Go and nish's own client send it first. A second ClientHello that still lacks the hybrid share is refused with `illegal_parameter`, as for any HRR the client did not honour. Encapsulate with 32 bytes of server entropy; refuse a client share of the wrong length with `illegal_parameter`.
- `std/net/quic.ts`: `QUIC_CONN_ENTROPY_SIZE` (line 395, its layout comment at 391–394) grows from 104 to 136. The prose at 2028 and 2119 quotes 104; the length check is at 2204 and the slicing near 2590–2600. `std/net/http3-server.ts:854` sizes from the constant. `tests/link/net_quic_conn`, `net_quic_conn_replay` and `net_quic_wipes` loop on the constant; `tests/run.js:17821` (the `net_http3_server` getrandom-refusal helper) names the 104-byte draw; the checked goldens and `docs/reference/net/quic.md` pin it (regenerated).
- A hybrid ClientHello is about 1.5 kB, which can span two Initial packets. Add a check that the server reassembles it (CRYPTO frames out of order too), and that the anti-amplification limit holds with the larger server flight.
- On TCP the server's entropy comes in through `TlsTcpServer.accept(serverRandom, ephemeralPrivate)` (`std/net/tls-tcp.ts:499`, 32 bytes each), which `Http1TlsServer.accept` (`http1-server.ts:3854`) and `Http2TlsServer.accept` (`http2-tls.ts:261`) forward and `HttpServer` draws (`http-server.ts:2020`). The 32 bytes of encapsulation entropy reach the server by that route too, so its callers in `tests/link` and `bench/crypto/handshake` move with it.
- **Run 4 pre-flight (2026-12-12, `main` @ 95a3d228).** Every `Owns` glob resolves. `std/crypto/mlkem.ts` already exports the deterministic encapsulation the server needs, `mlkem768EncapsCiphertext(ek, m)` and `mlkem768EncapsSharedSecret(ek, m)` with `m` a 32-byte `Secret` (661, 674), and both refuse an `ek` that is not 1184 canonical bytes; `tls/codec.ts` already has `TLS_GROUP_X25519MLKEM768` and the 1216- and 1120-byte share sizes (157–161) from S4. The wipe pins in `tests/wipes/tls.js` (129–151), `quic.js` (115–136) and `quic-server.js` (33–42), the server startup ceilings in `tests/runtime-budgets.js` (1353–1500) and the class layouts in `docs/wp48-layout-survey.txt` move with a hybrid arm and bigger server state, so they are owned. The Go check from S4 (`tests/run.js` from 6137, dealt with `tlsClient`) is the one to mirror for the client side; `tests/interop/go-tls-mlkem` holds only the Go server. No `tests/run.js` row has the nish server answer X25519MLKEM768 today; the server-side HRR cases are `tests/link/net_tls_ext_hrr` and `net_tls_ext_refusals`, driven by `tests/link/net_tls_common/client.ts`. The server's Initial output of about 250 bytes (`tls.ts:945`, quoted in `docs/wp-pq-signatures.md`) grows past 1120 bytes with the hybrid share, so `tlsFlightCapacity` and the anti-amplification check both see it.
- Rerun `node tests/run.js performance`, and the handshake rows of `bench/instructions.json` (a raise must be recorded with `--raise` and a measured reason: ML-KEM adds work to every handshake by design).

## PQ S6 — design post-quantum signatures (ML-DSA, SLH-DSA)

**Owns:** `docs/wp-pq-signatures.md` (new), and a link to it from `docs/MASTER_PLAN.md` or `docs/README.md` if the repo lists design notes there. Nothing else.

Settled: this stage writes a design note only, and building waits for the owner's sign-off on it. Public web PKI does not issue ML-DSA certificates yet, so verification would only serve private PKI and JWTs. The note weighs ML-DSA-65 (FIPS 204) against SLH-DSA (FIPS 205) for size, speed and the assumptions each rests on. It also asks whether std needs signing or only verification, and lists the build stages. It does not build anything.

## Out of scope

- Compiler warnings on quantum-vulnerable or broken algorithms (decided against; see Context).
- Removing or deprecating X25519, P-256, Ed25519, ECDSA or RSA.
- ML-KEM-512 and ML-KEM-1024, HQC, and the `SecP256r1MLKEM768` and `SecP384r1MLKEM1024` hybrid groups.
- Pure (non-hybrid) ML-KEM in TLS.
- Building ML-DSA, SLH-DSA or FN-DSA (S6 only designs).

## Tests

| Stage | Mirror | New |
| --- | --- | --- |
| S1 | `tests/link/crypto_rsa` | a 1024-bit refusal and a `rsaParsePublicKeyBits` acceptance |
| S2 | `tests/link/crypto_sha256`, `contracts/rfc6234-sha256.json` | `tests/link/crypto_sha3{,_f64}`, `contracts/fips202-sha3.json` |
| S3 | `tests/link/crypto_x25519`, `ct_asm` fixtures | `tests/link/crypto_mlkem{,_f64}`, `contracts/fips203-mlkem.json`, a ct_asm fixture |
| S4 | the TLS client checks in `tests/run.js` | a Go-server interop check |
| S5 | `net_quic_*`, `net_http3_server`, `net_loopback`, `net_tls_ext_hrr` | a split-Initial check, a Go-client interop check, and an HRR-for-hybrid check (x25519-only share, hybrid listed) |

## Verification

Each stage's `verification:` line, plus CI's nine `test` shards green on the PR's head with their skip counts read. S2, S3 and S5 also rerun `node bench/run.mjs --instructions --check`.

## Merging

S1 through S5 change `std/crypto` or `std/net/tls`, which is a crypto path. A run merges them only with the owner's authorization, recorded as a trusted `<!-- decision -->` comment on #2708. Without that, each stage ends as a reviewed, green PR waiting for the owner to merge it. S3, S4 and S5 start once the owner has merged the stage before them. S6 is a design note and merges on its gate. The owner merged S1 (#2833) and S2 (#2834) on 2026-12-05; no authorization comment exists, so S3–S5 end as reviewed, green PRs awaiting the owner's merge.

## Acceptance

These are derived from the goals above, not given separately. Each one is settled by a command or a check on `main`, not by reading the diff.

1. `rsaParsePublicKey` refuses a 1024-bit RSA public key and accepts a 2048-bit one. `pkiVerifyChain` on a chain with a 1024-bit RSA key still answers `PKI_ERR_WEAK_KEY`. Each refusal is pinned by a `tests/link` case that fails without the floor.
2. `sha3_256`, `sha3_512`, SHAKE128 and SHAKE256 from `nish/crypto/sha3` reproduce the NIST CAVP short, long and Monte-Carlo vectors. A SHAKE output squeezed across several calls equals the one-shot output. `node tests/run.js spec` passes the FIPS 202 contract.
3. ML-KEM-768 KeyGen, Encaps and Decaps from `nish/crypto/mlkem` reproduce the NIST ACVP vectors and the C2SP 10000-iteration accumulated vector.
4. A tampered ciphertext decapsulates to the implicit-rejection key, not an error. An encapsulation key that fails the modulus check is refused, and so is a decapsulation key that fails the hash check.
5. A `tests/ct-asm.js` fixture fails when ML-KEM's Decaps compare branches, and the `nish:secret` wipe check covers its decapsulation key and shared secret.
6. A nish TLS client with the default config sends X25519MLKEM768 (0x11EC) as its first key share. It completes a handshake against a Go `crypto/tls` server restricted to that group. Go's absence is a counted skip, and the check fails if the group is removed.
7. No `TlsClientConfig` in `std/`, Postgres's included, leaves X25519MLKEM768 out of its groups, and a `tests/run.js` check fails if one does.
8. The nish TLS server picks X25519MLKEM768 when a client lists it. It answers a HelloRetryRequest when the client sent only an x25519 share, and completes a handshake with a Go `crypto/tls` client restricted to that group.
9. Under QUIC, a hybrid ClientHello split across two Initial packets is reassembled and the handshake completes, and the server's amplification limit still holds.
10. `docs/wp-pq-signatures.md` exists on `main` and names a choice between ML-DSA-65 and SLH-DSA, verify-only or also sign, and the stages a build would take.
11. `docs/security/` has records for `sha3` and `mlkem` with index rows, and `tls.md` and `crypto-rsa.md` are updated. The guide and `docs/reference/` list the new modules, and `node scripts/security-scope.mjs` and `node scripts/gen-reference.mjs --check` pass on `main`.
12. No `bench/instructions.json` row rises without a recorded `raises` entry, and CI is green on `main` after the last merge.
