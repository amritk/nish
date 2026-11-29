---
name: std panics — HKDF, HMAC and SHA-512 answer instead of panicking
overview: A program that calls HKDF builds with --emit-panics --json and gets no open hkdf.ts, hmac.ts or sha512.ts entry. The hash choice becomes an enum, so a bad hash is a compile error. Every window, state and length check answers false or null, as Sha256.update already does (#2498). The 69 #2493 entries leave tests/downstream-report/known.json.
spec: https://github.com/amritk/nish/issues/2128
priority: 60
issue: 2493
stages:
  - id: s1-sha512-hmac
    title: KDF S1 — SHA-512/384 and HMAC answer false where they panicked, and the HMAC hash is an enum
    goal: sha512.ts and hmac.ts have no root panic site a downstream --emit-panics report lists as open, their callers in std/ handle the answer, and the 23 sha512.ts and hmac.ts entries plus the hkdf.ts entries that pointed at the HMAC/SHA-512 methods leave known.json.
    verification: node tests/run.js downstream-report && node tests/run.js crypto_ && node tests/run.js secret && node tests/run.js net_tls && node tests/run.js net_quic && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs && node scripts/gen-reference.mjs --check && node bench/run.mjs --instructions --check && node tests/nish-cmp.js
    status: pending
    todos:
      - id: s1-sha512
        content: Make Sha512Engine.absorb answer false on update-after-digest and on a bad window (absorbAll and absorbWhole forward it), and make Sha512.update and Sha384.update return boolean, keeping tryUpdate as an alias with the same answer, as Sha256.update does at std/crypto/sha256.ts:529
        status: pending
      - id: s1-hmac-update
        content: Make HmacSha384 and HmacSha512 update and digest answer false or null where they now reach a panicking Sha384/Sha512.update, matching the existing HmacSha256 forms
        status: pending
      - id: s1-hmac-scratch
        content: Make HmacSha256Scratch and HmacSha384Scratch begin and finishInto return the boolean their tryBegin/tryFinishInto twins already return (twins kept as aliases), and handle the answer at std/net/quic.ts, std/net/quic-listener.ts and std/net/tls/schedule.ts (a proof where the window is constant, a propagated false otherwise)
        status: pending
      - id: s1-hmac-key
        content: Replace HmacKey's i32 hash with an HmacHash enum, so a hash other than SHA-256/384/512 is a compile error (rule 1), and port std/crypto/jwt.ts:367 and its tests
        status: pending
      - id: s1-hmac-keyed
        content: Make hmacKeyedInto return boolean (false on a wiped key or a bad window) and hmacKeyedVerify answer false on a bad message window, and handle the answer at std/crypto/jwt.ts:1901
        status: pending
      - id: s1-callers
        content: Handle the new boolean at every std/ caller (ed25519.ts Sha512.update x6, tls/schedule.ts Sha384.update) and port the tests/link programs; each new failing return gets a tests/link or tests/run.js check that fails when its guard is removed
        status: pending
      - id: s1-pins
        content: Drop the fixed entries from tests/downstream-report/known.json and the counts in tests/std-panics.json; regenerate the std line pins, docs/reference, the goldens and the cookbook; add nish-cmp DECLARED entries; update docs/guide/using-nish/auth.md and standard-library.md and the security record that names these functions; rerun vector check and mutate on the sha512/hmac contracts
        status: pending
  - id: s2-hkdf
    title: KDF S2 — HKDF takes an enum hash and answers false or null where it panicked
    goal: hkdf.ts has no root or call site a downstream --emit-panics report lists as open, TLS and QUIC handle every new answer, and known.json holds no #2493 entry.
    verification: node tests/run.js downstream-report && node tests/run.js crypto_ && node tests/run.js secret && node tests/run.js net_tls && node tests/run.js net_quic && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs && node scripts/gen-reference.mjs --check && node bench/run.mjs --instructions --check && node tests/nish-cmp.js
    status: pending
    todos:
      - id: s2-hash-enum
        content: Replace hkdf.ts's exported hashLength i32 parameters (hkdfExtractInto, hkdfExpandInto, hkdfExpandLabelInto, hkdfExpandLabelHeldInto and their try twins) with an HkdfHash enum plus a length accessor, so hkdfCheckHash's panic becomes a compile error; port the TLS/QUIC suite-to-hash mapping onto it
        status: pending
      - id: s2-label
        content: Make hkdfLabel's bounds (length 0-255, label 1-249, context up to 255) answer null through hkdfLabelOrNull, so hkdfExpandLabelSha256/384 return u8[] | null and the Secret forms Secret<u8[]> | null; propagate through quicPacketExpandLabel and tlsExpandLabel
        status: pending
      - id: s2-into
        content: Make hkdfExtractInto, hkdfExpandLabelInto, hkdfExpandLabelHeldInto, hkdfExpandLabelSha256Held/Sha384Held and hkdfHeldDerive return boolean, and hkdfExpandInto answer false on a bad output window (hkdfCheckOutput); try twins kept as aliases; std callers in quic-packet.ts and tls/schedule.ts handle the answer
        status: pending
      - id: s2-mac
        content: Make the private hkdfMac* helpers forward the boolean S1 gave the HMAC Scratch methods and Sha512Engine.absorbAll, so their call entries leave the report
        status: pending
      - id: s2-secret
        content: Keep every Secret intermediate a Secret<T> wiped on the new false/null paths too (the early returns), with the wipe checks in tests/wipes still green
        status: pending
      - id: s2-pins
        content: Drop the remaining #2493 entries from known.json and the hkdf counts from tests/std-panics.json; regenerate pins, reference, goldens and cookbook; add nish-cmp DECLARED entries; update the guide and security records (tls.md, quic.md and the HKDF record); rerun vector check and mutate on the hkdf contract; list every TLS/QUIC signature change in the PR body
        status: pending
---

# std panics — HKDF, HMAC and SHA-512

Issue: [#2493](https://github.com/amritk/nish/issues/2493). Policy: [#2128](https://github.com/amritk/nish/issues/2128)'s
"Panic policy (owner, 2026-11-29, revised)": std keeps no `misuse`; each site
takes the first that applies — a compile error, then a Result / -1 / null /
false where the module already answers that way, then a proof.

## Where it stands (main 7d55676c)

`tests/downstream-report/known.json` pins 69 entries owned by `#2493`:
`hkdf.ts` 46, `hmac.ts` 18, `sha512.ts` 5. The open predicate in
`tests/run.js` (downstream-report check) is `kind !== "oom" && kind !==
"unchecked" && proven !== true`; it fails on an added entry, on a fixed
entry still listed, and on an unowned one, so each PR drops exactly the
entries it fixes.

Root panics:

- `sha512.ts`: `Sha512Engine.absorb` 380 (update after digest) and 383 (window).
- `hmac.ts`: the Scratch `begin`/`finishInto` (802, 912, 1001, 1109) that wrap
  their `try` twins; `HmacKey.constructor` 1478 (unknown hash); `hmacKeyedInto`
  1603/1606/1609; `hmacKeyedVerify` 1646.
- `hkdf.ts`: `hkdfLabel` 464/467/469; the four Expand-Label `u8[]`/`Secret`
  forms (491, 515, 546, 575); `hkdfCheckHash` 640; `hkdfCheckOutput` 647;
  `hkdfExpandLabelInto` 1012–1026; `hkdfHeldDerive` 1122.

The rest are call entries into those.

## Decisions this plan takes

- **Hash choice is an enum** (rule 1; #2493 names "an `enum` hash choice").
  `HmacKey` takes `HmacHash`, and the exported HKDF `hashLength: i32`
  parameters take `HkdfHash`. Every std caller passes a variable today
  (`hashLength`, `quicPacketSecretLength(aead)`), so TLS and QUIC carry the
  enum from the suite instead of an int.
- **Windows, state and label bounds answer false or null** (rule 2). These
  modules already answer that way through their `try` twins and
  `hkdfLabelOrNull`, and `Sha256.update → boolean` (#2498) is the precedent.
  WP96 caller contracts are not used: a contract's own panic is still listed
  by the downstream report (it does not skip `obligation: true`), and the
  callers pass runtime windows.
- **The `try` twins stay** as aliases with the same answer, as
  `Sha256.tryUpdate` did, so no caller is forced to rename.
- **Commit type `fix(runtime)!:`** (public signatures change); the project
  stays on 0.x.

## Stages

Two stages, sequential: S2's call entries to the HMAC Scratch methods and
`Sha512Engine.absorbAll` only clear once S1 makes those methods answer.

| Stage | Depends | Model |
| --- | --- | --- |
| S1 sha512 + hmac | — | lead's |
| S2 hkdf | S1 merged | lead's |

**S1 Owns:** `std/crypto/sha512.ts`, `std/crypto/hmac.ts`, `std/crypto/ed25519.ts`,
`std/crypto/jwt.ts`, `std/net/quic.ts`, `std/net/quic-listener.ts`,
`std/net/tls/schedule.ts`, `tests/link/crypto_sha512*/**`,
`tests/link/crypto_sha2_lengths/**`, `tests/link/crypto_hmac*/**`,
`tests/link/crypto_jwt*/**`, `tests/link/crypto_ed25519*/**`,
`tests/link/crypto_hkdf_scratch*/**`, new `tests/link/crypto_hmac_*` and
`tests/cases/reject_hmac_*` negatives, `tests/downstream-report/**`,
`tests/std-panics.json`, `tests/nish-cmp.js`, `tests/run.js`,
`docs/guide/using-nish/auth.md`, `docs/guide/using-nish/standard-library.md`,
`docs/security/{crypto-jwt,crypto-ecc,secret,tls,README}.md`,
`contracts/rfc4231-hmac-sha2.json`, `contracts/rfc6234-sha512.json`,
`specs/**`, `test/spec/**`.

**S2 Owns:** `std/crypto/hkdf.ts`, `std/net/quic-packet.ts`, `std/net/quic.ts`,
`std/net/quic-listener.ts`, `std/net/tls.ts`, `std/net/tls/schedule.ts`,
`std/net/tls/record.ts`, `tests/link/crypto_hkdf*/**`,
`tests/link/crypto_held_derive/**`, `tests/link/net_tls*/**`,
`tests/link/net_quic*/**`, `tests/cases/reject_secret_held_plain_dst.ts`, new
`tests/cases/reject_hkdf_*` negatives, `tests/downstream-report/**`,
`tests/std-panics.json`, `tests/nish-cmp.js`, `tests/run.js`, `tests/wipes/**`
(added in review: the wipe counts move with the new refusal arms),
`docs/guide/using-nish/auth.md`, `docs/guide/using-nish/standard-library.md`,
`docs/security/{tls,quic,secret,crypto-k1,README}.md`, `contracts/rfc5869-hkdf-sha256.json`,
`specs/**`, `test/spec/**`.

The stages run one after the other, so their shared files (`tests/run.js`,
`known.json`, `std-panics.json`, `std/net/tls/schedule.ts`) never have two
writers at once.

Both stages also own what the change regenerates: the `std/<file>.ts:LINE:COL`
pins (`tests/link/*/expected.caps.json`, `tests/link/*/expected.panics`,
`tests/wordings/*.err`, `docs/reference/diagnostics/`), `docs/reference/`,
`tests/self/goldens/checked/`, `docs/IR_COOKBOOK.md`, and `tests/nish-cmp.js`
DECLARED entries for each corpus program whose IR moves.

## Pre-flight

- Caller counts (std/): HKDF 37 sites in `quic-packet.ts`, `tls/schedule.ts`,
  `tls/record.ts`; HMAC Scratch 8 in `quic.ts`/`quic-listener.ts` plus 4 in
  `tls/schedule.ts`; `HmacKey`/`hmacKeyed*` 3 in `jwt.ts`; `Sha512.update` 6 in
  `ed25519.ts`; `Sha384.update` 1 in `tls/schedule.ts`. Many std callers
  discard the result today; a discarded false is a silent failure, so each is
  either proved (a constant window) or propagated, never dropped.
- A new failing return lands with a `tests/link` or `tests/run.js` check that
  fails when its guard is removed (CLAUDE.md); one no test can reach is named
  in the PR body and in its security record.
- No `bench/instructions.json` row may rise (removing a panic site). If a
  boolean return costs instructions on a hot path (`Sha512.update` in
  ed25519, the TLS record HMAC), teach the prover or restructure; a raise is
  a stop-and-report, not a `--raise`.
- RFC modules (5869, 2104, 6234): rerun vector `check` and `mutate` on each
  touched contract.

## Acceptance criteria

1. A program that calls `hkdfExtractSha256`, `hkdfExpandSha256`, an HKDF
   Expand-Label form, an HMAC and a SHA-512/384 entry point builds with
   `--emit-panics --json`, and its report holds no `std/crypto/hkdf.ts`,
   `hmac.ts` or `sha512.ts` site with kind != oom, proven != true and
   allowed != true.
2. `tests/downstream-report/known.json` holds no entry owned by `#2493`, no
   entry was added, and the downstream-report check passes.
3. `tests/std-panics.json` counts drop for hkdf, hmac and sha512 and rise for
   no module.
4. No `misuse` is introduced; each removed site is an enum compile error, a
   false/null answer, or a proof. The enum route has a `tests/link` negative
   (`expected.err`) for a non-enum hash.
5. Each new false/null answer is reached by a `tests/link` case or
   `tests/run.js` check that fails when its guard is removed.
6. Secret intermediates stay `Secret<T>` and are wiped on the new early
   returns; the `secret` and wipe checks pass.
7. No `bench/instructions.json` row rises.
8. Every public signature change (TLS, QUIC, JWT, Ed25519 and the three crypto
   modules) is listed in its PR body; `docs/reference/`, the guide page and
   the security records that name these functions move in the same PR.
9. `ci-gate` is green on each PR's head, with each shard's skip count read.
