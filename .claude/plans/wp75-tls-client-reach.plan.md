---
name: WP75 — TLS client reach, client certificates, macOS Keychain roots and an opt-in TLS 1.2
overview: The TLS client behind nish/net/fetch speaks TLS 1.3 only, refuses a server's CertificateRequest, and on macOS trusts only the roots in /etc/ssl, so a Nish API client cannot reach a server that is TLS 1.2-only, one that requires a client certificate, or one signed by a root an administrator installed in the Keychain. Answer CertificateRequest with a P-256 client certificate (S1), read the Keychain's trusted roots on macOS (S2), and add a narrow opt-in TLS 1.2 profile, which the owner has approved as an exception to TLS-7 (S3 to S5).
priority: 120
labels: [ready]
issue: 2075
stages:
  - id: s1-client-certs
    title: WP75 S1 — client certificates in the TLS 1.3 client and both fetch clients
    goal: A TlsClientConfig given a certificate chain and a P-256 key answers a CertificateRequest with Certificate and an ecdsa_secp256r1_sha256 CertificateVerify, answers an empty Certificate when it has none or the server accepts no scheme it can sign, and fetch takes the pair from PEM files.
    verification: node tests/run.js net_tls_client && node tests/run.js net_http_fetch_tls && node scripts/security-scope.mjs && node scripts/gen-reference.mjs --check && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs
    issue: 2076
    todos:
      - id: s1-state-machine
        content: Accept CertificateRequest after EncryptedExtensions in std/net/tls/client.ts, keeping its context and signature_algorithms, and send Certificate, CertificateVerify and Finished in order — see WP75 S1
        status: pending
      - id: s1-signing
        content: Sign the client CertificateVerify content with p256SignSha256 inside expose, wiping every intermediate, and add the client context string to std/net/tls/codec.ts — see WP75 S1
        status: pending
      - id: s1-fetch-options
        content: Add HttpOptions.clientCertPemPath and clientKeyPemPath to std/net/fetch.ts, loaded through x509ParseChain and x509ParseP256PrivateKey, refusing an encrypted or non-P-256 key with a code — see WP75 S1
        status: pending
      - id: s1-tests
        content: Add sans-IO cases to tests/link/net_tls_client_handshake and an openssl s_server -Verify interop check in tests/run.js beside the existing tls-tcp one — see WP75 S1
        status: pending
      - id: s1-record
        content: Narrow TLS-7 in docs/security/tls.md to what stays refused and record there the owner's decision on an opt-in TLS 1.2 client, add the client-key handling to its scope, update the README row and docs/guide/using-nish/tls-client.md — see WP75 S1
        status: pending
  - id: s2-keychain-roots
    title: WP75 S2 — the macOS Keychain's trusted roots in pkiLoadSystemRoots
    goal: On macOS with SSL_CERT_FILE and SSL_CERT_DIR unset, pkiLoadSystemRoots adds the roots the system, admin and user trust-settings domains mark trusted for SSL and drops any they mark denied, closing PKI-R7.
    verification: node tests/run.js crypto_pki_roots && node tests/run.js c-symbols && node tests/run.js budget && node tests/run.js ci-scope && node tests/run.js selfhost && WASI_SYSROOT=/usr node tests/run.js wasi && node scripts/security-scope.mjs && node scripts/gen-reference.mjs --check && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs
    issue: 2077
    todos:
      - id: s2-reader
        content: Add a darwin-only runtime C function that reads the system, admin and user trust-settings domains through Security.framework and answers DER certificates with a trust verdict each, reached through a darwin twin of std/crypto/pki-roots-host.ts as the Windows store is, its C calls reserved in src/capabilities/c-symbols.ts — see WP75 S2
        status: pending
      - id: s2-link
        content: Link -framework Security and -framework CoreFoundation in scripts/build.sh on darwin only when the program reaches the darwin twin, and choose that twin in src/checker/std-modules.ts and src/driver/compilation.ts as the Windows one is — see WP75 S2
        status: pending
      - id: s2-merge
        content: Merge the Keychain's trusted roots into pkiLoadSystemRoots in std/crypto/pki-roots.ts after the bundle, honouring deny settings and the existing caps, and count skips in skipped — see WP75 S2
        status: pending
      - id: s2-ci-job
        content: Run the Keychain-roots check in the existing macos-keychain job of .github/workflows/ci.yml, widen its scripts/ci-scope.mjs lane to the files that check reads, and extend its per-command test in node tests/run.js ci-scope — see WP75 S2
        status: pending
      - id: s2-tests
        content: Add a check run by that job that a root installed with security add-trusted-cert into a throwaway keychain is trusted by fetchSync and a denied one is not — see WP75 S2
        status: pending
      - id: s2-record
        content: Close PKI-R7 in docs/security/crypto-pki.md with the before/after test, update the README rows and docs/guide/using-nish/tls-certificates.md — see WP75 S2
        status: pending
  - id: s3-tls12-design
    title: WP75 S3 — the opt-in TLS 1.2 profile, written down before any code
    goal: docs/wp75-tls-client-reach.md fixes the opt-in TLS 1.2 client profile (suites, groups, signatures, required and refused extensions, downgrade rules) that S4 and S5 build, and docs/security/tls.md records the owner's decision to allow it as an exception to TLS-7.
    verification: node docs/check-links.mjs && npm run lint && npm run lint:dead
    issue: 2078
    todos:
      - id: s3-profile
        content: Write the profile into docs/wp75-tls-client-reach.md (ECDHE only, AEAD suites only, extended_master_secret required, no renegotiation or resumption, the downgrade sentinel still checked) — see WP75 S3
        status: pending
      - id: s3-record-decision
        content: Record in TLS-7 of docs/security/tls.md that an opt-in TLS 1.2 client profile is planned by the owner's decision, with the default unchanged (written by the S1 pull request, which owns that file) — see WP75 S3
        status: pending
  - id: s4-tls12-primitives
    title: WP75 S4 — the TLS 1.2 PRF and AEAD record protection
    goal: std/net/tls gains the RFC 5246 PRF over HMAC-SHA256 and HMAC-SHA384, the extended master secret of RFC 7627, and TLS 1.2 AEAD record protection for AES-GCM and ChaCha20-Poly1305, each matching published vectors.
    verification: node tests/run.js net_tls12 && node scripts/security-scope.mjs && node scripts/gen-reference.mjs --check && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs
    issue: 2079
    todos:
      - id: s4-prf
        content: Add std/net/tls/prf12.ts with the P_SHA256 and P_SHA384 PRF, the extended master secret, key expansion and verify_data, secrets as Secret and wiped — see WP75 S4
        status: pending
      - id: s4-record
        content: Add TLS 1.2 AEAD sealing and opening (explicit nonce for AES-GCM, RFC 7905 nonce for ChaCha20-Poly1305, the 13-byte additional data) beside std/net/tls/record.ts — see WP75 S4
        status: pending
      - id: s4-vectors
        content: Add tests/link/net_tls12_prf and net_tls12_record against vectors from a reference implementation, recorded with the command that made them — see WP75 S4
        status: pending
  - id: s5-tls12-client
    title: WP75 S5 — the opt-in TLS 1.2 client handshake and HttpOptions.minTlsVersion
    goal: With HttpOptions.minTlsVersion set to TLS 1.2, fetch offers TLS 1.3 and the S3 profile of TLS 1.2, completes a TLS 1.2 handshake with a server that picks it, and refuses every shape the profile refuses; the default stays TLS 1.3 only.
    verification: node tests/run.js net_tls12 && node tests/run.js net_tls_client && node tests/run.js net_http_fetch_tls && node scripts/security-scope.mjs && node scripts/gen-reference.mjs --check && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs
    issue: 2080
    todos:
      - id: s5-handshake
        content: Add std/net/tls/client12.ts, the sans-IO TLS 1.2 client from ServerHello to Finished for the S3 profile, with ServerKeyExchange signatures checked by the existing verifiers and rsaVerifyPkcs1v15 — see WP75 S5
        status: pending
      - id: s5-version-select
        content: Offer TLS 1.2 in std/net/tls/client.ts only when the config allows it, hand a TLS 1.2 ServerHello to client12, and keep the downgrade sentinel check when it is not allowed — see WP75 S5
        status: pending
      - id: s5-fetch
        content: Add HttpOptions.minTlsVersion (TLS_VERSION_1_3 default, TLS_VERSION_1_2 opt-in) to std/net/fetch.ts and RequestInit — see WP75 S5
        status: pending
      - id: s5-tests
        content: Add refusal cases to tests/link/net_tls_client_refusals and openssl s_server -tls1_2 interop checks per suite in tests/run.js — see WP75 S5
        status: pending
      - id: s5-record
        content: Add the TLS 1.2 client to docs/security/tls.md (scope, findings, TLS-7 narrowed), its README row and docs/guide/using-nish/tls-client.md — see WP75 S5
        status: pending
