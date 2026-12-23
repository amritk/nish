---
name: WP62 — Nish classes from a JSON Schema
overview: nish schema writes typed-JSON classes from a draft 2020-12 schema or OpenAPI 3.1 components, keeping every keyword as a type, a WP61 constraint, JSDoc, or a refusal naming its JSON Pointer. S1 to S4 are built; S4b (x-nish and the coerce switch), S5 (corpus, guide page) and S6 (reverse generator) remain, with their owner decisions recorded.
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
    title: WP62 S4 — validation keywords onto WP61 constraints
    goal: Validation keywords become WP61's constraints literal with format checked by default, every initial value meets them, and what the literal cannot say is refused.
    verification: node tests/run.js schema && node tests/run.js json && node tests/run.js performance && WASI_SYSROOT=/usr node tests/run.js wasi && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs
    status: done
    issue: 1962
    todos:
      - id: s4-constraints
        content: Write every keyword of the note's §4.4 into the class's constraints literal, build --formats-as-tags, recorded in Flags, and remove --before-constraints from LATER_FLAGS and the note — see WP62 S4 — validation keywords onto WP61 constraints
        status: done
      - id: s4-defaults
        content: Make the initial value meet every constraint in §5.1's derivation order (const, first enum value, first example that holds, zero nudged into the bounds), with the refusals and the comment line it names when nothing can be derived — see WP62 S4 — validation keywords onto WP61 constraints
        status: done
      - id: s4-refusals
        content: Refuse, with the keyword's pointer, every form WP61's constraints literal does not take, listed in the stage's section, each with a tests/schema/refused case — see WP62 S4 — validation keywords onto WP61 constraints
        status: done
      - id: s4-suite-exit
        content: Run the JSON Schema Test Suite's 2020-12 cases for each S4 keyword by wrapping each case's schema as a typed field, count the cases matched, and list each case left out with its reason (no type, an instance of another JSON type, a format the core suite treats as an annotation) in docs/wp62-json-schema-classes.md — see WP62 S4 — validation keywords onto WP61 constraints
        status: done
      - id: s4-family-corpus
        content: Add one tests/schema-corpus/ directory per keyword family whose generated classes decode each valid instance and fail each invalid one with JSON_DECODE_CONSTRAINT at its pinned offset, and close #3470 and #3471 — see WP62 S4 — validation keywords onto WP61 constraints
        status: done
      - id: s4-docs
        content: Extend the nish schema section of docs/guide/using-nish/cli.md, whose refusal example quotes minLength, and the help text with --formats-as-tags — see WP62 S4 — validation keywords onto WP61 constraints
        status: done
  - id: s4b-coerce
    title: WP62 S4b — x-nish and the transitive coerce switch
    goal: x-nish carries the type, name and coerce hints of the note's §4.7, and --coerce marks classes with a transitivity check in both directions.
    verification: node tests/run.js schema && node tests/run.js json && node tests/run.js performance && WASI_SYSROOT=/usr node tests/run.js wasi && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs
    status: pending
    issue: 3613
    todos:
      - id: s4b-x-nish
        content: Read x-nish - the type hint, the name hint on a class and on a property, and the coerce hint - write no @x-nish tag, and refuse a hint that would accept what the schema refuses — see WP62 S4b — x-nish and the transitive coerce switch
        status: pending
      - id: s4b-switch
        content: Build --coerce with the transitivity check of §5.5 in both directions, every refusal naming both pointers and the path, and the coerce tests §12 lists, with every corpus instance a coerce class decodes checked against the schema — see WP62 S4b — x-nish and the transitive coerce switch
        status: pending
      - id: s4b-docs
        content: Add --coerce and x-nish to the help text and docs/guide/using-nish/cli.md, and correct the note's §4.7, §5.5 and §12 — see WP62 S4b — x-nish and the transitive coerce switch
        status: pending
  - id: s5-corpus-guide
    title: WP62 S5 — the schema corpus and the guide page
    goal: A vendored schema corpus passes the note's §8.2 with per-schema counts, --defs-only and --presence work, and the guide has its page.
    verification: node tests/run.js schema && node tests/run.js json && node tests/run.js guide && node tests/run.js third-party-licence && node tests/run.js performance && WASI_SYSROOT=/usr node tests/run.js wasi && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs
    status: pending
    issue: 1971
    todos:
      - id: s5-number-bound
        content: Fix #3610 first, in a commit of its own - prove the slice JsonNumber.text() reaches from jsonDecode of a JsonNumber field with a range bound, with a tests/link case that decodes one with default flags, and drop the --allow-panics workaround from tests/schema-corpus, tests/json-schema-suite/drive.js and cli.md — see WP62 S5 — the schema corpus and the guide page
        status: pending
      - id: s5-corpus
        content: Vendor the schema corpus with per-schema counts and its licence notices in THIRD_PARTY_NOTICES.md — see WP62 S5 — the schema corpus and the guide page
        status: pending
      - id: s5-guide
        content: Write the guide page and its scalar.config.json route — see WP62 S5 — the schema corpus and the guide page
        status: pending
      - id: s5-suite-record
        content: Close #3723 in the design note - link tests/json-schema-suite/left-out.txt, say how a refused group is counted, and give the format figure — see WP62 S5 — the schema corpus and the guide page
        status: pending
      - id: s5-later-flags
        content: Build --defs-only and --presence (off by default) and delete LATER_FLAGS, which they leave empty — see WP62 S5 — the schema corpus and the guide page
        status: pending
  - id: s6-emit-schema
    title: WP62 S6 — the reverse generator
    goal: nish schema --emit-schema writes a 2020-12 schema from a generated module, and the round trip of §8.1 holds on every corpus schema the generator accepts.
    verification: node tests/run.js schema && node tests/run.js performance && WASI_SYSROOT=/usr node tests/run.js wasi && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs
    status: pending
    issue: 3612
    todos:
      - id: s6-read
        content: Read a generated module's classes, options and doc comments, with a comment reader of its own because the lexer discards comments, and refuse a module nish schema did not write — see WP62 S6 — the reverse generator
        status: pending
      - id: s6-write
        content: Write the 2020-12 schema, with x-nish hints for what a flag or a hint decided, and $defs only for a module with no root class — see WP62 S6 — the reverse generator
        status: pending
      - id: s6-round-trip
        content: Test both halves of §8.1's fidelity rule on every accepted corpus schema, and amend §8.1 in the design note for the header, the rerun's flags and the class-to-class verdicts — see WP62 S6 — the reverse generator
        status: pending
      - id: s6-docs
        content: Add the flag to the help text, cli.md and the guide page, and give §12 its S6 — see WP62 S6 — the reverse generator
        status: pending
