---
name: WP61 — typed JSON, constraints and coercion in one pass
overview: Decode checks a schema's constraints and optionally coerces in the single typed-JSON pass. Constraints (#3474), coercion (#3510), the zero-cost restore (#3608) and the coerce conversions (#3667) have landed. Left, in the order the owner set on 2026-12-22, are the repair log's measured default (#3515), the per-value cost of pattern and multipleOf (#3558), and the guide page and benchmarks (#1976).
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
    status: pending
    issue: 3515
    todos:
      - id: log-measure
        content: Measure the citm and json-api clean and dirty rows with the log kept and removed — cachegrind per-call figures on both sides, a layout check, and an interleaved wall-clock table (5 or more rounds, medians, spread, A-vs-A band, CPU model, taskset CPU) — see WP61 — the repair log's default
        status: pending
      - id: log-settle
        content: Apply what the data supports — keep the log always on with the measured cause, or make it opt-in (repairs true) per section 5.6 in std/json-typed.ts and src/ — and record the table and the outcome in docs/wp61-json-typed-checks.md section 5.6 — see WP61 — the repair log's default
        status: pending
  - id: per-value-cost
    title: WP61 — bound the work a body chooses per constrained value (pattern and multipleOf)
    goal: A pattern is compiled once per decoder, not once per value, and the work multipleOf does on an f64 or JsonNumber field is bounded by a per-decode JsonLimits budget past which the value fails with JSON_DECODE_CONSTRAINT, with the state only on constrained classes and JSON-25 and a new json.md row citing the checks that fail without each bound.
    verification: node tests/run.js json && WASI_SYSROOT=/usr node tests/run.js wasi && node tests/run.js performance && node tests/nish-cmp.js --no-sidecars && node bench/run.mjs --instructions --check && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs
    status: pending
    issue: 3558
    todos:
      - id: pvc-pattern
        content: Compile each constraints pattern once per decoder instead of once per value (jsonCheckPattern in std/json-constraints.ts), keeping the compiled state off the decoder of an unconstrained class, with a check that runs in CI's test job, observes the compiles for a body of many patterned strings (a call count, or allocation that does not grow with the values) and fails when the cache is removed — see WP61 — bound the work a body chooses per constrained value
        status: pending
      - id: pvc-multipleof
        content: Add a per-decode multipleOf step budget to JsonLimits, fail a value past it with JSON_DECODE_CONSTRAINT, charge it from a new step-count function in std/json-number.ts, and stop allocating the token's text per value, with a tests/link case whose body carries many 1e1000000 values and fails when the budget is removed — see WP61 — bound the work a body chooses per constrained value
        status: pending
      - id: pvc-record
        content: Rewrite JSON-25 and add a docs/security/json.md row for the multipleOf amplification, each citing its failing check, and update its docs/security/README.md row — see WP61 — bound the work a body chooses per constrained value
        status: pending
  - id: s3-guide-bench
    title: WP61 S3 — the Typed JSON guide page, error-code table and benchmarks
    goal: A Typed JSON guide page with a scalar route and the JSON_DECODE_* table documents the settled constraints and coerce behaviour, bench/json-compare has Bun and Node rows for constrained and coercion workloads, and an Ir/doc gate fails when unconstrained decode cost rises.
    verification: npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs && node scripts/gen-reference.mjs --check && node tests/run.js json && node tests/run.js guide && node bench/run.mjs --instructions --check
    status: pending
    issue: 1976
    todos:
      - id: s3-guide
        content: Write docs/guide/using-nish/typed-json.md lifted from standard-library.md, with its scalar.config.json route, its entries in docs/guide/index.md and docs/guide/using-nish/standard-library.md, and the full JSON_DECODE_* table, documenting constraints, the per-decode budgets and coerce as built by the stages above, and the note that jsonEncodeI32Array and kin are generated-encoder helpers — see WP61 S3 — the Typed JSON guide page, error-code table and benchmarks
        status: pending
      - id: s3-bench
        content: Add constrained and coercion workloads and Bun and Node rows to bench/json-compare and an Ir/doc gate that fails when unconstrained decode cost rises, run once against a decode made slower on purpose to show it fails, and write the measured figures into docs/wp61-json-typed-checks.md section 6, judged against its bar — see WP61 S3 — the Typed JSON guide page, error-code table and benchmarks
        status: pending
---

# WP61 — typed JSON, constraints and coercion in one pass

## Context
S1 and S2 have landed: constraints in decode in #3474 (b93d478d, closing #1880) and coercion in #3510 (d4ebca62, closing #1896). #1406 was decided in #3440 (c53c68a5): tagged-union state lives only in the union decoder. The [design note](../../docs/wp61-json-typed-checks.md) is the spec ([§11](../../docs/wp61-json-typed-checks.md#11-stages)); its "As built" lists under S1 and S2 record where the code departs from it. WP62's S4 (generated classes with constraints) waits on this plan's S1 and S2, which are now in.

The build run's acceptance (tracking issue #3495) failed five criteria, each filed as a follow-up: #3511 to #3515, all decided by the owner on 2026-12-21. Their stages come before S3, because the owner decided on #1976 that S3 is built after those answers, so the guide documents settled behaviour.

## WP61 S1 — constraints in decode
**Done** (#3474). Spec: [§4](../../docs/wp61-json-typed-checks.md#4-constraints). The owner's answers to [§9](../../docs/wp61-json-typed-checks.md#9-decisions-for-the-owner) items 1 to 3, as built: one `constraints` map; `failedKeyword` recorded (one `i32`); encode checks nothing. The checks are their own module, `std/json-constraints.ts`, and a `pattern` is compiled on each check (JSON-25); the stage "bound the work a body chooses per constrained value" below takes that up.

## WP61 S2 — coercion
**Done** (#3510). Items 4 to 6 of §9, as built: a decode that reaches both a coerce class and a strict one is refused (NL2903, `tests/link/json_reject_coerce_mixed`); booleans are meant to be only `true`, `false`, `1`, `0` and their string forms (#3514 found wider; the stage "coerce conversions" narrows it); a union only as a `| null` field (NL2902), and `jsonDecodeUnion` over a coerce class is refused (NL2903). The repair log ships always on (#3515: the stage "the repair log's default" measures whether it should). Not built in S2, by the note's own list: the seeded fuzz, the strict differential, one stop test per limit, the tokenizer read-offset check after a stop and the top-level union cases; the follow-up stages below carry the first four.

## WP61 — decide the cost of tagged-union state in JsonDecoder and the re-pinned typed-JSON wordings
**Done** (#3440). The owner kept union state outside `JsonDecoder`: the struct went back to 32 bytes, `unionTag` answers the re-read offset as a value, and the wordings stayed. S2 then grew the struct again for `coerce`, which #3511 is about.

## Run 4: the order left
The owner approved this plan on #1869 (2026-12-21) and on 2026-12-22 set what the next run builds, in this order (#3515, #3558, #1976). The stages run **one at a time**: the first two edit the same decoder, and the guide documents what they settle.

| # | stage | issue | depends on |
|---|---|---|---|
| 1 | `repair-log-default` | #3515 | — |
| 2 | `per-value-cost` | #3558 | 1 |
| 3 | `s3-guide-bench` | #1976 | 2 |

Run 3 merged `zero-cost-unconstrained` (#3608) and `coerce-conversions` (#3667). `tests/link/json_zero_cost` pins an unconstrained class's decode body and the `JsonDecoder` layout. No stage here moves a decode body in it, or the size of `JsonDecoder` (32 bytes) or `JsonTokenizer` (120). That is the reading of zero cost the owner accepted on #3727. The one expected move is the `JsonLimits` type, which its `main.ll` also prints and which the owner's #3558 answer grows. The follow-ups #3729 and #3730 are their own small runs and are not part of these stages.

**Shared (append-only):** `tests/run.js` · `tests/nish-cmp.js` · `docs/BENCHMARKS.md` · `scalar.config.json`; by row: `bench/instructions.json` · `bench/run.mjs` (its counted-program list) · `bench/README.md` · `docs/security/README.md`.

**Line pins:** a stage may refresh, in place, a `LINE:COL` string in `tests/run.js` that names a file it owns (today `std/json-tokenizer.ts:630:14`, in the `holderWant` table). Nothing else in that file is rewritten.

**Shared numbered registries:** diagnostic codes in `src/diagnostics/codes.ts`, finding ids in `docs/security/json.md` (WP109 S7 and WP68 S2 edit that file too). A renumber on an update from `main` is mechanical.

**Files other live runs hold.** WP68 S2 (#3763) moves the hex decoder out of `std/json-tokenizer.ts` and `std/json-typed.ts` and re-pins lines in `docs/security/json.md`. The hunks are elsewhere from these stages' work, so neither waits: whichever merges second takes the update from `main`.

**Owns for the code stages (1 and 2).** They run serially, so they share one lane:
`std/json-typed.ts` · `std/json-constraints.ts` · `std/json-tokenizer.ts` · `std/json-number.ts` · `src/features/json/**` · `src/checker/program.ts` · `src/checker/std-modules.ts` · `src/diagnostics/codes.ts` · `tests/link/json_*/**` · `tests/link/std_json*/**` · `tests/link/par_json*/**` · `tests/link/thread_task_json_decode/**` · `tests/cases/json_*` · `tests/wordings/*json*` · `tests/fuzz/targets/json-*.ts` · `tests/json-*.js` · `bench/std-json-*.ts` · `bench/std-json-*.args` · `bench/json-typed/**` · `bench/instructions-exempt.txt` · `scripts/old-idioms.txt` · `docs/wp61-json-typed-checks.md` · `docs/security/json.md` · `docs/LANGUAGE.md` · `docs/AI.md` · `docs/guide/using-nish/standard-library.md` · `docs/wp62-json-schema-classes.md` · `docs/wp69-json-schema-runtime.md`

## WP61 — restore byte-identical IR for a class with neither constraints nor coerce
**Done** (#3608, closing #3511). The coerce state moved to `JsonCoerceDecoder`, `JsonDecoder` is 32 bytes again, and `tests/link/json_zero_cost` pins both the decode body and the layout. The owner accepted criterion 1 as it stands (#3727).

## WP61 — coerce conversions — out-of-range numbers take their default, booleans read only true, false, 1 and 0, with the strict differential, the seeded fuzz and the per-limit stops
**Done** (#3667, closing #3512, #3513 and #3514). An out-of-range `f64` takes its default, booleans read only the four spellings, and `tests/json-coerce-corpus.js` with the coerce fuzz and `tests/link/json_coerce_stops` hold it. The owner kept `Infinity` where #3728 records it. Tightening the stop test is #3729.

## WP61 — the repair log's default, settled by a measured cause
#3515: §5.6 makes the log opt-in when a clean wall-clock median falls outside the A-vs-A band. The recorded clean medians are +1.9% and +1.5% against bands of 0.0 to 1.1%, and the note keeps the log on, naming layout with no cachegrind per-call figure, which CLAUDE.md ("A slower row past its band names its measured cause") does not accept.

**Decided (owner, /decide, 2026-12-21): measure the cause first.** Take cachegrind per-call figures on both sides, plus a layout check, on a pinned CPU for the citm and json-api rows. Then either keep the log always on with the measured cause recorded in §5.6, or make it opt-in as §5.6 says, whichever the data supports. One measurement run, recorded as an interleaved table (5 or more rounds, each side's median and spread, the A-vs-A band, the CPU model and the `taskset` CPU).

§5.6 already holds S2's table (11 rounds, `taskset -c 3`) and gives code layout as the gap's cause, from per-function `Ir` counts and a 0x230-byte shift. What is missing is the layout check itself: the removed side padded, or its functions reordered, so the hot decode loop sits at the kept side's addresses, timed again beside the per-call figures. #3511 has since moved the log into `JsonCoerceDecoder`, so both sides are measured again on `main`; the old figures are not reused.

The rule for the outcome, fixed before measuring. A row's band is the larger of its two A-vs-A gaps in the new table (kept against its copy, removed against its copy). Keeping the log may not cost more than 1% `Ir/doc` on a clean row (§5.6), and the layout check has to bring both clean medians inside their band. Both hold → the log stays on and §5.6 records the cause. Either fails → the log is opt-in, `repairs: true`, with its checker rule, its negative test, `docs/LANGUAGE.md` and the guide in the same PR. The log's stores sit in the shared method `JsonCoerceDecoder.repair`, not in per-class parts as §5.6 says, so the opt-in form is built whichever way costs a class without it nothing measurable, and §5.6 is corrected to what was built.

**Owns:** the code-stage lane above. **Depends on:** nothing in this run.

## WP61 — bound the work a body chooses per constrained value (pattern and multipleOf)
#3558. Two checks in `std/json-constraints.ts` cost the body more than its own length:

- `jsonCheckPattern` calls `regexCompile(pattern, "")` for every value a `pattern` field meets, and keeps nothing (JSON-25 records it, Accepted). Each value pays a compile and its allocation, which §4.4 of the note promised would happen once.
- `jsonCheckMultipleOf` (an `f64` or `JsonNumber` field) allocates the token's text and calls `jsonNumberMultipleOf`, which takes up to `JSON_NUMBER_MAX_STEPS` (2^20) steps on a 9-byte token: 1,000 calls of `jsonNumberMultipleOf("1e1000000", "0.25")` took 5.9 s on the seed's `std/json-number.ts` (the same function as `main`'s), about 6 ms a value. A field of nested objects each carrying one such value multiplies it by the array's length, and no `docs/security/json.md` row names it.

**Decided (owner, 2026-12-21, #3558): a budget, and compile once.** Each pattern is compiled once per decoder. `JsonLimits` gets a per-decode budget of `multipleOf` steps, past which a value fails its constraint with `JSON_DECODE_CONSTRAINT`, as a `multipleOf` that `jsonNumberMultipleOf` cannot decide already does. Work then grows with the body's length, not with what each value's exponent asks for, and the state lives only on classes that use the keywords. Each bound cites the check that fails without it.

What the build has to hold, checked against `main` on 2026-12-23:
- **No growth for a class without constraints.** Decode bodies and the sizes of `JsonDecoder` and `JsonTokenizer` stay as `tests/link/json_zero_cost` has them, and `jsonDecode`'s public signature does not change. `JsonLimits` gains the budget field, so its layout moves in every program that makes one; those goldens and `DECLARED` entries are expected. The checks receive only a `JsonDecoder`, which keeps no `JsonLimits`, so the budget has to reach them some other way: a field in `JsonTokenizer`'s tail padding, as `failedKeyword` took `JsonDecoder`'s, or state made at the top of a constrained decode and passed to its parts. The PR body says which and why.
- **Patterns.** A decoder compiles each pattern at most once, however many values it reads and however often it is `reset`. Design note §4.4's shape, one lazily compiled module-scoped `Regex` per pattern, meets that if it is safe when two threads decode the same class (`nish/json-lines`' pattern) and if the `Regex` outlives an arena scope open at the first decode. Each of those two gets a test. If no shape meets all of this, the PR stops as a draft saying so; it does not settle for once per `jsonDecode` call.
- **Budget.** A step is what `jsonNumberMultipleOf` already counts against `JSON_NUMBER_MAX_STEPS`: `total`, times the divisor's digits when it is long. The count comes from a new function in `std/json-number.ts`; `jsonNumberMultipleOf` keeps its signature, because `src/tools/schema/constraints.ts` calls it. `reset` starts a new decode with a full budget.
- A coerce class with constraints runs the same checks through `JsonCoerceDecoder.d`. Under coerce, a value past the budget is a broken constraint and takes its default like any other.

**Owns:** the code-stage lane above. **Depends on:** `repair-log-default`.

## WP61 S3 — the Typed JSON guide page, error-code table and benchmarks
The guide page `docs/guide/using-nish/typed-json.md` with its route, the `JSON_DECODE_*` table (today only in the header of `std/json-typed.ts`), a note that `jsonEncodeI32Array` and kin are generated-encoder helpers, Bun and Node rows and constrained and coercion workloads in `bench/json-compare`, and an `Ir/doc` gate that fails when unconstrained decode cost rises. Built after the stages above, so it documents their settled behaviour (owner, #1976, 2026-12-20). `bench/std-json-constraints.ts` is already a counted program in `bench/instructions.json`; the new workloads join it or sit beside it.

The `Ir/doc` gate is counted programs in `bench/instructions.json`, held by `node bench/run.mjs --instructions --check`: `std-json-typed` for the unconstrained decode, `std-json-constraints` for the constrained one, and a new row for coerce. `bench/json-compare/run.mjs` needs the network for its corpora and never runs in CI, so its table is recorded, not gated; its workloads are held to a committed sample as today's are. The page also answers §11's exit: the owner's answers to §9 are recorded in the note.

**Owns:** `docs/wp61-json-typed-checks.md` · `docs/guide/using-nish/typed-json.md` · `docs/guide/using-nish/standard-library.md` · `docs/guide/using-nish/json-lines.md` · `docs/guide/index.md` · `docs/AI.md` · `bench/json-compare/**` · `bench/std-json-*.ts` · `bench/std-json-*.args`, plus appending to `scalar.config.json`, `docs/BENCHMARKS.md`, `tests/run.js` and a row of `bench/instructions.json`, `bench/run.mjs` and `bench/README.md`. **Depends on:** `per-value-cost`.

## Acceptance criteria
Derived from the stages' goals and the owner's decisions, not given separately. Numbers 1 to 4 are run 3's criteria 5 to 8.

1. `docs/wp61-json-typed-checks.md` §5.6 settles the repair log's default from an interleaved table (5 or more rounds, medians, spread, A-vs-A band, CPU model, `taskset` CPU) with cachegrind per-call figures for both sides and a layout check on the citm and json-api rows, and a coerce program on `main` behaves as that default says.
2. A decode of a body with many `pattern` strings compiles each pattern once for the decoder. A body of many `1e1000000` values for a `multipleOf` field finishes within a per-decode budget and fails with `JSON_DECODE_CONSTRAINT`, a program can set that budget through `JsonLimits`, and each bound has a check that fails without it.
3. `docs/guide/using-nish/typed-json.md` is on `main` with its route and every `JSON_DECODE_*` code, its examples compile, it describes the constraints, budgets and coerce behaviour as built, and the link check passes.
4. `node bench/json-compare/run.mjs` runs constrained and coercion workloads with Bun and Node rows, and `node bench/run.mjs --instructions --check` covers the unconstrained, constrained and coerce decodes and fails when the unconstrained decode is made slower.
5. A class with neither `constraints` nor `coerce` pays nothing for this run: in `tests/link/json_zero_cost/main.ll` the decode bodies and the sizes of `JsonDecoder` (32) and `JsonTokenizer` (120) are what they were at the run's base, and that test passes on `main`.
