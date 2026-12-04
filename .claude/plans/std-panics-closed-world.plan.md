---
name: std panics under a closed-world link
overview: A closed-world build (--link) leaves std panic sites unproven that the same program's open-world build proves, so downstream programs like vector see open sites that std-panics and the security records say are gone. Fix the prover gap, measure std under both modes, correct the records that measured only one, and close the std-panics-downstream acceptance follow-up.
priority: -10
labels: [ready]
issue: 2528
stages:
  - id: closed-world-gap
    issue: 2525
    title: Prove under --link what the open-world build proves
    goal: A std site proven in a program's open-world build is proven in its closed-world --link build, and the 15 unowned json entries leave tests/downstream-report/known.json
    verification: node tests/run.js bounds && node tests/run.js link && node tests/run.js downstream-report && node tests/run.js std-panics && WASI_SYSROOT=/usr node tests/run.js wasi && node tests/run.js performance && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs && node tests/self/goldens.js && NISH=build/nish bash docs/cookbook/regen.sh --check && node tests/nish-cmp.js
    todos:
      - id: gap-root-cause
        content: Find which pass drops the proof under --link for jsonHex4, jsonTokDigitsExceed and bytesUtf8End — see Prove under --link what the open-world build proves
        status: completed
      - id: gap-fix
        content: Fix the cause in src/ranges.ts, src/visibility.ts or src/bounds.ts so a closed-world entry is never weaker than the open-world one — see Prove under --link what the open-world build proves
        status: completed
      - id: gap-check
        content: Add a tests/run.js check that builds the jsonField one-liner and the downstream-report program both ways and fails on a site proven open-world and open closed-world — see Tests
        status: completed
      - id: gap-known
        content: Drop the 15 unowned entries from tests/downstream-report/known.json — see Prove under --link what the open-world build proves
        status: completed
  - id: closed-world-measure
    title: Measure std panics under a closed-world link
    goal: std-panics counts each module's sites under --link as well as without it, and AEAD-5 and every doc comment that claims a full discharge state the mode they were measured in
    after: [closed-world-gap]
    verification: node tests/run.js std-panics && node tests/run.js downstream-report && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs && node scripts/security-scope.mjs
    issue: 2529
    todos:
      - id: measure-pass
        content: Add a closed-world pass to the std-panics section of tests/run.js and its ceiling to tests/std-panics.json — see Measure std panics under a closed-world link
        status: completed
      - id: measure-chacha
        content: Reproduce vector's five std/crypto/chacha20poly1305.ts sites under --link, or record them as unreproduced in docs/security/crypto-aead.md — see Measure std panics under a closed-world link
        status: completed
      - id: measure-records
        content: Correct AEAD-5 in docs/security/crypto-aead.md, its docs/security/README.md row and the chacha20Poly1305TagMatch doc comment to name the build mode — see Measure std panics under a closed-world link
        status: completed
  - id: downstream-acceptance
    issue: 2513
    title: Close the std-panics-downstream acceptance follow-up
    goal: 'Each of the four criteria #2513 lists is met, or the owner''s ruling on it is written into the issue'
    after: [closed-world-measure]
    verification: node tests/run.js downstream-report && node tests/run.js std-panics && npm run check && npm run lint
    todos:
      - id: accept-c1
        content: Re-check criterion 1 against main once closed-world-gap lands — see Close the std-panics-downstream acceptance follow-up
        status: completed
      - id: accept-c3-c5
        content: 'Record criteria 3 and 5 as met on #2513 with the owner''s rulings — see Close the std-panics-downstream acceptance follow-up'
        status: completed
      - id: accept-c6
        content: 'Name the copyBytes, checksumWindow and zlibWindow contracts on #2500 and record criterion 6 as met — see Close the std-panics-downstream acceptance follow-up'
        status: completed
  - id: setu32le-window
    issue: 2515
    title: Prove setU32LE's window under the same guard getU32LE passes
    goal: A setU32LE call under b.length >= 4 at offset 0 compiles with --deny-panics, as the matching getU32LE call does
    verification: node tests/run.js bounds && node tests/run.js link && node tests/run.js downstream-report && node tests/run.js std-panics && WASI_SYSROOT=/usr node tests/run.js wasi && node tests/run.js performance && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs && node tests/self/goldens.js && NISH=build/nish bash docs/cookbook/regen.sh --check && node tests/nish-cmp.js && node bench/run.mjs --instructions --check
    todos:
      - id: setu32le-prove
        content: Teach src/bounds.ts to discharge the setU32LE window the getU32LE window already discharges — see Prove setU32LE's window under the same guard getU32LE passes
        status: pending
      - id: setu32le-cases
        content: Add a tests/link positive for the guarded setU32LE and a negative that still refuses setU32LE(b, 1, v) under b.length >= 4 — see Prove setU32LE's window under the same guard getU32LE passes
        status: pending
      - id: setu32le-workaround
        content: Replace the trySetU32LE workaround in tests/downstream-report/main.ts with the plain setU32LE call — see Prove setU32LE's window under the same guard getU32LE passes
        status: pending
  - id: residual-sites
    title: Prove or remove the threads.ts and serve.ts sites left from WP80
    goal: The unproven sites WP80's acceptance pass left in std/threads.ts and std/net/serve.ts are proven, answered as a code or Result, or each named with its owning issue
    after: [setu32le-window]
    verification: node tests/run.js std-panics && node tests/run.js bounds && node tests/run.js link && node tests/run.js downstream-report && WASI_SYSROOT=/usr node tests/run.js wasi && node tests/run.js performance && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs && node scripts/security-scope.mjs && node scripts/gen-reference.mjs --check && node tests/self/goldens.js && NISH=build/nish bash docs/cookbook/regen.sh --check && node tests/nish-cmp.js && node bench/run.mjs --instructions --check
    issue: 2643
    todos:
      - id: residual-recount
        content: Recount the threads.ts and serve.ts sites on main with --emit-panics and write the per-site table into the stage issue — see Prove or remove the threads.ts and serve.ts sites left from WP80
        status: pending
      - id: residual-threads
        content: Prove the atomic element-method index sites and the new Array lengths in std/threads.ts, or file each prover gap under src/bounds.ts — see Prove or remove the threads.ts and serve.ts sites left from WP80
        status: pending
      - id: residual-serve
        content: Prove the slice sites in std/net/serve.ts and answer its explicit panics by the order the owner set on 2026-11-29 — see Prove or remove the threads.ts and serve.ts sites left from WP80
        status: pending