---

# WP62 — Nish classes from a JSON Schema

## Context
S1, S2 and S3 have landed: S1 in #3441 (`b38fd0ea`), S2 in #3454 (`29c1d0b3`), S3 in #3489 (`2c47d027`) with its follow-up #3499 (`42b6a252`); their issues #1915, #1933 and #1951 are closed. S4 is built; S4b, S5 and S6 are design only; see [the design note](../../docs/wp62-json-schema-classes.md). Spec: [design note §12](../../docs/wp62-json-schema-classes.md#12-stages); the keyword table is [§4](../../docs/wp62-json-schema-classes.md#4-the-keyword-table). S4 depends on WP61's S1 (constraints in decode) and S2 (coercion), whose plan is `wp61-json-typed-checks.plan.md`; both have landed (#1880 and #1896 are closed). S4b starts when S4 has merged, S5 when S4b has, and S6 when S5 has: each reads what the one before it writes and edits the same files.

**Shared (append-only):** `tests/nish-cmp.js`

**Run 4** (`/feature`, 2026-12-23) builds S4b, S5 and S6, one after another. #3681 (older JSON Schema drafts) is a sub-issue of #1860 without a stage here and is not part of it. #3498 and #3724 stay their own follow-ups.

Work that runs beside this plan and moves its ground:

- WP61's fourth run (#3841) owns `std/json-*.ts` and `src/features/json/**`. S4b and S6 only read them; S5 edits one check there for #3610, a different function from the `multipleOf` and `pattern` work of #3558. Its S3 stage (#1976) edits the same guide index and standard library page as S5. None of these waits: whichever merges second updates from `main`.
- WP68's S2 (#3763) moves the hex decoder `src/tools/schema/emit.ts` uses and edits `scripts/old-idioms.txt`. Whichever merges second updates from `main`.
- WP69's S1 (#2023, `ready`, not started) packs suite files into the same `tests/json-schema-suite/` with the same `pack.js`. Whichever lands second repacks rather than merging `cases.txt`.
- #3498 (from S3's review, open) records gaps in the forward generator's S3 forms. No stage here takes it; whoever does edits `src/tools/schema/` and follows the merge order.
- WP95's idiom sweeps (#3547) edit `src/tools/schema/` and `scripts/old-idioms.txt`. New code uses the current idioms: that baseline only shrinks.

