---
name: WP105 — the missing array and string methods, with Node's exact answers
priority: 350
overview: Ported TypeScript reaches for reduce, find, includes, concat, flatMap and toUpperCase, and Nish refuses each one (docs/LANGUAGE.md near line 14789). Add them as nish/array templates and string builtins that give Node's answer for every input, including the NaN, empty-array and Unicode corners. Forms with no exact native answer stay refused by name, so no compiling program's IR moves and no new panic site appears.
issue: 3152
stages:
  - id: s1-callbacks
    title: WP105 S1 — reduce, reduceRight, find, findLast and findLastIndex
    goal: The fold and search callback methods compile with direct calls, as map and filter do, with the one Node form that would throw refused
    verification: The new tests/cases goldens (.ll, llvm-as, native round trip) and their rejects pass and run against Node through tests/differential; every command under Verification passes; nish-cmp shows no IR change for a compiling corpus program, and each corpus program that now compiles has a file exit DECLARED entry
    issue: 3153
    todos:
      - id: s1-templates
        content: Add reduce, reduceRight, findLast and findLastIndex templates, each with its Indexed variant, to std/array.ts and register them in src/checker/std-modules.ts (isArrayMethod, arrayMethodTemplate) and ARRAY_METHODS in src/checker/arrays.ts — see S1 Callbacks
        status: pending
      - id: s1-arity
        content: Teach checkCallbackMethod in src/checker/arrays.ts the two-argument fold (callback plus init) and the three-parameter Indexed fold callback, and check arrayMethodTemplateCount and arrayMethodOfLocal in src/checker/std-modules.ts against every new template name — see S1 Callbacks
        status: pending
      - id: s1-name-lists
        content: Add the new names to every per-method list (mentionsArrayMethod in src/checker/checker.ts, lendSafeMethod in src/features/module-storage/storage.ts, src/features/fnrefs/places.ts, src/emit-ts/records.ts) with a case per list that fails when the name is missing — see Name lists
        status: pending
      - id: s1-reduce-noinit
        content: Refuse reduce and reduceRight with no initial value under a new code, since Node throws on an empty array, with a tests/cases reject and a tests/link negative with expected.err — see S1 Callbacks
        status: pending
      - id: s1-find
        content: Add find and findLast answering a maybe through the WP32 Map.get path (a checkMapGet-style checker entry, resolveMaybeAnnotation, the emitter), refused everywhere a maybe is, and retire NL2697 with tests/cases/reject_arr_find and its docs — see S1 find
        status: pending
      - id: s1-docs
        content: Update docs/LANGUAGE.md (the no-other-methods list, the arrow-callback list, the There-is-no-find paragraphs), runtime/nish.d.ts with doc comments, docs/guide/language/arrays-and-strings.md, docs/AI.md and the pinned supported-method lists — see Docs per stage
        status: pending
  - id: s2-shape
    title: WP105 S2 — includes, concat, flat and flatMap
    goal: Membership and the array-building methods give Node's answer for every element type, with the forms whose Node reading depends on run-time shape refused
    verification: The new cases pass, including the NaN, signed-zero and nested-array cases checked against Node; every command under Verification passes
    issue: 3154
    todos:
      - id: s2-includes
        content: Add includes on arrays with SameValueZero (oeq, or both operands NaN) beside emitArrayIndexOf in src/codegen/arrays.ts, leaving indexOf's fcmp oeq alone, and includes on strings beside indexOf in src/checker/members.ts and src/codegen/strings.ts — see S2 Shape
        status: pending
      - id: s2-concat
        content: Add concat taking arrays of the receiver's type and, only where the element type is not an array, single elements, refusing an element argument of an array-of-arrays (Node spreads it) under a new code — see S2 Shape
        status: pending
      - id: s2-flat
        content: Add flat at depth one on a T[][] and flatMap with a callback answering U[] as nish/array templates, refusing a depth argument other than the literal 1 — see S2 Shape
        status: pending
      - id: s2-docs
        content: Update the same docs as S1 for the S2 methods, the name lists, the stale includes comment in src/checker/checker.ts, and each new code's reference page — see Docs per stage
        status: pending
  - id: s3-case
    title: WP105 S3 — Unicode toUpperCase and toLowerCase
    goal: toUpperCase and toLowerCase give Node's answer for every string, full special casing and the final-sigma rule included, from a table only programs that call them link
    verification: An exhaustive check over every scalar value, and over the final-sigma and special-casing contexts, matches Node under CI's pinned version; the table's size is measured and pinned; every command under Verification passes
    issue: 3155
    todos:
      - id: s3-generator
        content: Write scripts/gen-case-tables.mjs on the model of scripts/gen-regex-unicode.mjs (sha256-pinned UCD files in build/ucd), reading UnicodeData.txt, SpecialCasing.txt and DerivedCoreProperties.txt at the Unicode version of CI's pinned Node — see S3 Case mapping
        status: pending
      - id: s3-dispatch
        content: Add the string-method dispatch that calls a std function (STRING_METHODS in src/checker/members.ts has none, and checkAsTemplateCall is array-only), with its emit and link wiring — see S3 Case mapping
        status: pending
      - id: s3-std
        content: Add toUpperCase and toLowerCase over UTF-8 in a new std module, with no locale argument (toLocaleUpperCase stays refused) — see S3 Case mapping
        status: pending
      - id: s3-exhaustive
        content: Add a tests/run.js check that compares every scalar value and the sigma contexts with Node, and a mutant that drops the final-sigma rule and must fail it — see S3 Case mapping
        status: pending
      - id: s3-size
        content: Measure the table's linked size, and pin a ceiling so a program that never calls the methods links none of it — see S3 Case mapping
        status: pending
      - id: s3-notice
        content: Record the Unicode data licence in THIRD_PARTY_NOTICES.md and update std/text.ts's ASCII-only doc comment, docs/guide/using-nish/standard-library.md and the new module's guide entry — see S3 Case mapping
        status: pending