---

## Context

A `--link` build is closed-world (`src/visibility.ts:141`): `hostVisible` answers no for an exported function, so `takesEntryFacts` (`src/ranges.ts:355`) gives it entry facts joined from its call sites. That should prove at least as much as the open-world build, which gives an exported function none. It proves less.

- `build/nish tests/downstream-report/main.ts --emit-panics p.json --json -o out/` reports 0 open std sites; with `--link exe` it reports the 15 json sites `tests/downstream-report/known.json` pins as `"owner": "unowned"`. Their roots are `jsonHex4` (`std/json.ts:419`–`422`) and `jsonTokDigitsExceed` (`std/json-tokenizer.ts:295:72`).
- A one-line `jsonField` program reports 0 sites without `--link` and 3 `std/bytes.ts` sites with it (`bytesUtf8End` 701–702, `skipJsonText` 587–589 via `skipJsonTextWalk` 756); `702:27` is proven in one mode and open in the other.
- vector reports five `std/crypto/chacha20poly1305.ts` sites (`chacha20Poly1305TagMatch` 715–718, `chacha20Poly1305Open` 830). Every build mode tried on this repo reports 0, and vector's own build was not run, so these stay unreproduced.

`node tests/run.js std-panics` and the AEAD-5 row in [`docs/security/crypto-aead.md`](../../docs/security/crypto-aead.md) measure only open-world builds, so both say 0 where a linked downstream program sees sites.

## Approach

Fix the prover, not the std functions: every open-world proof already exists, so the closed-world build is losing a fact, and a guard added to `jsonHex4` would hide the loss rather than remove it. The likely shape is a join that admits a call site whose state is weaker than the function's own guards (an entry fact that replaces, rather than adds to, what the body proves), but the stage starts from the reproduction, not from that guess.

## Prove under --link what the open-world build proves

Reuses #2525.