## WP62 S1 — typed JSON prerequisites for generated classes
An optional field whose default the constructor assigns (`[]`, `new Map()`, `new C()`, `new JsonNumber()`) with NL2498 reworded, a per-class `unknown: "ignore" | "error"` option, `new JsonNumber()` in a coerce class, and the `docs/security/json.md` update. Whichever of this stage and WP61's coercion lands first builds the in-place reset they share.
Likely files: `std/json-typed.ts`, `src/` typed-JSON checker, `docs/security/json.md`.

**Done** in #3441. The owner decided on #1915 (2026-11-22) that the two typed JSON changes land here, as WP62's S1 before any generator code ([§10](../../docs/wp62-json-schema-classes.md#10-decisions-for-the-owner), item 1).

## WP62 S2 — nish schema for plain objects
Scalars, strings, arrays, `required`/`optional`, the default rule with its warning, `additionalProperties` as `unknown`, annotations as JSDoc, names and `rename`; a deterministic file with a header, a `Flags:` line and `--check`; every other keyword refused with its JSON Pointer. The note recommends `nish schema` as the home (§10 item 9). The schema is read with `JsonLimits`; no separate security record is expected (§11). **Done** in #3454.

## WP62 S3 — $defs and $ref, maps, nullables, tagged unions and allOf
`$defs` and `$ref` (a visiting set so a cycle is a refusal, a class-count limit), maps, nullables, tagged unions from `const` and OpenAPI's `discriminator`, the flat `allOf` merge, and recursion through arrays, maps and `| null`. **Done** in #3489 and #3499.

## WP62 S4 — validation keywords onto WP61 constraints
Validation keywords onto WP61's `constraints` literal with `format` checked by default, after WP61 "S1 — constraints in decode". `x-nish` and `--coerce` stay refused as they are today: they are S4b, a pull request of its own.

**Decided** on #1962 (owner, 2026-11-22): `format` is checked by default, and `--formats-as-tags` weakens it to an annotation recorded in the generated file's `Flags:` header (§10 item 10).

**The suite exit is counted, not "every case".** The design note's exit asked that "the suite's verdicts are matched for each" keyword. As worded no stage can meet it: every upstream 2020-12 case for these keywords has a schema with no `type` (`{"minimum": 1.1}`), which the generator needs to pick a field type, and most groups carry an "ignores non-numbers" or "ignores non-strings" case whose valid instance is another JSON type, which a typed field refuses (`tests/json-schema-suite/cases.txt`, lines 45 to 55). The core suite's `format.json` also expects every format to be an annotation, which the owner's checked-by-default answer contradicts. The stage wraps each case's schema as one typed field, runs the instances of the field's type, and records in the design note how many it matched and each case it left out with the reason; the format checks are held to `tests/json-schema-suite-format/` (`optional/format`), which `std_json_format` already runs.

- **The suite's files.** `tests/json-schema-suite/` lacked upstream's `minLength`, `maxLength`, `pattern`, `minItems`, `maxItems`, `minProperties` and `maxProperties` files. `pack.js` pins the upstream commit: add the names to its `FILES`, move `GROUP_COUNT`, repack, and move the counts its README and `THIRD_PARTY_NOTICES.md` state. This stage's suite driver in `tests/run.js` is the reader of the new files, and the README's "Read by" column says so. It holds the exact list of cases left out (§8.2 step 7), which fails on a stale entry as well as on a new failure. No CI step runs `pack.js --check`, so run it before pushing.
- **`minContains` and `maxContains`** are in the generator's `S4_KEYWORDS` but have no typed form: §4.3 refuses them with `contains`. They get that refusal, not a constraint.
- **`--before-constraints` lapses.** §9.2 defines it as the weakening for "before WP61's S1: constraints in decode". That stage has merged, so the state it covers can no longer happen. This stage removes it from `LATER_FLAGS` and from every section of the note that names it (§3, §4.4, §7, §9.2, §12).
- **The initial value meets the constraints** (§5.1). `defaultValue` in `emit.ts` reads `default`, `examples` and the type's zero and nothing else, and the compiler does not check an initial value against `constraints`: `""` under `minLength: 5` and `"z"` under `enum: ["a"]` both compile. Nothing but this stage's own tests catches a wrong one.
- **What WP61's literal does not take is refused here**, by the generator with the keyword's pointer, never left to fail in the user's build:
  - a keyword on an array's element or a map's value (`string[]` with `pattern`, `minLength`, `enum` or `format`, `i32[]` with `minimum`, `Map<string, string[]>` with `uniqueItems`), because a constraint names a field;
  - `uniqueItems: true` on an array of `f64`, `JsonNumber`, arrays or nullable elements; `uniqueItems: false` says nothing and is dropped;
  - a bound past 2^63 - 1 in magnitude on an `i64` or `u64`, unless it is the type's own range;
  - a fractional bound or `multipleOf` on an integer, unless it can be rewritten exactly (`minimum: 0.5` is `minimum: 1`);
  - an empty `enum`, and a `minimum` above its `maximum`.