---

## Context

- Array methods today: `push, pop, indexOf, join, set, fill, sort, map, filter, some, every, findIndex, forEach, slice` (`ARRAY_METHODS`, [`src/checker/arrays.ts`](../../src/checker/arrays.ts)). String methods: `charCodeAt, substring, slice, indexOf, startsWith, endsWith` (`STRING_METHODS`, [`src/checker/members.ts`](../../src/checker/members.ts)).
- Anything else is "Unknown method", documented as "There are no other array or string methods (`shift`, `find`, `reduce`, `toUpperCase`, …)" in [`docs/LANGUAGE.md`](../../docs/LANGUAGE.md) near line 14789. `find` has its own refusal, NL2697 ([`src/checker/arrays.ts`](../../src/checker/arrays.ts) near line 701).
- The callback methods are templates in `nish/array` ([`std/array.ts`](../../std/array.ts), registered in [`src/checker/std-modules.ts`](../../src/checker/std-modules.ts)). Each arrow is lifted per call site (`liftArrowArgument`, [`src/checker/generics.ts`](../../src/checker/generics.ts)), so every call is direct.
- `std/text.ts` has only ASCII `asciiUpper` and `asciiLower`. Its doc comment says JavaScript's table "is more than this runtime has room for". Strings are UTF-8.

## Approach

- **Exact or refused.** Each method gives Node's answer for every input it accepts. Where the answer depends on something Nish cannot see statically, or where Node would throw, the form is refused with a code that names the rewrite. No accepted form adds a panic site.
- **Templates where they fit.** The fold and building methods are Nish code in `std/array.ts`, so they reuse the lifting, inlining and bounds proofs that `map` and `filter` already get. `includes` needs emit work, because its float compare differs from `indexOf`'s. `find` cannot be a template, because a maybe never crosses a call ([`src/checker/members.ts`](../../src/checker/members.ts), `checkMapGet`).
- **Nothing moves for a compiling program.** The methods are new names. A program that never calls them links none of their code, which nish-cmp and `bench/instructions.json` confirm. A corpus program that was refused and now compiles gets a `file: "exit"` `DECLARED` entry in [`tests/nish-cmp.js`](../../tests/nish-cmp.js), and `docs/wp*.md`, `docs/MASTER_PLAN.md` and `tests/**` comments are grepped for the old "no reduce" or "no find" wording.
- **Order with WP106.** WP106 (let capture) points at `reduce` as the rewrite for a captured sum, so this plan's S1 lands first.

## S1 Callbacks

| Method | Answer | Notes |
| --- | --- | --- |
| `reduce(f, init)`, `reduceRight(f, init)` | the fold, with the accumulator typed by `init` | `(acc, x, i) => …` has an Indexed variant, as `map` does |
| `reduce(f)` with no init | refused, new code | Node throws a TypeError on `[]`. The message says to pass the initial value. |
| `findLastIndex(f)` | the index or -1 | mirrors `findIndex` |

`checkCallbackMethod` ([`src/checker/arrays.ts`](../../src/checker/arrays.ts) near line 591) takes exactly one argument, refuses a callback of more than two parameters, and picks the Indexed template by `arity === 2`. The fold takes two arguments, and its callback takes `(acc, x)` or `(acc, x, i)`, so the arity check and the pick rule both change for `reduce` and `reduceRight` only. `arrayMethodTemplateCount` returns a fixed 2, and `arrayMethodOfLocal` strips `Indexed` to get the method name. Each new template name is checked against both.

## S1 find