**Owns:** `src/**`, `tests/run.js`, `tests/link/**`, `tests/downstream-report/**`, `tests/std-panics.json`, `tests/nish-cmp.js`, `bench/instructions.json`, `docs/wp*.md`, `docs/MASTER_PLAN.md` (generated, regenerated only: `tests/self/goldens/checked/**`, `tests/differential/**`, `docs/IR_COOKBOOK.md`, `docs/reference/**`)

1. Reproduce with `jsonHex4` alone: a program calling `jsonField` once, built with and without `--link exe`, and `--emit-panics` on each. Bisect which input to `takesEntryFacts` or which entry join differs, and find the fact the closed-world walk lacks at `std/json.ts:419`.
2. Fix it in `src/ranges.ts`, `src/visibility.ts` or `src/bounds.ts` so an entry fact only adds to what a body proves on its own. Treat the `std/bytes.ts` and `jsonTokDigitsExceed` sites as the same bug until shown otherwise; a second cause gets its own todo here.
3. Drop the 15 `unowned` entries from `tests/downstream-report/known.json`; the remaining entries are #2493's.
4. A `src/` change: run `wasi` and `performance` (NL9007 ratchet), regenerate `tests/self/goldens/checked/`, rerun the cookbook check, and add `DECLARED` entries to `tests/nish-cmp.js` for any corpus program whose IR moves.

## Measure std panics under a closed-world link

**Owns:** `tests/run.js`, `tests/std-panics.json`, `tests/link/**`, `tests/wordings/**`, `tests/downstream-report/**`, `tests/nish-cmp.js`, `docs/security/crypto-aead.md`, `docs/security/crypto-chacha20-hw.md`, `docs/security/README.md`, `docs/wp68-shared-libraries.md`, `std/**/*.ts` (doc comments only) (generated, regenerated only: `tests/self/goldens/checked/**`, `tests/differential/**`, `docs/reference/**`)

A diff under `std/crypto/**` is a sensitive path for the run's merge gate, so this stage's PR is reviewed and then waits for a human merge rather than merging autonomously.

1. Add a closed-world pass to the std-panics section of [`tests/run.js`](../../tests/run.js) (around line 7099): the same programs built with `--link`, counted against their own ceiling in [`tests/std-panics.json`](../../tests/std-panics.json), with a check that fails when a site open closed-world is proven open-world (the gap from the first stage, kept closed).
2. Try vector's chacha shape under `--link`: a program that imports `nish/crypto/chacha20poly1305` and calls `chacha20Poly1305Open` the way vector's scope-plain and scope-poly1305 tests do. If it reproduces, the fix belongs to the first stage's cause (reopen #2525 with the case). If not, record it in `docs/security/crypto-aead.md` as an open, unreproduced finding naming vector's report.
3. Correct AEAD-5 so its "0 sites" names the mode it was counted in and cites the new closed-world check; update its row in [`docs/security/README.md`](../../docs/security/README.md). Reword the `chacha20Poly1305TagMatch` doc comment ("the range prover discharges every index") to the same effect; a `std/` line move regenerates the pinned `std/crypto/chacha20poly1305.ts:LINE:COL` sites (`CLAUDE.md`, std line moves).

## Close the std-panics-downstream acceptance follow-up

Reuses #2513. The owner ruled on criteria 3, 5 and 6 when the plan was filed.

**Owns:** none. The stage changes no file: its work is the re-check and comments on #2513 and #2500, which the run's lead carries out at acceptance, with no worker session and no PR.