- **A bound that is not exactly an `f64`** makes the field a `JsonNumber` (§4.3). `jsonDecode` of a `JsonNumber` with `minimum`, `maximum` or their exclusive forms does not compile under the default no-panic scope today (`std/json-typed.ts:787`, the `slice` site; `multipleOf` alone does), which is #3610, in WP61's lane. The generator still writes the constraint; the corpus drivers that need it are built with `--allow-panics` until #3610 closes, and `cli.md` says so.
- **A `const` or `enum` with no `type`** takes the type its values share (`{"const": 1}` is an integer, `{"enum": ["a", "b"]}` a string), because the schema accepts nothing else. Values of two JSON types are refused, `null` beside one type excepted. Both of this repository's schemas are written this way.
- **The constraints' own classes are taken names.** A constraint links `nish/regex` and the other modules that check it, and a class name is program-wide: a `$defs` key `Regex` beside a `pattern` compiles to "Class `Regex` is declared in package the program itself and again in package `nish`". `TAKEN_CLASS_NAMES` in `emit.ts` gains every class of the modules a `constraints` or a `coerce` option links, with a refused case, and a check that fails when one of those modules gains a class the list lacks.
- **Refused cases flip.** `tests/schema/refused/` holds cases for keywords this stage accepts (`enum`, `int-bound`, `max-items`, `min-length`, `unique-items` among them). Each becomes a positive golden or a refusal §4.4 still makes, and none is only deleted. The keyword table and the usage table in `tests/run.js`'s `schema` section move with them.
- **Corpus drivers run from `tests/run.js`**, not as `tests/link` programs that open `tests/schema-corpus/` at run time: the Windows CI job gets only the fixture directories `.github/workflows/ci.yml` lists, and that file is not in this stage's lane.
- **Follow-ups folded in:** #3470 (a wrong-typed instance refused in `tests/link/schema_decode`) and #3471 (the keyword table's `read` row accepts a refusal at the keyword's own pointer).

**Owns:** `.claude/plans/wp62-json-schema-classes.plan.md` `src/tools/schema/**` `src/driver/cli-style.ts` `scripts/old-idioms.txt` `tests/schema/**` `tests/schema-corpus/**` `tests/json-schema-suite/**` `tests/link/schema_*/**` `tests/link/std_json_equal/**` `tests/link/std_json_number/**` `tests/link/std_json_pointer/**` `tests/run.js` `tests/shard-costs.json` `tests/runner-costs.json` `THIRD_PARTY_NOTICES.md` `docs/guide/using-nish/cli.md` `docs/AI.md` `docs/wp62-json-schema-classes.md`

## WP62 S4b — x-nish and the transitive coerce switch
The hints a schema author writes for the generator, and the coerce switch, after S4 and WP61's "S2 — coercion".

- **`x-nish`** (§4.7) is `type`, `name` and `coerce`; S3 built none of it, and `emit.ts` refuses the keyword today. `name` is taken on a property as well as on a class, because `--name` renames both and S6 writes a rename back as a hint; §4.7 names only the class form and gains the other. A hint that would accept what the schema refuses is refused, and so is a key of `x-nish` that is none of the three.
- **`x-nish` is not kept as a tag.** `unknownTag` keeps every `x-` key, so it skips this one once it is accepted. `x-mjst` and the rest stay as they are.
- **No hint is dropped in silence.** Three places treat every `x-` key alike today: `itemKey` refuses one on an array's `items` that is not an object, and the check of the keys beside a `$ref` and the merge check near `emit.ts:1747` skip one. `x-nish` in each is either read or refused by its pointer, with a case for each.
- **Coerce is checked in both directions.** §5.5 refuses a coerce class that reaches an unmarked one; the compiler also refuses a strict class that reaches a coerce one (NL2903), which an `x-nish` `coerce` on a `$defs` entry under a strict root would give. The generator refuses both, and §5.5 gains the second. `LATER_FLAGS` keeps `--defs-only` and `--presence` for S5.
- **The coerce tests** are §12's: a class reaching an unmarked one refused with the path, a non-nullable union refused, a non-empty array default kept only as `@default`. Each corpus instance a coerce class decodes is encoded again and that instance accepted by the strict class. The decode call is `jsonDecodeCoerce(c: JsonCoerceDecoder, out)` (`std/json-typed.ts`), and `jsonDecode` of a coerce class is NL2903, so `tests/schema-corpus/decode.js` needs a coerce form. An out-of-range `f64` takes its default, and a boolean reads only `true`, `false`, `1` and `0` (#3667).

