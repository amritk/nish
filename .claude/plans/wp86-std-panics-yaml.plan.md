---
name: WP86 — std panic-free for YAML and the JSON helpers
overview: The YAML modules and the JSON helpers S1 of std-panic-free does not fix hold 398 distinct unproven, non-OOM, non-call, non-unchecked panic sites as of 071ed014 (json-equal 6, json-value 3, json-number 1, json-tokenizer 1, yaml-lines 12, yaml-write 14, yaml-json 57, yaml 304); yaml.ts alone has 275 overflow sites in the scanner. This package removes or proves them - a malformed document is a Result with a position, never a panic. Its first todo adds a YAML parse instruction-count bench, baselined before any site changes; no PR may raise a count.
priority: 230
labels: [ready]
issue: 2158
stages:
  - id: s1-small
    title: WP86 S1 — the JSON helpers, yaml-lines, yaml-write and yaml-json
    goal: The JSON helper and YAML front-end sites are cleared; the YAML parse bench lands first and is baselined.
    verification: node tests/run.js std-panics && node tests/run.js instructions && node tests/run.js performance && node tests/run.js json && node tests/run.js link && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs && node scripts/gen-reference.mjs --check && node tests/nish-cmp.js
    issue: 2159
    todos:
      - id: s1-bench
        content: Add instruction-count programs to bench/instructions.json (see bench/README.md, Instruction counts, and bench/run.mjs) that call the functions this package changes - a YAML parse of a fixed document, a YAML to JSON conversion, a json equality compare; baseline them on CI's runner before any site is changed, and take every count from CI's table, never a local run — see WP86 S1
        status: pending
      - id: s1-fix
        content: 'Remove or prove every site in std/json-equal.ts, std/json-value.ts, std/json-number.ts, std/json-tokenizer.ts, std/yaml-lines.ts, std/yaml-write.ts, std/yaml-json.ts the way #2103 did (no nish:unsafe, no made-up-value guards, a Result where the failure is real, a proof where unreachable) — see WP86 S1'
        status: pending
      - id: s1-pins
        content: Regenerate the pinned std line numbers, the checked goldens and docs/reference, and add the nish-cmp DECLARED and file exit entries the PR's IR moves need — see WP86 S1
        status: pending
      - id: s1-ratchet
        content: Lower tests/std-panics.json to the new exact per-module counts and lower each instruction count that fell to CI's figure, with the before and after table in the PR body — see WP86 S1
        status: pending
  - id: s2-yaml
    title: WP86 S2 — the YAML parser
    goal: yaml.ts is cleared without raising the parse count. Waits for WP96 S2 (#2501) for the compile-time config sites of `parseYamlWith`.
    verification: node tests/run.js std-panics && node tests/run.js instructions && node tests/run.js performance && node tests/run.js yaml && node tests/run.js link && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs && node scripts/gen-reference.mjs --check && node tests/nish-cmp.js
    issue: 2160
    todos:
      - id: s2-fix
        content: 'Remove or prove every site in std/yaml.ts the way #2103 did (no nish:unsafe, no made-up-value guards, a Result where the failure is real, a proof where unreachable) — see WP86 S2'
        status: pending
      - id: s2-pins
        content: Regenerate the pinned std line numbers, the checked goldens and docs/reference, and add the nish-cmp DECLARED and file exit entries the PR's IR moves need — see WP86 S2
        status: pending
      - id: s2-ratchet
        content: Lower tests/std-panics.json to the new exact per-module counts and lower each instruction count that fell to CI's figure, with the before and after table in the PR body — see WP86 S2
        status: pending
  - id: s3-error-checks
    title: WP86 S3 — a failing check for each new JSON and YAML error path
    goal: Each error path WP86 added has a tests/link case or tests/run.js check that fails when its guard is removed (acceptance criterion 2), and the -1 answer of column and byteColumn is either accepted in writing or replaced by a Result.
    issue: 2452
    verification: node tests/run.js json && node tests/run.js yaml && node tests/run.js link && node tests/run.js std-panics && node tests/run.js instructions && node tests/run.js performance && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs && node scripts/gen-reference.mjs --check && node tests/self/goldens.js && node tests/nish-cmp.js
    todos:
      - id: s3-yaml-indent
        content: Add a check that provokes YAML_ERR_BAD_INDENT through YAML_MAX_BLOCK_INDENT in std/yaml.ts — see WP86 S3
        status: completed
      - id: s3-json-paths
        content: Add checks for JSON_VALUE_ERR_VALUES on an i32 end overflow, the yaml-json append-failure path and JsonDocument.keys — see WP86 S3
        status: completed
      - id: s3-sentinel
        content: Move YamlLineIndex.column and byteColumn in std/yaml-lines.ts from the -1 out-of-range answer to a Result (owner's decision on #2452), update every caller (bench/std-yaml-json.ts, tests/link/std_yaml*, the guide) and docs/reference, and pin the Err and Ok answers with a check — see WP86 S3, Decided
        status: completed
      - id: s3-guide
        content: State column and byteColumn's Result answer in docs/guide/using-nish/standard-library.md and update its examples (moved here from S5, since the guide moves with the API in the same PR) — see WP86 S3
        status: completed
  - id: s4-json-decisions
    title: WP86 S4 — the unchecked access, value guards and caps left in std/json-*
    goal: Each item acceptance criterion 4 left in std/json-value.ts, json-equal.ts and the tokenizer is replaced by a proven bound or a Result, or recorded with its reason in docs/security/json.md or yaml.md, per the owner's answer on each.
    issue: 2453
    after: [s3-error-checks]
    verification: node tests/run.js json && node tests/run.js yaml && node tests/run.js link && node tests/run.js std-panics && node tests/run.js instructions && node tests/run.js performance && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs && node scripts/gen-reference.mjs --check && node tests/self/goldens.js && node tests/nish-cmp.js
    todos:
      - id: s4-items
        content: Replace uncheckedSet (std/json-value.ts), json-equal's invented false and newNode's possible duplicate index with a proven bound or a Result (owner's decision on #2453) — see WP86 S4, Decided
        status: pending
      - id: s4-records
        content: Record the saturating counters, the BAD_ESCAPE reported-end cap, json-equal's u32 clamped merge-sort sums and the c and 15 mask, each with its reason, in docs/security/json.md or yaml.md, citing the check that pins it or naming it untested — see WP86 S4
        status: pending
  - id: s5-docs-benches
    title: WP86 S5 — guide, bench opt-outs and security-record line refs
    goal: The guide states column and byteColumn's out-of-range answer, the YAML and JSON-equal bench args drop --allow-panics, docs/security/yaml.md and json.md cite current lines, and bench/instructions.json names commits main can reach (acceptance criterion 6).
    issue: 2454
    after: [s4-json-decisions]
    verification: node tests/run.js performance && node bench/run.mjs --instructions --check && npm run lint && npm run lint:dead && node docs/check-links.mjs && node scripts/instruction-raises.mjs
    todos:
      - id: s5-bench-args
        content: Drop --allow-panics from bench/std-yaml-parse.args, std-yaml-json.args, std-yaml-json-load.args and std-json-equal.args, or keep it with a reason — see WP86 S5
        status: pending
      - id: s5-lines
        content: Fix the stale std/yaml-json.ts, json-value.ts and json-tokenizer.ts line cites in docs/security/yaml.md and json.md, and replace ad29ae37 in bench/instructions.json (std-yaml-parse) with a main-reachable commit — see WP86 S5
        status: pending
---

# WP86 — std panic-free for YAML and the JSON helpers

## Context

The YAML modules and the JSON helpers S1 of std-panic-free does not fix hold 398 distinct unproven, non-OOM, non-call, non-unchecked panic sites as of 071ed014 (json-equal 6, json-value 3, json-number 1, json-tokenizer 1, yaml-lines 12, yaml-write 14, yaml-json 57, yaml 304); yaml.ts alone has 275 overflow sites in the scanner. This package removes or proves them: a malformed document is a Result with a position, never a panic. Its first todo adds a YAML parse instruction-count bench, baselined before any site changes; no PR may raise a count.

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

- **compile-time config (waits for WP96 S2 (#2501))**, a fault guard the compiler runs on the literal config: `parseYamlWith`.

The types, total, `Result` and proof work starts now; a stage's caller-contract and compile-time-config sites wait for the WP96 stage named in its section.

## Stages

### S1 — the JSON helpers, yaml-lines, yaml-write and yaml-json

The JSON helper and YAML front-end sites are cleared; the YAML parse bench lands first and is baselined.

Sites as of 071ed014 (94): json-equal 6, json-value 3, json-number 1, json-tokenizer 1, yaml-lines 12, yaml-write 14, yaml-json 57. Kinds: overflow 64, index 22, slice 5, pop 2, array-length 1.

### S2 — the YAML parser

yaml.ts is cleared without raising the parse count.

Sites as of 071ed014 (304): yaml 304. Kinds: overflow 275, array-length 13, index 12, slice 3, panic 1.

Waits for WP96 S2 (#2501) for the compile-time config sites of `parseYamlWith`.

## WP86 S3 — a failing check for each new JSON and YAML error path

**Merged** as #2864 (`daeaddf2`, 2026-12-06), after run 3 escalated it at its deadline. Issue #2452. Acceptance criterion 2 was not met at main 31f72146 (static acceptance on #2386): the new paths answer errors, but these have no check that provokes them.

- `YAML_ERR_BAD_INDENT` from the block-scalar indent bound `YAML_MAX_BLOCK_INDENT` ([`std/yaml.ts`](../../std/yaml.ts) ~3129–3201).
- `JSON_VALUE_ERR_VALUES` when a value's i32 end overflows ([`std/json-value.ts`](../../std/json-value.ts) ~507/511), distinct from the `maxValues` cap.
- The append-failure `fail(...)` path #2388 added to [`std/yaml-json.ts`](../../std/yaml-json.ts).
- `JsonDocument.keys`, which has no direct check.

Each gets a `tests/link` case or `tests/run.js` check that fails when its guard is removed.

### Decided

The owner chose (b) on #2452 (2026-12-02): `column` and `byteColumn` in [`std/yaml-lines.ts`](../../std/yaml-lines.ts) return a `Result` instead of `-1`. Their callers, `docs/reference` and the guide move in this PR (the guide sentence was S5's; it moves here because the guide changes with the API). This also settles `byteColumn`'s `-1` in S4. The caller in `bench/std-yaml-json.ts` sits in a measured loop: no `bench/instructions.json` row may rise.

Owns: `std/yaml-lines.ts`, `bench/std-yaml-json.ts`, `tests/link/std_yaml*/**`, `tests/link/std_json*/**` and any new `tests/link/` case it adds, `tests/run.js`, `tests/std-panics.json`, `tests/nish-cmp.js`, `bench/instructions.json`, `docs/guide/using-nish/standard-library.md`, `docs/security/yaml.md`, `docs/security/json.md`, `docs/LANGUAGE.md` (only if it names these functions), and the regenerated files (`tests/self/goldens/checked/**`, `tests/differential/goldens/**`, `docs/reference/**`, `tests/link/*/expected.panics`, `tests/link/*/expected.caps.json`, `tests/wordings/*.err`, `docs/IR_COOKBOOK.md`).

## WP86 S4 — the unchecked access, value guards and caps left in std/json-*

Issue #2453. Acceptance criterion 4 was partial at main 31f72146. `scripts/wrap-casts.mjs` passes, and the `wrappingAdd`/`wrappingMul` calls in `yamlParseInt` and the FNV hash carry reasons. Each item below is replaced by a proven bound or a `Result`, or recorded with its reason in [`docs/security/json.md`](../../docs/security/json.md) or [`docs/security/yaml.md`](../../docs/security/yaml.md):

| Item | Where |
| --- | --- |
| `uncheckedSet` from `nish:unsafe` (kept by S1) | [`std/json-value.ts`](../../std/json-value.ts) |
| u32 clamped sums in the merge sort | [`std/json-equal.ts`](../../std/json-equal.ts) |
| guards that answer an invented value on a path never taken: `byteColumn` returns `-1`, json-equal returns `false`, `newNode` can return a duplicate index | yaml-lines, json-equal, json-value |
| counters that saturate instead of failing | json-value |
| the cap on the reported end of a `BAD_ESCAPE` error | the tokenizer |
| the `c & 15` mask, exact only because `c` is in `'1'..'9'` | json-number or the tokenizer |

### Decided

The owner chose on #2453 (2026-12-02): **replace the made-up values only.** json-equal's invented `false`, `newNode`'s possible duplicate index and the `uncheckedSet` from `nish:unsafe` in `std/json-value.ts` become a proven bound or a `Result` (`byteColumn`'s `-1` is S3's). The saturating counters, the `BAD_ESCAPE` reported-end cap, the u32 clamped sums in json-equal's merge sort and the `c & 15` mask stay, each recorded with its reason in `docs/security/json.md` or `docs/security/yaml.md`. A new error path lands with the check that reaches it.

Owns: `std/json-value.ts`, `std/json-equal.ts`, `std/json-tokenizer.ts`, `std/json-number.ts`, `docs/security/json.md`, `docs/security/yaml.md`, `docs/security/README.md` (only the json and yaml rows), `tests/run.js`, `tests/link/std_json*/**` and any new `tests/link/` case it adds, `tests/std-panics.json`, `tests/nish-cmp.js`, `bench/instructions.json`, `docs/guide/using-nish/standard-library.md` (only if a public answer changes), and the regenerated files listed under S3. Merges after S3 and is built after it, since both edit `tests/run.js`, `tests/std-panics.json` and the records.

## WP86 S5 — guide, bench opt-outs and security-record line refs

Issue #2454. Acceptance criterion 6 was partial at main 31f72146. `performance` passes, and no json or yaml `allow-panics` marker is left in `docs/guide/`.

- The guide sentence on `column` and `byteColumn` moved to S3 (the guide moves with the API); S5 only confirms it is there.
- [`bench/std-yaml-parse.args`](../../bench/std-yaml-parse.args), `std-yaml-json.args`, `std-yaml-json-load.args` and `std-json-equal.args` drop `--allow-panics`, or keep it with a reason (`parseYamlWith`'s documented `maxDepth` panic is the only site left). No `bench/instructions.json` row rises.
- [`docs/security/yaml.md`](../../docs/security/yaml.md) and [`docs/security/json.md`](../../docs/security/json.md) cite current lines (e.g. `mergeInto` cited at 589 and `sizeOf` at 389 have moved).
- [`bench/instructions.json`](../../bench/instructions.json) names `ad29ae37` (the `std-yaml-parse` row), which `main` cannot reach: replace it with the squash commit `main` holds. (`e4779207` was already gone at `89f78b09`.)

Owns: `bench/std-yaml-parse.args`, `bench/std-yaml-json.args`, `bench/std-yaml-json-load.args`, `bench/std-json-equal.args`, `bench/instructions.json`, `docs/security/yaml.md`, `docs/security/json.md`, `docs/BENCHMARKS.md` (only if it names those commits), `tests/run.js` (only a pin the args change moves). Built after S4, because the line cites it fixes must be the lines S3 and S4 leave.

Model: sonnet

## Merge order

Run 4 (2026-12-06, tracking #2858): S3 merged; S4 is built and merged, then S5 is spawned on the `main` S4 leaves.


S3 → S4 → S5, built one after another: they share `tests/run.js`, `tests/std-panics.json`, `bench/instructions.json` and the two security records, and S5's line cites must be taken after S3 and S4 move the lines.

## Acceptance criteria (this run: S3, S4, S5)

1. `YamlLineIndex.column` and `byteColumn` return a `Result` for every offset: an offset outside the text is an `Err`, never `-1`, and a check pins both the `Err` and an `Ok` answer.
2. `YAML_ERR_BAD_INDENT` through `YAML_MAX_BLOCK_INDENT`, `JSON_VALUE_ERR_VALUES` on an i32 end overflow, the `std/yaml-json.ts` append-failure path and `JsonDocument.keys` each have a `tests/link` case or `tests/run.js` check that fails when its guard is removed.
3. `std/json-value.ts` imports no `uncheckedSet`, json-equal answers no invented `false`, and `newNode` cannot return a duplicate index: each is a proven bound or a `Result`, and each new error path has a check that reaches it.
4. The saturating counters, the `BAD_ESCAPE` reported-end cap, json-equal's u32 clamped merge-sort sums and the `c & 15` mask each have a row in `docs/security/json.md` or `docs/security/yaml.md` with its reason and the check that pins it, or are named untested.
5. `docs/guide/using-nish/standard-library.md` states what `column` and `byteColumn` answer, and its examples compile against the `Result` form.
6. The four bench `.args` files drop `--allow-panics`, or keep it with a written reason; no `bench/instructions.json` row rises without a `raises` entry, and the file names no commit `main` cannot reach.
7. `docs/security/yaml.md` and `docs/security/json.md` cite the current lines of `std/yaml-json.ts`, `std/json-value.ts` and `std/json-tokenizer.ts` at `main` after the last merge.
8. CI is green on `main` after the last merge.