| Criterion | Ruling | Work |
| --- | --- | --- |
| 1 | — | After the first two stages land, re-check against `main`: the 15 json sites are gone and `known.json` holds only #2493's entries. |
| 3 | Met on the std side. vector's four `crypto.getRandomValues` calls are vector's to move to `crypto.tryGetRandomValues` (#2464); nish owes vector nothing more. | Record it on #2513. |
| 5 | The ratchet is enough. `downstream-report` failing on a new or a fixed site meets the criterion; it becomes "fails on any entry" when #2493 empties `known.json`. | Record it on #2513 once criterion 1 holds. |
| 6 | The `std/bytes.ts` `copyBytes`, `std/compress/checksum.ts` `checksumWindow` and `std/compress/zlib.ts` `zlibWindow` contracts are window checks that wait for WP96's constant bounds. | Comment on #2500 naming each function and its `tests/std-panics.json` `kept` entry, then record criterion 6 as met on #2513. The hkdf residue stays with #2493. |

The stage closes #2513 when every row is recorded.

## Prove setU32LE's window under the same guard getU32LE passes

**Owns:** `src/**`, `tests/link/**`, `tests/downstream-report/**`, `tests/run.js`, `tests/std-panics.json`, `tests/nish-cmp.js`, `bench/instructions.json`, `docs/LANGUAGE.md`, `docs/guide/**`, `docs/wp*.md`, `docs/MASTER_PLAN.md` (generated, regenerated only: `tests/self/goldens/checked/**`, `tests/differential/**`, `tests/cases/*.ll`, `docs/IR_COOKBOOK.md`, `docs/reference/**` and its `scalar.config.json` routes, `tests/wordings/*.err`, `tests/link/*/expected.caps.json`, `tests/link/*/expected.panics`, `tests/emit-ts/**/*.expected.ts`). No `std/` file: the fix is the prover's.

From #2515. Under `if (b.length >= 4)`, `getU32LE(b, 0)` compiles with `--deny-panics` and `setU32LE(b, 0, v)` is refused with NL2457, though both guard the same four-byte window with `bytesWindow` ([`std/bytes.ts`](../../std/bytes.ts), `getU32LE` and `setU32LE`). The difference is in how [`src/bounds.ts`](../../src/bounds.ts) carries the caller's guard into the call for a `void` writer; find it and close it, without raising any `bench/instructions.json` row.

- A `tests/link` positive: the guarded `setU32LE(b, 0, v)` builds with `--link exe --deny-panics`.
- A `tests/link` negative: `setU32LE(b, 1, v)` under the same guard is still refused (offset 1 needs `b.length >= 5`).
- Remove the `trySetU32LE` workaround at [`tests/downstream-report/main.ts`](../../tests/downstream-report/main.ts) (lines 114 and 117 on 2026-12-02) and use `setU32LE` directly; `node tests/run.js downstream-report` stays green.

Done when both cases pass and the workaround is gone.

## Prove or remove the threads.ts and serve.ts sites left from WP80

**Owns:** `std/threads.ts`, `std/net/serve.ts`, `src/**`, `tests/link/**`, `tests/cases/**`, `tests/postgres/serve-pool.ts`, `tests/fix/**`, `tests/downstream-report/**`, `bench/**`, `examples/**`, `docs/cookbook/**`, `tests/run.js`, `tests/std-panics.json`, `tests/nish-cmp.js`, `bench/instructions.json`, `docs/security/serve.md`, `docs/security/async.md`, `docs/security/README.md`, `docs/LANGUAGE.md`, `docs/guide/**`, `docs/wp*.md`, `docs/MASTER_PLAN.md` (generated, regenerated only: `tests/self/goldens/checked/**`, `tests/differential/**`, `tests/cases/*.ll`, `docs/IR_COOKBOOK.md`, `docs/reference/**` and its `scalar.config.json` routes, `tests/wordings/*.err`, `tests/link/*/expected.caps.json`, `tests/link/*/expected.panics`, `tests/emit-ts/**/*.expected.ts`). The callers listed are every importer of `nish/net/serve` outside `std/` on 2026-12-04, for a function whose panic becomes a `Result`.

`std/threads.ts` keeps its exported signatures: its explicit panics are not this stage's (the contract-shaped `dstTooShort` and `slotOutOfRange` and its fault sites wait for WP96, #2500 to #2502; `scopeWithStack` is #2589's `thread-start-result`), and `std/crypto/bcrypt-batch.ts` imports it, a sensitive path no stage owns. A site that cannot go without changing a `threads.ts` signature is named in #2643 with a new issue that owns it.

Starts after `setu32le-window` merges: both teach `src/bounds.ts`, so the two stages run one after the other, not side by side.

From the WP80 acceptance pass on #2204. Its C2 table left two modules with sites no open stage owns: [`std/threads.ts`](../../std/threads.ts) (index sites on atomic element methods, plus fault, overflow and panic sites) and [`std/net/serve.ts`](../../std/net/serve.ts) (slice and panic sites). Counts move with every merge, so recount first with `--emit-panics` on main and write the per-site table into this stage's issue.