---

# WP75 — TLS client reach

## Context

[`nish/net/fetch`](../../std/net/fetch.ts) runs TLS through the sans-IO client in [`std/net/tls/client.ts`](../../std/net/tls/client.ts) and [`record-client.ts`](../../std/net/tls/record-client.ts), with trust from [`pkiLoadSystemRoots`](../../std/crypto/pki-roots.ts) or `HttpOptions.rootsPemPath` (fetch.ts:1923 (`httpClientLoadTrust`)). What it refuses today:

| Gap | Where | Record |
| --- | --- | --- |
| TLS 1.2 and below | `checkHello`, client.ts:915 (`protocol_version`, or `illegal_parameter` for the downgrade sentinel) | TLS-7, [`docs/security/tls.md`](../../docs/security/tls.md):198, **open by design** ("refusing the older protocol is the point", #480) |
| Client certificates | a CertificateRequest in `WAIT_CERTIFICATE` is `unexpected_message` (the state switch at client.ts:880–900; the module doc at :162 says so) | TLS-7 |
| Roots an administrator added to the macOS Keychain | `pkiLoadSystemRoots` reads `SSL_CERT_FILE`/`SSL_CERT_DIR`, then Go's bundle paths and `/etc/ssl/certs` | PKI-R7, [`docs/security/crypto-pki.md`](../../docs/security/crypto-pki.md):406, accepted |

A generated API client or CLI meets all three: enterprise and banking APIs require mutual TLS, some still terminate on TLS 1.2-only load balancers, and corporate machines trust a proxy root that lives only in the Keychain.

What exists to build on: `p256SignSha256` and `ed25519Sign`; `x509ParseP256PrivateKey` (SEC1 or PKCS#8, P-256 only, x509.ts:1597); `tlsWriteCertificate` and `tlsWriteCertificateVerify` in [`codec.ts`](../../std/net/tls/codec.ts):1746 and :1771 (written for the server, direction-neutral); `rsaVerifyPkcs1v15` and `rsaVerifyPss`; `hmacSha256`/`hmacSha384`; `aesGcmSeal`/`Open` and `chacha20Poly1305Seal`/`Open`; and `tests/run.js`'s existing `openssl s_server` interop harness (`net_tls_client_tcp`, in `tests/suite/net.js` from line 1756; the fetch one starts at 2636). `x509ParseRsaPrivateKey` and `std/crypto/rsa-sign.ts` have landed since this plan was written. Missing: P-384 signing, a P-384 or Ed25519 private-key parser, and a TLS 1.2 PRF.

S1 and S2 are independent. S4 waits on S3's written profile, so one pull request builds both: the profile is its first commit. S5 waits for S1 and for S4.

## Approach

- **Client certificates on TLS 1.3 only**, with P-256 keys. RSA client keys could now be parsed and signed with, but they are a second signature scheme with its own tests and record, so they stay out of scope with P-384 (no signing code) and Ed25519 (no key parser).
- **No platform verifier.** S2 only adds roots to the set the existing `pkiVerifyServer` checks against, so the chain-building policy stays the one `crypto-pki.md` records.
- **TLS 1.2 is opt-in and narrow, by the owner's decision.** TLS-7 refused it on purpose. The owner has approved an opt-in client profile as an exception, so S3 writes the profile down before any code, and the default stays TLS 1.3 only.

## WP75 S1 — client certificates in the TLS 1.3 client and both fetch clients

**Owns:** `std/net/tls/client.ts`, `std/net/tls/client-auth.ts`, `std/net/tls/codec.ts`, `std/net/tls/record-client.ts`, `std/net/tls-tcp.ts`, `std/net/fetch.ts`, `tests/link/net_tls_client*/**`, `tests/link/net_tls_wipes*/**`, `tests/link/net_http_fetch_tls_client_cert/**`, `docs/security/tls.md`, `docs/security/fetch.md`, `docs/guide/using-nish/tls-client.md`

`client-auth.ts` is a name S1 may use for a new module or leave unused. The fetch tests go in the new `net_http_fetch_tls_client_cert` directory, since other open work edits the existing `net_http_fetch*` programs.

- **State machine** (RFC 8446 §4.3.2, §4.4.2). After EncryptedExtensions, accept an optional CertificateRequest: keep its `certificate_request_context` and its `signature_algorithms`. After the server's Finished, send Certificate (echoing the context) and, when the chain is not empty, CertificateVerify, then Finished. With no configured chain, or when the request does not list `ecdsa_secp256r1_sha256` (0x0403), send an empty Certificate and no CertificateVerify, as §4.4.2 requires, and let the server decide.
- **Signing.** The content is 64 spaces, `"TLS 1.3, client CertificateVerify"`, a zero byte and the transcript hash (§4.4.3), beside the server's in codec.ts. The key is a `Secret<u8[]>`; signing runs inside `expose`, and every intermediate is wiped (CLAUDE.md, Security).
- **Config.** `TlsClientConfig` gains `clientChain: u8[][] | null` and `clientKey: Secret<u8[]> | null`. `HttpOptions.clientCertPemPath` and `clientKeyPemPath` (both or neither) load them once per client. A missing file, an encrypted key, a non-P-256 key or a key that does not match the leaf's public key is a new `HTTP_E_CLIENT_CERT` code, before any connection.
- **Tests.** Sans-IO in `tests/link/net_tls_client_handshake`: a request answered with a chain, with an empty Certificate, and with a scheme list lacking 0x0403. Interop in `tests/run.js`: `openssl s_server -Verify 1 -CAfile <ca>` accepts the client, and `-Verify 1` without a client cert refuses it.
- **Record.** TLS-7 in [`docs/security/tls.md`](../../docs/security/tls.md) is narrowed to what stays refused (TLS 1.2, 0-RTT, client resumption); the client key's handling is added to the scope with its wipe test; the README row's counts move. [`docs/guide/using-nish/tls-client.md`](../../docs/guide/using-nish/tls-client.md) gains a "Client certificates" section.

## WP75 S2 — the macOS Keychain's trusted roots in pkiLoadSystemRoots

**Owns:** `std/crypto/pki-roots*.ts`, `src/driver/compilation.ts`, `src/compile.ts`, `src/capabilities/c-symbols.ts`, `scripts/build.sh`, `runtime/runtime-os.c`, `runtime/runtime-keychain.c`, `tests/runtime-budgets.js`, `docs/wp7-runtime.md`, `.github/workflows/ci.yml`, `scripts/ci-scope.mjs`, `tests/suite/ci.js`, `docs/wp10-ci.md`, `tests/link/crypto_pki_roots*/**`, `docs/security/crypto-pki.md`, `docs/security/runtime.md`, `docs/guide/using-nish/tls-certificates.md`

The macOS test program is `tests/link/crypto_pki_roots_keychain`. `runtime-keychain.c` is a name S2 may use when the reader does not fit `runtime-os.c`, or leave unused.

When `SSL_CERT_FILE` and `SSL_CERT_DIR` are unset on darwin, `pkiLoadSystemRoots` reads the bundle it reads today, then adds the certificates the system, admin and user trust-settings domains mark as trusted roots for SSL, and drops any certificate a domain marks as denied. Linux is unchanged. The existing caps (`PKI_ROOTS_MAX_ROOTS` and the others) still apply, and what they drop is counted in `skipped`.

### Decided: Security.framework from the runtime

The owner chose the in-process reader. A darwin-only function in a `runtime/*.c` file calls `SecTrustSettingsCopyCertificates` and `SecTrustSettingsCopyTrustSettings` for the system, admin and user domains. It answers each certificate's DER and a verdict: trusted as a root for SSL, denied, or unspecified (unspecified roots in the system domain count as trusted, as macOS treats them). It runs with no child process and honours per-certificate trust settings. What it costs:

- a darwin twin, `std/crypto/pki-roots-host.darwin.ts`, declaring the C function as [`pki-roots-host.windows.ts`](../../std/crypto/pki-roots-host.windows.ts) declares `nishpki_store_read`, chosen by the target, so no public builtin is added and other targets never name the symbol;
- `-framework Security -framework CoreFoundation` on darwin links in `scripts/build.sh`, only when the program reaches the twin;
- a [`src/capabilities/c-symbols.ts`](../../src/capabilities/c-symbols.ts) reservation for every new C call (`node tests/run.js c-symbols`);
- the runtime file's scope in a `docs/security/` record (`node scripts/security-scope.mjs`).

Spawning `/usr/bin/security` was rejected because it ignores trust settings and would give `fetch` the `process.spawn` capability.

The main `test` job runs on ubuntu only, so the tests run in the `macos-keychain` job that WP77 added to [`.github/workflows/ci.yml`](../../.github/workflows/ci.yml). S2 extends it: a second command for the roots check, the lane's paths in `scripts/ci-scope.mjs` widened to what that check reads, and its per-command test in `node tests/run.js ci-scope` (CLAUDE.md, "A CI lane reads what its commands read"). Changing trust settings in the user domain prompts on screen, so the check uses the admin domain under `sudo`, and removes what it added. A throwaway keychain gets a test root through `security add-trusted-cert`; `fetchSync` to a local server signed by it succeeds, and a root marked deny fails with `HTTP_E_CERTIFICATE`. PKI-R7 closes in [`docs/security/crypto-pki.md`](../../docs/security/crypto-pki.md) with that test, and [`docs/guide/using-nish/tls-certificates.md`](../../docs/guide/using-nish/tls-certificates.md) says where roots come from on each OS.

## WP75 S3 — the opt-in TLS 1.2 profile, written down before any code

**Owns:** `docs/wp75-tls-client-reach.md`

Built in S4's session, on S4's branch, and shipped in S4's pull request. The TLS-7 sentence is written by S1, which owns `docs/security/tls.md`.

### Decided: yes, opt-in only

TLS-7 says the client refuses TLS 1.2 by design. The owner has decided to allow an **opt-in** client profile. `HttpOptions.minTlsVersion` defaults to TLS 1.3, and only a caller that sets TLS 1.2 gets the narrow profile below. TLS-7 is narrowed rather than closed: the default, the server and everything outside the profile stay refused.

The profile to write into `docs/wp75-tls-client-reach.md`:

| Area | Profile |
| --- | --- |
| Key exchange | ECDHE only, x25519 and secp256r1; no RSA key transport, no finite-field DHE |
| Suites | `ECDHE_ECDSA` and `ECDHE_RSA` with `AES_128_GCM_SHA256`, `AES_256_GCM_SHA384` and `CHACHA20_POLY1305_SHA256`; no CBC, no RC4, no NULL |
| Server signatures | ECDSA P-256/P-384, RSA-PSS, RSA PKCS#1 v1.5 with SHA-256 or above; no SHA-1 |
| Required | `extended_master_secret` (RFC 7627), secure renegotiation's empty `renegotiation_info` (RFC 5746) |
| Refused | renegotiation (a HelloRequest is ignored, a second handshake is a fatal alert), session resumption, compression, a server that omits extended master secret |
| Version | TLS 1.3 offered first; the TLS 1.2 sentinel in `server_random` is still refused when 1.2 is not allowed |

## WP75 S4 — the TLS 1.2 PRF and AEAD record protection

**Owns:** `docs/wp75-tls-client-reach.md`, `std/net/tls/prf12.ts`, `std/net/tls/record12.ts`, `tests/link/net_tls12_*/**`, `docs/security/tls12.md`

The pull request carries S3 too and closes both stage issues. The new code's record is its own file, `docs/security/tls12.md`, so that it does not meet S1 in `tls.md`.

- `std/net/tls/prf12.ts`: `P_hash` over `hmacSha256` and `hmacSha384` (RFC 5246 §5), the extended master secret over the session hash (RFC 7627 §4), key expansion into client and server write keys and IVs, and 12-byte `verify_data`. Secrets are `Secret<u8[]>`, wiped.
- AEAD records beside [`record.ts`](../../std/net/tls/record.ts): AES-GCM with the 4-byte implicit and 8-byte explicit nonce (RFC 5288), ChaCha20-Poly1305 with the sequence XOR-ed into the IV (RFC 7905), the 13-byte additional data (sequence, type, version, length).
- Vectors are generated by a reference implementation (OpenSSL or Python's `cryptography`) and checked in with the command that made them.

## WP75 S5 — the opt-in TLS 1.2 client handshake and HttpOptions.minTlsVersion

**Owns:** `std/net/tls/client12.ts`, `std/net/tls/client.ts`, `std/net/tls/codec.ts`, `std/net/tls/record-client.ts`, `std/net/tls/prf12.ts`, `std/net/tls/record12.ts`, `std/net/tls-tcp.ts`, `std/net/fetch.ts`, `tests/link/net_tls_client*/**`, `tests/link/net_tls12_*/**`, `tests/link/net_http_fetch_tls12/**`, `docs/wp75-tls-client-reach.md`, `docs/security/tls.md`, `docs/security/tls12.md`, `docs/security/fetch.md`, `docs/guide/using-nish/tls-client.md`

Starts when S1 and S4 are on `main`.

- `std/net/tls/client12.ts`, sans-IO, from ServerHello through Certificate, ServerKeyExchange (signature checked by the existing verifiers, plus `rsaVerifyPkcs1v15` for PKCS#1 v1.5), ServerHelloDone, ClientKeyExchange, ChangeCipherSpec and Finished, for S3's profile only.
- [`client.ts`](../../std/net/tls/client.ts) offers `0x0303` in `supported_versions` and the TLS 1.2 suites only when the config allows it, and hands a ServerHello that selects TLS 1.2 to `client12`. Certificate chain checking is the same `pkiVerifyServer` call.
- `HttpOptions.minTlsVersion` and `RequestInit`'s options: `TLS_VERSION_1_3` (default) or `TLS_VERSION_1_2`.
- Tests: one refusal case per "Refused" row in `tests/link/net_tls_client_refusals`, and `openssl s_server -tls1_2 -cipher <suite>` interop per suite in `tests/run.js`. A server that picks TLS 1.2 without the opt-in is still `protocol_version`.
- Record: the TLS 1.2 client in `docs/security/tls12.md` (scope, findings), TLS-7 in [`docs/security/tls.md`](../../docs/security/tls.md) narrowed to what stays refused, its README row, and a "TLS 1.2" section in the tls-client guide page.

## Out of scope

- RSA, P-384 and Ed25519 client keys (see Approach), and encrypted private keys.
- TLS 1.2 on the server (`std/net/tls.ts`).
- 0-RTT and client session resumption on either version.
- A platform verifier (`SecTrustEvaluateWithError`) replacing `pkiVerifyServer` on macOS.
- Windows certificate stores (WP79).

## Tests

| Stage | Cases | Mirror |
| --- | --- | --- |
| S1 | request answered with a chain, with empty Certificate, with no shared scheme; openssl `-Verify` interop; key wiped | `tests/link/net_tls_client_handshake`, the `net_tls_client_tcp` openssl check in `tests/suite/net.js` |
| S2 | trusted and denied Keychain roots on a macOS runner; Linux unchanged | `tests/link/crypto_pki_roots` |
| S4 | PRF, extended master secret and record vectors | the `tests/link/net_tls_client_record` cases |
| S5 | every refusal; openssl interop per suite; no opt-in still refuses 1.2 | `tests/link/net_tls_client_refusals` |

## Verification

Per stage, its `verification:` line, plus CLAUDE.md's definition of done: `npm run check`, `npm run lint`, `npm run lint:dead`, `node docs/check-links.mjs`, `node scripts/gen-reference.mjs --check`, `node scripts/security-scope.mjs`, `node tests/run.js c-symbols` for any `runtime/*.c` change, the goldens regenerated with `node tests/self/goldens.js --update` for any `std/` change, and every CI test shard green on the PR head.

Plus, before every push to a pull request, `npm run ci:local` on the finished, clean commit. S2 also runs `node tests/run.js selfhost`, `WASI_SYSROOT=/usr node tests/run.js wasi`, `budget` and `ci-scope`, because it changes `src/`, a runtime unit and a CI lane.

## Files the stages share

**Shared (append-only):** `tests/run.js`, `tests/suite/net.js`, `tests/suite/link.js`, `tests/suite/selfhost.js`, `tests/nish-cmp.js`, `tests/nish-cmp/*.js`, `tests/section-reads.json`, `tests/std-panics.json`, `tests/speed-link.txt`, `src/checker/std-modules.ts`, `std/README.md`, `docs/security/README.md`, `docs/guide/using-nish/standard-library.md`, `scripts/rfc-unspecified.txt`, `scripts/old-idioms.txt`, `scripts/undocumented.txt`, `scripts/long-paragraphs.txt`, `bench/instructions.json`, `bench/instructions-exempt.txt`, `docs/wp48-layout-survey.txt`, `docs/wp68-shared-libraries.md`

Each stage adds its own rows and moves the line pins its own edits moved. `docs/security/README.md` rows are changed only for the records a stage owns.

**Generated:** `tests/self/goldens/checked/**`, `tests/differential/goldens/**`, `docs/reference/**` with its routes in `scalar.config.json`, `docs/IR_COOKBOOK.md`, `examples/break-web/help.ts`, `docs/site/break/**`, `demos/manifest.json`, `tests/link/*/expected.panics`, `tests/link/*/expected.caps.json`

## Acceptance criteria

1. A `fetchSync` client given `clientCertPemPath` and `clientKeyPemPath` for a P-256 pair completes a request against an `openssl s_server` that requires a client certificate (`-Verify`, TLS 1.3); the asynchronous `fetch` does too.
2. The same request with no client certificate configured is refused by that server, and a server that only asks for one (`-verify`) still answers it.
3. A client configured with one path but not the other, a missing file, an encrypted key, a non-P-256 key or a key that does not match the certificate fails with `HTTP_E_CLIENT_CERT`, and no connection is opened.
4. On macOS with `SSL_CERT_FILE` and `SSL_CERT_DIR` unset, `fetchSync` trusts a server signed by a root the admin trust settings mark trusted, and fails with `HTTP_E_CERTIFICATE` when they mark it denied. The `macos-keychain` job's result on the merged code settles this.
5. A program that does not load system roots links no Apple framework, and `pkiLoadSystemRoots` answers on Linux as it did before.
6. `docs/wp75-tls-client-reach.md` states the TLS 1.2 profile, and TLS-7 records the owner's opt-in decision.
7. With no option set, a server that speaks only TLS 1.2 is refused, and a `server_random` carrying the downgrade sentinel is refused.
8. With `minTlsVersion` set to `TLS_VERSION_1_2`, `fetchSync` completes a request against `openssl s_server -tls1_2` for each of the six suites of the profile, and still picks TLS 1.3 from a server that offers both.
9. With that option set, a server is refused when it omits `extended_master_secret` or `renegotiation_info`, picks a suite, group or signature outside the profile, picks compression, or starts a second handshake.
10. The private key and every TLS 1.2 secret are held as `Secret` and wiped, with the wipe checks passing, and `node scripts/security-scope.mjs` finds every new file in a record. PKI-R7 is closed.
11. The guide's TLS client and TLS certificates pages show client certificates, the TLS 1.2 option and where macOS roots come from.

## Decisions

- **The owner:** the macOS reader calls Security.framework in-process, not `/usr/bin/security` (S2).
- **The owner:** TLS 1.2 is allowed on the client as an opt-in, narrow profile, an exception to TLS-7. The default stays TLS 1.3 only (S3).
- **Refined when the build started:** S3 and S4 ship in one pull request. The profile is a short document whose only reader is S4 and then S5.
- **Refined when the build started:** the macOS reader is a darwin twin of `pki-roots-host.ts`, as Windows has, not a public builtin. The owner's choice of an in-process reader holds, and nothing is added to `runtime/nish.d.ts`.
- **Refined when the build started:** S2 extends the `macos-keychain` job that now exists instead of adding one.
- **Refined when the build started:** RSA client keys stay out of scope although RSA signing has landed since.
