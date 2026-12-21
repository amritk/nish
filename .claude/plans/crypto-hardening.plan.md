---
name: Crypto hardening — constant time, wiping, and the open audit follow-ups
overview: std/crypto is constant-time by discipline plus fixture disassembly and a weekly timing run. What is open is making that checkable on the real code (Valgrind, DIT, full-path fixtures; a compile-time rule was declined), one unexplained Ice Lake timing reading, and the audit follow-ups on bcrypt, x509, SHA-256 and the vector specs.
spec: docs/security/ct-verification.md
priority: 70
issue: 1853
stages:
  - id: s1-secret-ct-type
    title: CRYPTO S1 — design Secret constant time by type, refusing branches, indexes and comparisons inside expose
    goal: A design note settles what a checker rule inside expose refuses and allows, how declassification and LLVM are handled, and the owner has accepted or declined building it.
    verification: node docs/check-links.mjs && npm run lint
    status: cancelled
    issue: 833
    todos:
      - id: s1-design
        content: Declined by the owner on 2026-11-23 (issue 833 closed as not planned) — no compile-time constant-time rule; constant time stays checked by tests/ct-asm.js, the Valgrind check (S3) and the timing run. Revisit only if S3 finds a leak — see CRYPTO S1 — design Secret constant time by type
        status: cancelled
      - id: s1-coverage
        content: Declined with s1-design (issue 833) — see CRYPTO S1 — design Secret constant time by type
        status: cancelled
      - id: s1-llvm
        content: Declined with s1-design (issue 833) — see CRYPTO S1 — design Secret constant time by type
        status: cancelled
  - id: s2-secret-ct-checker
    title: CRYPTO S2 — build the constant-time Secret rule and port std/crypto onto it
    goal: The compiler refuses secret-dependent branches, indexes and comparisons inside expose, with a negative per route in, and std/crypto compiles under the rule.
    verification: node tests/run.js link && node tests/run.js secret && node tests/run.js wasi && node tests/run.js performance && npm run check && npm run lint
    status: cancelled
    issue: 1858
    todos:
      - id: s2-rule
        content: Not built — issue 1858 closed as not planned on 2026-11-23 because S1 (issue 833) was declined — see CRYPTO S2 — build the constant-time Secret rule
        status: cancelled
      - id: s2-docs
        content: Not built, with s2-rule (issue 1858) — see CRYPTO S2 — build the constant-time Secret rule
        status: cancelled
      - id: s2-port
        content: Not built, with s2-rule (issue 1858) — see CRYPTO S2 — build the constant-time Secret rule
        status: cancelled
  - id: s3-ctgrind
    title: CRYPTO S3 — check the real std/crypto for secret-dependent branches and addresses under Valgrind
    goal: CI runs the std/crypto tests under Valgrind memcheck with secret buffers marked undefined on both targets, a known leaky function fails the check, and every declassification is a public value.
    verification: node tests/run.js ct && node scripts/security-scope.mjs && npm run lint
    status: pending
    issue: 831
    todos:
      - id: s3-hook
        content: Add a test-build runtime hook that marks a buffer undefined or defined for Valgrind, compiled out elsewhere, in runtime/ with its c-symbols entry — see CRYPTO S3 — check the real std/crypto under Valgrind
        status: pending
      - id: s3-mark
        content: Mark keys, nonces and secret scalars in the X25519, P-256 ECDH and ECDSA including the RFC 6979 nonce and safegcd inverse, AES-GCM and ChaCha20-Poly1305 tests, declassifying only the tag-compare result, public keys and ciphertext — see CRYPTO S3 — check the real std/crypto under Valgrind
        status: pending
      - id: s3-negative
        content: Add a negative that must fail, a known leaky function such as naiveEqual from ct_asm_refused, so the check shows it sees a leak — see CRYPTO S3 — check the real std/crypto under Valgrind
        status: pending
      - id: s3-ci-record
        content: Run it under memcheck in CI on both targets and update docs/security/ct-verification.md; a leak it finds in std/crypto is also the trigger the owner set for revisiting the declined compile-time rule (issue 833), so name it on issue 1853 — see CRYPTO S3 — check the real std/crypto under Valgrind
        status: pending
  - id: s4-dit
    title: CRYPTO S4 — enable Arm DIT around std/crypto on aarch64
    goal: Secret-handling paths of std/crypto set PSTATE.DIT on aarch64 where FEAT_DIT is present and restore it on exit, the cost is measured, and ct-timing records whether DIT was on.
    verification: node tests/run.js c-symbols && node tests/run.js ct_asm && node scripts/security-scope.mjs && npm run lint
    status: pending
    issue: 832
    todos:
      - id: s4-design
        content: Decide whether the toggle is a runtime helper the modules call or a wrapper around expose for Secret values, and measure its cost per call — see CRYPTO S4 — enable Arm DIT around std/crypto
        status: pending
      - id: s4-detect
        content: Detect FEAT_DIT through HWCAP_DIT from getauxval on Linux and do nothing where it is absent, in runtime/ with its c-symbols entry — see CRYPTO S4 — enable Arm DIT around std/crypto
        status: pending
      - id: s4-timing
        content: Make tests/ct-timing.js record whether DIT was on so the weekly aarch64 reading compares on and off — see CRYPTO S4 — enable Arm DIT around std/crypto
        status: pending
      - id: s4-record
        content: Update docs/security/ct-verification.md so the aarch64 rows become a vendor guarantee where FEAT_DIT is present, and record Intel DOIT as a platform limit — see CRYPTO S4 — enable Arm DIT around std/crypto
        status: pending
  - id: s5-ct-asm-discipline
    title: CRYPTO S5 — extend the disassembly check from the cores to the loops the module headers call discipline
    goal: A tests/ct-asm fixture, or a way to read the real module functions, covers the ChaCha20 rounds and loops, the AES key schedule and block loops, the X25519 ladder loop, inversion and encodings, and the P-256 window loop, table build, inversions and RFC 6979 on x86-64 and aarch64.
    verification: node tests/run.js ct_asm && node tests/ct-asm-runtime.js && npm run lint
    status: pending
    issue: 477
    todos:
      - id: s5-ct13
        content: CT-13 is settled — issue 378 closed as completed, and docs/security/ct-verification.md records the x25519 ladder-step reading as a harness artefact — see CRYPTO S5 — extend the disassembly check to the discipline loops
        status: done
      - id: s5-fixtures
        content: Add a tests/cases/ct_asm fixture per remaining path in chacha20poly1305, aes, x25519 and p256, or read the real functions instead of copies — see CRYPTO S5 — extend the disassembly check to the discipline loops
        status: pending
      - id: s5-ct16
        content: Close or narrow CT-16, that the check reads clang -O2 for the baseline CPU only — see CRYPTO S5 — extend the disassembly check to the discipline loops
        status: pending
  - id: s6-icelake-timing
    title: CRYPTO S6 — explain the seven P-256 timing readings on Intel Ice Lake
    goal: The seven P-256 functions that differ on a Xeon 8370C are shown to repeat or not on the same CPU, the input class is ruled in or out as the cause, and the finding is recorded in docs/security/ct-verification.md as fixed, accepted or a platform limit.
    verification: node tests/ct-timing.js --samples 1000000 ct_asm_p256 && npm run lint
    status: pending
    issue: 807
    todos:
      - id: s6-repeat
        content: Re-dispatch ct-timing.yml until an 8370C runner comes up, or use an Ice Lake host, and check the seven functions repeat — see CRYPTO S6 — explain the P-256 timing readings on Ice Lake
        status: pending
      - id: s6-fixed-class
        content: Make the fixed class in tests/ct-timing.js a nonzero constant with about half its bits set and see whether the difference disappears, which would point at Hamming weight — see CRYPTO S6 — explain the P-256 timing readings on Ice Lake
        status: pending
      - id: s6-null
        content: Read the A/A null on that runner, then record the verdict, and Hertzbleed-class power and frequency effects if that is the cause, in docs/security/ct-verification.md — see CRYPTO S6 — explain the P-256 timing readings on Ice Lake
        status: pending
  - id: s7-bcrypt
    title: CRYPTO S7 — bcrypt verify wipe, the single-path gap to gcc, and the bench precondition message
    goal: The single-path gap to gcc is explained with our opt -O2 IR and llc output for the single-path hash shown beside clang's for OpenBSD's Blowfish_encipher, and the change that closes it is named (or, if none exists, the measured cause is recorded in docs/security/crypto-bcrypt.md); the verify wipe and the bench message are already done.
    verification: node tests/run.js wipes && node tests/run.js bcrypt && node scripts/security-scope.mjs && npm run lint
    status: pending
    issue: 953
    todos:
      - id: s7-wipe-check
        content: Done — tests/wipes/crypto.js pins the crypto check "the wipes survive opt -O2 (bcrypt's Blowfish state, expanded key, key stream, block, digest, rebuilt and given hash in bcryptVerifyExposed)", rooted at bcryptVerifyExposed, and bcryptSameWiped in std/crypto/bcrypt.ts wipes the rebuilt and the given hash — see CRYPTO S7 — bcrypt verify wipe and gap to gcc
        status: done
      - id: s7-gap
        content: Decided "Investigate the IR" (owner, 2026-11-23) — compare our opt -O2 IR and llc output for the single-path bcrypt hash against clang's for OpenBSD Blowfish_encipher, name the change that closes the 7 to 8 percent gap, and record the result in docs/security/crypto-bcrypt.md with an interleaved table — see CRYPTO S7 — bcrypt verify wipe and gap to gcc
        status: pending
      - id: s7-bench-msg
        content: Done — bench/crypto/bcrypt/common.mjs prints "the Nish program ... did not build ... run `npm run build` first" when the compiler is missing or older than the checkout, and run.mjs says the same for a missing compiler — see CRYPTO S7 — bcrypt verify wipe and gap to gcc
        status: done
  - id: s8-x509-pki
    title: CRYPTO S8 — close the last two pki limbo divergences, a non-critical nameConstraints (PKI-26) and the Public Suffix List (PKI-28)
    goal: rfc5280::nc::permitted-dns-match-noncritical and the two webpki public-suffix wildcard cases leave tests/link/crypto_pki_limbo/divergences.ts, or each stays with the owner's recorded choice, and PKI-26 and PKI-28 in docs/security/crypto-pki.md are marked fixed or decided.
    verification: node tests/run.js x509 && node tests/run.js pki && node scripts/security-scope.mjs && npm run lint
    status: pending
    issue: 1028
    labels: [needs-decision]
    todos:
      - id: s8-critical
        content: Done in issue 1452 — X509Certificate keeps a critical flag per decoded extension (akiCritical, skiCritical, kuCritical, sanCritical, bcCritical, ekuCritical, ncCritical, pcCritical) and unknownCritical — see CRYPTO S8 — x509 exposes criticality, AKI and AIA
        status: done
      - id: s8-aki-aia
        content: Done in issue 1452 — akiIssuerSerial records authorityCertIssuer and authorityCertSerialNumber, and a malformed authorityInfoAccess refuses the certificate (x509AuthorityInfoAccessSound) — see CRYPTO S8 — x509 exposes criticality, AKI and AIA
        status: done
      - id: s8-pki
        content: Done for 9 of the 10 cases in issue 1452; the tenth is PKI-26, settled by s8-nc — see CRYPTO S8 — x509 exposes criticality, AKI and AIA
        status: done
      - id: s8-nc
        content: Apply the PKI-26 decision — with option 1, refuse a nameConstraints that is not critical in std/crypto/pki.ts as PKI_ERR_MALFORMED (ncCritical is already kept), move rfc5280::nc::permitted-dns-match-noncritical out of divergences.ts and webpki::nc::permitted-dns-match-noncritical into it, and mark PKI-26 fixed with that case as its failing check — see CRYPTO S8 — x509 exposes criticality, AKI and AIA
        status: pending
      - id: s8-psl
        content: Apply the PKI-28 decision — with option 1, vendor the ICANN section of the Public Suffix List with its licence row in THIRD_PARTY_NOTICES.md, a regeneration script and a staleness check, refuse a wildcard whose base is a public suffix, and cite the two webpki public-suffix limbo cases as the failing checks — see CRYPTO S8 — x509 exposes criticality, AKI and AIA
        status: pending
  - id: s9-vector-rfcs
    title: CRYPTO S9 — vector-crypto-rfcs follow-ups, the staleness PASS line, RFC 8439 Appendix A vectors and coverage gaps
    goal: The third-party-licence check covers copied .md specs and fails on one with no THIRD_PARTY_NOTICES.md row, and .claude/orientation.md names where the vector-spec walkthrough really lives; the staleness line and the RFC 8439 vectors are already done.
    verification: node tests/run.js spec && node tests/run.js third-party && npm run lint
    status: pending
    issue: 1671
    todos:
      - id: s9-staleness
        content: Done — the spec section of tests/run.js checks each test on its own (the check "<test> was emitted from <contract> as it is now") before it builds it — see CRYPTO S9 — vector-crypto-rfcs follow-ups
        status: done
      - id: s9-rfc8439
        content: Done — specs/rfc8439-chacha20-poly1305.md has a row for every vector of Sections 2.1.1 to 2.8.2 and Appendix A.1 to A.5, each A row citing its Test Vector number — see CRYPTO S9 — vector-crypto-rfcs follow-ups
        status: done
      - id: s9-licence
        content: Make the third-party-licence check's SOURCE regex (tests/run.js, /\.(ts|c|h|go|rs|js|mjs|py|sh)$/) cover .md under specs/ so a copied spec with no THIRD_PARTY_NOTICES.md row fails CI, with a case that fails when .md is dropped again — see CRYPTO S9 — vector-crypto-rfcs follow-ups
        status: pending
      - id: s9-orientation
        content: Fix the vector-spec skill pointer in .claude/orientation.md, which names a skill that lives in amritk/vector, and record the vector 0.2.1 limits as upstream requests — see CRYPTO S9 — vector-crypto-rfcs follow-ups
        status: pending
  - id: s10-sha256-scalar
    title: CRYPTO S10 — SHA-256 scalar body gap to OpenSSL and the multibuffer break-even without SHA-NI
    goal: The soft SHA-256 path is within the 10 percent bar of OpenSSL's scalar body or the obstacle is recorded, and the number of messages that must be ready to make multibuffer beat the scalar or AVX2 body on a CPU without SHA-NI is stated from a measurement.
    verification: node tests/run.js sha256 && node tests/run.js ct_asm && node scripts/security-scope.mjs && npm run lint
    status: pending
    issue: 1180
    todos:
      - id: s10-scalar
        content: Close the scalar gap in sha256Compress in std/crypto/sha256.ts, the soft path being 13.9, 19.8 and 22.1 percent behind OpenSSL, starting from the module-level constant array refusal named in bench/sha256-block/README.md — see CRYPTO S10 — SHA-256 scalar gap and multibuffer break-even
        status: pending
      - id: s10-break-even
        content: Measure on a non-SHA-NI CPU, or derive from AVX2 lane throughput, how many messages must be ready for the 8-lane body to win, and add it to the Multibuffer section of bench/sha256-block/README.md and docs/security/crypto-sha256-hw.md — see CRYPTO S10 — SHA-256 scalar gap and multibuffer break-even
        status: pending
  - id: s11-two-base64
    title: CRYPTO S11 — decide whether two exported padded base64 encoders are intended
    goal: The owner has chosen to accept nish/base64 and nish/crypto/base64url as two encoders, or to unify them, and the chosen state is pinned and documented.
    verification: node tests/run.js link && node scripts/gen-reference.mjs --check && npm run lint
    status: done
    issue: 946
    todos:
      - id: s11-decide
        content: Decided "Accept two as intended" (owner, 2026-11-23; issue 946 closed as not planned) — std/base64.ts base64Encode (fast, for pixels) and std/crypto/base64url.ts base64StdPadEncode (constant time, for key material) stay separate — see CRYPTO S11 — two padded base64 encoders
        status: done
      - id: s11-apply
        content: Nothing to change — std/README.md already says which is for what and tests/link/std_base64_two_modules pins both in one program — see CRYPTO S11 — two padded base64 encoders
        status: done
