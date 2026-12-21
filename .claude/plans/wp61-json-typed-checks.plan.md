---
name: WP61 — typed JSON, constraints and coercion in one pass
overview: Decode checks a schema's constraints and optionally coerces in the single typed-JSON pass. S1 (constraints, #3474) and S2 (coercion, #3510) have landed and the tagged-union state was moved out of JsonDecoder (#3440). Left, in the order the owner approved on 2026-12-21: the zero-cost restore (#3511), the coerce conversions (#3512 to #3514), the repair log's measured default (#3515), the per-value cost of pattern and multipleOf (#3558), and the guide page and benchmarks.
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
    status: pending
    issue: 3511
    todos:
      - id: zc-restore
        content: Take the coerce fields out of the strict decode path in std/json-typed.ts and src/features/json/ (JsonDecoder back to 32 bytes plus failedKeyword, the arena mark and keep around a string read restored) — see WP61 — restore byte-identical IR for a class with neither constraints nor coerce
        status: pending
      - id: zc-golden
        content: Pin an unconstrained class's .json.decode body and JsonDecoder layout in a tests/link golden that fails when either moves, run once with the restore reverted — see WP61 — restore byte-identical IR for a class with neither constraints nor coerce
        status: pending
  - id: coerce-conversions
    title: WP61 — coerce conversions — out-of-range numbers take their default, booleans read only true, false, 1 and 0, with the strict differential, the seeded fuzz and the per-limit stops
    goal: Under coerce, 1e999 for an f64 field leaves the field's initializer and logs DEFAULTED; booleans convert only from true, false, 1, 0 and their string forms; every body strict accepts decodes identically under coerce; seeded fuzz bodies re-encode to bodies strict accepts; each JsonLimits limit has a stop case.
    verification: node tests/run.js json && WASI_SYSROOT=/usr node tests/run.js wasi && node tests/run.js performance && node tests/nish-cmp.js --no-sidecars && node bench/run.mjs --instructions --check && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs
    status: pending
    issue: 3512
    todos:
      - id: oor-fix
        content: Make an out-of-range f64 under coerce take the field's initializer, and read integerMiss's other spelling through the section 5.2 table, not stringF64, in std/json-typed.ts, with a JsonNumber string-conversion case (#3512) — see WP61 — coerce conversions
        status: pending
      - id: bool-narrow
        content: Narrow coerceBoolean in std/json-typed.ts to true, false, 1, 0 and their string forms, and add "1.0", "1e0", "01" and " 1" to tests/link/json_coerce, each preset to the opposite value, run once with the narrowing reverted (#3514) — see WP61 — coerce conversions
        status: pending
      - id: oor-differential
        content: Build the strict differential (every body a strict tests/link case accepts decodes identically under coerce, reason OK) and the seeded coerce fuzz with its re-encode check (#3513) — see WP61 — coerce conversions
        status: pending
      - id: oor-stops
        content: Add one stop case per JsonLimits limit and the tokenizer read-offset check after a stop, and a case that decodes past JSON_REPAIR_LOG_CAP so JSON-27's cap moves from untested to cited (#3513) — see WP61 — coerce conversions
        status: pending
  - id: repair-log-default
    title: WP61 — the repair log's default, settled by a measured cause
    goal: Cachegrind per-call figures on both sides and a layout check on a pinned CPU for the citm and json-api rows decide whether the repair log stays always on (with the measured cause recorded in section 5.6) or becomes opt-in as section 5.6 says.
    verification: node tests/run.js json && WASI_SYSROOT=/usr node tests/run.js wasi && node tests/run.js performance && node bench/run.mjs --instructions --check && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs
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
        content: Compile each constraints pattern once per decoder instead of once per value (jsonCheckPattern in std/json-constraints.ts), keeping the compiled state off the decoder of an unconstrained class, with a tests/run.js check that counts the compiles for a body of many patterned strings — see WP61 — bound the work a body chooses per constrained value
        status: pending
      - id: pvc-multipleof
        content: Add a per-decode multipleOf step budget to JsonLimits, fail a value past it with JSON_DECODE_CONSTRAINT, and stop allocating the token's text for it, with a tests/link case whose body carries many 1e1000000 values and fails when the budget is removed — see WP61 — bound the work a body chooses per constrained value
        status: pending
      - id: pvc-record
        content: Rewrite JSON-25 and add a docs/security/json.md row for the multipleOf amplification, each citing its failing check, and update its docs/security/README.md row — see WP61 — bound the work a body chooses per constrained value
        status: pending
  - id: s3-guide-bench
    title: WP61 S3 — the Typed JSON guide page, error-code table and benchmarks
    goal: A Typed JSON guide page with a scalar route and the JSON_DECODE_* table documents the settled constraints and coerce behaviour, bench/json-compare has Bun and Node rows for constrained and coercion workloads, and an Ir/doc gate fails when unconstrained decode cost rises.
    verification: npm run lint && npm run lint:dead && node docs/check-links.mjs && node scripts/gen-reference.mjs --check && node tests/run.js json && node bench/run.mjs --instructions --check
    status: pending
    issue: 1976
    todos:
      - id: s3-guide
        content: Write docs/guide/using-nish/typed-json.md lifted from standard-library.md, with its scalar.config.json route and the full JSON_DECODE_* table, documenting constraints, the per-decode budgets and coerce as built by the stages above — see WP61 S3 — the Typed JSON guide page, error-code table and benchmarks
        status: pending
      - id: s3-bench
        content: Add constrained and coercion workloads and Bun and Node rows to bench/json-compare and an Ir/doc gate that fails when unconstrained decode cost rises — see WP61 S3 — the Typed JSON guide page, error-code table and benchmarks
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

## Run 3: the approved order
The owner approved this plan on #1869 (2026-12-21), with the decisions on #3511 to #3515 and #3558 recorded below. The five stages left run **one at a time, in this order**, because every code stage edits `std/json-typed.ts` and `src/features/json/`:

| # | stage | issues | depends on |
|---|---|---|---|
| 1 | `zero-cost-unconstrained` | #3511 | — |
| 2 | `coerce-conversions` | #3512, #3513, #3514 | 1 |
| 3 | `repair-log-default` | #3515 | 2 |
| 4 | `per-value-cost` | #3558 | 3 |
| 5 | `s3-guide-bench` | #1976 | 4 |

The `per-value-cost` state must not live in `JsonDecoder` for a class without constraints, so stage 1's zero-cost golden does not move. S3 goes last so the guide documents settled behaviour (owner, #1976).

**Shared (append-only):** `tests/run.js` · `tests/nish-cmp.js` · `docs/BENCHMARKS.md` · `scalar.config.json`; by row: `bench/instructions.json` · `docs/security/README.md`.

**Shared numbered registries:** diagnostic codes in `src/codes.ts`, finding ids in `docs/security/json.md`. A renumber on an update from `main` is mechanical.

**Owns for the code stages (1 to 4).** The stages run serially, so they share one lane:
`std/json-typed.ts` · `std/json-constraints.ts` · `std/json-tokenizer.ts` · `std/json-number.ts` · `src/features/json/**` · `src/checker/program.ts` · `src/checker/std-modules.ts` · `src/codes.ts` · `tests/link/json_*/**` · `tests/link/std_json*/**` · `tests/link/par_json*/**` · `tests/link/thread_task_json_decode/**` · `tests/cases/json_*` · `tests/wordings/*json*` · `tests/fuzz/targets/json-*.ts` · `tests/json-*.js` · `bench/std-json-*.ts` · `bench/std-json-*.args` · `bench/json-typed/**` · `docs/wp61-json-typed-checks.md` · `docs/security/json.md` · `docs/LANGUAGE.md` · `docs/AI.md` · `docs/guide/using-nish/standard-library.md` · `docs/wp62-json-schema-classes.md` · `docs/wp69-json-schema-runtime.md`

## WP61 — restore byte-identical IR for a class with neither constraints nor coerce
#3511: an unconstrained class `P { id: i32; name: string; tags: string[] }` compiled by the seed and by `d4ebca62` differs in `json-typed.ll` and in `@.json.decode.P` (the arena mark and keep around the string read are gone); `JsonDecoder` is 72 bytes, not 32; `std-json-typed` rose 1.21% (a recorded raise). No golden fails when an unconstrained class's IR moves.

**Decided (owner, /decide, 2026-12-21): restore and pin.** The coerce state leaves the strict path, `JsonDecoder` holds only what a strict decode reads plus `failedKeyword`, and a `tests/link` golden of an unconstrained class's decode body and the `JsonDecoder` layout fails when either moves. It may undo part of the `std-json-typed` instruction raise; a fall is locked in with `--instructions --update`.

**Owns:** the code-stage lane above. **Depends on:** nothing.

## WP61 — coerce conversions — out-of-range numbers take their default, booleans read only true, false, 1 and 0, with the strict differential, the seeded fuzz and the per-limit stops
#3512: `{"ratio":1e999}` into an `f64` field with initializer 0.5 under `coerce` holds `Infinity` while the log says `DEFAULTED`. #3513: 47 of 3,000 seeded fuzz bodies re-encode to a body strict refuses, all from the same `1e999`. #3514: `coerceBoolean` (`std/json-typed.ts`) accepts any numeric string equal to 0 or 1, so `"1.0"` and `"1e0"` convert; §9 item 5's answer was the four spellings exactly, because each extra spelling is another place where two parsers of one body disagree (§8).

**Decided (owner, /decide, 2026-12-21), one PR closing #3512, #3513 and #3514:**
- #3512, **fix with tests**: an out-of-range `f64` under `coerce: true` takes the field's default, as the log's `DEFAULTED` says; the strict-body differential; a `JsonNumber` string-conversion test; `integerMiss` moves off `stringF64` as §5.2 says.
- #3513, **fix and build the tests together**: the seeded coerce fuzz (every body answers OK and re-encodes to a body strict accepts) and the per-limit stop tests, each failing without its fix.
- #3514, **narrow it**: `coerceBoolean` accepts only `true`, `false`, `1`, `0` and their string forms; `"1.0"`, `"1e0"`, `"01"` and `" 1"` take the default, with a case that fails without the change, and the `std/` line-move pins refreshed.

**Owns:** the code-stage lane above. **Depends on:** `zero-cost-unconstrained` (its golden must not move).

## WP61 — the repair log's default, settled by a measured cause
#3515: §5.6 makes the log opt-in when a clean wall-clock median falls outside the A-vs-A band. The recorded clean medians are +1.9% and +1.5% against bands of 0.0 to 1.1%, and the note keeps the log on, naming layout with no cachegrind per-call figure, which CLAUDE.md ("A slower row past its band names its measured cause") does not accept.

**Decided (owner, /decide, 2026-12-21): measure the cause first.** Take cachegrind per-call figures on both sides, plus a layout check, on a pinned CPU for the citm and json-api rows. Then either keep the log always on with the measured cause recorded in §5.6, or make it opt-in as §5.6 says, whichever the data supports. One measurement run, recorded as an interleaved table (5 or more rounds, each side's median and spread, the A-vs-A band, the CPU model and the `taskset` CPU).

**Owns:** the code-stage lane above, plus appending to `docs/BENCHMARKS.md`. **Depends on:** `coerce-conversions`.

## WP61 — bound the work a body chooses per constrained value (pattern and multipleOf)
#3558. Two checks in `std/json-constraints.ts` cost the body more than its own length:

- `jsonCheckPattern` calls `regexCompile(pattern, "")` for every value a `pattern` field meets, and keeps nothing (JSON-25 records it, Accepted). Each value pays a compile and its allocation, which §4.4 of the note promised would happen once.
- `jsonCheckMultipleOf` (an `f64` or `JsonNumber` field) allocates the token's text and calls `jsonNumberMultipleOf`, which takes up to `JSON_NUMBER_MAX_STEPS` (2^20) steps on a 9-byte token: 1,000 calls of `jsonNumberMultipleOf("1e1000000", "0.25")` took 5.9 s on the seed's `std/json-number.ts` (the same function as `main`'s), about 6 ms a value. A field of nested objects each carrying one such value multiplies it by the array's length, and no `docs/security/json.md` row names it.

**Decided (owner, 2026-12-21, #3558): a budget, and compile once.** Each pattern is compiled once per decoder. `JsonLimits` gets a per-decode budget of `multipleOf` steps, past which a value fails its constraint with `JSON_DECODE_CONSTRAINT`, as a `multipleOf` that `jsonNumberMultipleOf` cannot decide already does. Work then grows with the body's length, not with what each value's exponent asks for, and the state lives only on classes that use the keywords. Each bound cites the check that fails without it.

**Owns:** the code-stage lane above. **Depends on:** `repair-log-default`.

## WP61 S3 — the Typed JSON guide page, error-code table and benchmarks
The guide page `docs/guide/using-nish/typed-json.md` with its route, the `JSON_DECODE_*` table (today only in the header of `std/json-typed.ts`), a note that `jsonEncodeI32Array` and kin are generated-encoder helpers, Bun and Node rows and constrained and coercion workloads in `bench/json-compare`, and an `Ir/doc` gate that fails when unconstrained decode cost rises. Built after the stages above, so it documents their settled behaviour (owner, #1976, 2026-12-20). `bench/std-json-constraints.ts` is already a counted program in `bench/instructions.json`; the new workloads join it or sit beside it.

**Owns:** `docs/guide/using-nish/typed-json.md` · `docs/guide/using-nish/standard-library.md` · `docs/guide/using-nish/json-lines.md` · `docs/guide/index.md` · `docs/AI.md` · `bench/json-compare/**` · `bench/std-json-*.ts` · `bench/std-json-*.args`, plus appending to `scalar.config.json`, `docs/BENCHMARKS.md`, `tests/run.js` and a row of `bench/instructions.json`. **Depends on:** `per-value-cost`.
