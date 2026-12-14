---
name: WP105 — the missing array and string methods, with Node's exact answers
priority: 350
overview: Ported TypeScript reaches for reduce, find, includes, concat, flatMap and toUpperCase, and Nish refuses each one (docs/LANGUAGE.md near line 14789). Add them as nish/array templates and string builtins that give Node's answer for every input, including the NaN, empty-array and Unicode corners. Forms with no exact native answer stay refused by name, so no existing program's IR moves and no new panic site appears.
stages:
  - id: s1-callbacks
    title: WP105 S1 — reduce, reduceRight, find, findLast and findLastIndex
    goal: The five callback methods compile as nish/array templates with direct calls, as map and filter do, with the one Node form that would throw refused
    verification: The new tests/cases goldens (.ll, llvm-as, native round trip) and their rejects pass; node tests/differential runs them against Node; node tests/run.js for the arrays sections, node tests/run.js performance, WASI_SYSROOT=/usr node tests/run.js wasi, npm run check, npm run lint, npm run lint:dead, node docs/check-links.mjs, node scripts/gen-reference.mjs --check, node examples/break-web/build.mjs --check and node bench/run.mjs --instructions --check pass; nish-cmp reports no corpus IR change
    todos:
      - id: s1-templates
        content: Add reduce, reduceRight, findLast and findLastIndex templates, each with its Indexed variant, to std/array.ts, and register them in src/std-modules.ts (isArrayMethod, arrayMethodTemplate) and ARRAY_METHODS in src/arrays.ts — see S1 Callbacks
        status: pending
      - id: s1-find
        content: Add find and findLast answering the element or undefined under the narrowing rule a const bound to Map.get has (WP32), and check the existing find branch near src/arrays.ts:701 is not an array method first — see S1 Callbacks
        status: pending
      - id: s1-reduce-noinit
        content: Refuse reduce and reduceRight with no initial value under a new code, since Node throws on an empty array, with a tests/cases reject and a tests/link negative with expected.err — see S1 Callbacks
        status: pending
      - id: s1-docs
        content: Update docs/LANGUAGE.md (the no-other-methods list and the arrow-callback list), runtime/nish.d.ts with doc comments, docs/guide/language/arrays-and-strings.md and docs/AI.md — see Docs per stage
        status: pending
  - id: s2-shape
    title: WP105 S2 — includes, concat, flat and flatMap
    goal: Membership and the array-building methods give Node's answer for every element type, with the forms whose Node reading depends on run-time shape refused
    verification: The new cases pass, including the NaN, signed-zero and nested-array cases checked against Node; the S1 command list passes again
    todos:
      - id: s2-includes
        content: Add includes on arrays with SameValueZero (NaN finds NaN, +0 equals -0) beside emitArrayIndexOf in src/emit-arrays.ts, leaving indexOf's fcmp oeq alone, and includes on strings beside indexOf in src/members.ts and src/emit-strings.ts — see S2 Shape
        status: pending
      - id: s2-concat
        content: Add concat taking arrays of the receiver's type and, only where the element type is not an array, single elements, refusing an element argument of an array-of-arrays (Node spreads it) under a new code — see S2 Shape
        status: pending
      - id: s2-flat
        content: Add flat at depth one on a T[][] and flatMap with a callback answering U[] as nish/array templates, refusing a depth argument other than the literal 1 — see S2 Shape
        status: pending
      - id: s2-docs
        content: Update the same docs as S1 for the S2 methods, and each new code's reference page — see Docs per stage
        status: pending
  - id: s3-case
    title: WP105 S3 — Unicode toUpperCase and toLowerCase
    goal: toUpperCase and toLowerCase give Node's answer for every string, full special casing and the final-sigma rule included, from a table only programs that call them link
    verification: An exhaustive check over every scalar value, and over the final-sigma and special-casing contexts, matches Node under CI's pinned version; the table's size is measured and pinned; the S1 command list passes again
    todos:
      - id: s3-generator
        content: Write scripts/gen-case-tables.mjs, which builds the case tables from UnicodeData.txt and SpecialCasing.txt at the Unicode version of the ICU in the Node that ci.yml pins, records the version, and has a --check mode — see S3 Case mapping
        status: pending
      - id: s3-std
        content: Add toUpperCase and toLowerCase over UTF-8 in std/text.ts, or a new std module the string methods dispatch to, with no locale argument (toLocaleUpperCase stays refused) — see S3 Case mapping
        status: pending
      - id: s3-exhaustive
        content: Add a tests/run.js check that compares every scalar value and the sigma contexts with Node, and a mutant that drops the final-sigma rule and must fail it — see S3 Case mapping
        status: pending
      - id: s3-size
        content: Measure the table's linked size, and pin a ceiling so a program that never calls the methods links none of it — see S3 Case mapping
        status: pending
      - id: s3-notice
        content: Record the Unicode data licence in THIRD_PARTY_NOTICES.md and update the asciiUpper doc comment in std/text.ts that says the table does not fit — see S3 Case mapping
        status: pending
---

## Context

- Array methods today: `push, pop, indexOf, join, set, fill, sort, map, filter, some, every, findIndex, forEach, slice` (`ARRAY_METHODS`, [`src/arrays.ts`](../../src/arrays.ts)). String methods: `charCodeAt, substring, slice, indexOf, startsWith, endsWith` (`STRING_METHODS`, [`src/members.ts`](../../src/members.ts)).
- Anything else is "Unknown method", documented as "There are no other array or string methods (`shift`, `find`, `reduce`, `toUpperCase`, …)" in [`docs/LANGUAGE.md`](../../docs/LANGUAGE.md) near line 14789.
- The callback methods are templates in `nish/array` ([`std/array.ts`](../../std/array.ts), registered in [`src/std-modules.ts`](../../src/std-modules.ts)). Each arrow is lifted per call site (`liftArrowArgument`, [`src/generics.ts`](../../src/generics.ts)), so every call is direct.
- `std/text.ts` has only ASCII `asciiUpper` and `asciiLower`. Its doc comment says JavaScript's table "is more than this runtime has room for". Strings are UTF-8.