---

# Crypto hardening — constant time, wiping, and the open audit follow-ups

## Context
There is no roadmap page; the area is tracked in [docs/security/README.md](../../docs/security/README.md) and the constant-time record [docs/security/ct-verification.md](../../docs/security/ct-verification.md). What exists today: `Secret<T>` with wiping ([secret.md](../../docs/security/secret.md)), `tests/ct-asm.js` disassembly fixtures, a weekly `tests/ct-timing.js` run, and the modules' own records ([crypto-aead.md](../../docs/security/crypto-aead.md), [crypto-ecc.md](../../docs/security/crypto-ecc.md), [crypto-bcrypt.md](../../docs/security/crypto-bcrypt.md), [crypto-x509.md](../../docs/security/crypto-x509.md), [crypto-pki.md](../../docs/security/crypto-pki.md), [crypto-sha256-hw.md](../../docs/security/crypto-sha256-hw.md), [crypto-chacha20-hw.md](../../docs/security/crypto-chacha20-hw.md)). Any stage that touches `std/crypto` updates its record and `docs/security/README.md` row in the same PR (CLAUDE.md).

## CRYPTO S1 — design Secret constant time by type
#833: inside `expose`, code may still branch on, index with or compare a secret; HACL* and Jasmin make this a type property. Proposal in the issue: refuse an `if`, ternary, loop condition, `&&` or `||` that depends on the secret, a secret-dependent index or Map key, and an early return or break under such a condition, while allowing `ctSelect`, `ctEq`, arithmetic and bitwise ops, with a declassification point. The rule must cover every way in (calls, `new`, closures, `this` out of a constructor, every declarator), each with a negative. A language change: LANGUAGE.md rule, guide page, cookbook entry, rolling freeze. The issue says "a design to write and decide before building".

