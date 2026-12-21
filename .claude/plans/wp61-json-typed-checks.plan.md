---
name: WP61 — typed JSON, constraints and coercion in one pass
overview: Decode checks a schema's constraints and optionally coerces in the single typed-JSON pass. S1 (constraints, #3474) and S2 (coercion, #3510) have landed and the tagged-union state was moved out of JsonDecoder (#3440). Left are five acceptance follow-ups the owner has not answered (#3511 to #3515), a per-value cost the body chooses in the pattern and multipleOf checks, and the guide page and benchmarks.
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
    goal: A typed-JSON class with neither constraints nor coerce compiles to the IR it compiled to before #3474, and a tests/link golden fails when it moves, or the owner's relaxed criterion is pinned instead.
    verification: node tests/run.js json && node tests/run.js wasi && node tests/run.js performance && node bench/run.mjs --instructions --check && npm run check && npm run lint
    status: pending
    labels: [needs-decision]
    issue: 3511
    todos:
      - id: zc-restore
        content: Take the coerce fields out of the strict decode path in std/json-typed.ts and src/features/json/ (JsonDecoder back to 32 bytes plus failedKeyword, the arena mark and keep around a string read restored) — see WP61 — restore byte-identical IR for a class with neither constraints nor coerce
        status: pending
      - id: zc-golden
        content: Pin an unconstrained class's .json.decode body and JsonDecoder layout in a tests/link golden that fails when either moves, run once with the restore reverted — see WP61 — restore byte-identical IR for a class with neither constraints nor coerce
        status: pending
  - id: coerce-out-of-range
    title: WP61 — a coerced out-of-range number takes its default, with the strict differential, the seeded fuzz and the per-limit stops
    goal: Under coerce, 1e999 for an f64 field leaves the field's initializer and logs DEFAULTED; every body strict accepts decodes identically under coerce; seeded fuzz bodies re-encode to bodies strict accepts; each limit has a stop case.
    verification: node tests/run.js json && node tests/run.js wasi && node tests/run.js performance && npm run check && npm run lint
    status: pending
    labels: [needs-decision]
    issue: 3512
    todos:
      - id: oor-fix
        content: Make an out-of-range f64 under coerce take the field's initializer, and read integerMiss's other spelling through the section 5.2 table, not stringF64, in std/json-typed.ts — see WP61 — a coerced out-of-range number takes its default
        status: pending
      - id: oor-differential
        content: Build the strict differential (every body a strict tests/link case accepts decodes identically under coerce) and the seeded coerce fuzz with its re-encode check (#3513) — see WP61 — a coerced out-of-range number takes its default
        status: pending
      - id: oor-stops
        content: Add one stop case per JsonLimits limit and the tokenizer read-offset check after a stop, and a case that decodes past JSON_REPAIR_LOG_CAP so JSON-27's cap moves from untested to cited — see WP61 — a coerced out-of-range number takes its default
        status: pending
  - id: coerce-booleans
    title: WP61 — coerce booleans read only true, false, 1 and 0
    goal: coerceBoolean converts only true, false, 1, 0 and the strings "true", "false", "1" and "0"; "1.0" and "1e0" take the default.
    verification: node tests/run.js json && npm run check && npm run lint
    status: pending
    labels: [needs-decision]
    issue: 3514
    todos:
      - id: bool-narrow
        content: Narrow coerceBoolean in std/json-typed.ts and add "1.0", "1e0", "01" and " 1" to tests/link/json_coerce, each preset to the opposite value, run once with the narrowing reverted — see WP61 — coerce booleans read only true, false, 1 and 0
        status: pending
  - id: repair-log-default
    title: WP61 — the repair log's default, settled by section 5.6's own rule
    goal: The repair log is opt-in as section 5.6 says when a clean median falls outside the A-vs-A band, or a cachegrind per-call figure on both sides names the cause and section 5.6 records it.
    verification: node tests/run.js json && node bench/run.mjs --instructions --check && npm run check && npm run lint
    status: pending
    labels: [needs-decision]
    issue: 3515
    todos:
      - id: log-settle
        content: Apply the owner's answer on #3515 in std/json-typed.ts and src/, and record the figures in docs/wp61-json-typed-checks.md section 5.6 with an interleaved table — see WP61 — the repair log's default
        status: pending
  - id: per-value-cost
    title: WP61 — bound the work a body chooses per constrained value (pattern and multipleOf)
    goal: A pattern is compiled once per decoder, not once per value, and the work multipleOf does on an f64 or JsonNumber field is bounded per decode, with JSON-25 and a new json.md row citing the checks that fail without each bound.
    verification: node tests/run.js json && node tests/run.js wasi && node tests/run.js performance && node bench/run.mjs --instructions --check && npm run check && npm run lint
    status: pending
    labels: [needs-decision]
    issue: 3558
    todos:
      - id: pvc-pattern
        content: Compile each constraints pattern once per decoder instead of once per value in std/json-constraints.ts (jsonCheckPattern), with a tests/run.js check that counts the compiles for a body of many patterned strings — see WP61 — bound the work a body chooses per constrained value
        status: pending
      - id: pvc-multipleof
        content: Bound jsonCheckMultipleOf's work per decode for an f64 or JsonNumber field, and stop allocating the token's text for it, with a tests/link case whose body carries many 1e1000000 values and fails when the bound is removed — see WP61 — bound the work a body chooses per constrained value
        status: pending
      - id: pvc-record
        content: Rewrite JSON-25 and add a docs/security/json.md row for the multipleOf amplification, each citing its failing check, and update its docs/security/README.md row — see WP61 — bound the work a body chooses per constrained value
        status: pending
  - id: s3-guide-bench
    title: WP61 S3 — the Typed JSON guide page, error-code table and benchmarks
    goal: A Typed JSON guide page with a scalar route and the JSON_DECODE_* table exists, bench/json-compare has Bun and Node rows for constrained and coercion workloads, and an Ir/doc gate pins the zero-cost claim.
    verification: npm run lint && node docs/check-links.mjs && node scripts/gen-reference.mjs --check && node bench/run.mjs --instructions --check
    status: pending
    issue: 1976
    todos:
      - id: s3-guide
        content: Write docs/guide/using-nish/typed-json.md lifted from standard-library.md, with its scalar.config.json route and error-code table — see WP61 S3 — the Typed JSON guide page, error-code table and benchmarks
        status: pending
      - id: s3-bench
        content: Add constrained and coercion workloads and Bun and Node rows to bench/json-compare and an Ir/doc gate — see WP61 S3 — the Typed JSON guide page, error-code table and benchmarks
        status: pending
---

# WP61 — typed JSON, constraints and coercion in one pass

## Context
S1 and S2 have landed: constraints in decode in #3474 (b93d478d, closing #1880) and coercion in #3510 (d4ebca62, closing #1896). #1406 was decided in #3440 (c53c68a5): tagged-union state lives only in the union decoder. The [design note](../../docs/wp61-json-typed-checks.md) is the spec ([§11](../../docs/wp61-json-typed-checks.md#11-stages)); its "As built" lists under S1 and S2 record where the code departs from it. WP62's S4 (generated classes with constraints) waits on this plan's S1 and S2, which are now in.

The build run's acceptance (tracking issue #3495) failed five criteria, each filed as a follow-up with the owner's question open: #3511 to #3515. Their stages come before S3, because the owner decided on #1976 that S3 is built after those answers, so the guide documents settled behaviour.

## WP61 S1 — constraints in decode
**Done** (#3474). Spec: [§4](../../docs/wp61-json-typed-checks.md#4-constraints). The owner's answers to [§9](../../docs/wp61-json-typed-checks.md#9-decisions-for-the-owner) items 1 to 3, as built: one `constraints` map; `failedKeyword` recorded (one `i32`); encode checks nothing. The checks are their own module, `std/json-constraints.ts`, and a `pattern` is compiled on each check (JSON-25); the stage "per-value cost" below takes that up.

## WP61 S2 — coercion
**Done** (#3510). Items 4 to 6 of §9, as built: a decode that reaches both a coerce class and a strict one is refused (NL2903, `tests/link/json_reject_coerce_mixed`); booleans are meant to be only `true`, `false`, `1`, `0` and their string forms (#3514 found wider); a union only as a `| null` field (NL2902), and `jsonDecodeUnion` over a coerce class is refused (NL2903). The repair log ships always on (#3515 asks whether it should). Not built in S2, by the note's own list: the seeded fuzz, the strict differential, one stop test per limit, the tokenizer read-offset check after a stop and the top-level union cases; the follow-up stages below carry the first four.

## WP61 — decide the cost of tagged-union state in JsonDecoder and the re-pinned typed-JSON wordings
**Done** (#3440). The owner kept union state outside `JsonDecoder`: the struct went back to 32 bytes, `unionTag` answers the re-read offset as a value, and the wordings stayed. S2 then grew the struct again for `coerce`, which #3511 is about.

## WP61 — restore byte-identical IR for a class with neither constraints nor coerce
#3511: an unconstrained class `P { id: i32; name: string; tags: string[] }` compiled by the seed and by `d4ebca62` differs in `json-typed.ll` and in `@.json.decode.P` (the arena mark and keep around the string read are gone); `JsonDecoder` is 72 bytes, not 32; `std-json-typed` rose 1.21% (a recorded raise). No golden fails when an unconstrained class's IR moves.

### Decision needed — the zero-cost promise (#3511)
1. **Restore it and pin it (Recommended).** The coerce state leaves the strict path, `JsonDecoder` holds only what a strict decode reads plus `failedKeyword`, and a `tests/link` golden of an unconstrained class's decode body fails when it moves. §6 promised it, and without the golden the next change moves it again unseen.
2. Relax the criterion to "no new work in the class's own decode body" and pin that, accepting the struct growth.
3. Accept the IR change as it is and close #3511.

If this is skipped, the stage takes option 1.

## WP61 — a coerced out-of-range number takes its default, with the strict differential, the seeded fuzz and the per-limit stops
#3512: `{"ratio":1e999}` into an `f64` field with initializer 0.5 under `coerce` holds `Infinity` while the log says `DEFAULTED`. #3513: 47 of 3,000 seeded fuzz bodies re-encode to a body strict refuses, all from the same `1e999`. One stage fixes the root cause and lands the tests S2 left unbuilt, each run once with its fix reverted.

### Decision needed — the out-of-range fix and the missing tests (#3512, #3513)
1. **Fix the value and land the strict differential, the seeded fuzz and the per-limit stops in the same stage (Recommended).** The log must say what the field holds, and the two failures share one cause that only the differential and the fuzz would have caught.
2. Fix the value with one regression case; leave the differential and the fuzz for later.
3. Accept it and close both issues.

If this is skipped, the stage takes option 1.

## WP61 — coerce booleans read only true, false, 1 and 0
#3514: `coerceBoolean` (`std/json-typed.ts`) accepts any numeric string equal to 0 or 1, so `"1.0"` and `"1e0"` convert; §9 item 5's answer was the four spellings exactly, because each extra spelling is another place where two parsers of one body disagree (§8).

### Decision needed — boolean spellings (#3514)
1. **Narrow to the four spellings and their string forms (Recommended)**, with `"1.0"`, `"1e0"`, `"01"` and `" 1"` each taking the default. It is what §9 item 5 decided.
2. Widen the rule to any numeric string equal to 0 or 1 and document it.
3. Accept it as is and close #3514.

If this is skipped, the stage takes option 1.

## WP61 — the repair log's default, settled by section 5.6's own rule
#3515: §5.6 makes the log opt-in when a clean wall-clock median falls outside the A-vs-A band. The recorded clean medians are +1.9% and +1.5% against bands of 0.0 to 1.1%, and the note keeps the log on, naming layout with no cachegrind per-call figure, which CLAUDE.md ("A slower row past its band names its measured cause") does not accept.

### Decision needed — the repair log (#3515)
1. **Follow §5.6 and make the log opt-in (Recommended).** The rule was written before the measurement so the measurement could not be argued with afterwards.
2. Measure the cause first: cachegrind per-call figures on both sides, then decide.
3. Keep it always on, amend §5.6 and close #3515.

If this is skipped, the stage takes option 1.

## WP61 — bound the work a body chooses per constrained value (pattern and multipleOf)
No issue yet. Two checks in `std/json-constraints.ts` cost the body more than its own length:

- `jsonCheckPattern` calls `regexCompile(pattern, "")` for every value a `pattern` field meets, and keeps nothing (JSON-25 records it, Accepted). Each value pays a compile and its allocation, which §4.4 of the note promised would happen once.
- `jsonCheckMultipleOf` (an `f64` or `JsonNumber` field) allocates the token's text and calls `jsonNumberMultipleOf`, which takes up to `JSON_NUMBER_MAX_STEPS` (2^20) steps on a 9-byte token: 1,000 calls of `jsonNumberMultipleOf("1e1000000", "0.25")` took 5.9 s on the seed's `std/json-number.ts` (the same function as `main`'s), about 6 ms a value. A field of nested objects each carrying one such value multiplies it by the array's length, and no `docs/security/json.md` row names it.

### Decision needed — how the per-value work is bounded
1. **Compile each pattern once per decoder, and give `JsonLimits` a per-decode budget of `multipleOf` steps past which a value fails its constraint with `JSON_DECODE_CONSTRAINT`, as a `multipleOf` that `jsonNumberMultipleOf` cannot decide already does (Recommended).** Work then grows with the body's length, not with what each value's exponent asks for, and the cost lands only on classes that use the keywords.
2. Keep per-value compiles, and lower the step bound `jsonCheckMultipleOf` passes to a small constant (a value whose gap is past it fails the constraint as undecided).
3. Keep both as they are and record the `multipleOf` amplification as an Accepted row beside JSON-25.

If this is skipped, the stage takes option 1.

## WP61 S3 — the Typed JSON guide page, error-code table and benchmarks
The guide page `docs/guide/using-nish/typed-json.md` with its route, the `JSON_DECODE_*` table (today only in the header of `std/json-typed.ts`), a note that `jsonEncodeI32Array` and kin are generated-encoder helpers, Bun and Node rows and constrained and coercion workloads in `bench/json-compare`, and an `Ir/doc` gate. Built after the follow-ups above are answered (owner, #1976, 2026-12-20). `bench/std-json-constraints.ts` is already a counted program in `bench/instructions.json`; the new workloads join it or sit beside it.