**Owns:** `.claude/plans/wp62-json-schema-classes.plan.md` `src/tools/schema/**` `src/driver/cli-style.ts` `scripts/old-idioms.txt` `tests/schema/**` `tests/schema-corpus/**` `tests/link/schema_*/**` `tests/run.js` `tests/shard-costs.json` `tests/runner-costs.json` `docs/guide/using-nish/cli.md` `docs/AI.md` `docs/wp62-json-schema-classes.md`

## WP62 S5 — the schema corpus and the guide page
A vendored schema corpus with per-schema counts, the last two flags and the guide page.

**Decided** on #1971 (owner, 2026-11-22): `nish schema --emit-schema` is built, which proves the §8.1 round trip; it is S6 here, a pull request of its own. The rest of §10 is settled by what S2 and S3 shipped: the generator lives in `nish schema` (`src/tools/schema/`), an unknown keyword is refused unless `--allow-unknown` names it, field names are kept as written unless `--camel` is given, and `readOnly`/`writeOnly` are kept as JSDoc tags (`src/tools/schema/emit.ts`); a typed JSON option for them would be a new work package.

- **#3610 comes first** (owner, 2026-12-22: before the guide page is written). `jsonDecode` of a `JsonNumber` field with `minimum`, `maximum` or an exclusive form does not compile under the default no-panic scope: `jsonCheckNumber` (`std/json-constraints.ts`) calls `JsonNumber.text()`, whose slice of `bytes` up to the public field `count` nothing proves. Give the prover a bound, or answer a failure the caller handles; never a wrap or a cast. The test is a new `tests/link/json_constraint_number_no_panic/`, modelled on `tests/link/json_s3_no_panic`, that fails without the fix. Then `--allow-panics` comes out of `tests/schema-corpus/corpus.js`, `tests/json-schema-suite/drive.js` and `cli.md` where only this needed it. A fix that keeps the file's line count spares the line pins in `docs/security/json.md`. The PR carries `Fixes #3610`.
- **#3723 closes here** (owner, 2026-12-22): the note links `tests/json-schema-suite/left-out.txt`, says that a refused group leaves out all its tests, and gives the figure for the 478 `optional/format` cases `tests/link/std_json_format` runs. The PR carries `Fixes #3723`.
- **The corpus** is the four rows of §8.2: this repository's two schemas, the JSON Schema Test Suite cases S4 packed, an OpenAPI 3.1 document with a `discriminator`, and one SchemaStore schema. Each vendored file keeps its upstream notice beside it and gets a `THIRD_PARTY_NOTICES.md` row; its licence is read from the upstream repository at the pinned commit, not taken from §8.2's "to be confirmed". Steps 1 to 8 of §8.2 pass, step 7 being the suite list S4 built.
- **Both of this repository's schemas are expected refusals.** They constrain array elements and map values, which WP61's `constraints` cannot say yet (#3611, which the owner decided on 2026-12-22 to add as a later WP61 stage): `package.schema.json` stops at `#/$defs/grant/items/pattern`, and `capabilities-lock.schema.json` in `#/properties/packages/additionalProperties`. §8.2 expected only the first, and only until `--omit`. Each is held to its `.err`, and §8.2 is corrected.
- **At least two vendored schemas are accepted**, one of them the OpenAPI document, with any weakening flag they need in their `Flags:` line; a corpus of refusals proves nothing. Choose the SchemaStore schema and the OpenAPI document by running candidates through the generator.
- **The counts** (typed, checked, kept, refused, per schema) are printed by the test that computes them, which fails when the note's table differs.
- **`--defs-only` and `--presence`** are the last two entries of `LATER_FLAGS`; no stage was building them. `--presence` stays off by default (§10 item 6) and writes the typed JSON `presence` option, in §9.3's place.
- **The guide page**, "Classes from a JSON Schema", follows `docs/guide/using-nish/protobuf-classes.md`: a route in `scalar.config.json`, a link from the `nish/json-typed` section of the standard library page, and `cli.md` keeping the flags table and linking to it. `docs/README.md` still calls WP62 a proposal and moves with it, as does the note's status block. The note's §12 asks S5 to record the owner's answers to §10; that edit lands here.

**Owns:** `.claude/plans/wp62-json-schema-classes.plan.md` `src/tools/schema/**` `src/compile.ts` `src/README.md` `src/driver/cli-style.ts` `scripts/old-idioms.txt` `tests/schema/**` `tests/schema-corpus/**` `tests/link/schema_*/**` `tests/run.js` `tests/shard-costs.json` `tests/runner-costs.json` `THIRD_PARTY_NOTICES.md` `docs/guide/using-nish/schema-classes.md` `docs/guide/using-nish/cli.md` `docs/guide/using-nish/standard-library.md` `docs/guide/index.md` `docs/AI.md` `docs/README.md` `docs/MASTER_PLAN.md` `docs/wp62-json-schema-classes.md` `scalar.config.json` `tests/json-schema-suite/**` `std/json-typed.ts` `std/json-constraints.ts` `docs/security/json.md` `docs/wp61-json-typed-checks.md` `docs/wp48-layout-survey.txt` `tests/link/json_*/**` `tests/link/std_json*/**` `bench/instructions.json`

## WP62 S6 — the reverse generator
`nish schema --emit-schema`, which the owner chose on #1971, and the round trip it proves.

- **The command:** `nish schema --emit-schema <module.ts> -o <schema.json>`, with `--check` as the forward direction has it, and the same exit codes: `0` written or up to date, `1` the module refused or `--check` stale, `2` usage. The forward direction's other flags are a usage error beside it.
- **What it reads** is the generated module alone (§8.1): its types, options, constraints and tags. The compiler's parser gives the classes and their `json` literals, but `skipTrivia` in `src/syntax/lexer.ts` discards comments, and `title`, `description`, `@default`, `@example`, `@x-*` and `@format` live in them. The stage reads the comments itself, in `src/tools/schema/`, and does not change the lexer.
- **A module it did not generate is refused**, not guessed at: no `Generated by nish schema` header, or a class the generator could not have written.
- **The round trip** is `module → schema → module`, and everything below the header is byte-identical. The header cannot be: it names the input file, its SHA-256 and the flags. §8.1 asks for the whole module, so it is amended here, together with the two points below.
- **The rerun's flags** are those of the header that change the text and that a schema cannot say: `--exact-numbers`, `--camel`, `--coerce`, `--presence`, `--allow-unknown`, `--formats-as-tags`, and `--defs-only` as below. The last two weakenings stay because their tags are in the module: without them `@format` would come back as a check, and a kept unknown keyword as a refusal. `--root`, `--name`, `--omit` and `--drop-vendor` are not passed again: the first two point into the original document, whose layout the reverse schema does not keep, and what the last two removed is not in the module.
- **Names and choices become hints:** a class or field name the reverse schema would not derive, `i32` on an unbounded integer, and `coerce` on a class `--coerce` did not mark are written as `x-nish`.
- **A module with no root class** (an OpenAPI document's, or one `--defs-only` wrote) becomes a schema with `$defs` only, in class order, and is generated again with `--defs-only`: `generateRoot` refuses a root that is not an object schema.
- **A default with no `@default` tag** came through a `$ref` to a schema that is not a class (`"$ref": "#/$defs/N"`, `N` an integer with `default: 3`, writes `a: i64 = 3` and no tag). It is written back the same way, as a `$defs` entry behind a `$ref`, since a `default` on the property would add the tag.
- **The same verdicts** compares class with class: the one generated from the reverse schema accepts and refuses every corpus instance as the first does. §8.1 compares the reverse schema with the original, which `--omit` and a coerce class cannot meet.

**Owns:** `.claude/plans/wp62-json-schema-classes.plan.md` `src/tools/schema/**` `src/compile.ts` `src/README.md` `src/driver/cli-style.ts` `scripts/old-idioms.txt` `tests/schema/**` `tests/schema-corpus/**` `tests/link/schema_*/**` `tests/run.js` `tests/shard-costs.json` `tests/runner-costs.json` `docs/guide/using-nish/schema-classes.md` `docs/guide/using-nish/cli.md` `docs/AI.md` `docs/MASTER_PLAN.md` `docs/wp62-json-schema-classes.md`
