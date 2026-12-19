---
name: WP62 — Nish classes from a JSON Schema
overview: nish schema writes typed-JSON classes from a draft 2020-12 schema or OpenAPI 3.1 components, keeping every keyword as a type, a WP61 constraint, JSDoc, or a refusal naming its JSON Pointer. The owner's decisions are recorded on the stage issues and the parent's sign-off; S1 and S2 have merged; S3 builds now; S4 and S5 wait for WP61 S1 and S2.
spec: docs/wp62-json-schema-classes.md
priority: 60
issue: 1860
stages:
  - id: s1-typed-json-prereqs
    title: WP62 S1 — typed JSON prerequisites for generated classes
    goal: A typed JSON class can have an optional field whose default the constructor assigns, a per-class unknown ignore or error option, and new JsonNumber() in a coerce class, with NL2498 reworded and the security record updated.
    verification: node tests/run.js json && node tests/run.js diagnostics && WASI_SYSROOT=/usr node tests/run.js wasi && node tests/run.js performance && npm run check && npm run lint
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
    verification: node tests/run.js schema && WASI_SYSROOT=/usr node tests/run.js wasi && node tests/run.js performance && npm run check && npm run lint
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
    verification: node tests/run.js schema && WASI_SYSROOT=/usr node tests/run.js wasi && node tests/run.js performance && npm run check && npm run lint
    status: pending
    issue: 1951
    todos:
      - id: s3-refs
        content: Resolve $defs and $ref with a visiting set and a class-count limit in the generator — see WP62 S3 — $defs and $ref, maps, nullables, tagged unions and allOf
        status: pending
      - id: s3-unions
        content: Generate tagged unions from const and discriminator, the flat allOf merge and recursion — see WP62 S3 — $defs and $ref, maps, nullables, tagged unions and allOf
        status: pending
  - id: s4-validation
    title: WP62 S4 — validation keywords onto WP61 constraints, and the transitive coerce switch
    goal: Validation keywords become WP61's constraints literal with format checked by default, and the generator's coerce switch is transitive.
    verification: node tests/run.js schema && node tests/run.js json && npm run lint
    status: pending
    issue: 1962
    todos:
      - id: s4-constraints
        content: Map validation keywords to the constraints literal after WP61 S1 and record --formats-as-tags in Flags — see WP62 S4 — validation keywords onto WP61 constraints, and the transitive coerce switch
        status: pending
      - id: s4-coerce
        content: Add the transitive coerce switch after WP61 S2 — see WP62 S4 — validation keywords onto WP61 constraints, and the transitive coerce switch
        status: pending
  - id: s5-corpus-guide
    title: WP62 S5 — the schema corpus, the guide page and the reverse generator
    goal: A vendored schema corpus with per-schema counts, the guide page and, if the owner takes it, nish schema --emit-schema exist.
    verification: node tests/run.js schema && npm run lint && node docs/check-links.mjs
    status: pending
    issue: 1971
    todos:
      - id: s5-corpus
        content: Vendor the schema corpus with per-schema counts and its licence notices in THIRD_PARTY_NOTICES.md — see WP62 S5 — the schema corpus, the guide page and the reverse generator
        status: pending
      - id: s5-guide
        content: Write the guide page and its scalar.config.json route, and the reverse generator if taken — see WP62 S5 — the schema corpus, the guide page and the reverse generator
        status: pending
---

# WP62 — Nish classes from a JSON Schema