`find(f)` and `findLast(f)` answer `T | undefined`. NL2697 refuses them today, because Nish has no `undefined`, so a test of the answer would pass `tsc` and mean something else under Node. WP32 has since given `Map.get` a maybe that holds only where it is bound to a `const`, defaulted with `??` or tested against `undefined` ([`src/checker/types.ts`](../../src/checker/types.ts) near line 163, LANGUAGE.md near line 762). `find` gets the same rule by the same path:

- A checker entry like `checkMapGet` that records a call of a `findIndex`-shaped template and returns `ctx.table.maybeOf(T)`.
- `resolveMaybeAnnotation` ([`src/checker/expressions.ts`](../../src/checker/expressions.ts) near line 3949) admits `T | undefined` on a `const` bound to `find` or `findLast`.
- The emitter reads the element only on the found branch, as `src/features/collections/emit.ts` does for `valueAt`.
- Every use a maybe refuses today (`r !== null`, passing it to a call, storing it) is refused for `find` too, each with a case.

Retiring NL2697 removes its text in [`src/diagnostics/codes.ts`](../../src/diagnostics/codes.ts), its row in `docs/reference/diagnostics/`, [`tests/cases/reject_arr_find.ts`](../../tests/cases/reject_arr_find.ts) and `.err` (replaced by rejects of the maybe misuses), and the "There is no find" paragraphs in `docs/LANGUAGE.md` (near lines 14321 and 14581), `docs/guide/language/arrays-and-strings.md` (near line 142) and `docs/AI.md` (near line 200).

### Decision needed

NL2697 was a recorded choice to refuse `find` and point at `findIndex`.

- **(a) Add `find` through the maybe path (recommended).** The reason for the refusal was no `undefined`, and WP32's maybe now gives exactly the narrowing Node's answer needs. Ported code keeps its `find`.
- **(b) Keep `find` refused.** `s1-find` is cancelled, NL2697 stays, and `findLast` is refused under it too. `findIndex` and `findLastIndex` cover the search.

The draft takes (a).

## Name lists

Per-method name lists that a new method would silently miss:

| List | File | Effect of a missing name |
| --- | --- | --- |
| `mentionsArrayMethod` | [`src/checker/checker.ts`](../../src/checker/checker.ts) near line 4469 | a text scan that skips `importArrayMethods`, so a program whose only callback method is `reduce` fails |
| `lendSafeMethod` | [`src/features/module-storage/storage.ts`](../../src/features/module-storage/storage.ts) near line 832 | it lists `find` and `includes` already; the others are not lend-safe |
| fn-ref places | [`src/features/fnrefs/places.ts`](../../src/features/fnrefs/places.ts) near lines 393-425 | names `find`, `findLast` and `includes`; the others' function-reference arguments are unplaced |
| emit-ts | [`src/emit-ts/records.ts`](../../src/emit-ts/records.ts) near line 320 | handles `slice`, `map` and `filter`; per CLAUDE.md an untyped walk calls `walk.missType()` for anything it does not know |

Each list gets a case that fails when the new name is removed from it. Also stale after S2: the comment near [`src/checker/checker.ts`](../../src/checker/checker.ts) line 3143 that says the language refuses an array's `includes`. Missed but not unsafe: [`src/analysis/bounds.ts`](../../src/analysis/bounds.ts) near line 3527 proves NUL-freedom from `s.indexOf("\0")`; string `includes("\0")` gets the same fact or the PR says why not.

## S2 Shape

- **`includes`** on arrays uses SameValueZero: two floats are equal when `fcmp oeq` holds, or when both are NaN (`fcmp uno a, a` and `fcmp uno b, b`). `fcmp ueq` is wrong, since it is true when either side is NaN. `-0` finds `+0` through `oeq`. `indexOf` keeps `fcmp oeq`, which matches Node's `indexOf`. Strings and integers reuse `emitElementEquals`. String `includes(sub)` mirrors `indexOf(sub) >= 0` with the same `fromIndex` rule. Cases: `[1].includes(NaN)` is false, `[NaN].includes(NaN)` is true, `[-0].includes(0)` is true.
- **`concat`**: Node spreads an argument that is an array and appends anything else. For a `T[]` whose `T` is not an array, accept `T[]` and `T` arguments. For a `T[][]`, an argument of type `T[]` would be spread by Node rather than appended, so it is refused (new code). The message says to wrap it as `[x]`.
- **`flat()`** and **`flat(1)`** on a `T[][]`. Any other depth is refused (new code). **`flatMap(f)`** takes a callback that answers a `U[]`. Node also flattens a non-array return, so a callback whose result is not an array is refused.
- Every new code gets a `tests/cases/reject_*` and a `tests/link` negative with `expected.err`, and `node scripts/gen-diagnostic-codes.mjs --check` passes.

