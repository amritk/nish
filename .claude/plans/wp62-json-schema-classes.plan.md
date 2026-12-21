---
name: WP62 — Nish classes from a JSON Schema
overview: nish schema writes typed-JSON classes from a draft 2020-12 schema or OpenAPI 3.1 components, keeping every keyword as a type, a WP61 constraint, JSDoc, or a refusal naming its JSON Pointer. S1 to S3 are built; S4 (validation keywords and the coerce switch) and S5 (corpus, guide page, reverse generator) remain, with their owner decisions recorded.
spec: docs/wp62-json-schema-classes.md
priority: 60
issue: 1860
stages:
  - id: s1-typed-json-prereqs
    title: WP62 S1 — typed JSON prerequisites for generated classes
    goal: A typed JSON class can have an optional field whose default the constructor assigns, a per-class unknown ignore or error option, and new JsonNumber() in a coerce class, with NL2498 reworded and the security record updated.
    verification: node tests/run.js json && node tests/run.js wordings && node tests/run.js wasi && node tests/run.js performance && npm run check && npm run lint
    status: done
    issue: 1915
    todos:
      - id: s1-default-ctor
        content: Admit an optional field whose default the constructor assigns ([], new Map(), new C(), new JsonNumber()) and reword NL2498 in src/ and std/json-typed.ts — see WP62 S1 — typed JSON prerequisites for generated classes
        status: done
      - id: s1-unknown
        content: Add the per-class unknown ignore or error option to the typed-JSON options literal — see WP62 S1 — typed JSON prerequisites for generated classes
        status: done
      - id: s1-docs
        content: Update docs/security/json.md with a finding per case where an unknown key or missing field could now reach the decoded value, plus LANGUAGE.md and the guide — see WP62 S1 — typed JSON prerequisites for generated classes
        status: done
  - id: s2-plain-objects
    title: WP62 S2 — nish schema for plain objects
    goal: nish schema writes a deterministic class file, with header, Flags line and --check, for scalars, strings, arrays, required and optional fields and additionalProperties as unknown, refusing every other keyword with its JSON Pointer.
    verification: node tests/run.js schema && npm run check && npm run lint
    status: done
    issue: 1933
    todos:
      - id: s2-generator
        content: Add the nish schema command reading a schema with JsonLimits and writing classes, JSDoc from annotations, names and rename — see WP62 S2 — nish schema for plain objects
        status: done
      - id: s2-check-refusals
        content: Add the file header, the Flags line, --check and the refusal of every other keyword with its JSON Pointer, with tests/link negatives — see WP62 S2 — nish schema for plain objects
        status: done
  - id: s3-refs-unions
    title: WP62 S3 — $defs and $ref, maps, nullables, tagged unions and allOf
    goal: The generator handles $defs and $ref, maps, nullables, tagged unions from const and OpenAPI's discriminator, the flat allOf merge, and recursion through arrays, maps and | null.
    verification: node tests/run.js schema && npm run check && npm run lint
    status: done
    issue: 1951
    todos:
      - id: s3-refs
        content: Resolve $defs and $ref with a visiting set and a class-count limit in the generator — see WP62 S3 — $defs and $ref, maps, nullables, tagged unions and allOf
        status: done
      - id: s3-unions
        content: Generate tagged unions from const and discriminator, the flat allOf merge and recursion — see WP62 S3 — $defs and $ref, maps, nullables, tagged unions and allOf
        status: done
  - id: s4-validation
    title: WP62 S4 — validation keywords onto WP61 constraints, and the transitive coerce switch
    goal: Validation keywords become WP61's constraints literal with format checked by default, and the generator's coerce switch is transitive.
    verification: node tests/run.js schema && node tests/run.js json && node tests/run.js std_json_format && npm run check && npm run lint
    status: pending
    issue: 1962
    todos:
      - id: s4-constraints
        content: Map validation keywords to the constraints literal after WP61 S1 and record --formats-as-tags in Flags — see WP62 S4 — validation keywords onto WP61 constraints, and the transitive coerce switch
        status: pending
      - id: s4-coerce
        content: Add the transitive coerce switch after WP61 S2 — see WP62 S4 — validation keywords onto WP61 constraints, and the transitive coerce switch
        status: pending
      - id: s4-suite-exit
        content: Run the JSON Schema Test Suite's 2020-12 cases for each S4 keyword by wrapping each case's schema as a typed field, count the cases matched, and list each case left out with its reason (no type, an instance of another JSON type, a format the core suite treats as an annotation) in docs/wp62-json-schema-classes.md — see WP62 S4 — validation keywords onto WP61 constraints, and the transitive coerce switch
        status: pending
  - id: s5-corpus-guide
    title: WP62 S5 — the schema corpus, the guide page and the reverse generator
    goal: A vendored schema corpus with per-schema counts, the guide page and, if the owner takes it, nish schema --emit-schema exist.
    verification: node tests/run.js schema && npm run check && npm run lint && node docs/check-links.mjs
    status: pending
    issue: 1971
    todos:
      - id: s5-corpus
        content: Vendor the schema corpus with per-schema counts and its licence notices in THIRD_PARTY_NOTICES.md — see WP62 S5 — the schema corpus, the guide page and the reverse generator
        status: pending
      - id: s5-guide
        content: Write the guide page and its scalar.config.json route — see WP62 S5 — the schema corpus, the guide page and the reverse generator
        status: pending
      - id: s5-later-flags
        content: Build --defs-only and --presence (off by default), which src/tools/schema/cli.ts lists in LATER_FLAGS and no stage builds, or remove them from §9.2 and LATER_FLAGS — see WP62 S5 — the schema corpus, the guide page and the reverse generator
        status: pending
      - id: s5-emit-schema
        content: Build nish schema --emit-schema, the reverse generator the owner chose on #1971, with a round trip of every corpus schema the generator accepts — see WP62 S5 — the schema corpus, the guide page and the reverse generator
        status: pending