- **threads.ts:** the index sites on atomic element methods are a prover gap (#2204's "src: index proofs for atomic element methods"). Teach [`src/bounds.ts`](../../src/bounds.ts) to discharge them where it can; a gap it cannot close gets its own `src/bounds.ts` issue, like #2206, #2207 and #2208.
- **serve.ts:** prove the slice sites; an explicit panic becomes a compile error at the call (a contract) or a `Result`, by the order the owner set on 2026-11-29 (recorded on #2204).
- Neither may raise a `bench/instructions.json` row (`CLAUDE.md` → "Removing a panic site raises no instruction count").

Done when `--emit-panics` lists no site in either file that this stage's issue does not name with its owning issue.

## Out of scope

- The 69 hkdf, hmac and sha512 sites #2493 owns.
- vector's own `crypto.getRandomValues` calls (criterion 3's build failures are on vector's side).
- Raising or lowering any `bench/instructions.json` row; a fix that raises one teaches the prover instead (`CLAUDE.md`).

## Tests

- New `tests/run.js` checks: an open-vs-closed comparison on the `jsonField` program and on `tests/downstream-report/main.ts`, failing on any site proven in one mode and open in the other; mirror the `downstream-report` checks around `tests/run.js:7581`.
- A `tests/link` positive building the `jsonField` program with `--link exe --deny-panics`, which fails today with the three `std/bytes.ts` sites.
- The closed-world std-panics pass gets the same fabricated-extra-site and over-listed-entry self-checks the open-world pass has.

## Verification

Each stage's `verification` line; the first stage's is the `src/` set from `CLAUDE.md`'s definition of done. CI's nine `test` shards on the PR head are the full-suite gate.

## Acceptance

Derived from the goals above, not given separately.

### Run 1 (closed-world-gap, closed-world-measure, downstream-acceptance)

Met or ruled on `main`; recorded on #2534 and #2549.

1. `nish tests/downstream-report/main.ts --link exe --emit-panics` reports no `std/json.ts` or `std/json-tokenizer.ts` site, and `tests/downstream-report/known.json` holds only #2493's entries.
2. The one-line `jsonField` program builds with `--link exe --deny-panics` and exits 0; for it and for `tests/downstream-report/main.ts`, no site is proven in the open-world build and open in the `--link` build.
3. `node tests/run.js std-panics` counts each module's sites under `--link` as well as without it, against a ceiling in `tests/std-panics.json`, and fails when a site is added to either count.
4. AEAD-5, its `docs/security/README.md` row and the `chacha20Poly1305TagMatch` doc comment name the build mode their count was taken in; vector's five `chacha20poly1305.ts` sites are either reproduced and fixed, or recorded as an open, unreproduced finding.
5. No `bench/instructions.json` row rises, and `src/` gains no NL9007 warning.
6. Each of #2513's criteria 1, 3, 5 and 6 is met or carries its ruling on #2513, #2500 names `copyBytes`, `checksumWindow` and `zlibWindow`, and #2513 is closed.

### Run 2 (setu32le-window, residual-sites)

1. Under `if (b.length >= 4)`, a program whose only std call is `setU32LE(b, 0, v)` builds with `--link exe --deny-panics`, exits 0 and reports no NL2457, as the same program calling `getU32LE(b, 0)` does.
2. Under the same guard, `setU32LE(b, 1, v)` is still refused at build time, and a `tests/link` negative pins that refusal.
3. `tests/downstream-report/main.ts` calls `setU32LE` directly with no `trySetU32LE` workaround, and `node tests/run.js downstream-report` passes on `main`.
4. On `main`, `--emit-panics` lists no site in `std/threads.ts` or `std/net/serve.ts`, in an open-world build or a `--link` build, that #2643 does not name with its owning issue, and #2643 holds the per-site table.
5. No site left those two files by becoming `misuse` or a new `kept` entry: each went by a proof, a compile-time contract or type, or a `Result` (or the module's existing code, `null` or `false`), per the 2026-11-29 panic policy on #2204; their `tests/std-panics.json` ceilings, open-world and `closedWorld`, equal the new counts.
6. No `bench/instructions.json` row rises, and `src/` gains no NL9007 warning.
7. A `std/net/serve.ts` or `std/threads.ts` export whose failure now answers a `Result` or code says so in its doc comment and in its `docs/guide/` page, and `docs/security/serve.md` records the change with the check that fails without it.