## S3 Case mapping

- **Data.** `scripts/gen-case-tables.mjs` follows [`scripts/gen-regex-unicode.mjs`](../../scripts/gen-regex-unicode.mjs): it fetches the UCD files into `build/ucd`, checks their sha256 pins, and writes a compact range table as a Nish source file under `std/`. It reads `UnicodeData.txt` and `SpecialCasing.txt` for the mappings, and `DerivedCoreProperties.txt` for the Cased and Case_Ignorable properties that Final_Sigma needs. The version is the `process.versions.unicode` of the Node that `.github/workflows/ci.yml` pins, recorded in the generated file. Like its model it runs by hand, not in `npm run lint`, since it fetches; the exhaustive check below is the gate.
- **Dispatch.** `STRING_METHODS` has no path to a std function, and `checkAsTemplateCall` is array-only. S3 adds one: the checker records the call as a call of the std function, and the emitter and linker pull that module in only for a program that calls it.
- **Semantics** are `String.prototype.toUpperCase` and `toLowerCase`: full mappings from SpecialCasing (`ß` to `SS`, `ŉ`, the Greek iota-subscript forms) and the Final_Sigma context for `Σ`. There is no locale, so `toLocaleUpperCase` stays refused. Invalid UTF-8 cannot be in a Nish string. The ASCII fast path stays a byte loop.
- **Proof.** A `tests/run.js` check runs a Nish program over every scalar value, and over sigma before and after cased, case-ignorable and other letters, and diffs the output against Node. A mutant entry drops Final_Sigma and must fail the check.
- **Cost.** The table is linked only by a program that calls a case method. Measure its `.text`/`.rodata` at `-O2` and `-Oz` and pin a ceiling in `tests/run.js`. Record the size in the PR.
- **Licence.** Unicode License v3 goes in `THIRD_PARTY_NOTICES.md` (`.claude/licensing.md`).
- **Docs.** `std/text.ts` says it is ASCII-only (lines 20-28); its doc comment points at the new methods. The new module gets its guide entry in `docs/guide/using-nish/standard-library.md` and a reference page.

## Docs per stage

Each stage updates the same documents in the same PR:

- [`docs/LANGUAGE.md`](../../docs/LANGUAGE.md): the no-other-methods list, the arrow-callback list, and `includes` beside `indexOf`.
- [`runtime/nish.d.ts`](../../runtime/nish.d.ts), with a doc comment, `@param` and `@returns` for each method.
- [`docs/guide/language/arrays-and-strings.md`](../../docs/guide/language/arrays-and-strings.md) and [`docs/AI.md`](../../docs/AI.md). `docs/AI.md` near lines 56 and 199 uses `reduce` as its example of an unknown method; pick another.
- The pinned "supported:" lists in [`tests/cases/reject_arr_method_unknown.err`](../../tests/cases/reject_arr_method_unknown.err) and [`tests/cases/reject_str_method_unknown.err`](../../tests/cases/reject_str_method_unknown.err), and the same message grepped across the repo.
- The reference pages, regenerated with `node scripts/gen-reference.mjs`.

A `std/` edit that moves lines also regenerates the pinned `std/<file>.ts:LINE` sites (CLAUDE.md).

## Out of scope

- `shift`, `unshift` and `splice`, which are O(n) on Nish arrays.
- `localeCompare`, `Intl`, `normalize` and `toLocale*Case`.
- `flat` at a depth other than one.
- Regex lookbehind and backreferences.

## Tests

Mirror `tests/cases/arr_map`, `arr_filter`, `arr_map_template` and `reject_arr_method_unknown`. Each positive case gets `.ts`, `.ll` and `.out` and is registered with `node tests/differential/goldens.js --update`, so it runs against Node. Show the LLVM IR of each new snippet in the PR body.

## Verification

Regenerate first, then check:

```bash
node tests/self/goldens.js --update
node tests/differential/goldens.js --update
node scripts/gen-reference.mjs
```

```bash
node tests/run.js arr_
node tests/run.js str_
node tests/run.js find
node tests/run.js reduce
node tests/run.js performance
WASI_SYSROOT=/usr node tests/run.js wasi
npm run check
npm run lint
npm run lint:dead
node docs/check-links.mjs
node scripts/gen-reference.mjs --check
node scripts/gen-diagnostic-codes.mjs --check
node examples/break-web/build.mjs --check
NISH=build/nish bash docs/cookbook/regen.sh --check
node bench/run.mjs --instructions --check
node tests/nish-cmp.js
node tests/nish-cmp.js --no-sidecars
```

`tests/run.js` takes a substring of a case or check name, so `arr_` and `str_` select the array and string cases. nish-cmp reads the seed from `$NISH_BOOTSTRAP`, which the session-start hook sets.
