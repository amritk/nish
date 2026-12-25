---
name: WP61 — typed JSON, constraints and coercion in one pass
overview: Decode checks a schema's constraints and optionally coerces in the single typed-JSON pass. Everything in the decoder has landed - constraints (#3474), coercion (#3510), the zero-cost restore (#3608), the coerce conversions (#3667), the repair log's measured default (#3845) and the per-decode bounds on pattern and multipleOf (#3877). Left is the guide page and benchmarks (#1976).
spec: docs/wp61-json-typed-checks.md
priority: 60
issue: 1869
stages:
  - id: s1-constraints
    title: WP61 S1 — constraints in decode
    goal: A constraints option in static readonly json checks bounds, lengths, pattern, format, enum, item counts and uniqueItems straight after each field read and fails with JSON_DECODE_CONSTRAINT (-27), with unconstrained IR byte-identical.
    verification: node tests/run.js json && node tests/run.js wasi && node tests/run.js performance && npm run check && npm run lint
    status: done
    issue: 1880
    todos:
      - id: s1-option
        content: Add jsonReadConstraints and its diagnostics in the checker and the emitted checks for every keyword in std/json-typed.ts and src/ — see WP61 S1 — constraints in decode
        status: done
      - id: s1-tests
        content: Add golden .ll per keyword family, the zero-cost golden, round trips, negatives, the linear-time pattern test and the NaN bounds golden — see WP61 S1 — constraints in decode
        status: done
      - id: s1-docs
        content: Update the LANGUAGE.md Typed JSON rule, the guide, docs/security/json.md and regex.md, and the options sentence in std/json-typed.ts — see WP61 S1 — constraints in decode
        status: done
  - id: s2-coercion
    title: WP61 S2 — coercion
    goal: With coerce true, jsonDecode always answers OK with a correct instance, using lossless conversions or the class's own default, with reason and errorAt readable after the OK.
    verification: node tests/run.js json && node tests/run.js wasi && node tests/run.js performance && npm run check && npm run lint
    status: done
    issue: 1896
    todos:
      - id: s2-conversions
        content: Add the coerce option, the conversion table, defaults and stop rules in std/json-typed.ts and src/ — see WP61 S2 — coercion
        status: done
      - id: s2-repair
        content: Add the repair log, jsonPointerAt and the coerce epilogue, with the measurement that decides whether the log is always on — see WP61 S2 — coercion
        status: done
      - id: s2-docs
        content: Add negatives, the LANGUAGE.md rule, the guide and the security record update — see WP61 S2 — coercion
        status: done
  - id: json-union-state-cost
    title: WP61 — decide the cost of tagged-union state in JsonDecoder and the re-pinned typed-JSON wordings
    goal: The owner has accepted the 8-byte JsonDecoder growth and the longer wordings, or a follow-up keeps union state outside JsonDecoder.
    verification: node tests/run.js json && node tests/run.js wordings && npm run lint
    status: done
    issue: 1406
    todos:
      - id: union-state-decide
        content: Record the decision on JsonDecoder's unionStart and unionReread fields, and if rejected move them out of the struct in std/json-typed.ts — see WP61 — decide the cost of tagged-union state in JsonDecoder and the re-pinned typed-JSON wordings
        status: done
  - id: zero-cost-unconstrained
    title: WP61 — restore byte-identical IR for a class with neither constraints nor coerce
    goal: A typed-JSON class with neither constraints nor coerce compiles to the .json.decode IR and JsonDecoder layout it compiled to before #3474, and a tests/link golden fails when either moves.
    verification: node tests/run.js json && WASI_SYSROOT=/usr node tests/run.js wasi && node tests/run.js performance && node tests/nish-cmp.js --no-sidecars && node bench/run.mjs --instructions --check && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs
    status: done
    issue: 3511
    todos:
      - id: zc-restore
        content: Take the coerce fields out of the strict decode path in std/json-typed.ts and src/features/json/ (JsonDecoder back to 32 bytes plus failedKeyword, the arena mark and keep around a string read restored) — see WP61 — restore byte-identical IR for a class with neither constraints nor coerce
        status: done
      - id: zc-golden
        content: Pin an unconstrained class's .json.decode body and JsonDecoder layout in a tests/link golden that fails when either moves, run once with the restore reverted — see WP61 — restore byte-identical IR for a class with neither constraints nor coerce
        status: done
  - id: coerce-conversions
    title: WP61 — coerce conversions — out-of-range numbers take their default, booleans read only true, false, 1 and 0, with the strict differential, the seeded fuzz and the per-limit stops
    goal: Under coerce, 1e999 for an f64 field leaves the field's initializer and logs DEFAULTED; booleans convert only from true, false, 1, 0 and their string forms; every body strict accepts decodes identically under coerce; seeded fuzz bodies re-encode to bodies strict accepts; each JsonLimits limit has a stop case.
    verification: node tests/run.js json && WASI_SYSROOT=/usr node tests/run.js wasi && node tests/run.js performance && node tests/nish-cmp.js --no-sidecars && node bench/run.mjs --instructions --check && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs
    status: done
    issue: 3512
    todos:
      - id: oor-fix
        content: Make an out-of-range f64 under coerce take the field's initializer, and read integerMiss's other spelling through the section 5.2 table, not stringF64, in std/json-typed.ts, with a JsonNumber string-conversion case (#3512) — see WP61 — coerce conversions
        status: done
      - id: bool-narrow
        content: Narrow coerceBoolean in std/json-typed.ts to true, false, 1, 0 and their string forms, and add "1.0", "1e0", "01" and " 1" to tests/link/json_coerce, each preset to the opposite value, run once with the narrowing reverted (#3514) — see WP61 — coerce conversions
        status: done
      - id: oor-differential
        content: Build the strict differential (every body a strict tests/link case accepts decodes identically under coerce, reason OK) and the seeded coerce fuzz with its re-encode check (#3513) — see WP61 — coerce conversions
        status: done
      - id: oor-stops
        content: Add one stop case per JsonLimits limit and the tokenizer read-offset check after a stop, and a case that decodes past JSON_REPAIR_LOG_CAP so JSON-27's cap moves from untested to cited (#3513) — see WP61 — coerce conversions
        status: done
  - id: repair-log-default
    title: WP61 — the repair log's default, settled by a measured cause
    goal: Cachegrind per-call figures on both sides and a layout check on a pinned CPU for the citm and json-api rows decide whether the repair log stays always on (with the measured cause recorded in section 5.6) or becomes opt-in as section 5.6 says.
    verification: node tests/run.js json && WASI_SYSROOT=/usr node tests/run.js wasi && node tests/run.js performance && node tests/nish-cmp.js --no-sidecars && node bench/run.mjs --instructions --check && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs
    status: done
    issue: 3515
    todos:
      - id: log-measure
        content: Measure the citm and json-api clean and dirty rows with the log kept and removed — cachegrind per-call figures on both sides, a layout check, and an interleaved wall-clock table (5 or more rounds, medians, spread, A-vs-A band, CPU model, taskset CPU) — see WP61 — the repair log's default
        status: done
      - id: log-settle
        content: Apply what the data supports — keep the log always on with the measured cause, or make it opt-in (repairs true) per section 5.6 in std/json-typed.ts and src/ — and record the table and the outcome in docs/wp61-json-typed-checks.md section 5.6 — see WP61 — the repair log's default
        status: done
  - id: per-value-cost
    title: WP61 — bound the work a body chooses per constrained value (pattern and multipleOf)
    goal: A pattern is compiled once per decoder, not once per value, and the work multipleOf does on an f64 or JsonNumber field is bounded by a per-decode JsonLimits budget past which the value fails with JSON_DECODE_CONSTRAINT, with the state only on constrained classes and JSON-25 and a new json.md row citing the checks that fail without each bound.
    verification: node tests/run.js json && WASI_SYSROOT=/usr node tests/run.js wasi && node tests/run.js performance && node tests/nish-cmp.js --no-sidecars && node bench/run.mjs --instructions --check && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs
    status: done
    issue: 3558
    todos:
      - id: pvc-pattern
        content: Compile each constraints pattern once per decoder instead of once per value (jsonCheckPattern in std/json-constraints.ts), keeping the compiled state off the decoder of an unconstrained class, with a check that runs in CI's test job, observes the compiles for a body of many patterned strings (a call count, or allocation that does not grow with the values) and fails when the cache is removed — see WP61 — bound the work a body chooses per constrained value
        status: done
      - id: pvc-multipleof
        content: Add a per-decode multipleOf step budget to JsonLimits, fail a value past it with JSON_DECODE_CONSTRAINT, charge it from a new step-count function in std/json-number.ts, and stop allocating the token's text per value, with a tests/link case whose body carries many 1e1000000 values and fails when the budget is removed — see WP61 — bound the work a body chooses per constrained value
        status: done
      - id: pvc-record
        content: Rewrite JSON-25 and add a docs/security/json.md row for the multipleOf amplification, each citing its failing check, and update its docs/security/README.md row — see WP61 — bound the work a body chooses per constrained value
        status: done
  - id: s3-guide-bench
    title: WP61 S3 — the Typed JSON guide page, error-code table and benchmarks
    goal: A Typed JSON guide page with a scalar route and the JSON_DECODE_* table documents the settled constraints and coerce behaviour, bench/json-compare has Bun and Node rows for constrained and coercion workloads, and an Ir/doc gate fails when unconstrained decode cost rises.
    verification: npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs && node scripts/gen-reference.mjs --check && node tests/run.js json && node tests/run.js guide && node bench/run.mjs --instructions --check && node bench/json-compare/run.mjs
    status: pending
    issue: 1976
    todos:
      - id: s3-guide
        content: Write docs/guide/using-nish/typed-json.md lifted from standard-library.md, with its scalar.config.json route, its entry in docs/guide/index.md, a summary left in docs/guide/using-nish/standard-library.md under the headings other files link to, and the full JSON_DECODE_* table with a tests/run.js check against the exports, documenting constraints, the per-decode budgets and coerce as built by the stages above, and the note that jsonEncodeI32Array and kin are generated-encoder helpers — see WP61 S3 — the Typed JSON guide page, error-code table and benchmarks
        status: pending
      - id: s3-bench
        content: Add constrained and coercion workloads and Bun and Node rows to bench/json-compare, a counted bench/std-json-coerce.ts, and an Ir/doc gate that fails when unconstrained decode cost rises, run once against a decode made slower on purpose to show it fails, and write the measured figures into docs/wp61-json-typed-checks.md section 6, judged against its bar — see WP61 S3 — the Typed JSON guide page, error-code table and benchmarks
        status: pending
---

# WP61 — typed JSON, constraints and coercion in one pass

## Context
S1 and S2 have landed: constraints in decode in #3474 (b93d478d, closing #1880) and coercion in #3510 (d4ebca62, closing #1896). #1406 was decided in #3440 (c53c68a5): tagged-union state lives only in the union decoder. The [design note](../../docs/wp61-json-typed-checks.md) is the spec ([§11](../../docs/wp61-json-typed-checks.md#11-stages)); its "As built" lists under S1 and S2 record where the code departs from it. WP62's S4 (generated classes with constraints) waits on this plan's S1 and S2, which are now in.

The build run's acceptance (tracking issue #3495) failed five criteria, each filed as a follow-up: #3511 to #3515, all decided by the owner on 2026-12-21. Their stages came before S3, because the owner decided on #1976 that S3 is built after those answers, so the guide documents settled behaviour.

## WP61 S1 — constraints in decode
**Done** (#3474). Spec: [§4](../../docs/wp61-json-typed-checks.md#4-constraints). The owner's answers to [§9](../../docs/wp61-json-typed-checks.md#9-decisions-for-the-owner) items 1 to 3, as built: one `constraints` map; `failedKeyword` recorded (one `i32`); encode checks nothing. The checks are their own module, `std/json-constraints.ts`, and a `pattern` is compiled on each check (JSON-25); the stage "bound the work a body chooses per constrained value" below takes that up.

## WP61 S2 — coercion
**Done** (#3510). Items 4 to 6 of §9, as built: a decode that reaches both a coerce class and a strict one is refused (NL2903, `tests/link/json_reject_coerce_mixed`); booleans are meant to be only `true`, `false`, `1`, `0` and their string forms (#3514 found wider; the stage "coerce conversions" narrows it); a union only as a `| null` field (NL2902), and `jsonDecodeUnion` over a coerce class is refused (NL2903). The repair log ships always on (#3515: the stage "the repair log's default" measures whether it should). Not built in S2, by the note's own list: the seeded fuzz, the strict differential, one stop test per limit, the tokenizer read-offset check after a stop and the top-level union cases; the follow-up stages below carry the first four.

## WP61 — decide the cost of tagged-union state in JsonDecoder and the re-pinned typed-JSON wordings
**Done** (#3440). The owner kept union state outside `JsonDecoder`: the struct went back to 32 bytes, `unionTag` answers the re-read offset as a value, and the wordings stayed. S2 then grew the struct again for `coerce`, which #3511 is about.

## Run 6: the one stage left
The owner approved this plan on #1869 (2026-12-21) and set S3 last (#1976). Run 4 merged `repair-log-default` (#3845) and `per-value-cost` (#3877), so the behaviour the guide documents is settled.

| # | stage | issue | depends on |
|---|---|---|---|
| 1 | `s3-guide-bench` | #1976 | — |

**Shared (append-only):** `docs/BENCHMARKS.md` · `scalar.config.json` · `tests/run.js` (new checks; the `bench/json-compare` block is owned, below); by row: `bench/instructions.json` · `bench/run.mjs` (its counted-program list and the "104 programs" in its header) · `bench/README.md` (both counts and the named list under "Instruction counts") · `scripts/old-idioms.txt` (a `loop-push` row, only if the new bench has that idiom).

**What changed since run 5.** Run 5 (#3916) never started this stage: it waited for PR #3836 until its deadline. #3836, #3891 and the `regex` stage (#3950) have all merged, so those holds are gone. The counts moved from 96 to 104 programs. `docs/guide/using-nish/schema-classes.md` is new and links to `standard-library.md#nishjson-typed` and `#tagged-unions`, which stay valid because those headings stay. The section gained three lines that point to that page; they move to the new page with the rest.

**Files other live runs hold.** `std/json-schema`'s run (#3908) lists `docs/guide/using-nish/standard-library.md` in all five of its stages, and `docs/guide/index.md` in its first. The two leads agree the order and the ledger records it. `s2-dispatch` of #3913 edits another section of the page. PR #4016 splits `tests/run.js` into `tests/suite/`: after it merges, the `bench/json-compare` block is in `tests/suite/bench.js` and the guide checks are in `tests/suite/docs.js`. If it has not merged, a new top-level block in `tests/run.js` is also named in `AREAS` in `scripts/split-suite.mjs` (#3987), or the check goes inside an existing block, which needs no entry.

## WP61 — restore byte-identical IR for a class with neither constraints nor coerce
**Done** (#3608, closing #3511). The coerce state moved to `JsonCoerceDecoder`, `JsonDecoder` is 32 bytes again, and `tests/link/json_zero_cost` pins both the decode body and the layout. The owner accepted criterion 1 as it stands (#3727).

## WP61 — coerce conversions — out-of-range numbers take their default, booleans read only true, false, 1 and 0, with the strict differential, the seeded fuzz and the per-limit stops
**Done** (#3667, closing #3512, #3513 and #3514). An out-of-range `f64` takes its default, booleans read only the four spellings, and `tests/json-coerce-corpus.js` with the coerce fuzz and `tests/link/json_coerce_stops` hold it. The owner kept `Infinity` where #3728 records it. Tightening the stop test is #3729.

## WP61 — the repair log's default, settled by a measured cause
**Done** (#3845, closing #3515). §5.6 of the design note holds the measured table, the layout check and the outcome.

## WP61 — bound the work a body chooses per constrained value (pattern and multipleOf)
**Done** (#3877, closing #3558). A pattern is compiled once per decoder, and `multipleOf` draws on a per-decode budget a program sets through `JsonLimits`. `docs/security/json.md` holds the record. #3894 is a non-blocking follow-up and not part of this stage.

## WP61 S3 — the Typed JSON guide page, error-code table and benchmarks
Built after the stages above, so it documents their settled behaviour (owner, #1976, 2026-12-20).

**The page.** `docs/guide/using-nish/typed-json.md`, with its route in `scalar.config.json` beside `json-lines.md`'s and an entry in `docs/guide/index.md`. It takes the text and examples of the `nish/json-typed` section of `standard-library.md` (from its `##` heading to `nish/json-value`'s) and holds:
- every `JSON_DECODE_*` code that `std/json-typed.ts` exports, with its number and what raises it, in one table. Today the codes are listed only in that file, beside a table of the five `REF_*` ones in the guide. A check in `tests/run.js` compares the page's table with the exports, both ways, so a code added later fails until the page has it;
- `constraints`, the per-decode budgets in `JsonLimits`, and `coerce` as built, read from `std/json-typed.ts`, `std/json-constraints.ts` and the note's "As built" lists rather than from the note's proposals;
- a note that `jsonEncodeI32Array` and its kin are helpers for generated encoders.

**The old section.** `standard-library.md` keeps a short summary that links to the page, and keeps the three headings other files link to: `nish/json-typed` (`docs/AI.md`, `docs/guide/using-nish/cli.md`, `generating-files.md`, `json-lines.md`, `schema-classes.md`), `Tagged unions` (`docs/guide/language/unions.md`, `schema-classes.md`) and the `coerce` one (`cli.md`). Those files belong to other runs or need no edit, so their anchors stay valid instead of being repointed. `json-lines.md` is repointed here. The text is moved, not kept twice.

**The gate.** `Ir/doc` is a counted program in `bench/instructions.json`, held by `node bench/run.mjs --instructions --check`: `std-json-typed` for the unconstrained decode and `std-json-constraints` for the constrained one exist; `bench/std-json-coerce.ts` with its `.args` file is new, on a record of numbers, booleans and strings where every second record spells its numbers and booleans as strings and every fourth leaves two keys out; it folds the decoded values and the repairs into its checksum. It joins the list in `bench/run.mjs` and the counts in `bench/README.md`. Its baseline is recorded with `node bench/run.mjs --instructions --update --only std-json-coerce`, since `--update` alone rewrites every row, and CI's own count is the one that has to pass. The check is read against the same check at the merge-base in the same container. The gate is run once with the unconstrained decode made slower on purpose, and the PR body shows the failing row. Counts drift between machines, so a baseline is recorded as `.claude/evidence.md` ("Instruction counts") says, and an existing row's baseline does not move.

**The comparison.** `bench/json-compare/run.mjs` gets Bun and Node, both running one new script, each skipped with a line when the runtime is missing. Every program in a row does the same work and prints the same checksum line; one that does no checking (`JSON.parse` alone) still folds the same fields.

| workload | document | Nish | Bun and Node |
|---|---|---|---|
| `typed` (exists) | citm | `jsonDecode` | `JSON.parse` alone, and `JSON.parse` with a hand-written type check |
| `serialize` (exists) | citm | `jsonEncode` | `JSON.stringify` |
| `typed-constrained` (new) | citm | the same classes with `constraints` | `JSON.parse` with the type check and the same constraints by hand |
| `coerce` (new) | `coerce.json` | `coerce` classes | `JSON.parse` with a hand-written coercion and defaults |

- **The constraints**, in twin classes so the unconstrained ones do not move: `minimum: 0` on every integer; `minLength: 1` and `maxLength: 64` on `venueCode`; `maxLength: 256` on `logo`, `name` and `seatMapImage`; `maxItems: 64` on `prices`, `seatCategories` and `areas`, and `maxItems: 1024` on `blockIds`. citm and `sample.json` both pass them, so `typed-constrained` prints `typed`'s fold. If a document breaks one, the limit is raised and the PR says so.
- **The coercion document**, `bench/json-compare/coerce.json`, is new and committed, so it needs no fetch and is both the timed document and the test's sample. It is `bench/json-api/expected.json` with, counting users from 0: `id`, `score`, `followers`, `admin` and `verified` written as strings in every odd user, and `followers` and `verified` left out of every fourth (0, 4, 8, …). The script that derives it is committed beside it, and the check in `tests/run.js` derives it again and compares.
- **Checksums.** `sample.expected` gains a `typed-constrained` line on `sample.json` and a `coerce` line on `coerce.json`. The `json-compare` check in `tests/run.js` runs every line on `sample.json` today, so it picks the document by workload; `CASES` in `run.mjs` does the same. `typed`'s, `serialize`'s and `tokenize`'s lines do not move.
- **Not gated.** `GATE_COLUMNS` in `rounds.mjs` stays as it is. The script needs the network for citm and never runs in CI.
- **Figures.** The table is recorded with `--record` as `.claude/evidence.md` ("Measurements") asks: interleaved rounds, medians, spread, CPU model and runtime versions. They go into the design note's §6, each judged against §6's bar, and a miss is reported as a miss. §6 also says the `Ir/doc` counts live in "the bench's expected file"; that line is corrected to `bench/instructions.json`.

**Generated here:** `tests/self/goldens/checked/**` for the new bench program (`node tests/self/goldens.js --update`), and nothing by hand.

**Owns:** `docs/wp61-json-typed-checks.md` · `docs/guide/using-nish/typed-json.md` · `docs/guide/using-nish/standard-library.md` · `docs/guide/using-nish/json-lines.md` · `docs/guide/index.md` · `bench/json-compare/**` · `bench/std-json-typed.*` · `bench/std-json-constraints.*` · `bench/std-json-coerce.*` · the `bench/json-compare` block of `tests/run.js` · `tests/suite/bench.js` · `tests/suite/docs.js` (both exist only once #4016 has merged), plus appending to the shared files above. **Depends on:** nothing in this run.

## Acceptance criteria
Derived from the stages' goals and the owner's decisions, not given separately. Run 4 met its criteria 1, 2 and 5 (the repair log's default, the two per-decode bounds, and no cost for a class without the options); its 3 and 4 are left:

1. `docs/guide/using-nish/typed-json.md` is on `main` with its route and every `JSON_DECODE_*` code, its examples compile, it describes the constraints, budgets and coerce behaviour as built, and the link check passes.
2. `node bench/json-compare/run.mjs` runs constrained and coercion workloads with Bun and Node rows, and `node bench/run.mjs --instructions --check` covers the unconstrained, constrained and coerce decodes and fails when the unconstrained decode is made slower.