## Approach

- **Exact or refused.** Each method gives Node's answer for every input it accepts. Where the answer depends on something Nish cannot see statically, or where Node would throw, the form is refused with a code that names the rewrite. No accepted form adds a panic site.
- **Templates, not new emit.** The callback and building methods are Nish code in `std/array.ts`, so they reuse the lifting, inlining and bounds proofs that `map` and `filter` already get. Only `includes` needs emit work, because its float compare differs from `indexOf`'s.
- **Nothing moves for existing programs.** The methods are new names. A program that never calls them links none of their code, which nish-cmp and `bench/instructions.json` confirm.

## S1 Callbacks

| Method | Answer | Notes |
| --- | --- | --- |
| `reduce(f, init)`, `reduceRight(f, init)` | the fold, with the accumulator typed by `init` | `(acc, x, i) => …` has an Indexed variant, as `map` does |
| `reduce(f)` with no init | refused, new code | Node throws a TypeError on `[]`. The message says to pass the initial value. |
| `find(f)`, `findLast(f)` | the element or `undefined` | narrowed as a `const` bound to `Map.get` is (LANGUAGE.md near 763) |
| `findLastIndex(f)` | the index or -1 | mirrors `findIndex` |

## S2 Shape

- **`includes`** on arrays uses SameValueZero. Floats compare with `fcmp ueq`, or `oeq` plus a self-unordered test, so NaN finds NaN and `-0` finds `+0`. `indexOf` keeps `fcmp oeq`, which matches Node's `indexOf`. Strings and integers reuse `emitElementEquals`. String `includes(sub)` mirrors `indexOf(sub) >= 0` with the same `fromIndex` rule.
- **`concat`**: Node spreads an argument that is an array and appends anything else. For a `T[]` whose `T` is not an array, accept `T[]` and `T` arguments. For a `T[][]`, an argument of type `T[]` would be spread by Node rather than appended, so it is refused (new code). The message says to wrap it as `[x]`.
- **`flat()`** and **`flat(1)`** on a `T[][]`. Any other depth is refused (new code). **`flatMap(f)`** takes a callback that answers a `U[]`. Node also flattens a non-array return, so a callback whose result is not an array is refused.
- Every new code gets a `tests/cases/reject_*` and a `tests/link` negative with `expected.err`.

## S3 Case mapping

- **Data.** `scripts/gen-case-tables.mjs` reads the UCD files of the Unicode version that the pinned Node's ICU reports (`process.versions.unicode`). It writes a compact range table as a Nish source file under `std/`. Its `--check` runs in `npm run lint`.
- **Semantics** are `String.prototype.toUpperCase` and `toLowerCase`: full mappings from SpecialCasing (`ß` to `SS`, `ŉ`, the Greek iota-subscript forms) and the Final_Sigma context for `Σ`. There is no locale, so `toLocaleUpperCase` stays refused. Invalid UTF-8 cannot be in a Nish string. The ASCII fast path stays a byte loop.
- **Proof.** A `tests/run.js` check runs a Nish program over every scalar value, and over sigma before and after cased, case-ignorable and other letters, and diffs the output against Node. A mutant entry drops Final_Sigma and must fail the check.
- **Cost.** The table is linked only by a program that calls a case method. Measure its `.text`/`.rodata` at `-O2` and `-Oz` and pin a ceiling in `tests/run.js`. Record the size in the PR.
- **Licence.** Unicode License v3 goes in `THIRD_PARTY_NOTICES.md` (`.claude/licensing.md`).

## Docs per stage

Each stage updates the same documents in the same PR:

- [`docs/LANGUAGE.md`](../../docs/LANGUAGE.md): the no-other-methods list, the arrow-callback list, and `includes` beside `indexOf`.
- [`runtime/nish.d.ts`](../../runtime/nish.d.ts), with a doc comment, `@param` and `@returns` for each method (`node scripts/gen-reference.mjs --check`).
- [`docs/guide/language/arrays-and-strings.md`](../../docs/guide/language/arrays-and-strings.md) and [`docs/AI.md`](../../docs/AI.md).
- The reference pages, regenerated.

A `std/` edit that moves lines also regenerates the pinned `std/<file>.ts:LINE` sites (CLAUDE.md).

## Out of scope

- `shift`, `unshift` and `splice`, which are O(n) on Nish arrays.
- `localeCompare`, `Intl`, `normalize` and `toLocale*Case`.
- `flat` at a depth other than one.
- Regex lookbehind and backreferences.

## Tests

Mirror `tests/cases/arr_map`, `arr_filter`, `arr_map_template` and `reject_arr_method_unknown`. Each positive case gets `.ts`, `.ll` and `.out` and is registered with `node tests/differential/goldens.js --update`, so it runs against Node. Show the LLVM IR of each new snippet in the PR body.

## Verification

```bash
node tests/run.js <arrays and strings sections>
node tests/run.js performance
WASI_SYSROOT=/usr node tests/run.js wasi
npm run check
npm run lint
npm run lint:dead
node docs/check-links.mjs
node scripts/gen-reference.mjs --check
node examples/break-web/build.mjs --check
node bench/run.mjs --instructions --check
node tests/self/goldens.js --update
```

Also run nish-cmp.
