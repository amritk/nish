---
name: WP61 — typed JSON, constraints and coercion in one pass
overview: Decode checks a schema's constraints and optionally coerces in the single typed-JSON pass, with zero cost when unused. All six owner decisions and the union-state decision are recorded; the four stages run in series, union state first.
spec: docs/wp61-json-typed-checks.md
priority: 60
issue: 1869
stages:
  - id: json-union-state-cost
    title: WP61 — decide the cost of tagged-union state in JsonDecoder and the re-pinned typed-JSON wordings
    goal: JsonDecoder holds no tagged-union state — unionStart and unionReread live in the tagged-union decode path, JsonDecoder is back to 32 bytes and reset stores no union fields — with the goldens regenerated and the re-pinned wordings kept.
    verification: node tests/run.js json && node tests/run.js wordings && WASI_SYSROOT=/usr node tests/run.js wasi && node tests/run.js performance && npm run check && npm run lint && npm run lint:dead
    status: done
    issue: 1406
    todos:
      - id: union-state-decide
        content: Move unionStart and unionReread out of JsonDecoder into the tagged-union decode path in std/json-typed.ts and src/, as the owner decided, and regenerate the goldens — see WP61 — decide the cost of tagged-union state in JsonDecoder and the re-pinned typed-JSON wordings
        status: done
  - id: s1-constraints
    title: WP61 S1 — constraints in decode
    goal: A constraints option in static readonly json checks bounds, lengths, pattern, format, enum, item counts and uniqueItems straight after each field read and fails with JSON_DECODE_CONSTRAINT (-27), with unconstrained IR byte-identical.
    verification: node tests/run.js json && WASI_SYSROOT=/usr node tests/run.js wasi && node tests/run.js performance && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs
    status: pending
    issue: 1880
    todos:
      - id: s1-option
        content: Add jsonReadConstraints and its diagnostics in the checker and the emitted checks for every keyword in std/json-typed.ts and src/ — see WP61 S1 — constraints in decode
        status: pending
      - id: s1-tests
        content: Add golden .ll per keyword family, the zero-cost golden, round trips, negatives, the linear-time pattern test and the NaN bounds golden — see WP61 S1 — constraints in decode
        status: pending
      - id: s1-docs
        content: Update the LANGUAGE.md Typed JSON rule, the guide, docs/security/json.md and regex.md, and the options sentence in std/json-typed.ts — see WP61 S1 — constraints in decode
        status: pending
  - id: s2-coercion
    title: WP61 S2 — coercion
    goal: With coerce true, jsonDecode always answers OK with a correct instance, using lossless conversions or the class's own default, with reason and errorAt readable after the OK.
    verification: node tests/run.js json && WASI_SYSROOT=/usr node tests/run.js wasi && node tests/run.js performance && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs
    status: pending
    issue: 1896
    todos:
      - id: s2-conversions
        content: Add the coerce option, the conversion table, defaults and stop rules in std/json-typed.ts and src/ — see WP61 S2 — coercion
        status: pending
      - id: s2-repair
        content: Add the repair log, jsonPointerAt and the coerce epilogue, with the measurement that decides whether the log is always on — see WP61 S2 — coercion
        status: pending
      - id: s2-docs
        content: Add negatives, the LANGUAGE.md rule, the guide and the security record update — see WP61 S2 — coercion
        status: pending
  - id: s3-guide-bench
    title: WP61 S3 — the Typed JSON guide page, error-code table and benchmarks
    goal: A Typed JSON guide page with a scalar route and the JSON_DECODE_* table exists, bench/json-compare has Bun and Node rows for constrained and coercion workloads, and an Ir/doc gate pins the zero-cost claim.
    verification: npm run lint && npm run lint:dead && node docs/check-links.mjs && node scripts/gen-reference.mjs --check && node tests/run.js json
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
Only the proposal has landed (nothing is built); see [the design note](../../docs/wp61-json-typed-checks.md). Spec: [design note §11](../../docs/wp61-json-typed-checks.md#11-stages). Each stage adds a construct and follows the checklist in `docs/ARCHITECTURE.md` ("How to add a construct"). WP62 (generated classes) depends on S1 and S2.

**Order.** The four stages run in series, each starting from `main` once the one before it has merged, because every one of them edits `std/json-typed.ts` and the typed-JSON emitter: union state (#1406) → S1 (#1880) → S2 (#1896) → S3 (#1976). Union state goes first because it is the smallest and every later stage regenerates the typed-JSON goldens on top of it. With nothing running concurrently, the stages' `Owns` may overlap.

**Shared (append-only):** `tests/run.js` · `tests/nish-cmp.js` · `docs/BENCHMARKS.md` · `scalar.config.json`; by row: `bench/instructions.json` · `docs/security/README.md`.

**Generated (regenerate with the repo's tooling, never edit by hand):** `tests/self/goldens/checked/**`, `tests/differential/goldens/**`, `tests/differential/emit-ts-known.txt`, `docs/reference/**`, `docs/IR_COOKBOOK.md`, `examples/break-web/help.ts`, `docs/site/break/**`, `demos/manifest.json`, `tests/link/*/expected.panics`, `tests/link/*/expected.caps.json`, `tests/link/*/*.ll`.

**Decisions (owner, via `/decide`).** (1) one `constraints` map per class; (2) record `failedKeyword` (one `i32`); (3) no constraint checks on encode, in `-g` builds or otherwise; (4) a coerce class that reaches a strict class is refused; (5) a coerced boolean accepts only `true`, `false`, `1` and `0`; (6) a union in a coerce class is accepted only as `U | null`; union state (#1406): move `unionStart` and `unionReread` out of `JsonDecoder` into the decode path of a tagged-union class, so a decoder that never decodes a union pays neither the 8 bytes nor the two stores in `reset`.

## Acceptance criteria
Derived from the plan's goals and the design note, not given separately.

1. A decoder whose program decodes no tagged union holds no union state: `JsonDecoder` is back to 32 bytes and `reset` stores no union fields (the `std_json_typed` golden), while `tests/link/json_tagged_union` still decodes every union case.
2. A class with a `constraints` map compiles, and for each keyword family of §4.1 (bounds, lengths, `pattern`, `format`, `enum`, item counts, `uniqueItems`) a body that breaks it answers `JSON_DECODE_CONSTRAINT` (-27) with `errorAt` at the failing value and `failedKeyword` naming the keyword, while a conforming body answers `OK`.
3. A program whose classes use neither `constraints` nor `coerce` compiles to byte-identical IR to the base commit (the zero-cost goldens and nish-cmp show no movement beyond declared entries).
4. An `f64` bound fails a `NaN` (the emitted test is the negated ordered comparison), and a `pattern` check runs in linear time on an adversarial input.
5. Encoding never checks constraints: `jsonEncode` of an instance that breaks one succeeds, in a `-g` build and a release build.
6. With `coerce: true`, `jsonDecode` answers `OK` for every body (converting, malformed, truncated, over a limit): lossless conversions follow §5.2's table, every other field takes the class's default, `reason` and `errorAt` are readable after the `OK`, and every body strict decode accepts decodes to the identical object with `reason` `OK`.
7. Coerce mode still stops at a limit or a syntax error: no byte past the stop point is consumed, and a seeded fuzz of damaged bodies always answers `OK` with an instance that `jsonEncode` → strict `jsonDecode` accepts.
8. The compiler refuses a coerce class that reaches a strict class, a union field in a coerce class that is not `U | null`, and a boolean spelling outside `true`/`false`/`1`/`0` is not coerced; every new diagnostic code is provoked by a `tests/link` negative with an `expected.err`.
9. The repair log's default (always on, or `repairs: true`) is the one §5.6's rule gives, and the design note records the clean and dirty figures that decided it.
10. `docs/guide/using-nish/typed-json.md` exists with its `scalar.config.json` route and a table of every `JSON_DECODE_*` code, including the codes coercion mode can leave in `reason`; `node docs/check-links.mjs` passes.
11. `bench/json-compare` has constrained and coercion workloads with Bun and Node rows, and an `Ir/doc` gate fails when unconstrained decode cost rises.

## WP61 S1 — constraints in decode
Spec: [§4](../../docs/wp61-json-typed-checks.md#4-constraints). Each constraint is checked right after its field's read and fails with `JSON_DECODE_CONSTRAINT` (-27) at the value; unconstrained IR stays byte-identical (a zero-cost golden). `f64` bounds are emitted as the negated ordered pass test so `NaN` fails. Includes the `docs/security/json.md` and `regex.md` updates.
Likely files: `std/json-typed.ts`, `src/` typed-JSON checker and emitter, `docs/LANGUAGE.md`.

**Owns:** `std/json-typed.ts` `src/**` `tests/link/json_*/**` `tests/link/std_json_typed*/**` `tests/link/par_json_decode/**` `tests/link/thread_task_json_decode/**` `tests/cases/json_*` `tests/wordings/**` `tests/fuzz/targets/json-typed.ts` `docs/LANGUAGE.md` `docs/AI.md` `docs/guide/using-nish/standard-library.md` `docs/guide/using-nish/typed-json.md` `docs/security/json.md` `docs/cookbook/json-*.ts` `docs/wp61-json-typed-checks.md` `docs/security/regex.md` `std/regex.ts` `tests/cases/reject_json_*` `tests/cases/reject_union_generic_json.ts` `tests/std-panics.json` `tests/host-import/numbers/numbers.ts` `docs/cookbook/json-*.args` `docs/wp62-json-schema-classes.md` `docs/wp69-json-schema-runtime.md` `bench/instructions-exempt.txt`
**Depends on:** json-union-state-cost (merged, #3440)

**Owns amended (run 2):** `bench/instructions-exempt.txt`: the instruction-coverage check on #3474 needs the exemption lines this stage's new benches cover removed, and `EXEMPT_LINES` in `tests/run.js` lowered to match (an edit to that constant, allowed beside the shared append-only rule). The performance ratchet's NL9011 at `src/emit-json.ts:1372:21` is this stage's own fix. Run 2 resumes PR #3474 on `feature/wp61-json-typed-checks/s1-constraints` rather than opening a new PR, merging `main` first.

### Decided
One `constraints` map per class (a field's rules kept together, mirroring the schema nesting WP62 copies); a `failedKeyword` `i32` records which keyword failed; no constraint checks on encode, in `-g` builds or otherwise (§9 items 1–3, #1880).

## WP61 S2 — coercion
With `coerce: true`, `jsonDecode` always answers `OK`; lossless conversions follow an exact table, otherwise the class's own default. Malformed JSON and limits stop the reading without failing the decode; `reason` and `errorAt` stay readable. A union field must be `| null` and takes `null` on a bad tag. A capped repair log (offset, code, keyword, action) is always on or opt-in as measurement decides. Prior art: mjst (§5.7). Depends on S1.

**Owns:** `std/json-typed.ts` `src/**` `tests/link/json_*/**` `tests/link/std_json_typed*/**` `tests/link/par_json_decode/**` `tests/link/thread_task_json_decode/**` `tests/cases/json_*` `tests/wordings/**` `tests/fuzz/targets/json-typed.ts` `docs/LANGUAGE.md` `docs/AI.md` `docs/guide/using-nish/standard-library.md` `docs/guide/using-nish/typed-json.md` `docs/security/json.md` `docs/cookbook/json-*.ts` `docs/wp61-json-typed-checks.md` `bench/json-compare/**` `bench/README.md` `tests/cases/reject_json_*` `tests/cases/reject_union_generic_json.ts` `tests/std-panics.json` `tests/host-import/numbers/numbers.ts` `docs/cookbook/json-*.args` `docs/wp62-json-schema-classes.md` `docs/wp69-json-schema-runtime.md`
**Depends on:** s1-constraints (starts after it merges)

### Decided
(4) a coerce class that reaches a strict class is refused; (5) a coerced boolean accepts only `true`, `false`, `1` and `0`; (6) a union in a coerce class is accepted only as `U | null` (§9 items 4–6, #1896).

## WP61 S3 — the Typed JSON guide page, error-code table and benchmarks
The guide page `docs/guide/using-nish/typed-json.md` with its route, the `JSON_DECODE_*` table (today only in the header of `std/json-typed.ts`), a note that `jsonEncodeI32Array` and kin are generated-encoder helpers, Bun and Node rows and constrained and coercion workloads in `bench/json-compare`, and an `Ir/doc` gate.
**Owns:** `docs/guide/using-nish/typed-json.md` `docs/guide/using-nish/standard-library.md` `docs/guide/index.md` `docs/wp61-json-typed-checks.md` `bench/json-compare/**` `std/json-typed.ts` `docs/LANGUAGE.md` `docs/AI.md` `bench/README.md` `docs/security/json.md` `tests/link/json_*/**` `tests/link/std_json_typed*/**` `tests/wordings/**` `tests/std-panics.json`
**Depends on:** s2-coercion (starts after it merges)

## WP61 — decide the cost of tagged-union state in JsonDecoder and the re-pinned typed-JSON wordings
#1406 (from the merge of #1400, typed JSON tagged unions) found acceptance criterion 8 PARTIAL: existing tests' expectations were edited. The `nl2485`, `nl2488` and `nl2494` wording pins gained text (old text is a prefix of the new), and `tests/link/std_json_typed/{main,renamed,tag}.ll` changed because `JsonDecoder` grew from 32 to 40 bytes (`unionStart`, `unionReread`). Not checked: NL2719, NL2722 to NL2724 by hand, and the `maxDepth`/`unionReread` bounds beyond `tests/link/json_tagged_union`. This issue is about the existing typed-JSON union feature rather than WP61's constraints and coercion; it is placed here as the nearest JSON work.

**Owns:** `std/json-typed.ts` `src/**` `tests/link/json_*/**` `tests/link/std_json_typed*/**` `tests/link/par_json_decode/**` `tests/link/thread_task_json_decode/**` `tests/cases/json_*` `tests/wordings/**` `tests/fuzz/targets/json-typed.ts` `docs/LANGUAGE.md` `docs/AI.md` `docs/guide/using-nish/standard-library.md` `docs/guide/using-nish/typed-json.md` `docs/security/json.md` `docs/cookbook/json-*.ts` `docs/wp61-json-typed-checks.md` `tests/cases/reject_json_*` `tests/cases/reject_union_generic_json.ts` `tests/std-panics.json` `tests/host-import/numbers/numbers.ts` `docs/cookbook/json-*.args` `docs/wp62-json-schema-classes.md` `docs/wp69-json-schema-runtime.md` `std/json-tokenizer.ts` `tests/link/std_json*/**` `docs/wp48-layout-survey.txt` `docs/wp68-shared-libraries.md` `docs/wp70-linter-surface.md`

**Owns amended (review round 1 on #3440):** `std/json-tokenizer.ts` holds the `JsonTokenizer` counter that keeps the JSON-17 reread pins (its only rewind caller is `enterUnion`), with the files that pin its lines and layout; this stage may also edit the `std/json-tokenizer.ts:` layout pin in `tests/run.js`, which moves with the file.
**Depends on:** nothing (runs first)

### Decided
Union state only in union decode (owner, #1406): move `unionStart` and `unionReread` out of `JsonDecoder` (`std/json-typed.ts`) into the decode path of a tagged-union class, so a decoder that never decodes a union pays neither the 8 bytes nor the two stores in `reset`, and regenerate the affected goldens. The re-pinned wordings stand.