### Decided — keep the current checks (cancelled)
The owner decided on 2026-11-23 (comment on #833, which is closed as not planned): "Keep current checks — no compile-time constant-time rule; constant time stays checked by tests/ct-asm.js, the Valgrind check (S3) and the timing run. Closes #833 and #1858 as not planned; revisit if S3 finds leaks." Nothing is built for this stage. The revisit trigger is S3: a leak its memcheck run finds in `std/crypto` is named on #1853.

## CRYPTO S2 — build the constant-time Secret rule and port std/crypto onto it
Cancelled with S1: #1858 was closed as not planned on 2026-11-23 ("Not built — #833 was decided 'Keep current checks'"). Reopen both only on the S3 trigger above.

## CRYPTO S3 — check the real std/crypto under Valgrind
#831: `tests/ct-asm.js` proves no secret branch or secret-indexed load only for the `ct_asm_*` fixtures, which copy each module's cores. BoringSSL's `CONSTTIME_SECRET`, ctgrind, liboqs and SUPERCOP's TIMECOP mark secret bytes undefined for memcheck; any "conditional jump depends on uninitialised value" is a failure. CI already installs valgrind (`.github/workflows/ci.yml`). Like `ct-asm.js` it does not cover variable-time instructions (S4 and S6). Complements #477 (S5).
Likely files: `runtime/`, `tests/`, `.github/workflows/ci.yml`, `docs/security/ct-verification.md`.

## CRYPTO S4 — enable Arm DIT around std/crypto
#832: `docs/security/ct-verification.md` says the AES kernels and the x25519 ladder step "do not set PSTATE.DIT", so on aarch64 timing is the cores' behaviour, not a guarantee. AWS-LC sets DIT and Go has `crypto/subtle.WithDataIndependentTiming` (Go 1.24). Plan from the issue: `msr DIT, #1` on entry with the previous value restored, FEAT_DIT detected first, the cost measured. x86's equivalent, Intel DOIT (Ice Lake and newer), needs the operating system to enable it: record that as a platform limit and do not attempt it from user space. Neither covers power or frequency effects (S6).
Likely files: `runtime/runtime-aes.c` (an AT_HWCAP read exists there), `tests/ct-timing.js`.

## CRYPTO S5 — extend the disassembly check to the discipline loops
#477: per module, what disassembly covers and what is still discipline (table in the issue): ChaCha20 rounds and loops; AES key schedule, packing and block loops; the X25519 255-step ladder, inversion and encodings; P-256's 64-window loop, table build, inversions and RFC 6979 nonce derivation. CT-13 is settled: #378 is closed as completed and its `ct-verification.md` row reads "Closed as an artefact, not a leak (#378)". CT-16 (clang -O2, baseline CPU only) was narrowed by WP38 S2 and remains partly open.
Likely files: `tests/cases/ct_asm_*.ts`, `tests/ct-asm.js`, `tests/ct-asm-runtime.js`.

## CRYPTO S6 — explain the seven P-256 timing readings on Intel Ice Lake
#807: on the Xeon Platinum 8370C runner, seven P-256 functions read |t| up to 56.27 (`p256FiatMul`, `p256TableMove`, `p256TableSelect`, `p256PointDouble`, `p256PointAdd`, `p256WindowStep`, `p256PointAddMixed`) and repeat on a fresh seed; arm64, a different AVX-512 cloud VM and earlier x64 weekly runs (8573C, EPYC 7763, 9V74) read clean. `ct-asm.js` passes all of them, so a real effect is outside the instruction model: possibly a Hertzbleed-class power or frequency effect or an Ice Lake microarchitectural one, neither measured. The masked moves with no multiply read some of the largest values, which any explanation must cover. Settling steps are the three todos.

## CRYPTO S7 — bcrypt verify wipe, the gap to gcc, and the bench message
#953, from the bcrypt run #873. Part 1 (wipe verify's recomputed hash) is done: `bcryptSameWiped` in `std/crypto/bcrypt.ts` wipes the rebuilt and the given hash, and `tests/wipes/crypto.js` pins it under `opt -O2` ("crypto: the wipes survive opt -O2 (bcrypt's Blowfish state, expanded key, key stream, block, digest, rebuilt and given hash in bcryptVerifyExposed)"). Part 3 (the bench message) is done: `bench/crypto/bcrypt/common.mjs` says to run `npm run build` first when the Nish program does not build. Part 2 is what is left: the single path is about 7 to 8 percent behind libxcrypt and the gcc build (Nish 52.9 ms against 48.6 and 48.8 per cost-10 hash; 4-way 16.0 ms per hash, at or ahead of C); the record blames LLVM scheduling without the IR shown.

### Decided — investigate the IR
The owner decided on 2026-11-23 (comment on #953): "Investigate the IR — compare our opt -O2 IR and llc output for the single-path bcrypt hash against clang's for OpenBSD Blowfish_encipher". The stage shows both sides' IR and assembly for the round function, names the change that closes the gap (and makes it if it is in `src/` or `std/`, with an interleaved table of 5 or more rounds, each side's median and spread and the A-vs-A band, per CLAUDE.md), or records the measured cause in `docs/security/crypto-bcrypt.md` if no change closes it. The perf rules in CLAUDE.md apply: a cachegrind per-call figure on both sides for any row slower than its band.

## CRYPTO S8 — x509 exposes criticality, AKI and AIA
#1028 (reopened on 2026-11-12): twelve x509-limbo server-validation cases were accepted by `pki` and refused by limbo. #1452 made `X509Certificate` keep a critical flag per decoded extension, `akiIssuerSerial`, and refuse a malformed authorityInfoAccess, and `pki` now refuses 9 of the 10 x509-dependent cases. Two findings stay open, each listed in `tests/link/crypto_pki_limbo/divergences.ts` and each an owner's call that the issue's reopening comment names as such. Refs #987.

### Decision needed — does a non-critical nameConstraints refuse the path (PKI-26)?
`rfc5280::nc::permitted-dns-match-noncritical` is accepted where limbo expects a refusal; limbo's `webpki::nc::permitted-dns-match-noncritical` has the same shape and expects acceptance. The constraint binds either way, so a wrong flag never widens what a path may name; what is lost is catching a CA that misissues (`docs/security/crypto-pki.md`, PKI-26).

1. **Refuse it as `PKI_ERR_MALFORMED`, following RFC 5280 §4.2.1.10, which requires the extension be critical (Recommended).** It is the strict reading, matches how `pki` already treats a non-critical basicConstraints on an issuer and a critical AKI, and `ncCritical` is already kept, so it is a few lines in `pki.ts`. The webpki case moves into `divergences.ts` instead.
2. Accept it as webpki does, and record PKI-26 as decided rather than open, keeping the rfc5280 case in `divergences.ts`.

If this is skipped, the stage takes option 1.

### Decision needed — ship a Public Suffix List (PKI-28)?
A wildcard dNSName whose base is a public suffix (`*.co.uk`) is accepted for a name one label below it. BR §3.2.2.6 forbids a CA to issue one; the wildcard still covers one label only.

1. **Vendor the ICANN section of the Public Suffix List (MPL 2.0, so a `THIRD_PARTY_NOTICES.md` row per `.claude/licensing.md`), with a regeneration script and a staleness check, and refuse a wildcard whose base is on it (Recommended).** It closes the two webpki cases and the finding, at the cost of a list that must be refreshed.
2. Ship no list: record PKI-28 as decided (accepted, Low) and keep both cases in `divergences.ts`.

If this is skipped, the stage takes option 1.

## CRYPTO S9 — vector-crypto-rfcs follow-ups
#1671, from #1653 (all six stages merged). Two of its items are done on main: the `spec` section of `tests/run.js` now checks each test's staleness on its own line ("spec: <test> was emitted from <contract> as it is now"), and `specs/rfc8439-chacha20-poly1305.md` has rows for every vector of Sections 2.1.1 to 2.8.2 and Appendix A.1 to A.5. Left: the `third-party-licence` check's `SOURCE` regex in `tests/run.js` (`/\.(ts|c|h|go|rs|js|mjs|py|sh)$/`) still skips `.md`, and `.claude/orientation.md` still says "the `vector-spec` skill is the walkthrough", a skill that is in neither this repo nor the `ai` plugin. Gaps that need changes in amritk/vector (Ed25519 section 7.1 signatures, X25519 section 6.1 and the 1,000-iteration vector, HMAC test case 5, property sample counts) are recorded in the specs; file them upstream rather than here.

## CRYPTO S10 — SHA-256 scalar gap and multibuffer break-even
#1180, from #1173 (PR #1174): the soft path is 13.9, 19.8 and 22.1 percent behind OpenSSL's scalar body over three runs; the best source rewrite gained 8 to 9.5 percent, under the 10 percent bar, so `sha256Compress` is unchanged. The obstacle is that module-level constant arrays are refused (`bench/sha256-block/README.md`, "Trying to close the gap"); the base body is 3450 instructions with 129 stack stores, 138 stack loads and 905 register moves. The issue says the owner asked for it as its own session. The multibuffer comparison there is 8 lanes with SHA-NI (8 x 47 ns) against about 3 requests per epoll wake and never states the break-even for a CPU without SHA-NI. Nothing secret-dependent may be added; keep digests byte-identical to Node under both `NISH_SHA256` settings.

## CRYPTO S11 — two padded base64 encoders
#946, criterion 8 of run #868: `std/crypto/base64url.ts` exports `base64StdPadEncode` and `base64StdPadDecode` (constant-time, strict, imported by `std/crypto/x509.ts` and `std/net/postgres.ts`), and `std/base64.ts` exports `base64Encode` (encode-only, not constant-time, for kitty-graphics pixels). They were kept apart on purpose (distinct names, `std/README.md` says which is for what, `tests/link/std_base64_two_modules` pins both). Nothing is a bug; both agree byte for byte on the pinned inputs.

### Decided — accept two as intended (done)
The owner decided on 2026-11-23 (comment on #946, which is closed as not planned): "Accept two as intended — std/base64.ts base64Encode (fast, for pixels) and std/crypto/base64url.ts base64StdPadEncode (constant-time, for key material) stay separate; the split is documented and pinned by a test." No code changes.
