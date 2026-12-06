---
name: WP87 — std panic-free for temporal and the remaining modules
overview: temporal and every remaining std module with sites hold 391 distinct unproven, non-OOM, non-call, non-unchecked panic sites as of 071ed014 (temporal 260, math 48, base64 25, random 5, regex 2, release 20, sqlite 22, testing 6, text 3). This package removes or proves them - date arithmetic that overflows or a bad date string becomes a Result. Its first todo adds temporal arithmetic and format instruction-count benches, baselined before any site changes; no PR may raise a count.
priority: 240
labels: [ready]
issue: 2161
stages:
  - id: s1-temporal
    title: WP87 S1 — temporal
    goal: temporal.ts is cleared; the arithmetic and format benches land first and are baselined.
    verification: node tests/run.js std-panics && node tests/run.js instructions && node tests/run.js performance && node tests/run.js temporal && node tests/run.js link && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs && node scripts/gen-reference.mjs --check && node tests/nish-cmp.js
    issue: 2162
    todos:
      - id: s1-bench
        content: Add instruction-count programs to bench/instructions.json (see bench/README.md, Instruction counts, and bench/run.mjs) that call the functions this package changes - temporal date arithmetic, a format and a parse, a base64 encode, a math kernel; baseline them on CI's runner before any site is changed, and take every count from CI's table, never a local run — see WP87 S1
        status: pending
      - id: s1-fix
        content: 'Remove or prove every site in std/temporal.ts the way #2103 did (no nish:unsafe, no made-up-value guards, a Result where the failure is real, a proof where unreachable) — see WP87 S1'
        status: pending
      - id: s1-pins
        content: Regenerate the pinned std line numbers, the checked goldens and docs/reference, and add the nish-cmp DECLARED and file exit entries the PR's IR moves need — see WP87 S1
        status: pending
      - id: s1-ratchet
        content: Lower tests/std-panics.json to the new exact per-module counts and lower each instruction count that fell to CI's figure, with the before and after table in the PR body — see WP87 S1
        status: pending
  - id: s2-rest
    title: WP87 S2 — math, base64, random, regex, release, sqlite, testing and text
    goal: The remaining modules are cleared, so every module in tests/std-panics.json reads zero, with no kept panic left and only prover gaps still counted. Waits for WP96 S1 (#2500) for the caller contract sites of `Rng.nextInt`, `toFixed`.
    verification: node tests/run.js std-panics && node tests/run.js instructions && node tests/run.js performance && node tests/run.js temporal && node tests/run.js link && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs && node scripts/gen-reference.mjs --check && node tests/nish-cmp.js
    issue: 2163
    todos:
      - id: s2-fix
        content: 'Remove or prove every site in std/math.ts, std/base64.ts, std/random.ts, std/regex.ts, std/release.ts, std/sqlite.ts, std/testing.ts, std/text.ts the way #2103 did (no nish:unsafe, no made-up-value guards, a Result where the failure is real, a proof where unreachable) — see WP87 S2'
        status: pending
      - id: s2-final
        content: Check tests/std-panics.json lists no module with a to-fix count, and that no kept panic remains, only prover gaps the prover cannot yet reach — see WP87 S2
        status: pending
      - id: s2-pins
        content: Regenerate the pinned std line numbers, the checked goldens and docs/reference, and add the nish-cmp DECLARED and file exit entries the PR's IR moves need — see WP87 S2
        status: pending
      - id: s2-ratchet
        content: Lower tests/std-panics.json to the new exact per-module counts and lower each instruction count that fell to CI's figure, with the before and after table in the PR body — see WP87 S2
        status: pending
  - id: s3-release-temporal
    title: WP87 S3 — the slice sites left in release and temporal
    goal: The 6 slice sites in std/release.ts and temporal's slice and panic site are proven, removed or turned into a Result, their counts in tests/std-panics.json fall, and a --deny-panics caller of nish/release or nish/temporal needs no --allow-panics for them.
    issue: 2309
    verification: node tests/run.js std-panics && node tests/run.js instructions && node tests/run.js performance && node tests/run.js link && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs && node scripts/gen-reference.mjs --check && node tests/nish-cmp.js && node tests/run.js temporal
    todos:
      - id: s3-recount
        content: Recount base64, release, temporal and text against tests/std-panics.json on main and drop the modules already at zero from the stage — see WP87 S3
        status: pending
      - id: s3-release
        content: Prove or remove the 6 slice sites in std/release.ts — see WP87 S3
        status: pending
      - id: s3-temporal
        content: Prove temporalText's String.fromBytes slice and clear temporal's panic site in std/temporal.ts — see WP87 S3
        status: pending
  - id: s4-sqlite-crossings
    title: WP87 S4 — the ffi-nul and overflow sites at std/sqlite.ts's adapter crossings
    goal: The 7 ffi-nul and 7 overflow sites in std/sqlite.ts are proven, removed or answered as a code, its count in tests/std-panics.json falls, and a --deny-panics caller of nish/sqlite needs no --allow-panics for this module.
    issue: 2310
    verification: node tests/run.js std-panics && node tests/run.js instructions && node tests/run.js performance && node tests/run.js link && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs && node scripts/gen-reference.mjs --check && node tests/nish-cmp.js && node tests/run.js sqlite && node tests/run.js c-symbols && node tests/run.js budget
    todos:
      - id: s4-nul
        content: Discharge the 7 ffi-nul sites in std/sqlite.ts, through the prover work of issue 2298 or a length-taking adapter call — see WP87 S4
        status: pending
      - id: s4-overflow
        content: Prove or answer as SQLITE codes the 7 overflow sites in std/sqlite.ts — see WP87 S4
        status: pending
      - id: s4-runtime
        content: Keep any runtime/sqlite/nish-sqlite.c change inside its .text budget, c-symbols and docs/security/sqlite.md — see WP87 S4
        status: pending
---

# WP87 — std panic-free for temporal and the remaining modules

## Context

temporal and every remaining std module with sites hold 391 distinct unproven, non-OOM, non-call, non-unchecked panic sites as of 071ed014 (temporal 260, math 48, base64 25, random 5, regex 2, release 20, sqlite 22, testing 6, text 3). This package removes or proves them: date arithmetic that overflows or a bad date string becomes a Result. Its first todo adds temporal arithmetic and format instruction-count benches, baselined before any site changes; no PR may raise a count.

Examples unblocked: none named.

## Rules every stage of this package follows

1. **The panic order is WP80's rule 1** ([wp80-std-panics-examples.plan.md](wp80-std-panics-examples.plan.md)): a compile error where the compiler can know (types, a caller contract, a total call), then a `Result`, and no `misuse` and no `kept` panic. A slice, index, overflow or array-length site is a proof first, and a prover gap stays counted. A wrap is spelled, never cast (`CLAUDE.md`). The compiler work is WP96 (#2499): comparisons against a constant are S1 (#2500), a fault check on a literal config is S2 (#2501).
2. Each PR lowers `tests/std-panics.json` to the new exact counts (`node tests/run.js std-panics` fails on a fall that is not written back).
3. Drop every opt-out the PR makes unneeded: the example's header comment, its `// smoke: args --allow-panics`, the guide markers and their sentences. The stale opt-out check (`node tests/run.js performance`) fails otherwise.
4. Regenerate every pinned `std/<file>.ts:LINE:COL` (`tests/link/*/expected.caps.json`, `tests/wordings/*.err`, `docs/reference/diagnostics/`; grep `std/<file>.ts:[0-9]`), the checked goldens (`node tests/self/goldens.js --update`) and the reference (`node scripts/gen-reference.mjs`).
5. Declare nish-cmp moves: `DECLARED` entries in `tests/nish-cmp.js` for every corpus program whose IR moves, and `file: "exit"` entries for a program that flips between refused and compiled or calls a new `std/` export (the seed refuses it). Run nish-cmp locally with `MAX_ROWS` raised in an uncommitted scratch copy to see every row.
6. Performance must improve as the work goes. A PR that removes a panic site may not raise any count in `bench/instructions.json` (`CLAUDE.md`, "Definition of done"); a count that falls is lowered in that PR. Where a proof needs a slower form, teach the prover instead, as #2303 did for `new Array` lengths and slice ranges; only where that cannot be done is the raise recorded in the file's `raises`, with a measured reason (`node bench/run.mjs --instructions --update --raise <row> --why "..."`; `bench/README.md`, "Raising a baseline"). CI's `lint` job compares every row against the merge-base's file and fails on a raise `raises` does not record. Every new or lowered count is taken from the table CI's runner prints (the instructions check in the bench shard), never from a local cachegrind run, and `bench/instructions.json` is never lowered from a local run. Each PR body shows the before and after table.

## The tier each former kept panic takes

Each function below held an explicit panic the old policy kept as a caller's contract. Under WP80's rule 1 it takes one of these tiers, and none stays as `misuse` or `kept`.

- **caller contract (waits for WP96 S1 (#2500))**, the check stays in the callee as a caller contract: `Rng.nextInt`, `toFixed`.
- **Result**, an error code, `null`, `false` or a `Result`: `temporalRangeError`, `base64EncodedLength`, `base64EncodeInto`.

The types, total, `Result` and proof work starts now; a stage's caller-contract and compile-time-config sites wait for the WP96 stage named in its section.

## Stages

### S1 — temporal

temporal.ts is cleared; the arithmetic and format benches land first and are baselined.

Sites as of 071ed014 (260): temporal 260. Kinds: overflow 240, index 9, slice 7, divide 3, panic 1.

### S2 — math, base64, random, regex, release, sqlite, testing and text

The remaining modules are cleared, so every module in tests/std-panics.json reads zero, with no kept panic left and only prover gaps still counted.

Sites as of 071ed014 (131): math 48, base64 25, random 5, regex 2, release 20, sqlite 22, testing 6, text 3. Kinds: overflow 67, index 23, slice 13, panic 8, ffi-nul 7, ffi-null 6, divide 4, array-length 3.

Waits for WP96 S1 (#2500) for the caller contract sites of `Rng.nextInt`, `toFixed`.

## WP87 S3 — the slice sites left in release and temporal

Issue #2309. WP87 closed with non-explicit panic sites left. The owner decided on #2304 that this issue owns them, not a new WP87 stage. `tests/std-panics.json` on main (2026-12-02) counts:

| module | sites |
| --- | --- |
| [`std/release.ts`](../../std/release.ts) | slice 6 |
| [`std/temporal.ts`](../../std/temporal.ts) | slice 1 (`temporalText`'s `String.fromBytes` slice), panic 1 |
| `std/base64.ts`, `std/text.ts` | none left on main; recount before starting |

Each site is proven by a guard the bounds walk reads, removed, or (for a prover gap) left counted until the prover catches up. None goes on the `kept` list. The panic follows the package's panic order: a compile error where the compiler can know, else a `Result`. Lower the counts and drop any opt-out the change leaves stale.

**Owns:** `std/release.ts`, `std/temporal.ts`, `tests/std-panics.json`, `bench/instructions.json`, `bench/*.ts`, `bench/*.mjs`, `bench/README.md`, `tests/run.js`, `tests/nish-cmp.js`, `tests/link/std_release*/**`, `tests/link/std_temporal*/**`, `tests/link/caps_temporal_*/**`, `tests/cases/release_*`, `tests/cases/temporal_*`, `examples/**`, `docs/guide/**`, `docs/LANGUAGE.md`, `docs/security/temporal-tz.md`, `docs/security/README.md`, `docs/wp48-layout-survey.txt`, `docs/wp67-error-causes.md`, `docs/BENCHMARKS.md`

**Refined 2026-12-06 (main @ 11080ff0).** The recount on main: `std/base64.ts` and `std/text.ts` hold no site, so this stage covers `std/release.ts` (slice 6) and the slice and panic sites in `std/temporal.ts`. temporal also counts divide 1, index 3 and overflow 16 now. These came with WP64 S4/S5 (#2689, #2778) after this stage was written. They are outside this stage: name them in the PR body and leave their counts as they are. WP64 S6 (#2813, open, another run) also edits `std/temporal.ts` and `tests/std-panics.json`. Whichever PR merges second takes in main and regenerates the pins.

## WP87 S4 — the ffi-nul and overflow sites at std/sqlite.ts's adapter crossings

Issue #2310. [`std/sqlite.ts`](../../std/sqlite.ts) holds `ffi-nul` 7 and `overflow` 7: the string and count crossings into [`runtime/sqlite/nish-sqlite.c`](../../runtime/sqlite/nish-sqlite.c). #2298 (still open) would let the prover show a non-literal string is NUL-free at an ffi call, which discharges the `ffi-nul` sites without changing the adapter. Where it has not landed, pass a length with the bytes instead.

Each site is proven, removed, or answered as an `SQLITE_*` code; none goes on `kept`. A change to `nish-sqlite.c` runs the check "sqlite/nish-sqlite.c less sqlite3.c: .text* at -Oz fits the … byte budget", `node tests/run.js c-symbols`, and updates [`docs/security/sqlite.md`](../../docs/security/sqlite.md) and its row in [`docs/wp7-runtime.md`](../../docs/wp7-runtime.md).

**Owns:** `std/sqlite.ts`, `runtime/sqlite/nish-sqlite.c`, `runtime/nish.d.ts`, `src/c-symbols.ts`, `tests/runtime-budgets.js`, `docs/wp7-runtime.md`, `docs/security/sqlite.md`, `docs/security/README.md`, `tests/link/std_sqlite*/**`, `tests/link/sqlite_*/**`, `tests/std-panics.json`, `bench/instructions.json`, `tests/run.js`, `tests/nish-cmp.js`, `docs/guide/**`, `examples/**`

**Merge order:** after S3. S3 and S4 are built at the same time, but both lower `tests/std-panics.json` and may append to `tests/run.js`, `tests/nish-cmp.js`, `bench/instructions.json`, `docs/guide/**` and `examples/**`. S4 merges second and takes in main before it merges.

**Refined 2026-12-06 (main @ 11080ff0).** #2298 is closed: the prover can now show that a non-literal string is NUL-free at an ffi call (first used in `std/sync/shm.ts`). Try that route for the 7 ffi-nul sites before changing the adapter. `tests/std-panics.json` on main still counts ffi-nul 7 and overflow 7 for `std/sqlite.ts`, in both `modules` and `closedWorld`.

## Acceptance criteria (S3 + S4 run, 2026-12-06)

1. On main, `tests/std-panics.json` counts no `slice` site for `std/release.ts`, and no `slice` and no `panic` site for `std/temporal.ts`, in both `modules` and `closedWorld`. No new `kept` entry is added for either module.
2. On main, the `std/sqlite.ts` entry in `tests/std-panics.json` holds no `ffi-nul` and no `overflow` site, in both `modules` and `closedWorld`. A site that is a prover gap is named in the PR body, and none moves to `kept`.
3. A program that imports `nish/release` builds with `--deny-panics` and no `--allow-panics`. So does a program that imports `nish/sqlite` and uses open, exec, prepare, bind and step. Each is pinned by a `tests/link` case or a `tests/run.js` check.
4. `node tests/run.js std-panics` and `node tests/run.js performance` pass on main. No example, guide marker or `// smoke: args --allow-panics` is left opting out for a site these stages removed.
5. No row of `bench/instructions.json` rises without a `raises` entry. CI's lint job (`scripts/instruction-raises.mjs`) is green on each merge.
6. If `runtime/sqlite/nish-sqlite.c` changed, its `.text` stays inside `RUNTIME_SQLITE_TEXT_BUDGET` (or the raise is recorded in `docs/wp7-runtime.md`), `node tests/run.js c-symbols` passes, and `docs/security/sqlite.md` records the change.
7. Each new error path (a `Result`, an error code or a `null`) has a `tests/link` case or `tests/run.js` check that reaches it, and that check fails when its guard is removed.
8. CI on main is green at the last merge of the run.