---

# WP62 — Nish classes from a JSON Schema

## Context
S1, S2 and S3 have landed: S1 in #3441 (`b38fd0ea`), S2 in #3454 (`29c1d0b3`), S3 in #3489 (`2c47d027`) with its follow-up #3499 (`42b6a252`); their issues #1915, #1933 and #1951 are closed. S4 and S5 are design only; see [the design note](../../docs/wp62-json-schema-classes.md). Spec: [design note §12](../../docs/wp62-json-schema-classes.md#12-stages); the keyword table is [§4](../../docs/wp62-json-schema-classes.md#4-the-keyword-table). S4 depends on WP61's S1 (constraints in decode) and S2 (coercion), whose plan is `wp61-json-typed-checks.plan.md`.

## WP62 S1 — typed JSON prerequisites for generated classes
An optional field whose default the constructor assigns (`[]`, `new Map()`, `new C()`, `new JsonNumber()`) with NL2498 reworded, a per-class `unknown: "ignore" | "error"` option, `new JsonNumber()` in a coerce class, and the `docs/security/json.md` update. Whichever of this stage and WP61's coercion lands first builds the in-place reset they share.
Likely files: `std/json-typed.ts`, `src/` typed-JSON checker, `docs/security/json.md`.

**Done** in #3441. The owner decided on #1915 (2026-11-22) that the two typed JSON changes land here, as WP62's S1 before any generator code ([§10](../../docs/wp62-json-schema-classes.md#10-decisions-for-the-owner), item 1).

## WP62 S2 — nish schema for plain objects
Scalars, strings, arrays, `required`/`optional`, the default rule with its warning, `additionalProperties` as `unknown`, annotations as JSDoc, names and `rename`; a deterministic file with a header, a `Flags:` line and `--check`; every other keyword refused with its JSON Pointer. The note recommends `nish schema` as the home (§10 item 9). The schema is read with `JsonLimits`; no separate security record is expected (§11). **Done** in #3454.

## WP62 S3 — $defs and $ref, maps, nullables, tagged unions and allOf
`$defs` and `$ref` (a visiting set so a cycle is a refusal, a class-count limit), maps, nullables, tagged unions from `const` and OpenAPI's `discriminator`, the flat `allOf` merge, and recursion through arrays, maps and `| null`. **Done** in #3489 and #3499.

## WP62 S4 — validation keywords onto WP61 constraints, and the transitive coerce switch
Validation keywords onto WP61's `constraints` literal with `format` checked by default, after WP61 "S1 — constraints in decode"; the transitive coerce switch after "S2 — coercion".

**Decided** on #1962 (owner, 2026-11-22): `format` is checked by default, and `--formats-as-tags` weakens it to an annotation recorded in the generated file's `Flags:` header (§10 item 10).

**The suite exit is counted, not "every case".** The design note's exit asked that "the suite's verdicts are matched for each" keyword. As worded no stage can meet it: every upstream 2020-12 case for these keywords has a schema with no `type` (`{"minimum": 1.1}`), which the generator needs to pick a field type, and most groups carry an "ignores non-numbers" or "ignores non-strings" case whose valid instance is another JSON type, which a typed field refuses (`tests/json-schema-suite/cases.txt`, lines 45 to 55). The core suite's `format.json` also expects every format to be an annotation, which the owner's checked-by-default answer contradicts. The stage wraps each case's schema as one typed field, runs the instances of the field's type, and records in the design note how many it matched and each case it left out with the reason; the format checks are held to `tests/json-schema-suite-format/` (`optional/format`), which `std_json_format` already runs.

## WP62 S5 — the schema corpus, the guide page and the reverse generator
A vendored schema corpus with per-schema counts, the guide page, and the reverse generator.

**Decided** on #1971 (owner, 2026-11-22): S5 builds `nish schema --emit-schema`, which proves the §8.1 round trip. The rest of §10 is settled by what S2 and S3 shipped: the generator lives in `nish schema` (`src/tools/schema/`), an unknown keyword is refused unless `--allow-unknown` names it, field names are kept as written unless `--camel` is given, and `readOnly`/`writeOnly` are kept as JSDoc tags (`src/tools/schema/emit.ts`); a typed JSON option for them would be a new work package. Two §9.2 flags have no stage: `--defs-only` and `--presence` are listed in `LATER_FLAGS` in `src/tools/schema/cli.ts` and answered "a later stage", and neither S4 nor S5 builds them. This stage builds both (`--presence` off by default, §10 item 6) or removes them from §9.2 and `LATER_FLAGS`, so the help text names no flag that never lands.
