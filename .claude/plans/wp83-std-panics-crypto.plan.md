---
name: WP83 — std panic-free for std/crypto
overview: std/crypto holds 1067 distinct unproven, non-OOM, non-call, non-unchecked panic sites as of 071ed014 (crypto/sha1 31, crypto/sha256 43, crypto/sha512 40, crypto/hmac 51, crypto/hkdf 60, crypto/ct 2, crypto/base64url 38, crypto/scram 1, crypto/aes 94, crypto/chacha20poly1305 87, crypto/x25519 4, crypto/ed25519 22, crypto/bcrypt 132, crypto/bcrypt-batch 42, crypto/p256 64, crypto/p384 7, crypto/rsa 65, crypto/jwt 89, crypto/x509 107, crypto/pki 61, crypto/pki-roots 24, crypto/x509-random 3). This package removes or proves them without touching what the code computes - secret handling stays a Secret that is wiped (nish:secret), and the constant-time paths stay constant-time, so no fix may add a data-dependent branch. Crypto already has nine instruction-count kernels in bench/instructions.json; the first todo adds only what they miss (HKDF, HMAC, JWT verify, an X.509 parse), baselined before any site changes, and no PR may raise a count. The docs/security record of the area must be updated when a finding's code moves.
priority: 200
labels: [ready]
issue: 2146
stages:
  - id: s1-hash-mac
    title: WP83 S1 — hashes, MACs and key derivation
    goal: sha1, sha256, sha512, hmac, hkdf, ct, base64url and scram are cleared; the missing bench programs land first and are baselined. Waits for WP96 S1 (#2500) for the caller contract sites of `hkdfLabel`, `hkdfExpandLabelSha256`, `hkdfExpandLabelSha384`, `hkdfExpandLabelSha256Secret`, `hkdfExpandLabelSha384Secret`, `HmacSha256.digestInto`, `HmacSha256Scratch.finishInto`, `HmacSha384Scratch.finishInto`.
    verification: node tests/run.js std-panics && node tests/run.js instructions && node tests/run.js performance && node tests/run.js crypto && node tests/run.js link && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs && node scripts/gen-reference.mjs --check && node tests/nish-cmp.js && node scripts/security-scope.mjs
    issue: 2147
    todos:
      - id: s1-bench
        content: Add instruction-count programs to bench/instructions.json (see bench/README.md, Instruction counts, and bench/run.mjs) that call the functions this package changes - HKDF extract and expand, HMAC, a JWT verify and an X.509 parse, whichever the nine existing crypto kernels do not reach; baseline them on CI's runner before any site is changed, and take every count from CI's table, never a local run — see WP83 S1
        status: pending
      - id: s1-fix
        content: 'Remove or prove every site in std/crypto/sha1.ts, std/crypto/sha256.ts, std/crypto/sha512.ts, std/crypto/hmac.ts, std/crypto/hkdf.ts, std/crypto/ct.ts, std/crypto/base64url.ts, std/crypto/scram.ts the way #2103 did (no nish:unsafe, no made-up-value guards, a Result where the failure is real, a proof where unreachable) — see WP83 S1'
        status: pending
      - id: s1-security
        content: Update the docs/security std/crypto record where a fixed finding moved; keep every wipe and the constant-time property (the nish:secret wipe test under opt -O2 must still pass) — see WP83 S1
        status: pending
      - id: s1-pins
        content: Regenerate the pinned std line numbers, the checked goldens and docs/reference, and add the nish-cmp DECLARED and file exit entries the PR's IR moves need — see WP83 S1
        status: pending
      - id: s1-ratchet
        content: Lower tests/std-panics.json to the new exact per-module counts and lower each instruction count that fell to CI's figure, with the before and after table in the PR body — see WP83 S1
        status: pending
  - id: s2-cipher
    title: WP83 S2 — ciphers, curves, signatures and password hashing
    goal: ed25519 is cleared (22 to 0), and aes, chacha20poly1305, bcrypt and bcrypt-batch are lowered outside their constant-time copies; the 88 sites it left (x25519 not below its baseline) are stage S5's.
    verification: node tests/run.js std-panics && node tests/run.js instructions && node tests/run.js performance && node tests/run.js crypto && node tests/run.js link && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs && node scripts/gen-reference.mjs --check && node tests/nish-cmp.js && node scripts/security-scope.mjs
    issue: 2148
    todos:
      - id: s2-fix
        content: 'Remove or prove every site in std/crypto/aes.ts, std/crypto/chacha20poly1305.ts, std/crypto/x25519.ts, std/crypto/ed25519.ts, std/crypto/bcrypt.ts, std/crypto/bcrypt-batch.ts the way #2103 did (no nish:unsafe, no made-up-value guards, a Result where the failure is real, a proof where unreachable) — see WP83 S2'
        status: pending
      - id: s2-security
        content: Update the docs/security std/crypto record where a fixed finding moved; keep every wipe and the constant-time property — see WP83 S2
        status: pending
      - id: s2-pins
        content: Regenerate the pinned std line numbers, the checked goldens and docs/reference, and add the nish-cmp DECLARED and file exit entries the PR's IR moves need — see WP83 S2
        status: pending
      - id: s2-ratchet
        content: Lower tests/std-panics.json to the new exact per-module counts and lower each instruction count that fell to CI's figure, with the before and after table in the PR body — see WP83 S2
        status: pending
  - id: s3-pubkey
    title: WP83 S3 — P-256, P-384, RSA and JWT
    goal: p256, p384, rsa and jwt are cleared. Waits for WP96 S1 (#2500) for the caller contract sites of `JwtVerifier.constructor`.
    verification: node tests/run.js std-panics && node tests/run.js instructions && node tests/run.js performance && node tests/run.js crypto && node tests/run.js link && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs && node scripts/gen-reference.mjs --check && node tests/nish-cmp.js && node scripts/security-scope.mjs
    issue: 2149
    todos:
      - id: s3-fix
        content: 'Remove or prove every site in std/crypto/p256.ts, std/crypto/p384.ts, std/crypto/rsa.ts, std/crypto/jwt.ts the way #2103 did (no nish:unsafe, no made-up-value guards, a Result where the failure is real, a proof where unreachable) — see WP83 S3'
        status: pending
      - id: s3-security
        content: Update the docs/security std/crypto record where a fixed finding moved; keep every wipe and the constant-time property — see WP83 S3
        status: pending
      - id: s3-pins
        content: Regenerate the pinned std line numbers, the checked goldens and docs/reference, and add the nish-cmp DECLARED and file exit entries the PR's IR moves need — see WP83 S3
        status: pending
      - id: s3-ratchet
        content: Lower tests/std-panics.json to the new exact per-module counts and lower each instruction count that fell to CI's figure, with the before and after table in the PR body — see WP83 S3
        status: pending
  - id: s4-pki
    title: WP83 S4 — X.509 and the PKI
    goal: x509, pki, pki-roots and x509-random are cleared; a malformed certificate is a Result, never a panic.
    verification: node tests/run.js std-panics && node tests/run.js instructions && node tests/run.js performance && node tests/run.js crypto && node tests/run.js link && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs && node scripts/gen-reference.mjs --check && node tests/nish-cmp.js && node scripts/security-scope.mjs
    issue: 2150
    todos:
      - id: s4-fix
        content: 'Remove or prove every site in std/crypto/x509.ts, std/crypto/pki.ts, std/crypto/pki-roots.ts, std/crypto/x509-random.ts the way #2103 did (no nish:unsafe, no made-up-value guards, a Result where the failure is real, a proof where unreachable) — see WP83 S4'
        status: pending
      - id: s4-security
        content: Update the docs/security std/crypto record where a fixed finding moved — see WP83 S4
        status: pending
      - id: s4-pins
        content: Regenerate the pinned std line numbers, the checked goldens and docs/reference, and add the nish-cmp DECLARED and file exit entries the PR's IR moves need — see WP83 S4
        status: pending
      - id: s4-ratchet
        content: Lower tests/std-panics.json to the new exact per-module counts and lower each instruction count that fell to CI's figure, with the before and after table in the PR body — see WP83 S4
        status: pending
  - id: s5-cipher-residuals
    title: WP83 S5 — prove, remove or record the 88 cipher sites S2 left
    goal: Every one of the 88 sites S2 left in aes, chacha20poly1305, x25519, bcrypt and bcrypt-batch is proved or removed, inside the constant-time copies as well as outside them, with each copy kept in step; each site that stays is a prover gap with its reason in tests/std-panics.json and in its cipher's docs/security record, and the two drifted record anchors point at the code again.
    verification: node tests/run.js std-panics && node tests/run.js ct_asm && node tests/run.js crypto && node tests/run.js instructions && node tests/run.js performance && node tests/run.js link && node tests/run.js wasi && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs && node scripts/gen-reference.mjs --check && node tests/nish-cmp.js && node scripts/security-scope.mjs, and no count in bench/instructions.json rises on CI
    issue: 2283
    todos:
      - id: s5-format
        content: Add a residual list to tests/std-panics.json (one entry per function and kind, with its site count, reason and record anchor) and the tests/run.js std-panics checks that hold it to the sites found, with a fabricated mismatch that must fail — see WP83 S5, The residual format
        status: pending
      - id: s5-wrapping-sums
        content: Replace the u32-cast index sums in std/crypto/chacha20poly1305.ts (poly1305Le64, poly1305Absorb, chacha20Poly1305Seal) with sums the prover bounds or a Result, and add no new one in any S5 module — see WP83 S5, The no-wrapping-sum rule
        status: pending
      - id: s5-outside
        content: Prove or remove the sites outside the text-pinned copies in std/crypto/aes.ts, std/crypto/chacha20poly1305.ts and std/crypto/bcrypt-batch.ts, and in bcryptEncryptAt, bcryptCalibrate and bcryptCalibrateTime — see WP83 S5, The sites
        status: pending
      - id: s5-inside
        content: Prove or remove the sites inside the text-pinned copies (chacha20XorInto, aesEncryptBatch, f25519DecodeInto, f25519EncodeInto) and in bcrypt's generated round bodies through bench/crypto/bcrypt/gen-body.mjs, editing each tests/cases/ct_asm copy in the same commit with no data-dependent branch — see WP83 S5, Inside the constant-time copies
        status: pending
      - id: s5-record
        content: Write a residual entry for each site left, and one WP83 S5 row per record in docs/security/crypto-aead.md, crypto-ecc.md and crypto-bcrypt.md that lists every site fixed and every site kept with its reason and the check that fails without it; update their docs/security/README.md index rows — see WP83 S5, Records
        status: pending
      - id: s5-anchors
        content: Fix the drifted anchors at docs/security/crypto-k1.md line 89 (K1-3, base64url.ts) and docs/security/crypto-chacha20-hw.md line 60 (chacha20XorInto) against the file as this stage leaves it — see WP83 S5, Anchors
        status: pending
      - id: s5-pins
        content: Regenerate the pinned std line numbers, the checked goldens and docs/reference, add the nish-cmp DECLARED and file exit entries the IR moves need, and lower tests/std-panics.json to the exact new counts with the before and after table in the PR body — see WP83 S5, Pins and ratchet
        status: pending
  - id: s6-hkdf-labels
    title: WP83 S6 — an HKDF label with a character above U+007F is refused, not truncated
    goal: hkdfLabel, hkdfLabelInto, hkdfLabelOrNull and the held derive path refuse a label or prefix holding any code unit above 0x7F, answering null or false the way the length refusals do, so two labels can no longer build one HkdfLabel (owner decision 2026-12-02 — refuse, not UTF-8 encode).
    issue: 2520
    verification: node tests/run.js crypto && node tests/run.js link && node tests/run.js std-panics && node tests/run.js instructions && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs && node scripts/gen-reference.mjs --check && node tests/self/goldens.js && node tests/nish-cmp.js
    todos:
      - id: s6-refuse
        content: Add the above-0x7F refusal to every charCodeAt label and prefix write in std/crypto/hkdf.ts (about lines 441, 823 and 827) and document it on each public Expand-Label form — see WP83 S6
        status: pending
      - id: s6-test
        content: Add a tests/link case that derives with a non-ASCII label and fails when the check is removed, including the two-labels-one-key example from the issue — see WP83 S6
        status: pending
      - id: s6-record
        content: Add a K1 row to docs/security/crypto-k1.md citing the test, and update its docs/security/README.md row — see WP83 S6
        status: pending
  - id: s7-review-leftovers
    title: WP83 S7 — crypto and TLS review leftovers from the examples-strict run
    goal: 'The non-blocking crypto and TLS findings from #2489''s review (via #2497) are fixed or recorded - Sha256.absorbWindow''s silent no-op, a buffer pool of size 0, fetch''s untested arms, the key-schedule Held callers that drop the boolean, and the stale hmac line pins in the crypto record.'
    verification: node tests/run.js crypto && node tests/run.js net && node tests/run.js link && node tests/run.js std-panics && node tests/run.js instructions && node tests/run.js performance && node tests/run.js spec && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs && node scripts/gen-reference.mjs --check && node scripts/security-scope.mjs && node tests/self/goldens.js && node tests/nish-cmp.js
    issue: 2654
    todos:
      - id: s7-absorb
        content: Make Sha256.absorbWindow (std/crypto/sha256.ts:606) refuse an out-of-range window visibly or prove its one caller in range — see WP83 S7
        status: pending
      - id: s7-pool-fetch
        content: Decide and test std/net/buffer-pool.ts at size 0, and add tests/link cases for fetch's untested arms — see WP83 S7
        status: pending
      - id: s7-held
        content: Make the tests/link callers of the key-schedule Held functions read the boolean they answer — see WP83 S7
        status: pending
      - id: s7-docs
        content: Fix the stale std/crypto/hmac.ts line pins in docs/security/crypto-k1.md and the base64EncodeInto message — see WP83 S7
        status: pending
---

# WP83 — std panic-free for std/crypto

## Context

std/crypto holds 1067 distinct unproven, non-OOM, non-call, non-unchecked panic sites as of 071ed014 (crypto/sha1 31, crypto/sha256 43, crypto/sha512 40, crypto/hmac 51, crypto/hkdf 60, crypto/ct 2, crypto/base64url 38, crypto/scram 1, crypto/aes 94, crypto/chacha20poly1305 87, crypto/x25519 4, crypto/ed25519 22, crypto/bcrypt 132, crypto/bcrypt-batch 42, crypto/p256 64, crypto/p384 7, crypto/rsa 65, crypto/jwt 89, crypto/x509 107, crypto/pki 61, crypto/pki-roots 24, crypto/x509-random 3). This package removes or proves them without touching what the code computes: secret handling stays a Secret that is wiped (nish:secret), and the constant-time paths stay constant-time, so no fix may add a data-dependent branch. Crypto already has nine instruction-count kernels in bench/instructions.json; the first todo adds only what they miss (HKDF, HMAC, JWT verify, an X.509 parse), baselined before any site changes, and no PR may raise a count. The docs/security record of the area must be updated when a finding's code moves.

Examples unblocked: none directly; crypto sites also reach the TLS and QUIC examples of WP82.

## Rules every stage of this package follows

1. **The panic order is WP80's rule 1** ([wp80-std-panics-examples.plan.md](wp80-std-panics-examples.plan.md)): a compile error where the compiler can know (types, a caller contract, a total call), then a `Result`, and no `misuse` and no `kept` panic. A slice, index, overflow or array-length site is a proof first, and a prover gap stays counted. A wrap is spelled, never cast (`CLAUDE.md`). The compiler work is WP96 (#2499): comparisons against a constant are S1 (#2500), a fault check on a literal config is S2 (#2501).
2. Each PR lowers `tests/std-panics.json` to the new exact counts (`node tests/run.js std-panics` fails on a fall that is not written back).
3. Drop every opt-out the PR makes unneeded: the example's header comment, its `// smoke: args --allow-panics`, the guide markers and their sentences. The stale opt-out check (`node tests/run.js performance`) fails otherwise.
4. Regenerate every pinned `std/<file>.ts:LINE:COL` (`tests/link/*/expected.caps.json`, `tests/wordings/*.err`, `docs/reference/diagnostics/`; grep `std/<file>.ts:[0-9]`), the checked goldens (`node tests/self/goldens.js --update`) and the reference (`node scripts/gen-reference.mjs`).
5. Declare nish-cmp moves: `DECLARED` entries in `tests/nish-cmp.js` for every corpus program whose IR moves, and `file: "exit"` entries for a program that flips between refused and compiled or calls a new `std/` export (the seed refuses it). Run nish-cmp locally with `MAX_ROWS` raised in an uncommitted scratch copy to see every row.
6. Performance must improve as the work goes. A PR that removes a panic site may not raise any count in `bench/instructions.json` (`CLAUDE.md`, "Definition of done"); a count that falls is lowered in that PR. Where a proof needs a slower form, teach the prover instead, as #2303 did for `new Array` lengths and slice ranges; only where that cannot be done is the raise recorded in the file's `raises`, with a measured reason (`node bench/run.mjs --instructions --update --raise <row> --why "..."`; `bench/README.md`, "Raising a baseline"). CI's `lint` job compares every row against the merge-base's file and fails on a raise `raises` does not record. Every new or lowered count is taken from the table CI's runner prints (the instructions check in the bench shard), never from a local cachegrind run, and `bench/instructions.json` is never lowered from a local run. Each PR body shows the before and after table.

## The tier each former kept panic takes

Each function below held an explicit panic the old policy kept as a caller's contract. Under WP80's rule 1 it takes one of these tiers, and none stays as `misuse` or `kept`.

- **types**, a type makes the bad value unwritable: `hkdfCheckHash`, `hkdfHeldDerive`, `HmacKey.constructor`.
- **caller contract (waits for WP96 S1 (#2500))**, the check stays in the callee as a caller contract: `hkdfLabel`, `hkdfExpandLabelSha256`, `hkdfExpandLabelSha384`, `hkdfExpandLabelSha256Secret`, `hkdfExpandLabelSha384Secret`, `HmacSha256.digestInto`, `HmacSha256Scratch.finishInto`, `HmacSha384Scratch.finishInto`, `JwtVerifier.constructor`.
- **Result**, an error code, `null`, `false` or a `Result`: `base64urlEncode`, `base64StdPadEncode`, `base64StdPadEncodeInto`, `base64StdPadDecodedLength`, `Sha512Engine.absorb`, `hkdfCheckOutput`, `hkdfExpandLabelInto`, `HmacSha256Scratch.begin`, `HmacSha384Scratch.begin`, `hmacKeyedInto`, `hmacKeyedVerify`, `Sha256.update`.

The types, total, `Result` and proof work starts now; a stage's caller-contract and compile-time-config sites wait for the WP96 stage named in its section.

## Stages

### S1 — hashes, MACs and key derivation

sha1, sha256, sha512, hmac, hkdf, ct, base64url and scram are cleared; the missing bench programs land first and are baselined.

Sites as of 071ed014 (266): crypto/sha1 31, crypto/sha256 43, crypto/sha512 40, crypto/hmac 51, crypto/hkdf 60, crypto/ct 2, crypto/base64url 38, crypto/scram 1. Kinds: overflow 105, index 75, panic 59, range 15, array-length 12.

Waits for WP96 S1 (#2500) for the caller contract sites of `hkdfLabel`, `hkdfExpandLabelSha256`, `hkdfExpandLabelSha384`, `hkdfExpandLabelSha256Secret`, `hkdfExpandLabelSha384Secret`, `HmacSha256.digestInto`, `HmacSha256Scratch.finishInto`, `HmacSha384Scratch.finishInto`.

Explicit panics to fix, not kept (their reasons were internal invariants or unreachable guards, not a contract the doc states): `sha1Compress`, `sha256`, `Sha256.copy`, `sha256Compress`, `sha384`, `sha512`, `scramClientProofExposed`, `sha1`, `hmacSha256`, `hmacSha384`, `hmacSha512`, `hmacCheckKey`, `hkdfExtractInto`, `Sha256.digestInto`, `Sha1.digestInto`.

### S2 — ciphers, curves, signatures and password hashing

S2 set out to clear aes, chacha20poly1305, x25519, ed25519, bcrypt and bcrypt-batch. It merged as #2184 (81c01dcd) having cleared only ed25519 (22 to 0). It lowered aes (94 to 24), chacha20poly1305 (87 to 39), bcrypt (132 to 16) and bcrypt-batch (42 to 5) outside the constant-time copies `tests/cases/ct_asm_*.ts` pins and bcrypt's generated round bodies. It left x25519 at its baseline (4), because the edit that cleared it moved `f25519DecodeInto` and `f25519EncodeInto` away from their ct_asm copies. Neither `tests/std-panics.json` nor any record gave a reason for the 88 sites left (#2283). Stage S5 proves, removes or records them.

Sites as of 071ed014 (381): crypto/aes 94, crypto/chacha20poly1305 87, crypto/x25519 4, crypto/ed25519 22, crypto/bcrypt 132, crypto/bcrypt-batch 42. Kinds: index 207, overflow 151, array-length 14, slice 4, divide 3, panic 2.

### S3 — P-256, P-384, RSA and JWT

p256, p384, rsa and jwt are cleared.

Sites as of 071ed014 (225): crypto/p256 64, crypto/p384 7, crypto/rsa 65, crypto/jwt 89. Kinds: overflow 141, index 56, array-length 24, panic 4.

Waits for WP96 S1 (#2500) for the caller contract sites of `JwtVerifier.constructor`.

Explicit panics to fix, not kept (their reasons were internal invariants or unreachable guards, not a contract the doc states): `p256HmacInto`.

### S4 — X.509 and the PKI

x509, pki, pki-roots and x509-random are cleared; a malformed certificate is a Result, never a panic.

Sites as of 071ed014 (195): crypto/x509 107, crypto/pki 61, crypto/pki-roots 24, crypto/x509-random 3. Kinds: overflow 113, index 62, slice 13, array-length 3, io-exit 2, divide 1, pop 1.

## WP83 S5 — prove, remove or record the 88 cipher sites S2 left

S2 (#2184, 81c01dcd) left 88 unproven, non-explicit sites in five modules, and nothing says why any of them stays (#2283). The owner decided on #2283 that WP83 clears them where it can, inside the constant-time copies as well as outside, and records a reason for each site that stays. WP83 (#2146) closes when this stage merges.

The rules of this package (above) apply, and so does the rule the owner set on #2219: no site is cleared by a sum cast through `u32` so that it wraps instead of panicking (see "The no-wrapping-sum rule").

### The sites

As of main 1908baed (`--emit-panics` on each module, counted the way `node tests/run.js std-panics` counts):

| Module | Function | Sites | Pinned copy |
| --- | --- | --- | --- |
| aes (24) | `aesAddRoundKey` | index 3, overflow 1 | unchecked copy in `ct_asm_aes` |
| | `aesEncryptBatch` | overflow 2 | **text-pinned** ("ct_asm_aes's loop copies match") |
| | `aesGcmSeal` | array-length 1, overflow 2, index 1 | — |
| | `aesGcmOpen` | array-length 1, index 1 | — |
| | `aesStore32` | index 2, overflow 1 | — |
| | `aesStore64` | overflow 1 | — |
| | `aesSbox`, `aesShiftRows`, `aesMixColumns`, `ghashMultiply` | index 1 each | unchecked copy in `ct_asm_aes` |
| | `aesGcmTag`, `aesKeyInto`, `aesLoad32`, `aesScheduleInto` | index 1 each | — |
| chacha20poly1305 (39) | `chacha20XorInto` | index 11, overflow 18 | **text-pinned** ("ct_asm_chacha20poly1305's loop copies match") |
| | `poly1305Le64` | index 2, overflow 1 | unchecked copy (`ctPoly1305Le64`) |
| | `chacha20Poly1305TagMatch` | index 2 | unchecked copy |
| | `chacha20Word` | index 1 | unchecked copy |
| | `chacha20`, `chacha20QuarterRound`, `chacha20Poly1305Seal`, `chacha20Poly1305Open` | array-length 1 each | — |
| x25519 (4) | `f25519DecodeInto`, `f25519EncodeInto` | overflow 2 each (`:529`, `:535`, `:589`, `:593`) | **text-pinned** ("ct_asm_x25519's copies match") |
| bcrypt (16) | `bcryptEncryptAt` | index 8 | — |
| | `bcryptBody2` to `bcryptBody6` | overflow 1 each | generated by [bench/crypto/bcrypt/gen-body.mjs](../../bench/crypto/bcrypt/gen-body.mjs) |
| | `bcryptCalibrate` | overflow 2 | — |
| | `bcryptCalibrateTime` | overflow 1 | — |
| bcrypt-batch (5) | `BcryptBatcher.waitNanos` | overflow 2 | — |
| | `BcryptBatcher.pending`, `BcryptBatcher.run` | overflow 1 each | — |
| | `bcryptBatchLane` | index 1 | — |

"Text-pinned" means a `tests/run.js` check compares the copy's text with the module's, so the two change in one commit. "Unchecked copy" means the `ct_asm` case holds its own version, indexed with `uncheckedGet`, that no check compares; keep it in step by hand where the module's arithmetic or control flow changes.

### Approach

- **Per site, keyed by function and kind, not by line.** A residual entry names a module, a function, the count of each kind it keeps, the reason and the record row. Line numbers move with every edit to the file (rule 4 already regenerates three sets of pins), and a function-and-kind key still gives every site exactly one reason. Where one function keeps sites for two different reasons, it gets two entries, each with a `lines` note in its reason.
- **Inside a copy the `ct_asm` check reads, only a proof.** A `Result` or an early return is a conditional branch the assembly check refuses. A length check on public sizes, hoisted to the entry of a function the check does not read, is fine. Inside a function the check reads, a site goes only when the prover discharges it (a literal-sized buffer, an index masked to a bound the array is known to have, a loop bound the prover reads), or it stays with a reason.
- **What counts as a wrapping sum.** The #2219 rule forbids a `u32` cast that stands in for a bounds or overflow check on an index, a length or an offset. Arithmetic that the algorithm defines modulo 2^32 is not that: it stays where it is held in `u32` all the way through, and where it is computed on an `i32` it is written `wrappingAdd`, `wrappingSub` or `wrappingMul` from `nish:unsafe`, never cast through `u32` (owner's rule; `CLAUDE.md`, "A wrap is spelled, never cast"). Examples are GCM's `inc32` counter (`aes.ts:1115`), ChaCha20's block counter, the cipher's own word arithmetic, and bcrypt's masked character classes (`bcrypt.ts:220`).

### The residual format

Add to [tests/std-panics.json](../../tests/std-panics.json), beside `kept`:

```json
"residual": [
  {
    "module": "std/crypto/chacha20poly1305.ts",
    "function": "chacha20XorInto",
    "sites": { "index": 11, "overflow": 18 },
    "reason": "…",
    "record": "docs/security/crypto-aead.md#…"
  }
]
```

In the std-panics section of [tests/run.js](../../tests/run.js) (where `keptOf` is):

- **Coverage.** For every module that has a residual entry, each counted non-`panic` site must fall in a function and kind that some entry names. The entry's count must equal the number of such sites found, so a fall and a new site both fail, naming the entry.
- **Anchors.** Every entry's `record` is a file that exists, and its text names the function.
- **No vacuous pass.** Factor the comparison into a function. Hold it to one fabricated mismatch (an entry with a count one too high) that must fail, the way `ct_asm_refused` keeps the assembly check honest.
- `--update-std-panics` leaves `residual` as written, as it does `kept`. A count that moves is edited by hand, so its reason is read again.
- Describe the list in the file's `note` and in the section's header comment. Describe it in [docs/LANGUAGE.md](../../docs/LANGUAGE.md), "Panics the standard library keeps", only if that section describes `kept`'s file format.

### The no-wrapping-sum rule

S2 cleared three sites in [std/crypto/chacha20poly1305.ts](../../std/crypto/chacha20poly1305.ts) with exactly the cast #2219 forbids:

- `:454` `poly1305Le64(m, toI32(toU32(at) + 8))`;
- `:586` `toI32(toU32(at) + (toU32(whole) << 4))`, in `poly1305Absorb`'s whole-blocks loop, whose head `ct_asm_chacha20poly1305` pins (`ctPoly1305AbsorbWhole`);
- `:738` `toI32(toU32(len) + toU32(POLY1305_TAG_SIZE))` in `chacha20Poly1305Seal`.

Replace each one with a sum the prover bounds. For `:738`, a plaintext too long for its sealed length is a real failure, so `chacha20Poly1305Seal` answers its refusal (`null`) for it, with a test at that length under `--number-mode f64`. A site this brings back is one of this stage's to prove or record. Add no `toI32(toU32(` index or length sum to any of the five modules. `git grep -c 'toI32(toU32(' std/crypto/chacha20poly1305.ts` goes from 3 to 0. bcrypt's 4, which are its masked character classes, stay.

### Inside the constant-time copies

- **`chacha20XorInto`** (29 sites) is the largest group. Proving its window (the caller has checked `srcAt + len` and `dstAt + len`) changes its text, so make the same edit to the copy in [tests/cases/ct_asm_chacha20poly1305.ts](../../tests/cases/ct_asm_chacha20poly1305.ts) and regenerate its `.ll`.
- **`aesEncryptBatch`** works the same way, with [tests/cases/ct_asm_aes.ts](../../tests/cases/ct_asm_aes.ts).
- **`f25519DecodeInto` and `f25519EncodeInto`:** S2's wrapping-helper edit is the forbidden kind of fix, so it does not come back. Prove the bit counters' bounds (`:529`, `:535`, `:589`, `:593`) and edit [tests/cases/ct_asm_x25519.ts](../../tests/cases/ct_asm_x25519.ts) to match, through the rewrites its check applies.
- **The bcrypt round bodies** are edited in `bench/crypto/bcrypt/gen-body.mjs` and regenerated, never by hand. The barrier check ("bcrypt barrier: after opt -O3 all 16 of bcryptBody's half-rounds…") must still pass.
- **The unchecked copies:** `ct_asm_aes`'s round functions and `ct_asm_chacha20poly1305`'s `ctChacha20Word`, `ctPoly1305Le64` and `ctChacha20Poly1305TagMatch` change only where the module's control flow or arithmetic changes.

`node tests/run.js ct_asm` passes on every target it reads, with the same functions checked as before. No fix adds a branch on a secret, and no checked function gains a branch.

### Records

Each module gets one WP83 S5 row in its record, in the form of ECC-11 in [docs/security/crypto-ecc.md](../../docs/security/crypto-ecc.md). The row gives the count before and after by kind, each site fixed by function and how, and each site kept with its reason and residual entry. It cites the check that fails without each property it states: the std-panics residual check, the copy check, a `tests/link` case.

| Module | Record |
| --- | --- |
| aes, chacha20poly1305 | [docs/security/crypto-aead.md](../../docs/security/crypto-aead.md) (and [crypto-chacha20-hw.md](../../docs/security/crypto-chacha20-hw.md) where `chacha20XorInto`'s guard changes) |
| x25519 | [docs/security/crypto-ecc.md](../../docs/security/crypto-ecc.md) |
| bcrypt, bcrypt-batch | [docs/security/crypto-bcrypt.md](../../docs/security/crypto-bcrypt.md) |

Update each record's row in [docs/security/README.md](../../docs/security/README.md) where its counts change.

### Anchors

Fix these two after the code edits, against the file as the stage leaves it. Both records state a base commit, so name the commit the new lines are read at (as ECC-11's "names at" does) rather than re-basing the record.

- [docs/security/crypto-k1.md](../../docs/security/crypto-k1.md) line 89 (K1-3) cites `std/crypto/base64url.ts:110` and `:75`. Point them at `base64urlDecode`'s and `base64urlEncode`'s length guards.
- [docs/security/crypto-chacha20-hw.md](../../docs/security/crypto-chacha20-hw.md) line 60 cites `chacha20poly1305.ts:258`, now a `*/` line. Point it at `chacha20XorInto`'s guard.

### Pins and ratchet

Follow rules 2 to 6. Run `node tests/run.js std-panics --update-std-panics` and check that the five modules' counts equal the residual entries. The bench kernels that reach this code are `crypto-aes128gcm-seal`, `crypto-chacha20poly1305-seal` and `crypto-x25519` in [bench/instructions.json](../../bench/instructions.json); none may rise. bcrypt has no instruction kernel, so a change to the round bodies also runs `node bench/crypto/bcrypt/run.mjs` interleaved against main and reports the band in the PR body.

### Done when

- Every site in the table is proved, removed, or covered by a residual entry with a reason.
- x25519 is below its baseline of 4, or each of its sites has a residual entry that says why no proof holds.
- `chacha20poly1305.ts` has no `toI32(toU32(` sum left.
- The two anchors are fixed.
- The verification line passes, and the PR body states how many figures and `check(...)` strings it checked in the records it edits.

### Out of scope

The sites S1, S3 and S4 left in their modules are not in scope: base64url, hmac, jwt, pki-roots, x509-random and x509, which their own records already cover. A residual entry for those modules is a later change. So is making the residual coverage check apply to every std/ module.

## WP83 S6 — an HKDF label with a character above U+007F is refused, not truncated

Issue #2520 (found in review of #2519). [`std/crypto/hkdf.ts`](../../std/crypto/hkdf.ts) writes an HKDF label one UTF-16 code unit at a time as `toU8(toI32(label.charCodeAt(k)))` (about lines 441, 823 and 827), and checks `label.length > 249` in code units, while RFC 8446 §7.1 counts bytes. `toU8` truncates, so a code unit above 0xFF keeps only its low byte and two different labels (for example `"š"`, U+0161, and `"a"`, 0x61) build the same `HkdfLabel` and derive the same key. No TLS or QUIC caller reaches it (they pass ASCII literals); a user program calling `hkdfExpandLabelSha256`/`384`, their `Secret` and held twins, or `hkdfExpandLabelInto` does.

**Decision (owner, 2026-12-02): refuse.** A label or prefix holding any code unit above 0x7F answers `null` (the one-shot and `Secret` forms) or `false` (the `*Into` and `*Held` forms), the way the length refusals already answer. It is not UTF-8 encoded.

- Add the check to every label and prefix write path, before any byte is written, and leave the derived key of every ASCII label byte-identical (the TLS 1.3 and QUIC vectors still pass).
- Document the refusal in each public Expand-Label form's doc comment (`@returns`).
- A `tests/link` case derives with a non-ASCII label, expects the refusal, and fails when the check is removed. It also shows the two labels above no longer derive one key.
- A K1 row in [`docs/security/crypto-k1.md`](../../docs/security/crypto-k1.md) (Fixed, citing the test) and its [`docs/security/README.md`](../../docs/security/README.md) row.
- Rerun vector's `check` and `mutate` on the HKDF contract if one exists. No `bench/instructions.json` row may rise.

## WP83 S7 — crypto and TLS review leftovers from the examples-strict run

From #2497 (crypto and TLS part, from the review of #2489). Confirm each item is still live on `main` first; drop any a later PR fixed and say so in the PR body. Already gone on 2026-12-02 and out of scope: the HMAC second digest (a second `digestInto` answers `false`), the `tls-certificates.md` opt-out, and the `getRandomValues` callers (#2614).

- `Sha256.absorbWindow` ([`std/crypto/sha256.ts:606`](../../std/crypto/sha256.ts)) absorbs nothing on an out-of-range window. Its only caller passes a fixed in-range window: prove that window and drop the silent branch, or answer `false`.
- [`std/net/buffer-pool.ts`](../../std/net/buffer-pool.ts) with size 0: pin what it does with a `tests/run.js` check, and refuse it at construction if it is meaningless.
- `std/net/fetch.ts` arms the review found untested: a `tests/link` case for each.
- The `tests/link` callers of the key-schedule `*Held` functions drop the boolean they answer: read it and fail the case on `false`.
- Stale `std/crypto/hmac.ts` line pins in [`docs/security/crypto-k1.md`](../../docs/security/crypto-k1.md) (check every `hmac.ts:NNN` against the file), and the `base64EncodeInto` message.

**Owns:** `std/crypto/sha256.ts`, `std/crypto/hmac.ts`, `std/net/buffer-pool.ts`, `std/net/fetch.ts`, `std/base64.ts`, `tests/link/crypto_held_derive/**`, `tests/link/crypto_tls_held_*/**`, `tests/link/net_tls_client_refusals/**`, `tests/link/net_fetch_*/**`, `tests/link/net_buffer_pool_*/**`, `tests/link/crypto_sha256_*/**`, `tests/link/crypto_hmac_*/**`, `tests/link/std_base64_*/**`, `tests/run.js`, `tests/nish-cmp.js`, `tests/std-panics.json`, `bench/instructions.json`, `docs/security/**`, `docs/guide/**`, `docs/wp48-layout-survey.txt`, `docs/wp67-error-causes.md`, `examples/**` (opt-out header lines only); generated, regenerated with the repo's tooling and never hand-edited: `tests/self/goldens/checked/**`, `tests/differential/goldens/**`, `docs/reference/**`, `scalar.config.json`, `docs/IR_COOKBOOK.md`, `tests/wordings/*.err`, `tests/link/*/expected.caps.json`, `tests/link/*/expected.panics`, `docs/reference/diagnostics/**`, `examples/break-web/help.ts`, `docs/site/break/**`.

**Merge:** this stage edits `std/crypto` (the `/feature` merge gate's sensitive paths), so it is built, reviewed and brought to green, then waits for the owner's merge.

Where each item stands on `main` at 0ec4c9f6 (refined 2026-12-04; line numbers move, so re-find them):

- **absorbWindow.** [`std/crypto/sha256.ts:606`](../../std/crypto/sha256.ts) calls `sha256Absorb` with the window unchecked; its one caller is `HmacSha256.tagInto` at [`std/crypto/hmac.ts:382`](../../std/crypto/hmac.ts) (`this.outer.absorbWindow(this.innerDigest, HMAC_FROM, SHA256_SIZE)`). Sha512's `absorbWindow` is out of scope. HMAC-SHA256 output stays byte-identical, and the instruction-count rows that reach `tagInto` may not rise.
- **BufferPool at size 0.** Since #2489 a `size` of 0 lends empty buffers and a `ceiling` at or below 0, or a `size` below 0, lends none (`buffer-pool.ts` constructor doc and `tryTake`). Its constructor callers (`quic-stream.ts`, `http3-server.ts`, `http2.ts`, `tls/record-server.ts`, `tls/record.ts`, `http3.ts`) are not this stage's: if refusing at construction would change any of them, pin the current behaviour with the check and record the refusal as an open finding in the record that scopes `buffer-pool.ts` instead.
- **fetch's untested arms** are the failure arms #2489 (fb7d146b) added to [`std/net/fetch.ts`](../../std/net/fetch.ts): `httpClientProxyAuth`'s too-long credential (null past 1,610,612,733 bytes), `FetchPool`'s empty-probe test (`probe.length > 0`), `httpClientReadRawAsync`'s two read-window refusals, and `httpClientWriteRawAsync`'s write-window refusal. Each gets a `tests/link` case that reaches it and fails when its guard is removed, or a proof that drops it; an arm neither can reach (a 1.6 GB credential) is named as untested in the PR body and under [`docs/security/fetch.md`](../../docs/security/fetch.md)'s open findings.
- **Held callers.** `tests/link/crypto_held_derive/main.ts` calls `tlsHandshakeSecretHeld`, `tlsDeriveSecretHeld` and `tlsMasterSecretHeld` as bare statements (about lines 256, 259, 267, 274, 279 and 312). Check `crypto_tls_held_hash`, `crypto_tls_held_length` and `net_tls_client_refusals` the same way.
- **crypto-k1.md** cites `hmac.ts:138`, `:696`, `:700`, `:714`, `:732`, `:787` and `:898`. The `base64EncodeInto` message is #2497's Docs item: find it, fix it, or say it is gone.
- A change to `sha256.ts`, `hmac.ts` or `base64.ts` reruns vector's `check` and `mutate` on `contracts/rfc6234-sha256.json`, `contracts/rfc4231-hmac-sha2.json` or `contracts/rfc4648-base64.json` ([`contracts/README.md`](../../contracts/README.md)). A new failing return or error path lands with the check that reaches it (`CLAUDE.md`).
