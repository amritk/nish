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
    title: WP87 S3 — temporal's fallible calls return a Result
    goal: "Done when: every public std/temporal.ts call that can fail (X.from, a new static X.of factory per class, and add, subtract, with, round, until and since where they can fail) returns a Result; the throwing constructors are internal; the try* twins are removed; the global Temporal binds the Result forms and refuses new Temporal.X(...) naming X.of; temporal's panic count in tests/std-panics.json is 0. The release half merged in #2867."
    issue: 2309
    verification: node tests/run.js std-panics && node tests/run.js instructions && node tests/run.js performance && node tests/run.js temporal && node tests/run.js link && node tests/run.js differential && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs && node scripts/gen-reference.mjs --check && node scripts/gen-diagnostic-codes.mjs --check && node tests/self/goldens.js && node tests/nish-cmp.js && node tests/nish-cmp.js --no-sidecars && WASI_SYSROOT=/usr node tests/run.js wasi
    todos:
      - id: s3-recount
        content: Recount temporal in tests/std-panics.json on main and list every public entry that reaches temporalThrow (constructors, from, the arithmetic and rounding methods) — see WP87 S3
        status: completed
      - id: s3-api
        content: Turn every listed entry into its Result form (X.from, X.of, add/subtract/with/round/until/since where they can fail), make the throwing constructors internal, remove temporalThrow and the try* twins, and move every std caller — see WP87 S3
        status: completed
      - id: s3-global
        content: Bind the global Temporal (src/features/temporal/global.ts) to the Result forms, refuse new Temporal.X(...) with a message naming X.of (a tests/link negative with expected.err), and narrow the Node differential twin and docs/LANGUAGE.md's parity claim — see WP87 S3
        status: completed
      - id: s3-slice
        content: Prove temporalText's String.fromBytes slice if the prover now reaches it (#2208 closed); otherwise leave it counted and say so in the PR — see WP87 S3
        status: completed
      - id: s3-pins
        content: Move the link tests, benches, fuzz target, guide pages and docs to the Result forms; regenerate pins, goldens, docs/reference and the cookbook; add nish-cmp DECLARED and file exit entries; lower tests/std-panics.json; take instruction counts from CI and raise none — see WP87 S3
        status: completed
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
  - id: s5-temporal-arith
    title: WP87 S5 — temporal's last 18 sites, so a --deny-panics caller of add builds
    goal: "Done when: tests/std-panics.json counts no site in std/temporal.ts (modules and closedWorld); a --deny-panics program that imports nish/temporal and calls PlainDate's add, subtract, until and since builds without --allow-panics and prints both an Ok and an Err branch, pinned by a tests/link case; the guide's temporal --allow-panics notes are gone; no row of bench/instructions.json rises."
    issue: 2910
    verification: node tests/run.js std-panics && node tests/run.js panics && node tests/run.js instructions && node tests/run.js performance && node tests/run.js temporal && node tests/run.js link && node tests/run.js differential && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs && node scripts/gen-reference.mjs --check && node tests/self/goldens.js && node tests/nish-cmp.js && node tests/nish-cmp.js --no-sidecars && bash scripts/bootstrap.sh --verify && WASI_SYSROOT=/usr node tests/run.js wasi && NISH=build/nish bash docs/cookbook/regen.sh --check
    todos:
      - id: s5-recount
        content: Build main and list the 18 std/temporal.ts sites (module:line:col:kind; overflow 14, index 3, divide 1) and the public calls that reach each one — see WP87 S5
        status: completed
      - id: s5-prove
        content: Prove each site, teaching src/analysis/bounds.ts the fact it needs (temporalFloorDiv's quotient by a divisor of at least 2 cannot reach the least i64) with a check that fails without the rule, or turn a failure that is real into a Result — no nish:unsafe, no made-up-value guard, no cast wrap — see WP87 S5
        status: completed
      - id: s5-pin
        content: Add a tests/link case, built with --deny-panics and no --allow-panics, that calls PlainDate add, subtract, until and since and prints an Ok and an Err branch — see WP87 S5
        status: completed
      - id: s5-pins
        content: Drop the guide's temporal --allow-panics notes and every other opt-out the change leaves stale; lower tests/std-panics.json for temporal and every module the prover change clears; regenerate pins, goldens, docs/reference and the cookbook; add nish-cmp DECLARED entries; take instruction counts from CI and raise none — see WP87 S5
        status: completed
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
5. Declare nish-cmp moves: `DECLARED` entries in a file of its own under `tests/nish-cmp/` for every corpus program whose IR moves, and `file: "exit"` entries for a program that flips between refused and compiled or calls a new `std/` export (the seed refuses it). Run nish-cmp locally with `MAX_ROWS` raised in an uncommitted scratch copy to see every row.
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

## WP87 S3 — temporal's fallible calls return a Result

Issue #2309. The release half merged in #2867 (bde72c95). The owner decided on #2309 (comments of 2026-12-06 and 2026-12-07, run 4) to do for Temporal what #2589 and #2604 did for the file builtins. A TC39 name keeps its name and returns a `Result`, and Node parity is given up where a call can fail.

**Owns:** `std/temporal*.ts`, `src/features/temporal/global.ts`, `src/checker/checker.ts` (the Temporal binding only), `src/diagnostics/codes.ts`, `src/emit-ts*.ts` (only if the global's binding needs it), `tests/**`, `bench/**`, `examples/**`, `docs/LANGUAGE.md`, `docs/AI.md`, `docs/guide/**`, `docs/wp64-temporal.md`, `docs/reference/**`, `docs/IR_COOKBOOK.md`, `scalar.config.json`

- **API.** Each class gets a static `X.of(...)` that returns `Result<X, string>`, with the `RangeError: …` text as its error. `X.from(text)` returns a Result. Methods that can fail (`add`, `subtract`, `with`, `round`, `until`, `since`, and any other the recount finds) return a Result. Methods that cannot fail keep their plain return. The throwing constructors become internal: not exported, or reachable only through `of`. `temporalThrow` and `temporalRangeError` go. The arithmetic helpers return an error the public call turns into `Err`.
- **Twins.** `tryPlainDate`, `tryPlainDateFrom`, `PlainDate.tryAdd` and `tryZonedDateTimeFrom` are removed in this PR. `tests/link/std_temporal_result` moves to the new names.
- **Global.** `src/features/temporal/global.ts` binds the Result forms. `new Temporal.X(...)` is refused with a message naming `Temporal.X.of`. That is a new diagnostic code unless the subset refusal already covers it, and either way it gets a `tests/link` negative with an `expected.err`. `tests/differential/corpus/temporal_global.ts` keeps only the calls that cannot fail, and `docs/LANGUAGE.md`'s `Temporal` section is narrowed to say which calls print the same lines as Node.
- **Slice.** `temporalText`'s `String.fromBytes` slice is proven if the prover now reaches it (#2208 is closed). Otherwise it stays counted, and the PR says so.
- **Pins.** Follow the package rules above: exact `tests/std-panics.json` counts (temporal `panic` 0), no instruction-count rise, `DECLARED` and `file: "exit"` entries for every corpus program that moves or flips, regenerated pins, goldens, reference and cookbook, and the guide's dates-and-times page.

## WP87 S4 — the ffi-nul and overflow sites at std/sqlite.ts's adapter crossings

Issue #2310. [`std/sqlite.ts`](../../std/sqlite.ts) holds `ffi-nul` 7 and `overflow` 7: the string and count crossings into [`runtime/sqlite/nish-sqlite.c`](../../runtime/sqlite/nish-sqlite.c). #2298 (still open) would let the prover show a non-literal string is NUL-free at an ffi call, which discharges the `ffi-nul` sites without changing the adapter. Where it has not landed, pass a length with the bytes instead.

Each site is proven, removed, or answered as an `SQLITE_*` code; none goes on `kept`. A change to `nish-sqlite.c` runs the check "sqlite/nish-sqlite.c less sqlite3.c: .text* at -Oz fits the … byte budget", `node tests/run.js c-symbols`, and updates [`docs/security/sqlite.md`](../../docs/security/sqlite.md) and its row in [`docs/wp7-runtime.md`](../../docs/wp7-runtime.md).

## WP87 S5 — temporal's last 18 sites, so a `--deny-panics` caller of `add` builds

Issue #2910. S3 (#2906, 836b869a) took temporal's `panic` count to 0, but run 4's acceptance found that a `--deny-panics` program calling `PlainDate.add` is still refused: it reaches the `overflow` site at `std/temporal.ts:278:22`, the `q - 1` in `temporalFloorDiv`. `tests/std-panics.json` on main (91a6453a) still counts `"std/temporal.ts": {"divide": 1, "index": 3, "overflow": 14}` in `modules` and in `closedWorld`. The owner decided on #2910 (2026-12-07) that these 18 sites are a new WP87 stage, and that WP87 closes when it merges.

**Owns:** `std/temporal*.ts`, `src/analysis/bounds.ts`, `src/analysis/ranges.ts`, `src/analysis/panics.ts`, `tests/**`, `bench/**`, `examples/**`, `docs/guide/**`, `docs/reference/**`, `docs/IR_COOKBOOK.md`, `docs/cookbook/**`, `docs/LANGUAGE.md`, `docs/wp64-temporal.md`, `docs/security/temporal-tz.md`, `docs/security/README.md`, `std/README.md`, `scalar.config.json`, `.claude/plans/wp87-std-panics-rest.plan.md`

- **Recount.** Build `main` and list each of the 18 sites with its `module:line:col:kind`, and which public calls reach it (`add`, `subtract`, `until`, `since`, `round`, `with` and any other). The list goes in the PR body.
- **Prove first.** The package's panic order holds (rule 1 above): an overflow, index or divide site is a proof first. Where the proof needs a fact the prover does not know, teach `src/analysis/bounds.ts` (or `src/analysis/ranges.ts`) the fact, as #2303 did for `new Array` lengths and slice ranges: `temporalFloorDiv`'s comment already states why `q - 1` cannot overflow for `b >= 2`, so one rule may clear several sites at once. Each new rule lands with a `tests/run.js` check or `tests/link` case that fails when the rule is removed. A rule that also clears sites in other `std/` modules lowers their counts in the same PR.
- **A Result only where the failure is real.** A site whose input can truly take it out of range returns an error the public call turns into `Err`, the way S3's Result forms do. No `nish:unsafe`, no guard that returns a made-up value, and no wrap cast (`CLAUDE.md`).
- **The pin.** A `tests/link` case, built with `--deny-panics` and without `--allow-panics`, imports `nish/temporal`, calls `PlainDate` `add`, `subtract`, `until` and `since`, and prints an `Ok` and an `Err` branch.
- **Pins and opt-outs.** Drop the `--allow-panics` notes in `docs/guide/using-nish/dates-and-times.md` and every other opt-out the change leaves stale (`node tests/run.js performance` fails otherwise). Follow the package rules above: exact `tests/std-panics.json` counts (temporal at 0 in `modules` and `closedWorld`), regenerated `std/temporal.ts:LINE:COL` pins, goldens, reference and cookbook, and `DECLARED` entries for every nish-cmp corpus program whose IR moves. No row of `bench/instructions.json` may rise, and `raises` gains no entry (the owner's decision); a count that falls is lowered to CI's figure, with the before and after table in the PR body.
- **The plan.** The PR carries this plan file from the run's plan branch, so `main` records S3's and S5's refinements.
