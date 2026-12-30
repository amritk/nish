---
name: WP69 — JSON Schema validation at run time, with external references
overview: A Spectral-compatible linter written in Nish validates document nodes against schemas that arrive at run time (ruleset options, the document's own schemas, the OpenAPI and AsyncAPI meta-schemas), which WP61 and WP62 cannot cover. Build nish/json-schema in std, dialects draft-04 to 2020-12 as ajv reads them, errors with ajv's fields, a valid/invalid/unusable result, external references loaded outside the validator by a file and an HTTP loader, and limits for attacker-written schemas.
spec: docs/wp69-json-schema-runtime.md
priority: 90
labels: [ready]
issue: 2018
stages:
  - id: s1-core
    title: WP69 S1 — nish/json-schema for draft 2020-12
    goal: std/json-schema.ts compiles a schema held in a JsonDocument and validates any value of any JsonDocument under 2020-12, with in-memory references, the first error or all with ajv's fields, formats when asked, a valid/invalid/unusable result and bounded work.
    verification: node tests/run.js std_json_schema && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs && node scripts/gen-reference.mjs --check
    status: done
    issue: 2023
    todos:
      - id: s1-walk
        content: Add std/json-schema.ts with the explicit-stack walk, every 2020-12 applicator and assertion keyword, in-memory references and the error record — see WP69 S1 — nish/json-schema for draft 2020-12
        status: done
      - id: s1-suite
        content: Pack the 2020-12 JSON-Schema-Test-Suite files into tests/json-schema-suite and run them from tests/link/std_json_schema, skips listed with reasons — see WP69 S1 — nish/json-schema for draft 2020-12
        status: done
      - id: s1-limits
        content: Add the depth cap, the compile-time ref-cycle check, the work budget counted in steps (a multipleOf, pattern, uniqueItems or format check charged by its own work, not as one evaluation) and the compile caps, each with a case that reaches it and fails when the limit is removed, as rows in docs/security/json.md citing that case — see WP69 S1 — nish/json-schema for draft 2020-12
        status: done
      - id: s1-docs
        content: Write doc comments with every param and returns, the std/README.md row, the guide page with its route, and regenerate docs/reference — see WP69 S1 — nish/json-schema for draft 2020-12
        status: done
  - id: s6-format-suite
    title: WP69 S6 — every format test of the suite run or listed
    goal: Every optional/format test of the pinned JSON-Schema-Test-Suite commit runs; the hostname and uri-template cases that disagree are fixed, and each idn-hostname and idn-email case that still disagrees is listed by name with its reason, with a check that fails on an unlisted one.
    verification: node tests/run.js std_json_format && node tests/run.js std_json_schema && npm run check && npm run lint && node docs/check-links.mjs && node scripts/gen-reference.mjs --check
    status: done
    issue: 4235
    todos:
      - id: s6-pack
        content: Repack tests/json-schema-suite-format at the main suite's pinned commit and run every case — see WP69 S6 — every format test of the suite run or listed
        status: done
      - id: s6-fix
        content: Fix the 23 hostname cases and the uri-template apostrophe in std/json-format.ts — see WP69 S6 — every format test of the suite run or listed
        status: done
      - id: s6-list
        content: List each idn-* case that still disagrees with its reason, fail on an unlisted or a stale entry, and correct docs/security/json.md — see WP69 S6 — every format test of the suite run or listed
        status: done
  - id: s7-name-limit
    title: WP69 S7 — the name-length limit, documented and tested
    goal: The guide page names the "a member's name is too long to check" reason, and a test fails when that limit is removed.
    verification: node tests/run.js std_json_schema && npm run check && npm run lint && node docs/check-links.mjs
    status: done
    issue: 4236
    todos:
      - id: s7-limit
        content: Add the sentence to the guide page, the test that reaches the limit, and take the limit off "Untested guards" in docs/security/json.md — see WP69 S7 — the name-length limit, documented and tested
        status: done
  - id: s2-dialects
    title: WP69 S2 — draft-04, draft-06, draft-07 and 2019-09, and pattern translation
    goal: The dialect table chosen by the caller or by $schema (draft-07 when neither says), and the caller's (source) => string translation applied to every pattern and patternProperties key before regexCompile.
    verification: node tests/run.js std_json_schema && npm run check && npm run lint && node scripts/gen-reference.mjs --check
    status: done
    issue: 2026
    todos:
      - id: s2-table
        content: Add the dialect table and $schema detection to std/json-schema.ts — see WP69 S2 — draft-04, draft-06, draft-07 and 2019-09, and pattern translation
        status: done
      - id: s2-suites
        content: Pack and pass JSON-Schema-Test-Suite for draft-04, draft-06, draft-07 and 2019-09, skips listed — see WP69 S2 — draft-04, draft-06, draft-07 and 2019-09, and pattern translation
        status: done
      - id: s2-patterns
        content: Add the pattern hook, and make a refused pattern leave the schema unusable with its pointer and the regex error — see WP69 S2 — draft-04, draft-06, draft-07 and 2019-09, and pattern translation
        status: done
  - id: s3-refs-file
    title: WP69 S3 — external references and the nish/json-schema-file loader
    goal: compile answers the absolute URIs it is missing, addResource takes each, compile again until none; std/json-schema-file.ts loads file and relative references as YAML or JSON under fs.read, with an optional realpath root.
    verification: node tests/run.js std_json_schema && npm run check && npm run lint && node scripts/gen-reference.mjs --check
    status: done
    issue: 2029
    todos:
      - id: s3-loop
        content: Add missing() and addResource() with $id base resolution to std/json-schema.ts — see WP69 S3 — external references and the nish/json-schema-file loader
        status: done
      - id: s3-file
        content: Add std/json-schema-file.ts with the extension rules and the root fence, tested on a local file tree — see WP69 S3 — external references and the nish/json-schema-file loader
        status: done
  - id: s4-http
    title: WP69 S4 — the nish/json-schema-http loader and its security record
    goal: std/json-schema-http.ts over nish/net/fetch with HttpOptions.outbound set to an OutboundPolicy (no lookup or address check of its own, no environment proxy), off unless enabled, allowedHosts as allowHost, allowPrivateHosts as the only way past the policy, caps on bytes, time and fetches, one fetch per URI; it lands with its docs/security record, its index row and its path in scripts/security-scope.mjs.
    verification: node tests/run.js std_json_schema && node scripts/security-scope.mjs && npm run check && npm run lint && node docs/check-links.mjs && node scripts/gen-reference.mjs --check
    status: done
    issue: 2032
    todos:
      - id: s4-loader
        content: Add std/json-schema-http.ts and its tests against a local HTTP server — see WP69 S4 — the nish/json-schema-http loader and its security record
        status: done
      - id: s4-record
        content: Write docs/security/json-schema-http.md with each finding's before/after test and, for each never, only, none and cap it states, the check that fails without its guard; its index row and its route — see WP69 S4 — the nish/json-schema-http loader and its security record
        status: done
      - id: s4-scope
        content: Add std/json-schema-http.ts to the surface in scripts/security-scope.mjs by hand, as its comment asks for a module outside std/net that reads the network, so a missing or unnamed record fails the script — see WP69 S4 — the nish/json-schema-http loader and its security record
        status: done
  - id: s5-differential
    title: WP69 S5 — the ajv differential over the meta-schemas
    goal: Verdicts and, with all errors, keyword, instancePath and schemaPath equal to ajv 8 configured as Spectral configures it, over the vendored OpenAPI and AsyncAPI meta-schemas and a document corpus; the guide page and reference complete.
    verification: node tests/run.js std_json_schema && node tests/run.js std_json_format && node tests/run.js spec && node scripts/rfc-specs.mjs && npm run lint && npm run lint:dead && node docs/check-links.mjs && node scripts/gen-reference.mjs --check
    status: pending
    issue: 2033
    todos:
      - id: s5-corpus
        content: Vendor the OpenAPI 2.0, 3.0, 3.1 and AsyncAPI 2.x and 3.0 meta-schemas and a document corpus, with their licences in THIRD_PARTY_NOTICES.md — see WP69 S5 — the ajv differential over the meta-schemas
        status: pending
      - id: s5-ajv-diff
        content: Add the answer generator with its --check mode, commit its answers beside the corpus, and the differential that reads them — see WP69 S5 — the ajv differential over the meta-schemas
        status: pending
      - id: s5-reserved-labels
        content: Accept a host name label with `--` third and fourth that does not start with `xn--` (#4302), in std/json-format.ts, its tests, the R-RESERVED rule of the hostname and email specs with their contracts, and every page that states the refusal — see WP69 S5 — the ajv differential over the meta-schemas
        status: pending
      - id: s5-docs
        content: Complete the guide page and the std/README.md rows for all three modules, leaving #4522 (the deep value test) and #4523 (checking the guide programs' output) to the session that builds them — see WP69 S5 — the ajv differential over the meta-schemas
        status: pending
---

# WP69 — JSON Schema validation at run time (plan)

## Context

S1 (#2023) adds `std/json-schema.ts`; the rest is design only (issues #2026, #2029, #2032 and #2033 are open): [the design note](../../docs/wp69-json-schema-runtime.md) is the spec, and its [§7](../../docs/wp69-json-schema-runtime.md#7-stages) lists the stages. A linter written in Nish validates nodes of a document against JSON Schemas it only meets at run time: a ruleset's `functionOptions.schema`, the document's own schemas, and the OpenAPI and AsyncAPI meta-schemas. [WP61](https://github.com/amritk/nish/issues/1869) (typed decode with constraints) and [WP62](https://github.com/amritk/nish/issues/1860) (classes generated from a schema at compile time) both list a run-time schema interpreter as not planned, and [§1](../../docs/wp69-json-schema-runtime.md#1-the-problem) says why neither can be stretched to it. Nothing here changes or waits on either of them ([§4.10](../../docs/wp69-json-schema-runtime.md#410-wp61-and-wp62-are-unchanged)).

Order: S1, S6, S7, S2, S3, S4, S5, one at a time. S6 and S7 were added after S1 merged, to settle what its acceptance found (#4235, #4236); they come before S2 because all three edit the suite's harness or `docs/security/json.md`, and S2 packs `optional/format` for four more drafts. S2 and S3 both edit `std/json-schema.ts`, S5's guide and `std/README.md` rows describe all three modules, and a difference S5 finds is fixed in `std/json-schema.ts`, so no two stages can run side by side. Every stage is `std/` only and needs no new construct. The one `src/` edit is a name: `src/checker/std-modules.ts` lists every `std/` module as a literal and `tests/suite/selfhost.js` compares it with the directory, so S1, S3 and S4 each add their module's name there (the rolling freeze does not apply to a string) and regenerate the goldens. A stage that adds one also runs `node tests/run.js selfhost` (the performance ratchet is in it) and `WASI_SYSROOT=/usr node tests/run.js wasi`.

## Files every stage registers in

**Shared:** `src/checker/std-modules.ts` (the module list), `docs/reference/**` with its routes in `scalar.config.json` (generated), `tests/self/goldens/checked/**` (generated), `tests/suite/link.js`, `tests/section-reads.json` (refreshed with `npm run section-reads -- <key>`), `tests/nish-cmp.js` (its program lists; a declared difference goes in a new file `tests/nish-cmp/json-schema*.js`), `tests/shard-costs.json`, `tests/runner-costs.json`, `scripts/old-idioms.txt`, `docs/wp48-layout-survey.txt`, `examples/break-web/help.ts` and `docs/site/break/**` (generated), `bench/instructions.json`, `bench/run.mjs` and `bench/README.md` (a row's count is the CI runner's, never a local one). A stage adds its own rows to these and changes nobody else's, and takes in `main` before it merges.

## WP69 S1 — nish/json-schema for draft 2020-12

**Owns:** `.claude/plans/wp69-json-schema-runtime.plan.md`, `docs/wp69-json-schema-runtime.md`, `std/json-schema.ts` (new), `std/README.md`, `tests/json-schema-suite/**`, `tests/link/std_json_schema*/**` (new), `docs/security/json.md`, `docs/security/README.md` (the JSON row), `THIRD_PARTY_NOTICES.md` (the suite's row), `docs/guide/using-nish/json-schema.md`, `docs/guide/using-nish/standard-library.md` (the first is new), `docs/guide/index.md`, `scalar.config.json`

**Model:** opus

**Spec:** [design note §4.1 to §4.5, §4.8 and §4.9](../../docs/wp69-json-schema-runtime.md#4-the-decisions), with the surface sketched in [§5](../../docs/wp69-json-schema-runtime.md#5-the-surface-as-a-sketch). Depends on nothing.

A new module, `std/json-schema.ts` (`nish/json-schema`), that compiles a schema held in a `JsonDocument` (`std/json-value.ts`) and validates a value of any `JsonDocument` against it, under draft 2020-12 only.

- **The walk** runs over an explicit stack, as `jsonEqual` does: no native recursion. It covers every 2020-12 applicator and assertion keyword, and in-memory `$ref`, `$defs`, `$id`, `$anchor` and `$dynamicRef`, reusing the keyword helpers that exist: `std/json-equal.ts` (`const`, `enum`, `uniqueItems`), `std/json-number.ts` (`minimum`, `maximum`, `multipleOf`), `std/json-pointer.ts` (`$ref` fragments), `std/regex.ts` (`pattern`, `patternProperties`) and `std/text.ts` (`codePointLength`).
- **Errors:** the first error, or all of them in ajv's order when the caller asks. Each error carries `keyword`, `instancePath`, `schemaPath` (through each `$ref` followed), `params` and the failing value's handle; no other library's sentences, and a `describe(error)` helper with a short text of its own ([§4.5](../../docs/wp69-json-schema-runtime.md#45-errors-carry-ajvs-fields-not-its-english)).
- **Formats** are annotations unless the caller asks to assert them; asserted, each is `nish/json-format`'s check, and an unknown name is ignored ([§4.4](../../docs/wp69-json-schema-runtime.md#44-formats-when-asked)).
- **The result** has three states: valid, invalid with its errors, or unusable with its reason ([§4.8](../../docs/wp69-json-schema-runtime.md#48-unusable-is-not-invalid)). Compile answers a `Result`; no input panics.
- **Limits** ([§4.9](../../docs/wp69-json-schema-runtime.md#49-untrusted-schemas-and-values)): a capped and reported depth; a `$ref` cycle that consumes no instance (`{ "$ref": "#" }` at the root) found at compile time and unusable; a per-validation work budget, past which the result is unusable; caps on schema size, resources and `$ref` hops. Each limit has a case that reaches it and fails when the limit is removed, and a row in [`docs/security/json.md`](../../docs/security/json.md) that cites the case; `std/json-schema.ts` joins that record's scope and its row in [`docs/security/README.md`](../../docs/security/README.md).
- **The budget counts work, not keyword evaluations.** One keyword can cost far more than one step: `jsonNumberMultipleOf` takes up to `JSON_NUMBER_MAX_STEPS` (1,048,576) steps on one number (`std/json-number.ts`; 1,000 calls of `jsonNumberMultipleOf("1e1000000", "0.25")` took 5.9 s on the seed's `std/`, about 6 ms per 9-byte value), `uniqueItems` builds a canonical text of every item (`jsonEqualFirstDuplicate`, linear in the elements read but one evaluation for the whole array), a `pattern` costs the subject's length times the program's size, and an asserted format parses its string. A budget of evaluations would let one small schema and a few kilobytes of values run for minutes. Each such check is charged by the steps it takes (or bounded so its worst case is a stated multiple of one evaluation), with a case per keyword that reaches the budget.
- **Patterns are compiled once, when the schema compiles,** and the compiled program is kept with the keyword; validation never calls `regexCompile`. (WP61's decoder compiles a field's pattern per value, accepted as JSON-25 in `docs/security/json.md`; a schema validator that does the same pays the compile for every instance and every `patternProperties` key.) An asserted `format: "regex"` compiles the instance's string, so it runs under `nish/regex`'s own limits and is charged to the budget.
- **A cycle through `$dynamicRef`** (or 2019-09's `$recursiveRef`) is resolved by the dynamic scope, which compile time does not know, so the compile-time check cannot find it; the depth cap and the budget are what stop it, and the suite has a case for each.

Tests: pack the draft 2020-12 files of JSON-Schema-Test-Suite, `optional/format` included, the way [`tests/json-schema-suite/pack.js`](../../tests/json-schema-suite/pack.js) packs the nineteen it has (pinned commit, sha256 per file), and run them from a new `tests/link/std_json_schema` program. The 20 `optional/format` files are already packed in [`tests/json-schema-suite-format`](../../tests/json-schema-suite-format/README.md) for `std_json_format`: read that `cases.txt` as it is and do not pack them twice, unless its record form cannot carry what the validator needs, which the suite's README then says. A skipped file or group is listed with its reason in the suite's README; the groups that need a document from outside the schema (`refRemote.json`, and any that reference the published meta-schema) are listed as waiting for S3. The rows other programs read (`std_json_equal`, `std_json_number`, `std_json_pointer`, `drive.js`) keep their answers.

Docs in this PR (CLAUDE.md): a doc comment with a `@param` per parameter and `@returns` on every public declaration, the `std/README.md` row, a guide page under [`docs/guide/using-nish/`](../../docs/guide/using-nish/) with its route in `scalar.config.json`, and `docs/reference/` regenerated with `node scripts/gen-reference.mjs`.

## WP69 S6 — every format test of the suite run or listed

**Owns:** `.claude/plans/wp69-json-schema-runtime.plan.md`, `docs/wp69-json-schema-runtime.md`, `std/json-format.ts`, `std/README.md`, `tests/json-schema-suite-format/**`, `tests/json-schema-suite/README.md`, `tests/link/std_json_format*/**`, `tests/link/std_json_schema*/**`, `docs/security/json.md`, `docs/security/README.md` (the JSON row), `THIRD_PARTY_NOTICES.md` (the suite's row), `contracts/*json-format*`, `specs/*json-format*`, `test/spec/*json-format*`, `tests/nish-cmp/json-format*.js`, `docs/guide/using-nish/json-schema.md`, `docs/guide/using-nish/typed-json.md`, `docs/guide/using-nish/standard-library.md`

**Model:** opus

**Spec:** [#4235](https://github.com/amritk/nish/issues/4235), whose decision is option 1. The main suite is pinned at commit `89e83a74`, and the format pack is older (tag 23.2.0), so 62 of the 90 tests that disagree are not run at all, and the other 28 pass only because `jsuFormats` in `tests/link/std_json_schema/suite.ts` expects them to be valid.

- Repack the format tests at the main suite's pinned commit, so one commit answers for both, and run every case with the suite's own verdict.
- Fix in `std/json-format.ts`: the 23 `hostname` cases (`"xn--X"` and `"ab--cd"` are accepted today) and the `uri-template` one (`"a'b"` is refused). If a `hostname` case can only be decided by decoding Punycode or by IDNA tables, it is not fixed here: list it with that reason, and say so in the PR body. **Built:** 22 of the 23 are such cases, each an `xn--` label that is well formed and decodes to a name IDNA refuses, so they are listed in `tests/link/std_json_format/disagree.ts`; the rule on `--` third and fourth fixed the other one (`xn--X`). `ab--cd` is not a suite case of `hostname`, and is refused by the same rule.
- `idn-hostname` and `idn-email` are not implemented (option 2 was not chosen). Each of their cases that disagrees is listed by the test's name with its reason. A check fails on a case that disagrees and is not listed, and on a listed case that no longer disagrees.
- Correct what the docs say: `docs/security/json.md` ("each verdict is the suite's"), the suite's README, and the guide page where it speaks of `idn-*`. `nish/json-format`'s other callers (typed decode) get the stricter `hostname` too, so its reference and guide text say so.

## WP69 S7 — the name-length limit, documented and tested

**Owns:** `.claude/plans/wp69-json-schema-runtime.plan.md`, `std/json-schema.ts`, `tests/link/std_json_schema*/**`, `docs/security/json.md`, `docs/security/README.md` (the JSON row), `docs/guide/using-nish/json-schema.md`

**Model:** opus

**Spec:** [#4236](https://github.com/amritk/nish/issues/4236), whose decision is option 1: one sentence on the guide page for a schema refused with "a member's name is too long to check", and a test that fails when the limit is removed, shown failing once with the limit reverted. The limit then comes off "Untested guards" in `docs/security/json.md`. `std/json-schema.ts` changes only if the limit cannot be reached from a test as it stands.

## WP69 S2 — draft-04, draft-06, draft-07 and 2019-09, and pattern translation

**Owns:** `.claude/plans/wp69-json-schema-runtime.plan.md`, `docs/wp69-json-schema-runtime.md`, `std/json-schema.ts`, `std/README.md`, `tests/json-schema-suite/**`, `tests/json-schema-suite-format/**`, `tests/link/std_json_schema*/**`, `bench/std-json-schema*`, `docs/security/json.md`, `docs/security/README.md` (the JSON row), `docs/README.md` (the WP69 row), `THIRD_PARTY_NOTICES.md` (the suite's row), `docs/guide/using-nish/json-schema.md`, `docs/guide/using-nish/standard-library.md`

**Model:** opus

**Spec:** [design note §4.2](../../docs/wp69-json-schema-runtime.md#42-dialects-as-ajv-has-them) and [§4.6](../../docs/wp69-json-schema-runtime.md#46-patterns-through-a-callers-translation). Depends on S1.

Two things S1's suite left for this stage: the six `optional/dependencies-compatibility` groups declare 2020-12 and need `dependencies` honoured (ignoring it also changes where `type` is reported), and the `vocabulary` tests need `$vocabulary` or an outside meta-schema. Pass each or list it with its reason. The limits S1 shipped stay: 128 distinct patterns in one schema, and `JSON_SCHEMA_MAX_PATTERN_BYTES` at 475,000,000.

**Dialects.** Each schema is validated under one dialect: draft-04, draft-06, draft-07, 2019-09 or 2020-12. The caller names it, or the root's `$schema` does, and it is draft-07 when neither says, as Spectral does. One interpreter holds every keyword; the dialect is a table of which keywords are live and what a few of them mean: `$ref` beside other keywords (ignored before 2019-09), array `items` and `additionalItems` (before 2020-12), boolean `exclusiveMinimum`/`exclusiveMaximum`, `id` against `$id` and `dependencies` (draft-04), and `$recursiveRef` (2019-09) against `$dynamicRef` (2020-12). A dialect the module does not know makes the schema unusable.

**Patterns.** An optional capture-free top-level function reference, `(source: string) => string`, is applied to each `pattern` and `patternProperties` key before `regexCompile`, so a caller can turn Spectral's Annex B patterns (compiled without the `u` flag, so `{}` is a literal brace there) into ones `nish/regex` reads. `nish/regex` does not change: a pattern it refuses (lookaround, backreferences) makes the schema unusable, reporting the pattern's pointer and the regex error.

Tests: JSON-Schema-Test-Suite for draft-04, draft-06, draft-07 and 2019-09 packed beside the 2020-12 files and green, skips listed; a case for each dialect difference above chosen both by the caller and by `$schema`; a translated pattern, and a refused one with its pointer. The guide page and `docs/reference/` gain the dialect option and the pattern hook.

## WP69 S3 — external references and the nish/json-schema-file loader

**Owns:** `.claude/plans/wp69-json-schema-runtime.plan.md`, `docs/wp69-json-schema-runtime.md`, `std/json-schema.ts`, `std/json-schema-file.ts` (new), `bench/std-json-schema-file*` (new: the loader's counted bench), `std/README.md`, `tests/json-schema-suite/**`, `tests/link/std_json_schema*/**`, `docs/security/json.md`, `docs/security/README.md` (the JSON row), `docs/guide/using-nish/json-schema.md`, `docs/guide/using-nish/standard-library.md`

**Model:** opus

**Spec:** [design note §4.7](../../docs/wp69-json-schema-runtime.md#47-external-references-without-io-in-the-validator). Depends on S2: both edit `std/json-schema.ts`.

**The loop, in `std/json-schema.ts`.** The validator does no I/O. Compiling answers the absolute URIs, resolved against each `$id`'s base, that the schema references and does not hold (`missing()`). The caller loads each one by any means and adds it with `addResource(uri, document, root)`; compiling again answers what the added resources reference in turn, until nothing is missing. A resource that cannot be loaded is not a validation error: it makes the schemas that reach it unusable.

**The loader, `std/json-schema-file.ts` (`nish/json-schema-file`, `fs.read` only).** It resolves a `file:` URI or a relative reference against the referring resource's base and reads it: `.yaml`/`.yml` as YAML (through `std/yaml-json.ts`), `.json` as JSON, anything else as JSON then YAML. An optional root refuses a resolved path outside it, checked after `realpathSync`. It is its own module so a program that only validates in-memory schemas reaches no capability.

Tests, on a local file tree: relative and absolute references, `$id` bases, a chain of resources each naming the next, the extension rules, the root fence refusing `../` and a symlink out of the root, and a missing file leaving the schema unusable. The suite's groups S1 and S2 listed as waiting for S3 are packed with the remotes they name, added with `addResource`, and run in every dialect. The root fence and what it refuses get rows in [`docs/security/json.md`](../../docs/security/json.md), with `std/json-schema-file.ts` added to its scope. The guide page and `docs/reference/` gain the loop and the loader.

## WP69 S4 — the nish/json-schema-http loader and its security record

**Owns:** `.claude/plans/wp69-json-schema-runtime.plan.md`, `docs/wp69-json-schema-runtime.md`, `std/json-schema-http.ts` (new), `std/README.md`, `tests/link/std_json_schema_http*/**` (new), `docs/security/json-schema-http.md` (new), `docs/security/README.md` (its row), `scripts/security-scope.mjs` (the surface list), `bench/instructions-exempt.txt` and `tests/suite/bench.js` (the loader's line and `EXEMPT_LINES`), `scalar.config.json`, `docs/README.md` (the WP69 row), `docs/guide/using-nish/json-schema.md`, `docs/guide/using-nish/standard-library.md`. `std/net/fetch.ts` and `std/net/outbound.ts` are used as they are, never edited

**Model:** opus

**Spec:** [design note §4.7](../../docs/wp69-json-schema-runtime.md#47-external-references-without-io-in-the-validator) (the HTTP loader) and [§4.9](../../docs/wp69-json-schema-runtime.md#49-untrusted-schemas-and-values). Depends on S3.

`std/json-schema-http.ts` (`nish/json-schema-http`, the `net` capability) loads the URIs S3's `missing()` answers, through `std/net/fetch.ts`. A ruleset or a linted document chooses those URIs, so this is attacker-facing code that reads the network.

- Off unless the caller enables it. It takes the three options a linter's resolver takes: `remote`, `allowedHosts` (a non-empty list implies `remote`) and `allowPrivateHosts`.
- **The address check is `nish/net/outbound`'s, not the loader's.** Without `allowPrivateHosts`, the loader sets `HttpOptions.outbound` to an `OutboundPolicy` (with `allowedHosts` as its `allowHost` list) and does no lookup or address check of its own. `nish/net/fetch` then resolves the name, keeps only the addresses the policy allows and connects to those bytes with no second lookup, dials every redirect hop the same way, and uses no proxy. A loader that resolves a name, checks the answer and then hands the URL to `fetch` would look it up twice (a DNS rebinding window), and `HttpOptions.useEnvProxy` is `true` by default, so a proxy from the environment would reach the internal host for it. The policy refuses more than "private, loopback or link-local": every IANA special-purpose range (`std/net/outbound.ts`'s module comment), and the record states that list, not the narrower one.
- `allowPrivateHosts` drops the policy's address check only; `allowedHosts` and the caps still apply, and the loader still sets `useEnvProxy` to `false`.
- Caps on the bytes read, the time taken and the number of fetches; each URI is fetched once.

**This stage lands with its security record and index row, in the same PR** (CLAUDE.md, "Attacker-facing code ships with its security record"): a new `docs/security/json-schema-http.md` whose Scope table names `std/json-schema-http.ts`, with each finding fixed by a before/after test or recorded open; its row in [`docs/security/README.md`](../../docs/security/README.md)'s Areas table; and its route in the "Security records" group of `scalar.config.json`. The file is outside `std/net/`, so `node scripts/security-scope.mjs` would not see it on its own: the stage adds `std/json-schema-http.ts` to that script's surface by hand, as the script's own comment asks for a module that reads the network outside `std/net/`, so a missing record or a scope that drops the file fails the script. Every "only", "cannot", "never" and "none" in the record, and every cap it lists, cites the `tests/run.js` check or `tests/link` case that fails when its guard is removed (CLAUDE.md, "Every property a security row states has its own failing check"); a bound with no such case goes under the record's open findings.

Tests, against a local HTTP server started by the test: the loader off by default, a host outside `allowedHosts` refused, a private, a loopback and a link-local address refused, a redirect to one refused, `allowPrivateHosts` letting each through, the environment's proxy not used (a `HTTPS_PROXY` set to a listener the test owns sees no connection), every cap reached and each run once with its guard removed to see it fail, and one fetch per URI. Checks prove behaviour by the exit status of the helper the test builds ([`.claude/testing.md`](../../.claude/testing.md#checks-that-spawn-a-process)). The guide page and `docs/reference/` gain the loader.

## WP69 S5 — the ajv differential over the meta-schemas

**Owns:** `.claude/plans/wp69-json-schema-runtime.plan.md`, `docs/wp69-json-schema-runtime.md`, `tests/json-schema-ajv/**` (new: meta-schemas, corpus, generator, answers), `tests/link/std_json_schema*/**`, `std/json-schema.ts` (only to fix a difference the corpus finds), `std/json-format.ts` (the reserved-label rule, #4302), `tests/link/std_json_format/**`, `docs/security/json.md`, `std/README.md`, `THIRD_PARTY_NOTICES.md`, `docs/README.md` (the WP69 row), `docs/guide/using-nish/json-schema.md`, `docs/guide/using-nish/standard-library.md`, `docs/guide/using-nish/typed-json.md` (the same rule), `specs/*json-format*`, `contracts/*json-format*` and `test/spec/*json-format*` (the rule as the specs state it, and the source pins every contract on `std/json-format.ts` holds), `docs/wp68-shared-libraries.md` (the one line that cites a line of `std/json-format.ts`), `tests/nish-cmp/json-format*.js` (the declared difference)

**Model:** opus

**Spec:** [design note §6](../../docs/wp69-json-schema-runtime.md#6-how-it-is-tested) and [§3](../../docs/wp69-json-schema-runtime.md#3-the-reference-spectrals-schema-function) (how Spectral configures ajv). Depends on S4: its docs cover all three modules.

The reference is ajv 8 configured as Spectral configures it at `16aae2b6f444`: one instance per dialect (`ajv-draft-04`, the default instance for draft-06 and draft-07, `draft2019-09`, `draft2020-12`), `strict: false`, `unicodeRegExp: false`, `addFormats`, and `allErrors` both off and on. Over the published OpenAPI 2.0, 3.0, 3.1 and AsyncAPI 2.x and 3.0 meta-schemas and a document corpus, `nish/json-schema` gives the same verdict, and with all errors the same `keyword`, `instancePath` and `schemaPath` for each error, in the same order. Where ajv and the draft's text disagree, the draft decides and the case is listed as a known difference with the suite test that shows it.

Vendor the meta-schemas and the corpus under `tests/`, each with its upstream notice kept and a row in `THIRD_PARTY_NOTICES.md` ([`.claude/licensing.md`](../../.claude/licensing.md)). Complete the guide page (every option, the three loaders' capabilities, the unusable reasons) and the `std/README.md` rows for `nish/json-schema`, `nish/json-schema-file` and `nish/json-schema-http`.

#4522 (a named test for a deep value, in `tests/link/std_json_schema/limits.ts`) and #4523 (comparing the guide page's programs with what it shows) are built at the same time by a separate session. This stage does neither. It edits the same guide page and test directory, so a small merge there is expected: keep both sides.

### Host name labels with two hyphens third and fourth

Folded in from #4302, whose answer is under `## Decisions`. `isHostname` in `std/json-format.ts` refuses `ab--cd` today, because IDNA reserves such labels; RFC 1034 and RFC 1123 allow it, and the suite's draft-04 and draft-06 files call `ab--cd.example` valid. Drop that refusal for a label that does not start with `xn--`, for `hostname` and so for the domain of an `email`. The checks on an `xn--` label stay as they are.

First run every draft's packed `hostname` and `email` cases against the change (`idn-hostname` and `idn-email` are not checked): a case that starts to disagree stops this part, and goes back to #4302. The two draft-04 and draft-06 cases that `tests/link/std_json_schema/waiting.ts` lists for this rule start to pass, so their entries go, with the count in `docs/security/json.md`. The assertions in `tests/link/std_json_format/units.ts` turn round, and the module comment, `std/README.md` and the three guide pages that state the refusal say what holds now. The PR carries `Fixes #4302` beside `Fixes #2033`.

The refusal is also a spec rule since #4461: **R-RESERVED** in `specs/rfc1123-json-format-hostname.md`, and its use in the `rfc5321` and `rfc5322` email specs. Change the rule and its rows there (a label with `--` third and fourth is accepted unless it starts with `xn--`), and the `.ref.py` beside each. #4485 is the model for the files that move: the `.xml`, `contracts/*.json`, `.survivors.json` and `test/spec/*.ts` of every spec on `std/json-format.ts` pin its lines, so all of them are regenerated, never edited, with the pinned vector (`bash scripts/fetch-vector.sh`, `bash scripts/build-spec.sh`, then `vector spec extract`, `spec check --run-sources --nish-root .`, `spec mutate` and `spec stale`; the commands are in the S10 stages of [the vector-spec plan](vector-spec-coverage.plan.md)).

### How the differential gets ajv's answers

Decided (the open question of [§7](../../docs/wp69-json-schema-runtime.md#7-stages)): **answers generated once and committed beside the corpus.** ajv does not become a dependency of this repository.

- A script beside the corpus (the shape of [`tests/json-schema-suite/pack.js`](../../tests/json-schema-suite/pack.js)) is run by hand with `ajv`, `ajv-draft-04` and `ajv-formats` installed in a scratch directory outside the repository. It configures them as Spectral does, writes each corpus file's expected verdict and, with all errors, each error's `keyword`, `instancePath` and `schemaPath` in order, and records the ajv package versions and the Spectral commit it followed.
- Its `--check` mode verifies the committed answers against the corpus files' sha256 without ajv, so a corpus file changed without regenerating its answers fails.
- The test reads only the committed answers; nothing installs or runs ajv in CI. Adding a corpus file means rerunning the script and committing its answers in the same PR.

## Acceptance criteria

1. A program that reads a schema and a value it did not know at compile time gets valid, invalid with errors, or unusable with a reason, and exits normally on every schema and value tried, malformed ones included.
2. The draft-04, draft-06, draft-07, 2019-09 and 2020-12 files of JSON-Schema-Test-Suite pass, `optional/format` included, and every skipped group is listed with its reason.
3. A schema with no `$schema` and no caller's choice is read as draft-07, and an unknown dialect is unusable.
4. A small hostile schema or value (a reference cycle, a huge `multipleOf`, a deep value, a large `uniqueItems` array) ends as unusable within a stated bound, and removing each limit makes a named test fail.
5. A pattern `nish/regex` refuses makes the schema unusable and names the pattern's pointer; the same pattern passed through a caller's translation validates.
6. A schema split over several local files, YAML and JSON, validates through the file loader, and a reference that leaves the root, by `../` or by a symlink, is refused.
7. The HTTP loader fetches nothing unless enabled, never connects to a private, loopback or link-local address unless allowed, redirects included, ignores the environment's proxy, and stops at each cap.
8. A program that only validates in memory reports no capability, one with the file loader reports `fs.read`, and one with the HTTP loader reports `net`.
9. Over the vendored meta-schemas and corpus, verdicts and ordered errors (`keyword`, `instancePath`, `schemaPath`) equal ajv's committed answers, except differences listed with the suite test that decides them; the answers' `--check` fails when a corpus file changes.
10. The guide page is reachable from the guide's navigation, covers every option, the three modules and the unusable reasons, and each program on it prints what the page shows.

## Decisions

- **Sign-off:** the parent (#2018) is `ready`, and the owner asked on 2026-12-27 for S2 to S5 to be built one at a time in that order.
- **Format tests that disagree (#4235, owner, 2026-12-27):** run all of them, fix `hostname` and `uri-template`, list each remaining `idn-*` case with its reason. One small PR, which is S6.
- **The name-length limit (#4236, owner, 2026-12-27):** a sentence on the guide page and a test that fails when the limit is removed. One small PR, which is S7.
- **Reserved host name labels (#4302, owner, 2026-12-28):** "Accept them — drop the refusal for labels that do not start with `xn--`, and change the guide, the module comment and the tests with it. One small PR, after checking that no suite test starts to disagree." Built in S5, which edits the same guide pages and compares `hostname` with ajv.
- **`xn--` names not decoded (#4301, owner, 2026-12-28):** accepted as they are; the 22 suite cases stay listed and documented.
- **The HTTP loader is not counted** in `bench/instructions.json`: it takes a line in `bench/instructions-exempt.txt`, and `EXEMPT_LINES` in `tests/suite/bench.js` moves with it, although that check's message says it only shrinks. The file loader gets a counted bench.

## Out of scope

From [§8](../../docs/wp69-json-schema-runtime.md#8-not-planned): lookaround and backreferences in `pattern` (`nish/regex` stays linear); `better-ajv-errors`' wording and `ajv-errors`' `errorMessage` (the linter writes them from the error fields); generating classes from a schema (WP62); applying `default`s or coercing (WP61 coerces at decode); `$data`, custom keywords and `$async`.
