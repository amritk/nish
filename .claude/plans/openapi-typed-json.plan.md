---
name: Typed JSON for whole OpenAPI documents
overview: Close the gaps that stop a hand-written class model from decoding, coercing and re-encoding a real OpenAPI 3.0/3.1 document through typed JSON — arrays of maps and nested arrays, nullable booleans and enums, deep $ref pointers, a typed map that keeps x- extensions, omitting absent fields on encode — bring the WP62 note up to date with unwrap, JsonRaw, ref and rest, extend WP61's coercion to those options once it lands, and prove it all on a reference model and a corpus of real documents.
priority: 65
issue: 3430
stages:
  - id: s1-wp62-notes
    title: OpenAPI JSON S1 — Bring the WP62 note up to date with unwrap, JsonRaw, ref and rest
    goal: Once WP62's build run ends, docs/wp62-json-schema-classes.md describes typed JSON as it is on main and points at this plan for the shapes it used to leave out, so WP62's held S4 and S5 are built against a current spec.
    verification: node docs/check-links.mjs && npm run lint && npm run lint:dead
    status: pending
    issue: 3431
    todos:
      - id: s1-wp62-shapes
        content: Rewrite §2.1, §4.3 and §4.7 of docs/wp62-json-schema-classes.md for unwrap, JsonRaw, ref and rest, and the initializer sentence that sweep-followups s15-wp62 also names — see OpenAPI JSON S1 — Bring the WP62 note up to date with unwrap, JsonRaw, ref and rest
        status: pending
      - id: s1-wp62-decisions
        content: Mark the union half of §10 question 5 settled by unwrap, point its boolean half at this plan's s3, and point §5.3, §13 and §10 question 3 at s6 — see OpenAPI JSON S1 — Bring the WP62 note up to date with unwrap, JsonRaw, ref and rest
        status: pending
  - id: s2-array-shapes
    title: OpenAPI JSON S2 — Arrays of maps and nested arrays
    goal: A typed-JSON field may be an array of maps or an array of arrays, so OpenAPI security requirements and similar shapes decode and encode without JsonRaw.
    verification: node tests/run.js json && WASI_SYSROOT=/usr node tests/run.js wasi && node tests/run.js performance && node tests/nish-cmp.js --no-sidecars && npm run check && npm run lint && npm run lint:dead
    status: pending
    issue: 3432
    todos:
      - id: s2-map-array
        content: Add a JSON_FIELD_MAP_ARRAY kind to every site that lists the array kinds in src/features/json/typed.ts and src/features/json/emit.ts, as the site table in Arrays of maps and nested arrays names them — see OpenAPI JSON S2 — Arrays of maps and nested arrays
        status: pending
      - id: s2-nested-array
        content: Make the array kinds in jsonValueOf take an element JsonField and recurse on it, the way the Map kind recurses on its value, through the same emitter switches — see OpenAPI JSON S2 — Arrays of maps and nested arrays
        status: pending
      - id: s2-tests
        content: Turn tests/cases/json_reject_map_array, json_reject_nested_array and json_reject_enum_nested_array into positive cases with golden .ll and round trips, register them with tests/differential/goldens.js, add their nish-cmp exit entries, and add a tests/link case whose nested-array input past maxDepth answers the decode depth code and whose encode past 64 levels answers JSON_WRITE_TOO_DEEP — see OpenAPI JSON S2 — Arrays of maps and nested arrays
        status: pending
      - id: s2-docs
        content: Update the NL2485 message in src/features/json/typed.ts and src/diagnostics/codes.ts with every pin the Arrays of maps and nested arrays section lists, the field-kind rule in docs/LANGUAGE.md, docs/security/json.md and the typed-JSON guide text — see OpenAPI JSON S2 — Arrays of maps and nested arrays
        status: pending
  - id: s3-nullable-scalars
    title: OpenAPI JSON S3 — Nullable booleans and enums
    goal: A JSON field that may hold a boolean or an enum member or null decodes without losing which one it was, through a one-variant unwrapped union held as `U | null`, which compiles today; a number already has JsonNumber or null.
    verification: node tests/run.js json && node scripts/gen-diagnostic-codes.mjs --check && npm run check && npm run lint && node docs/check-links.mjs
    status: pending
    issue: 3433
    todos:
      - id: s3-route
        content: Write the one-variant unwrapped-union recipe into the typed-JSON guide text and the unwrap rule in docs/LANGUAGE.md, with its cost (one wrapper object per non-null field, made on the first non-null decode and reused) — done when s3-tests passes — see OpenAPI JSON S3 — Nullable booleans and enums
        status: pending
      - id: s3-tests
        content: Add tests/link/json_nullable_scalar that tells null, absent and each value apart for a boolean and a string-enum field, refuses a value of the wrong kind with JSON_DECODE_TYPE, and re-encodes each — see OpenAPI JSON S3 — Nullable booleans and enums
        status: pending
  - id: s4-deep-ref
    title: OpenAPI JSON S4 — Deep $ref pointers
    goal: A ref that points into a member of a table entry, or outside the one table given, resolves or answers a named error code, per the design #3265 settles.
    verification: node tests/run.js json_ref && node tests/run.js json && node scripts/gen-diagnostic-codes.mjs --check && WASI_SYSROOT=/usr node tests/run.js wasi && node tests/run.js performance && npm run check && npm run lint
    status: pending
    issue: 3265
    labels: [needs-decision]
    todos:
      - id: s4-design
        content: Record the owner's answer to the deep-pointer decision in the jsonResolveRef rule in docs/LANGUAGE.md, with the resolver's bounds (hops, segments, visited paths) — see OpenAPI JSON S4 — Deep $ref pointers
        status: pending
      - id: s4-build
        content: Implement the resolver the s4-design answers name in std/json-typed.ts (and src/ if the accessor is compiler-written), with a docs/security/json.md row per new error code — done when s4-tests passes — see OpenAPI JSON S4 — Deep $ref pointers
        status: pending
      - id: s4-tests
        content: Extend tests/link/json_ref with a deep pointer, a cycle over a whole path, a chain past JSON_REF_MAX_HOPS, a pointer with more segments than the bound, a path ending at a non-T and an out-of-table pointer, each answering its expected code and none panicking — see OpenAPI JSON S4 — Deep $ref pointers
        status: pending
  - id: s5-typed-rest
    title: OpenAPI JSON S5 — A typed map that keeps x- extensions
    goal: A class can hold typed entries for arbitrary keys and keep x- extension keys beside them, so Paths, Responses and Callback decode typed instead of raw.
    verification: node tests/run.js json && node scripts/gen-diagnostic-codes.mjs --check && WASI_SYSROOT=/usr node tests/run.js wasi && node tests/run.js performance && npm run check && npm run lint && npm run lint:dead
    status: pending
    issue: 3434
    labels: [needs-decision]
    todos:
      - id: s5-option
        content: Implement the chosen form in src/features/json/typed.ts and src/features/json/emit.ts, widen the NL2494 option list and every pin of it, and loosen the NL2873 check — done when s5-tests passes — see OpenAPI JSON S5 — A typed map that keeps x- extensions
        status: pending
      - id: s5-tests
        content: Add tests/link/json_rest_typed decoding and re-encoding a Paths object with x- keys, with its expected.ir, a check that typed rest entries and x- keys count against one maxMapKeys budget, and a tests/link negative with expected.err per new diagnostic — see OpenAPI JSON S5 — A typed map that keeps x- extensions
        status: pending
      - id: s5-docs
        content: Update the rest rule in docs/LANGUAGE.md, the typed-JSON guide page and docs/security/json.md — see OpenAPI JSON S5 — A typed map that keeps x- extensions
        status: pending
  - id: s6-encode-omit
    title: OpenAPI JSON S6 — Omit absent optional fields on encode
    goal: Encoding a decoded document writes back only the keys it had, so decode then encode of an OpenAPI document keeps its key set.
    verification: node tests/run.js json && WASI_SYSROOT=/usr node tests/run.js wasi && node tests/run.js performance && npm run check && npm run lint && npm run lint:dead
    status: pending
    issue: 3435
    labels: [needs-decision]
    todos:
      - id: s6-omit
        content: Implement the chosen omit rule in the encoder in src/features/json/emit.ts and std/json-typed.ts — done when s6-tests passes — see OpenAPI JSON S6 — Omit absent optional fields on encode
        status: pending
      - id: s6-tests
        content: Add tests/link/json_encode_omit whose output equals its input key for key, a document nested between 65 and 128 levels that decodes OK and re-encodes to JSON_WRITE_TOO_DEEP, and a golden showing a class without the rule encodes as before — see OpenAPI JSON S6 — Omit absent optional fields on encode
        status: pending
      - id: s6-docs
        content: Update the encode rule in docs/LANGUAGE.md, docs/security/json.md and the typed-JSON guide text — see OpenAPI JSON S6 — Omit absent optional fields on encode
        status: pending
  - id: s7-openapi-model
    title: OpenAPI JSON S7 — A reference OpenAPI model and a corpus of real documents
    goal: A class model of OpenAPI 3.0 and 3.1 decodes, resolves and re-encodes a corpus of real documents in strict mode, and states every limit it needs.
    verification: node tests/run.js openapi && node tests/run.js json && npm run check && npm run lint && node docs/check-links.mjs
    status: pending
    issue: 3436
    labels: [needs-decision]
    todos:
      - id: s7-model-paths
        content: Write the document, info, server, paths, operation, parameter, request-body, media-type and response classes of the model where the owner chooses — done when the 3.0 Petstore decodes in strict mode — see OpenAPI JSON S7 — A reference OpenAPI model and a corpus of real documents
        status: pending
      - id: s7-model-components
        content: Write the components, schema, security, tag, link, header, example and encoding classes — done when the 3.1 Petstore decodes in strict mode — see OpenAPI JSON S7 — A reference OpenAPI model and a corpus of real documents
        status: pending
      - id: s7-corpus
        content: Vendor three permissively licensed OpenAPI documents with their notices in THIRD_PARTY_NOTICES.md — see OpenAPI JSON S7 — A reference OpenAPI model and a corpus of real documents
        status: pending
      - id: s7-check
        content: Add tests/link/openapi_corpus, whose expected.out lists for each document that it decoded, resolved every ref and re-encoded to the same key set, and its deepest nesting against the 64-level writer limit — see OpenAPI JSON S7 — A reference OpenAPI model and a corpus of real documents
        status: pending
      - id: s7-guide
        content: Add a section on decoding an OpenAPI document to the typed-JSON guide page (WP61 S3's page, or standard-library.md if it has not landed), with the limits a large document needs — see OpenAPI JSON S7 — A reference OpenAPI model and a corpus of real documents
        status: pending
  - id: s8-coerce-new-options
    title: OpenAPI JSON S8 — Coerce through unwrap, JsonRaw, ref and rest
    goal: A coerce class may use unwrap, JsonRaw, ref and rest under fixed rules, so the OpenAPI model can be a coerce model; WP61 S2 (#1896, PR #3510) has landed and already reads JsonRaw and JsonNumber whole and coerces a union only as a `| null` field.
    verification: node tests/run.js json && WASI_SYSROOT=/usr node tests/run.js wasi && node tests/run.js performance && npm run check && npm run lint && npm run lint:dead
    status: pending
    issue: 3437
    todos:
      - id: s8-rules
        content: Implement in src/features/json/typed.ts and src/features/json/emit.ts whichever of the rules in Coerce through unwrap, JsonRaw, ref and rest WP61 S2 did not already build, and record them in docs/wp61-json-typed-checks.md §5.1 — see OpenAPI JSON S8 — Coerce through unwrap, JsonRaw, ref and rest
        status: pending
      - id: s8-tests
        content: Add a tests/link coerce case per option, each with a wrong-kind body and its expected repair, and a negative for a non-null unwrapped union in a coerce class — see OpenAPI JSON S8 — Coerce through unwrap, JsonRaw, ref and rest
        status: pending
  - id: s9-openapi-coerce
    title: OpenAPI JSON S9 — Coerce an OpenAPI document
    goal: The reference model's classes take coerce true, and damaged corpus documents decode to a correct instance with the repairs reported.
    verification: node tests/run.js openapi && npm run check && npm run lint
    status: pending
    issue: 3438
    todos:
      - id: s9-coerce
        content: Mark the model's classes coerce, make each union field U or null as §5.1 requires, and add tests/link/openapi_coerce with damaged corpus documents and their expected repairs — see OpenAPI JSON S9 — Coerce an OpenAPI document
        status: pending
---

# Typed JSON for whole OpenAPI documents

## Context

Typed JSON (`nish/json-typed`, `docs/LANGUAGE.md` → "Typed JSON") now has `rename`, `optional`, `presence`, `tag`, `unwrap`, `ref`, `rest`, `JsonRaw`, `JsonNumber`, nested `Map<string, V>` and kind-picked unwrapped unions (#3170, PR #3184), and `jsonResolveRef` with percent-decoding (#3264). The tests [`tests/link/json_ref`](../../tests/link/json_ref) and [`tests/link/json_rest`](../../tests/link/json_rest) decode OpenAPI-shaped classes.

A whole OpenAPI document still does not decode into typed classes, and nothing can coerce one:

| Gap | Where it is refused or lost | Today's workaround |
| --- | --- | --- |
| `security: Map<string, string[]>[]` | NL2485, [`src/features/json/typed.ts`](../../src/features/json/typed.ts) `jsonValueOf`, array branch (`jsonClassOf` returns null for a Map) | `JsonRaw[]` |
| `T[][]` | NL2485, same branch; array kinds are flat | `JsonRaw` |
| `boolean \| null`, `Enum \| null` | NL2010, `nullableOfChecked` in [`src/checker/annotations.ts`](../../src/checker/annotations.ts) | `optional` + `presence`, or `JsonRaw` |
| `$ref` into a member of an entry, or outside the one table | `jsonResolveRef` answers `JSON_DECODE_REF_POINTER` (#3265) | none |
| `Paths`, `Responses`, `Callback`: typed entries plus `x-` keys | `rest` takes only `Map<string, JsonRaw>` (NL2873) | hold raw, re-decode each entry through `JsonRaw.text()` |
| Re-encode | the encoder writes every field: a `T \| null` field as `null`, any other field as its value or initializer | none: the output's keys are not the input's |
| coerce | WP61 S2 (#1896, PR #3510) landed `coerce: true`; its note's §5.1 predates `unwrap`, `JsonRaw`, `ref` and `rest`, and its code reads `JsonRaw` and `JsonNumber` whole and coerces a union only as a `\| null` field | none |

How the three JSON work packages stand:

- **WP61 (#1869)** is in a build run that started on 2026-12-18. #1406 (the union-state move) is closed, S1 constraints landed in PR #3474 and S2 coercion (#1896) in PR #3510; S3 (#1976, guide and bench) is open. S3 creates `docs/guide/using-nish/typed-json.md`, the page this plan's guide edits go to; as of 2026-12-21 that page does not exist. This plan does not edit WP61's note or plan file while that run owns them. What coerce does with the four options that landed later is s8, which S2's merge has unblocked.
- **WP62 (#1860)**, generating classes from a schema, is also in a build run, started on 2026-12-18 (ledger #3429, still open). Its S1 #1915, S2 #1933 and S3 #1951 are closed (2026-12-19); it holds S4 #1962 and S5 #1971 for WP61. Its refined plan is on `feature/wp62-json-schema-classes/plan`, and it owns `docs/wp62-json-schema-classes.md`, its plan file, `src/features/json/typed.ts`, `src/features/json/emit.ts`, `src/diagnostics/codes.ts`, `std/json-typed.ts` and `docs/security/json.md` while it runs. S1 builds the constructor-assigned default, the per-class `unknown` option and `new JsonNumber()` in a coerce class. Its note predates the four options. It reads only a schema or `components.schemas`: §4.6 says the rest of an OpenAPI document is not read. s1 updates the note after the run ends.
- **WP69 (#2018)** validates a whole document against the meta-schemas as a `JsonDocument` tree. It neither coerces nor produces typed classes, and its design does not touch typed JSON, so it needs no change. Its case against WP62's refused untagged `oneOf` still holds for object-versus-object unions, `not`, `if`/`then`/`else`, `patternProperties` and external refs.

No plan covers decoding a whole document into typed classes. This plan covers it.

Coercion is per class, as WP61 §5.1 settles. A class opts in with `coerce: true` in its `static readonly json` literal and is passed to `jsonDecode` as usual, and strict stays the default. The mode is transitive: every class a coerce class reaches, through a field, an array, a map value or a union variant, must also be coerce, or the compiler refuses it.

## Approach

- The brief's gaps come first: s2 (arrays of maps, nested arrays), s3 (`boolean | null`, `Enum | null`) and s4 (deep `$ref`, #3265). s5 (typed `rest` with `x-` keys) and s6 (omit on encode) are beyond those three: they are the two gaps the research found that a real document also needs. s7 to s9 answer the question behind the brief, whether a whole OpenAPI document can be decoded and coerced, by doing it. s5 to s9 can be dropped without touching s1 to s4.
- The OpenAPI model is hand-written, not generated. WP62 would generate only `components.schemas`, and its generated classes can later fill the model's `Schema` field type.
- Each shape is added to typed JSON as a general feature and tested on its own before the model uses it. The model stage only puts them together.
- Order:
  - s1 waited for WP62's S3 (#1951) to merge, because the run owns the note and its plan file; #1951 closed on 2026-12-19, and the note still names none of `unwrap`, `JsonRaw` or `rest`, so s1 can start. It still leaves alone any section the run's held S4 or S5 rewrites.
  - s2 to s6 are independent of each other. Each edits files that WP61's run and WP62's run edit (`src/features/json/typed.ts`, `src/features/json/emit.ts`, `src/diagnostics/codes.ts`, `std/json-typed.ts`, `docs/security/json.md`). Each starts from `main` after both runs' current stages merge, and reruns `node scripts/gen-diagnostic-codes.mjs --check` after every sync, since all three add codes.
  - The guide edits in s2, s3, s5, s6 and s7 need WP61 S3's page. Until it lands, they add to the typed-JSON section of `docs/guide/using-nish/standard-library.md`, and S3 moves that text onto its page.
  - s7 needs s2 to s6. s8 needs WP61 S2 (#1896) and s5. s9 needs s7 (so s2 to s6) and s8.
- Still refused after this plan, by design:
  - two object alternatives told apart only by their keys (no tag);
  - interfaces and generic classes as targets (NL2486);
  - `Set` fields;
  - external refs, because a loader needs a capability design of its own.

## OpenAPI JSON S1 — Bring the WP62 note up to date with unwrap, JsonRaw, ref and rest

Docs only, in [`docs/wp62-json-schema-classes.md`](../../docs/wp62-json-schema-classes.md):

- **§2.1:** the field table and options list now include `unwrap`, `ref`, `rest`, `JsonRaw` and `JsonNumber`.
- **§4.3:**
  - A `type` array, or a `oneOf` of distinct JSON kinds, maps to an unwrapped union of wrapper variant classes. Two variants of one kind stay NL2864.
  - `additionalProperties` beside `properties` maps to a `rest` map.
  - A `const`, `enum`, `default` or `examples` value that the field type cannot hold becomes `JsonRaw`.
  - `Reference | Schema` is one class with `ref: true`.
- **§4.7:** `x-*` keys are kept by `rest`, or by s5's form once it lands.
- **The initializer sentence (near line 96):** an `optional` field may take `[]` or `new C()`, reset in place on a missing key (`tests/link/cls_field_init_json`). [`sweep-followups.plan.md`](sweep-followups.plan.md) stage `s15-wp61-62-65-lines` names the same line in `s15-wp62`. Whichever lands first closes it in the other. Its `s15-wp61` half belongs to WP61's run.
- **§4.3, the `type: "array"` row** (near line 231) says an array of arrays and an array of maps are refused: after s2 they are typed.
- **§10 question 5** has two halves:
  - Type-discriminated unions are settled by `unwrap`.
  - `boolean | null` is this plan's s3.
- **§5.3, §13 ("leaving absent optional keys out of the encoding", not planned) and §10 question 3 (`readOnly`/`writeOnly` on encode):** point at s6, which plans the omit.
- **§12 S4 and S5** (held for WP61): note which keyword rows they can now map through unwrap, `JsonRaw`, `ref` and `rest`, so they are built against the current options.

Not s1's: WP62 S1's prerequisites (the run builds them) and the plan file's labels and Decision needed text (the run's refined plan already drops them). Where the run has already rewritten a section above, s1 leaves it.

## OpenAPI JSON S2 — Arrays of maps and nested arrays

In `jsonValueOf` ([`src/features/json/typed.ts`](../../src/features/json/typed.ts), the array branch beside `JSON_FIELD_CLASS_ARRAY`):

- **`Map<string, V>[]`** becomes a new `JSON_FIELD_MAP_ARRAY` kind, modelled on `JSON_FIELD_UNION_ARRAY`.
  - Its element is read by the existing Map reader in [`src/features/json/emit.ts`](../../src/features/json/emit.ts) and written by the Map writer.
  - Each element map's keys count against the decode's one `maxMapKeys` budget, which is already shared by every Map field a decoding fills (`std/json-typed.ts`, the `maxMapKeys` comment).
- **`T[][]` and deeper:** the array kinds take an element `JsonField` and recurse, as `JSON_FIELD_MAP` already recurses on its value. A written type nests finitely, so the compile-time walk ends; the value's depth is bounded at run time by `JsonLimits.maxDepth` (128) on decode and by `JSON_WRITER_MAX_DEPTH` (64, [`std/json.ts`](../../std/json.ts)) on encode, which answers `JSON_WRITE_TOO_DEEP`.

Every site that lists the array kinds learns the new kind and the recursion. Sites are named by function, since the files move; the line numbers are `main` at 2409abc81 (2026-12-21):

| File | Site |
| --- | --- |
| `src/features/json/typed.ts` | the kind constants `JSON_FIELD_*` (:60-78) and `jsonValueOf`'s array branch (`jsonValueOf` at :2164, the array kinds at :2231-2240) |
| `src/features/json/typed.ts` | `jsonMadeClasses`, which tests `JSON_FIELD_CLASS_ARRAY` and `jsonMakes` (:2372-2389), and the array-kind list at :1111-1113 |
| `src/features/json/typed.ts` | `jsonUnwrapKindAt`, which maps array kinds to `JSON_KIND_ARRAY` (:2492-2513) |
| `src/features/json/typed.ts` | `jsonRouteNames`'s `isArray` and `holdsObject` (:2994-3001) |
| `src/features/json/emit.ts` | `emitJsonDecodeInto`'s `jsonRequestPart(…, PART_DECODE_ARRAY, …)` (:1799-1800) and `emitJsonDecodeArrayBody` (:1812) |
| `src/features/json/emit.ts` | `jsonIsArrayField` (:1445-1449) and `emitJsonFresh`'s array-kind list (:2156-2167) |
| `src/features/json/emit.ts` | the encoder: `emitJsonEncodeValue` (:2392) and `emitJsonEncodeArrayBody` (:2414-2430) |

Tests:

- [`tests/cases/json_reject_map_array.ts`](../../tests/cases/json_reject_map_array.ts), [`json_reject_nested_array.ts`](../../tests/cases/json_reject_nested_array.ts) and [`json_reject_enum_nested_array.ts`](../../tests/cases/json_reject_enum_nested_array.ts) flip to compiling. So:
  - each gets a `file: "exit"` `DECLARED` entry in a file of its own under `tests/nish-cmp/`;
  - the positives are registered with `node tests/differential/goldens.js --update`;
  - `docs/wp*.md`, `docs/MASTER_PLAN.md` and `tests/**` comments are grepped for the old wording.
- `(string | null)[]` stays refused and keeps its negative, [`json_reject_nullable_elements.ts`](../../tests/cases/json_reject_nullable_elements.ts).
- A `tests/link` case decodes a nested array deeper than `maxDepth` and answers the decode depth code, and encodes one deeper than 64 and answers `JSON_WRITE_TOO_DEEP`.

The NL2485 message is built in `jsonRefusal` in `src/features/json/typed.ts` (:2707-2712 at 2409abc81); `src/diagnostics/codes.ts` holds its words up to `| null`. Its copies and the old rule move together:

- `tests/wordings/nl2485_json_field_type.*` and `docs/reference/diagnostics/` (regenerated);
- the field-type rule in `docs/LANGUAGE.md` (the NL2485 example near :15832) and its generated copy `docs/reference/language/builtins.md` (`node scripts/gen-reference.mjs`);
- `docs/security/json.md` (:396-400), which lists the flipped `json_reject_*` cases as negatives;
- `docs/wp62-json-schema-classes.md` (~:231), left to s1 while WP62's run owns it.

## OpenAPI JSON S3 — Nullable booleans and enums

`boolean | null` and `Enum | null` (and `i32 | null`, `f64 | null`) are refused by the language (NL2010), not by typed JSON. OpenAPI itself mostly needs to tell absent from present (`deprecated`, `required`), and `optional` plus `presence` already does that. A JSON Schema `default`, `const` or `example` that may be `null` is already `JsonRaw`.

The route is an unwrapped union of one variant, held as `U | null`. The guide already says "`null` is no variant's kind: make the field `| null`". On the 0.73.0 seed, with no compiler change, this class, run with `nish run`,

```ts
enum FlagKind { Bool }
class Flag {
  static readonly json = { unwrap: "value" };
  readonly kind: FlagKind.Bool = FlagKind.Bool;
  value: boolean = false;
}
type Cache = Flag;
export class Ext {
  static readonly json = { optional: ["cache"], presence: { cache: "hasCache" } };
  cache: Cache | null = null;
  hasCache: boolean = false;
}
```

decodes `{}` to absent (`hasCache` false, `cache` null), `{"cache":null}` to present and null, `{"cache":true}` and `{"cache":false}` to their values, and refuses `{"cache":1}` with `JSON_DECODE_TYPE` (-20). A variant wrapping a string enum behaves the same, and a second decode into the same instance reuses the wrapper object it made. Encoding writes `null` or the bare value. So the stage adds no field kind and no option: it pins the recipe in a test and writes it into the guide.

What it costs: one wrapper object per field that is non-null, made on the first non-null decode and reused after. That is cheaper than the `JsonRaw` route, whose constructor allocates the object and a 4-byte `null` array for every instance whether the key is present or not, and whose `text()` allocates a new string on every read.

Not taken:

- a `JsonNullable`-style wrapper in `std/json-typed.ts`: it would be a second spelling of the union above;
- lifting NL2010 for scalars: a language change with its own layout and narrowing, wider than this plan, and not needed once the union route works;
- `optional` plus `presence` with `JsonRaw`: it works, but reads the value untyped.

## OpenAPI JSON S4 — Deep $ref pointers

#3265 holds the design. `jsonResolveRef` (`std/json-typed.ts`) follows only `base + "/" + name` in one table, at most `JSON_REF_MAX_HOPS` (32) hops, and answers codes -40 to -44 (`REF_EXTERNAL`, `REF_POINTER`, `REF_MISSING`, `REF_CYCLE`, `REF_DEPTH`).

Whatever form is taken, the resolver reads an untrusted document, so it stays a function that answers a code and never panics, and every walk is bounded:

- at most `JSON_REF_MAX_HOPS` (32) hops, as today, answering `JSON_DECODE_REF_DEPTH`;
- at most a fixed number of pointer segments per hop (a constant the stage names, with its own code or `JSON_DECODE_REF_POINTER`), so a pointer of thousands of `/a` segments cannot make one hop walk the document thousands of times;
- the visited set for cycle detection holds at most `JSON_REF_MAX_HOPS` entries, so a cycle check costs at most 32 comparisons per hop and the set's memory is bounded by the hop limit;
- a segment's percent-decoding and `~0`/`~1` unescaping write into one reused buffer per call, never a new string per segment.

### Decision needed — the deep-pointer resolver

These are #3265's four open questions (accessor, non-`T` end, other tables, cycles), taken together:

1. **A library `childOf` callback the caller writes; a path that ends at a value that is not a `T` answers `JSON_DECODE_REF_POINTER`; one table per call; cycle detection keyed on the full decoded path (Recommended).** It adds no construct, keeps every failure a code, and keeps one resolver per table type, which the bounds above already cover.
2. A compiler-written child-by-key accessor per class. It saves the caller the callback, and is a new construct with the full checklist in `docs/ARCHITECTURE.md`.
3. Option 1, but resolving pointers outside the one table (`#/paths/...`, `#/components/responses/...`) by asking the caller for the table that holds each `T`. It reaches more of a document, and every table type needs its own callback.

If this is skipped, the stage takes option 1.

Each new error code gets a row in `docs/security/json.md`, citing the `tests/link/json_ref` case that reaches it and fails when its guard is removed.

## OpenAPI JSON S5 — A typed map that keeps x- extensions

An OpenAPI `Paths` object maps each path to a `PathItem`, and may also hold `x-` keys of any JSON value. `Responses` and `Callback` have the same shape. Today `rest` keeps unknown keys only as `Map<string, JsonRaw>` (NL2873, `jsonRestMisuse` in `src/features/json/typed.ts`, :875 at 2409abc81). The NL2494 message lists the options it knows (`checkJsonOptions` in `src/features/json/typed.ts`, :1900-1903; `src/diagnostics/codes.ts` :1440) and is pinned in `tests/wordings/nl2494_json_options_unknown.err`, `tests/cases/json_reject_options_unknown.err` and `docs/reference/diagnostics/nl2xxx.md`. A new option moves all three.

What a kept map costs today: the `rest` field must be a non-null `Map<string, JsonRaw>` (a `Map<string, JsonRaw> | null` rest field is refused by NL2873 on the 0.73.0 seed), so every instance of a class with `rest` builds an empty map in its constructor, whether the document has an unknown key or not. On the seed an empty `new Map<string, string>()` is one 56-byte object plus five more `nish_alloc_struct` calls in its constructor. Each kept entry is then a `JsonRaw`, an object and its byte array. The model in s7 gives `rest` (or s5's form) to every class OpenAPI lets carry `x-` keys, which is nearly all of them, so a document with thousands of schemas pays these allocations thousands of times even when it has no extension.

### Decision needed — typed entries beside x- keys

How does a class say "these keys are typed entries, and `x-` keys are kept raw"? For example, `paths: { "/pets": {...}, "x-internal": true }`.

1. **Typed `rest` plus an `extensions` option, both fields `Map<…> | null` and made only when the decode meets the first key that goes into them (Recommended).** `rest` may name a `Map<string, V>` of any accepted map value type. A new `extensions: "field"` option sends keys that start with `x-` to a `Map<string, JsonRaw> | null` field, and is refused beside a `Map<string, JsonRaw>` rest, where it would be a second way to keep the same keys. A class with no unknown key allocates no map. This matches the OpenAPI rule with two small options, and lifting NL2873 for `| null` rest fields is part of the stage.
2. The same two options with non-null map fields, as `rest` is today. Smaller change, and every instance of every class that uses them pays one or two empty maps.
3. A prefix-routing option, `{ route: [{ prefix: "x-", into: "ext" }] }`, a general key-to-field router. It is more general, and more surface to check and document.
4. Keep it raw. Document only the `JsonRaw.text()` re-decode recipe, whose `text()` allocates a string per entry and whose re-decode reads each entry twice. Entries stay untyped until the caller decodes them.

If this is skipped, the stage takes option 1.

Typed `rest` entries and kept `x-` keys count against the decode's one `maxMapKeys` budget, as every other map does.

## OpenAPI JSON S6 — Omit absent optional fields on encode

The encoder writes every field. Take an `Operation` decoded without `summary`. Re-encoded, it gains `"summary": null` if the field is `string | null`, or the field's initializer otherwise. So decode then encode does not keep the document's keys. WP62 §13 lists this omit as not planned; s1 points that entry here.

Decode and encode do not share a depth limit: a decode accepts nesting up to `JsonLimits.maxDepth` (128 by default), and the writer refuses past `JSON_WRITER_MAX_DEPTH` (64, `std/json.ts`) with `JSON_WRITE_TOO_DEEP` (-4). A document nested between 65 and 128 levels decodes and then does not re-encode. The stage states this in the encode rule and pins it in its test; raising either limit stays out of scope.

### Decision needed — when the encoder leaves a key out

1. **Leave out what decode did not see, in a class with `presence` (Recommended).** A field that the presence record marks absent is not written. A class without `presence` encodes exactly as today, so no existing output changes, and the record is the flag decode already writes, so encoding allocates nothing new. This also answers WP62 §10 question 3: a `writeOnly` field can be left absent.
2. Leave out every null optional field, per class (`omitNull: true`). No presence record is needed, but a key the input gave as `null` is lost on re-encode.
3. An encoder flag (`JsonWriter.omitNull`). The choice is made per call instead of per class, and it loses the same keys as option 2.

If this is skipped, the stage takes option 1.

## OpenAPI JSON S7 — A reference OpenAPI model and a corpus of real documents

The model covers OpenAPI 3.0 and 3.1:

> `OpenApi`, `Info`, `Server`, `Paths`, `PathItem`, `Operation`, `Parameter`, `RequestBody`, `MediaType`, `Responses`, `Response`, `Callback`, `Components`, `Schema`, `SecurityScheme`, `SecurityRequirement`, `Tag`, `ExternalDocs`, `Link`, `Header`, `Example`, `Encoding`.

It uses:

- `rename` for `$ref`, `in`, `default`, `enum`, `const`, `not`, `if`, `else` and other reserved-word keys;
- `ref: true` for every `X | Reference` position;
- unwrapped unions for `type: string | string[]`, `Schema | boolean` and `exclusiveMinimum: boolean | number`;
- `JsonRaw` for `example`, `default`, `const`, `enum` and `Link.parameters`;
- s2 for `security`, s3's one-variant unions for nullable booleans and enums, s4 for deep refs, s5 for `Paths`, `Responses` and `Callback`, and s6 for re-encoding.

### Decision needed — where the model lives

Would a user write `import { OpenApi } from "nish/openapi"`?

1. **A test model first: the classes live in the `tests/link/openapi_corpus` program (Recommended).** They carry no public API promise and can change while WP62 lands.
2. A `std/openapi.ts` module, a public API. It needs a doc comment on every declaration, a `docs/reference/` page, a `docs/security/` record and its guide page.

If this is skipped, the stage takes option 1.

The corpus is three permissively licensed documents: a 3.0 Petstore, a 3.1 Petstore and one large real API. Each carries its upstream notice in `THIRD_PARTY_NOTICES.md` (`.claude/licensing.md`).

The model is written in two halves, each done when its Petstore decodes in strict mode: the document, paths and operations first, then components and schemas.

A large document exceeds the default `maxMapKeys` of 4,096, which counts keys across all maps in one decode. The program sets the limit it needs, and the guide section says so.

`tests/link/openapi_corpus` decodes each document, resolves every `$ref` through the model and re-encodes it. Its `expected.out` has one line per document saying the key sets match, and the document's deepest nesting, which must stay under the writer's 64 levels (`JSON_WRITER_MAX_DEPTH`) for the re-encode to succeed. A corpus document that nests deeper is replaced, not worked around. `node tests/run.js openapi` selects it because the link-program filter matches by name.

## OpenAPI JSON S8 — Coerce through unwrap, JsonRaw, ref and rest

WP61 §5.1 was written before these four options. S2 (#1896) merged in PR #3510. Reading its code on `main` (`jsonCoerceRefusal` and the coerce-default check in `src/features/json/typed.ts`), it already reads `JsonRaw` and `JsonNumber` whole and lets a union into a coerce class only as a `| null` field; whether a coerce class may take `rest` or `ref: true` was not checked, because the 0.73.0 seed has no `coerce` option and no `main` compiler was built for this review. The stage starts by compiling one coerce class per option on `main`, then builds whichever of these rules S2 did not, and writes them into §5.1:

- **Unwrapped union:** allowed in a coerce class only as `U | null`. A JSON kind that no variant takes gives `null`. A non-null unwrapped union has no default and stays refused, as the tagged rule already says.
- **`JsonRaw`:** never fails on type. A syntax or depth error still stops the decode. Its default is `null`.
- **`ref: true`:** the ref field is `string | null` and the `$ref` key is declared, so nothing new is needed.
- **`rest`:** keeps unknown keys even in a coerce class, an exception to "unknown keys are dropped". Kept keys count against `maxMapKeys`. A typed `rest` from s5 coerces its values like a map value.
- **`presence`:** a key whose value was replaced by the default reads as present.
- **Nested maps:** transitivity covers a class reached through `Map<string, Map<…>>`.

If WP61's run lands these itself, this stage shrinks to the tests that pin them.

## OpenAPI JSON S9 — Coerce an OpenAPI document

Each model class takes `coerce: true`. Every union field becomes `U | null`, as §5.1 requires; where a field must stay strict, the model keeps that class strict and the stage records why. Damaged copies of the corpus documents (a number given as a string, a bad enum value) decode to OK. The repairs WP61's log reports are checked against expected repairs in `tests/link/openapi_coerce`.

## Out of scope

- Generating classes from a schema (WP62) and validating against the meta-schemas (WP69).
- Editing WP61's or WP62's note, plan file or stages while their build runs own them.
- External `$ref` (another file or a URL).
- Untagged unions of two object alternatives, interfaces and generic classes as targets, and `Set` fields.
- Raising the default `maxDepth`, `maxMapKeys` or `JSON_WRITER_MAX_DEPTH`; the model states what it needs.
- A client or server generator.

## Tests

- **s2:** positive `tests/cases/` for `Map<string, string[]>[]`, `i32[][]` and `Level[][]`, with golden `.ll`, native round trips and differential goldens; a negative past the depth limit.
- **s3 to s6:** `tests/link` cases beside [`tests/link/json_rest`](../../tests/link/json_rest) and [`tests/link/json_ref`](../../tests/link/json_ref), with an `expected.ir` where the emitter changes, and a negative with an `expected.err` for each new diagnostic code.
- **s7 and s9:** `tests/link/openapi_corpus` and `tests/link/openapi_coerce`.
- **s8:** one coerce case per option, plus the non-null unwrapped-union negative.

## Verification

Each stage runs the commands in its `verification` line. Each also meets the definition of done in `CLAUDE.md`:

- `npm run lint:dead` and `node docs/check-links.mjs`;
- `node tests/nish-cmp.js --no-sidecars` on the programs it moves;
- `NISH=build/nish bash docs/cookbook/regen.sh --check`;
- `node tests/self/goldens.js --update`, then read the diff;
- `node scripts/gen-reference.mjs --check` for any `std/` change;
- `node examples/break-web/build.mjs --check` for any `std/` change.