## Context
Only the proposal has landed (the design note and roadmap page, no compiler code); see [the design note](../../docs/wp62-json-schema-classes.md). The owner's answers to §10 items 1, 2 and 10 are recorded on #1915, #1971 and #1962; the parent #1860 was signed off with §10's other recommendations. Spec: [design note §12](../../docs/wp62-json-schema-classes.md#12-stages); the keyword table is [§4](../../docs/wp62-json-schema-classes.md#4-the-keyword-table). S4 depends on WP61's S1 (constraints in decode) and S2 (coercion), whose plan is `wp61-json-typed-checks.plan.md`. Merge order: S1, then S2 (it consumes S1's `unknown` option and constructor defaults), then S3 (it extends S2's generator); each starts once its predecessor merges, so their `Owns` may overlap.

## WP62 S1 — typed JSON prerequisites for generated classes
An optional field whose default the constructor assigns (`[]`, `new Map()`, `new C()`, `new JsonNumber()`) with NL2498 reworded, a per-class `unknown: "ignore" | "error"` option, `new JsonNumber()` in a coerce class, and the `docs/security/json.md` update. Whichever of this stage and WP61's coercion lands first builds the in-place reset they share.
Decided (§10 item 1): these land as WP62's S1, before any generator code. Adding `unknown` to the options also rewords NL2494, whose message lists every option. `docs/security/json.md` cites `std/json-typed.ts` and `src/emit-json.ts` by line: re-anchor every cite the edit moves.

**Owns:** `src/json-typed.ts`, `src/emit-json.ts`, `src/checker.ts`, `src/codes.ts`, `std/json-typed.ts`, `tests/cases/json_*`, `tests/cases/reject_json_*`, `tests/wordings/nl2*_json_*`, `tests/wordings/unreachable.txt`, `tests/link/std_json_typed*/**`, `tests/link/json_*/**`, `tests/link/cls_field_init_json/**`, `tests/differential/goldens/**`, `tests/std-panics.json`, `tests/run.js`, `docs/LANGUAGE.md`, `docs/AI.md`, `docs/guide/using-nish/standard-library.md`, `docs/cookbook/json-*.ts`, `docs/security/json.md`, `docs/security/README.md`, `docs/wp61-json-typed-checks.md`, `docs/wp62-json-schema-classes.md`

## WP62 S2 — nish schema for plain objects
Scalars, strings, arrays, `required`/`optional`, the default rule with its warning, `additionalProperties` as `unknown`, annotations as JSDoc, names and `rename`; a deterministic file with a header, a `Flags:` line and `--check`; every other keyword refused with its JSON Pointer. Built as §10 recommends, under the owner's sign-off of #1860 (these items had no separate decision): `nish schema` is the home (item 9), beside `nish proto`, which is the model (`src/proto-cli.ts`, its `tests/run.js` section, its refusal pins); unknown and `x-*` keywords are refused unless allowed by name; field names keep their schema spelling; `--presence` is off. The schema is read with `JsonLimits`; no separate security record is expected (§11). The `schema` section spawns the compiler directly, as `proto`'s does, or `schema` joins the not-a-compile lists, because `-o out.ts` would otherwise get `--allow-panics`.

**Owns:** `src/schema*.ts`, `src/compile.ts`, `src/cli-style.ts`, `src/codes.ts`, `tests/schema/**`, `tests/link/schema_*/**`, `tests/wordings/nl*_schema_*`, `tests/wordings/unreachable.txt`, `tests/run.js`, `tests/allow-panics.js`, `tests/nish/cli.ts`, `tests/shard-costs.json`, `tests/runner-costs.json`, `docs/guide/using-nish/cli.md`, `docs/AI.md`, `docs/README.md`, `docs/MASTER_PLAN.md`, `docs/wp62-json-schema-classes.md`

## WP62 S3 — $defs and $ref, maps, nullables, tagged unions and allOf
`$defs` and `$ref` (a visiting set so a cycle is a refusal, a class-count limit), maps, nullables, tagged unions from `const` and OpenAPI's `discriminator`, the flat `allOf` merge, and recursion through arrays, maps and `| null`. As §10 recommends, under the same sign-off: a nullable `boolean` and a type-discriminated union are refused. Every refusal names its JSON Pointer; new diagnostic codes take the next free number from `node scripts/gen-diagnostic-codes.mjs` and each lands with a `tests/link/schema_*` negative. A change to `src/schema*.ts` moves the nish-cmp IR of the programs that link it: add narrow `DECLARED` entries to the shared `tests/nish-cmp.js`.

**Owns:** `src/schema*.ts`, `src/cli-style.ts`, `src/codes.ts`, `tests/schema/**`, `tests/link/schema_*/**`, `tests/wordings/nl*_schema_*`, `tests/wordings/unreachable.txt`, `tests/run.js`, `tests/shard-costs.json`, `tests/runner-costs.json`, `docs/guide/using-nish/cli.md`, `docs/AI.md`, `docs/wp62-json-schema-classes.md`

## WP62 S4 — validation keywords onto WP61 constraints, and the transitive coerce switch
Validation keywords onto WP61's `constraints` literal with `format` checked by default, after WP61 "S1 — constraints in decode"; the transitive coerce switch after "S2 — coercion". Decided (§10 item 10): `format` is checked by default, and `--formats-as-tags` is a weakening recorded in `Flags:`. Held out of the current run until WP61 S1 (#1880) and S2 (#1896) merge.

## WP62 S5 — the schema corpus, the guide page and the reverse generator
A vendored schema corpus with per-schema counts, the guide page, and the reverse generator. Decided (§10 item 2, on #1971): build `nish schema --emit-schema`, which is what proves §8.1. `readOnly`/`writeOnly` stay tags only, as §10 recommends. Held with S4, which it follows.

**Shared (append-only):** `tests/nish-cmp.js`
