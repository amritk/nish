---
name: WP105 — the missing array and string methods, with Node's exact answers
priority: 350
overview: Ported TypeScript reaches for reduce, find, includes and toUpperCase, and Nish refuses each one (docs/LANGUAGE.md near line 15080). Add those four and toLowerCase, giving Node's answer for every input, including the NaN, empty-array and Unicode corners. Forms with no exact native answer, and the rarer second spellings (reduceRight, findLast, findLastIndex, concat, flat, flatMap), stay refused by name, so no compiling program's IR moves and no new panic site appears.
issue: 3152
stages:
  - id: s1-callbacks
    title: WP105 S1 — reduce and find
    goal: A scalar fold and a search compile with direct calls, as map and filter do, with the one Node form that would throw refused
    verification: The new tests/cases goldens (.ll, llvm-as, native round trip) and their rejects pass and run against Node through tests/differential; every command under Verification passes; nish-cmp shows no IR change for a compiling corpus program, and each corpus program that now compiles has a file exit DECLARED entry
    issue: 3153
    todos:
      - id: s1-templates
        content: Add a reduce template (accumulator a number or boolean, see the reduce decision) with its Indexed variant to std/array.ts and register it in src/checker/std-modules.ts (isArrayMethod, arrayMethodTemplate) and ARRAY_METHODS in src/checker/arrays.ts — see S1 Callbacks
        status: pending
      - id: s1-arity
        content: Teach checkCallbackMethod in src/checker/arrays.ts the two-argument fold (callback plus init) and the three-parameter Indexed fold callback, and check arrayMethodTemplateCount and arrayMethodOfLocal in src/checker/std-modules.ts against every new template name — see S1 Callbacks
        status: pending
      - id: s1-name-lists
        content: Add the new names to every per-method list (mentionsArrayMethod in src/checker/checker.ts, lendSafeMethod in src/features/module-storage/storage.ts, src/features/fnrefs/places.ts, src/emit-ts/records.ts) with a case per list that fails when the name is missing — see Name lists
        status: pending
      - id: s1-reduce-noinit
        content: Refuse reduce with no initial value under a new code, since Node throws on an empty array, and reduceRight, findLast and findLastIndex under a code naming a loop that counts down, each with a tests/cases reject and a tests/link negative with expected.err — see S1 Callbacks
        status: pending
      - id: s1-find
        content: Add find answering a maybe through the WP32 Map.get path (a checkMapGet-style checker entry, resolveMaybeAnnotation, the emitter), refused everywhere a maybe is, and retire NL2697 with tests/cases/reject_arr_find and its docs — see S1 find
        status: pending
      - id: s1-docs
        content: Update docs/LANGUAGE.md (the no-other-methods list, the arrow-callback list, the There-is-no-find paragraphs), runtime/nish.d.ts with doc comments, docs/guide/language/arrays-and-strings.md, docs/AI.md, the pinned supported-method lists, and the rows of docs/guide/language/not-supported.md the stage changes — see Docs per stage
        status: pending
  - id: s2-shape
    title: WP105 S2 — includes
    goal: Membership on arrays and strings gives Node's answer for every element type with no allocation, and the array-building methods stay refused with a message naming the push loop
    verification: The new cases pass, including the NaN and signed-zero cases checked against Node; reject_arr_concat and reject_arr_flat pass; every command under Verification passes
    issue: 3154
    todos:
      - id: s2-includes
        content: Add includes on arrays with SameValueZero (oeq, or both operands NaN) beside emitArrayIndexOf in src/codegen/arrays.ts, leaving indexOf's fcmp oeq alone, and includes(sub) on strings, one argument only, beside indexOf in src/checker/members.ts and src/codegen/strings.ts, refusing a from argument under a new code that names indexOf(sub, from) >= 0; add an array includes on a loop-invariant array inside a loop to the repeated-work walk in src/checker/checker.ts — see S2 Shape
        status: pending
      - id: s2-concat
        content: Refuse concat under a new code naming a push loop, with a tests/cases reject and a tests/link negative — see S2 Shape
        status: pending
      - id: s2-flat
        content: Refuse flat and flatMap under a new code naming a push loop, with a tests/cases reject and a tests/link negative — see S2 Shape
        status: pending
      - id: s2-docs
        content: Update the same docs as S1 for the S2 methods, not-supported.md included, the name lists, the stale includes comment in src/checker/checker.ts, and each new code's reference page — see Docs per stage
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
- Anything else is "Unknown method", documented as "There are no other array or string methods (`shift`, `find`, `reduce`, `toUpperCase`, …)" in [`docs/LANGUAGE.md`](../../docs/LANGUAGE.md) near line 15080. `find` has its own refusal, NL2697 ([`src/checker/arrays.ts`](../../src/checker/arrays.ts) near line 701).
- The callback methods are templates in `nish/array` ([`std/array.ts`](../../std/array.ts), registered in [`src/checker/std-modules.ts`](../../src/checker/std-modules.ts)). Each arrow is lifted per call site (`liftArrowArgument`, [`src/checker/generics.ts`](../../src/checker/generics.ts)), so every call is direct.
- `std/text.ts` has only ASCII `asciiUpper` and `asciiLower`. Its doc comment says JavaScript's table "is more than this runtime has room for". Strings are UTF-8.

## Approach

- **Exact or refused.** Each method gives Node's answer for every input it accepts. Where the answer depends on something Nish cannot see statically, or where Node would throw, the form is refused with a code that names the rewrite. No accepted form adds a panic site.
- **Templates where they fit.** `reduce` is Nish code in `std/array.ts`, so it reuses the lifting, inlining and bounds proofs that `map` and `filter` already get. `includes` needs emit work, because its float compare differs from `indexOf`'s. `find` cannot be a template, because a maybe never crosses a call ([`src/checker/members.ts`](../../src/checker/members.ts), `checkMapGet`).
- **Nothing moves for a compiling program.** The methods are new names. A program that never calls them links none of their code, which nish-cmp and `bench/instructions.json` confirm. A corpus program that was refused and now compiles gets a `file: "exit"` `DECLARED` entry in a file of its own under [`tests/nish-cmp/`](../../tests/nish-cmp/README.md), and `docs/wp*.md`, `docs/MASTER_PLAN.md` and `tests/**` comments are grepped for the old "no reduce" or "no find" wording.
- **Order with WP106.** WP106 (let capture) points at `reduce` as the rewrite for a captured sum, so this plan's S1 lands first.

## S1 Callbacks

| Method | Answer | Notes |
| --- | --- | --- |
| `reduce(f, init)` | the fold, with the accumulator typed by `init` | `(acc, x, i) => …` has an Indexed variant, as `map` does |
| `reduce(f)` with no init | refused, new code | Node throws a TypeError on `[]`. The message says to pass the initial value. |
| `reduceRight`, `findLast`, `findLastIndex` | refused, new code | the message names a `for` loop that counts down |
| `reduce` with an array, string, object or class accumulator | refused, new code (decided below) | the message names a `for` loop with `push`, or `join` |

`checkCallbackMethod` ([`src/checker/arrays.ts`](../../src/checker/arrays.ts) near line 598) takes exactly one argument, refuses a callback of more than two parameters, and picks the Indexed template by `arity === 2`. The fold takes two arguments, and its callback takes `(acc, x)` or `(acc, x, i)`, so the arity check and the pick rule both change for `reduce` only. `arrayMethodTemplateCount` returns a fixed 2, and `arrayMethodOfLocal` strips `Indexed` to get the method name. Each new template name is checked against both.

### Decided — what `reduce` may accumulate

**Decided by the owner on 2026-12-22: numbers and booleans only.** `init` must be a number type or `boolean`; anything else is refused under a new code whose message names the `for` loop with `push`, or `join` for strings. Every accepted `reduce` is then a loop with no allocation of its own. `xs.reduce((acc, x) => [...acc, x], [])` and `(acc, x) => acc + x` over strings copy the whole accumulator on every element, which is O(n²), and `(acc, x) => { acc.push(x); return acc }` hides a `push` loop's mutation in a callback. A later stage can widen this with its own measurement; narrowing a shipped form breaks programs.

`reduceRight`, `findLast` and `findLastIndex` were dropped the same day: each is a rare second direction, and a `for` loop that counts down says it.

## S1 find

`find(f)` answers `T | undefined`. NL2697 refuses them today, because Nish has no `undefined`, so a test of the answer would pass `tsc` and mean something else under Node. WP32 has since given `Map.get` a maybe that holds only where it is bound to a `const`, defaulted with `??` or tested against `undefined` ([`src/checker/types.ts`](../../src/checker/types.ts) near line 163, LANGUAGE.md near line 762). `find` gets the same rule by the same path:

- A checker entry like `checkMapGet` that records a call of a `findIndex`-shaped template and returns `ctx.table.maybeOf(T)`.
- `resolveMaybeAnnotation` ([`src/checker/expressions.ts`](../../src/checker/expressions.ts) near line 3959) admits `T | undefined` on a `const` bound to `find`.
- The emitter reads the element only on the found branch, as `src/features/collections/emit.ts` does for `valueAt`.
- Every use a maybe refuses today (`r !== null`, passing it to a call, storing it) is refused for `find` too, each with a case.

Retiring NL2697 removes its text in [`src/diagnostics/codes.ts`](../../src/diagnostics/codes.ts), its row in `docs/reference/diagnostics/`, [`tests/cases/reject_arr_find.ts`](../../tests/cases/reject_arr_find.ts) and `.err` (replaced by rejects of the maybe misuses), and the "There is no find" paragraphs in `docs/LANGUAGE.md` (near lines 14612 and 14872), `docs/guide/language/arrays-and-strings.md` (near line 142) and `docs/AI.md` (near line 200).

### Decided — `find` replaces NL2697

NL2697 was a recorded choice to refuse `find` and point at `findIndex`. **Reversed by the owner on 2026-12-22:** the reason for the refusal was no `undefined`, and WP32's maybe now gives exactly the narrowing Node's answer needs. `find` adds no allocation and no panic site, since the maybe is read only on the found branch.

## Name lists

Per-method name lists that a new method would silently miss:

| List | File | Effect of a missing name |
| --- | --- | --- |
| `mentionsArrayMethod` | [`src/checker/checker.ts`](../../src/checker/checker.ts) near line 4558 | a text scan that skips `importArrayMethods`, so a program whose only callback method is `reduce` fails |
| `lendSafeMethod` | [`src/features/module-storage/storage.ts`](../../src/features/module-storage/storage.ts) near line 832 | it lists `find` and `includes` already; the others are not lend-safe |
| fn-ref places | [`src/features/fnrefs/places.ts`](../../src/features/fnrefs/places.ts) near lines 393-425 | names `find`, `findLast` and `includes`; `reduce`'s function-reference argument is unplaced |
| emit-ts | [`src/emit-ts/records.ts`](../../src/emit-ts/records.ts) near line 320 | handles `slice`, `map` and `filter`; per CLAUDE.md an untyped walk calls `walk.missType()` for anything it does not know |

Each list gets a case that fails when the new name is removed from it. Also stale after S2: the comment near [`src/checker/checker.ts`](../../src/checker/checker.ts) line 3233 that says the language refuses an array's `includes`. Missed but not unsafe: [`src/analysis/bounds.ts`](../../src/analysis/bounds.ts) near line 3652 proves NUL-freedom from `s.indexOf("\0")`; string `includes("\0")` gets the same fact or the PR says why not.

## S2 Shape

- **`includes`** on arrays uses SameValueZero: two floats are equal when `fcmp oeq` holds, or when both are NaN (`fcmp uno a, a` and `fcmp uno b, b`). `fcmp ueq` is wrong, since it is true when either side is NaN. `-0` finds `+0` through `oeq`. `indexOf` keeps `fcmp oeq`, which matches Node's `indexOf`. Strings and integers reuse `emitElementEquals`. Cases: `[1].includes(NaN)` is false, `[NaN].includes(NaN)` is true, `[-0].includes(0)` is true.
- **String `includes(sub)` takes one argument.** It answers `indexOf(sub) >= 0`. The `fromIndex` form is refused under a new code whose message names `indexOf(sub, from) >= 0`: it would be a second spelling, and it cannot give Node's answer, because a Nish string's offsets count UTF-8 bytes where Node's count UTF-16 units. The seed shows the gap on `indexOf` today: on `"éa"`, `s.indexOf("a", 2)` is `2` and `s.length` is `3` under `nish run`, `-1` and `2` under Node 22. The one-argument form has no offset, so its answer is Node's for every string. The guide page says the unit is bytes wherever it shows `indexOf`.
- **Array `includes` joins the repeated-work walk.** The comment near [`src/checker/checker.ts`](../../src/checker/checker.ts) line 3233 leaves `includes` out of the walk only because the language refuses it. Once it compiles, an `includes` on an array the innermost loop did not declare is O(n) per pass, so the walk gives it the performance diagnostic with a `Set` as the rewrite, beside the other rules there, with a case that fails when the rule is removed.
- **`concat`, `flat` and `flatMap` stay refused** (decided by the owner on 2026-12-22), each under a code whose message names a `push` loop. `a = a.concat(b)` in a loop copies `a` on every pass, and `flatMap` allocates one array per element where the loop allocates none. When [WP107](wp107-ts-surface.plan.md) S5's array spread has landed, `concat`'s message names `[...a, ...b]` too, which is one presized copy. For `a = a.concat(b)` it names only the `push` loop, because S5 refuses an array spread back into its own target.
- Every new code gets a `tests/cases/reject_*` and a `tests/link` negative with `expected.err`, and `node scripts/gen-diagnostic-codes.mjs --check` passes.

## S3 Case mapping

- **Data.** `scripts/gen-case-tables.mjs` follows [`scripts/gen-regex-unicode.mjs`](../../scripts/gen-regex-unicode.mjs): it fetches the UCD files into `build/ucd`, checks their sha256 pins, and writes a compact range table as a Nish source file under `std/`. It reads `UnicodeData.txt` and `SpecialCasing.txt` for the mappings, and `DerivedCoreProperties.txt` for the Cased and Case_Ignorable properties that Final_Sigma needs. The version is the `process.versions.unicode` of the Node that `.github/workflows/ci.yml` pins, recorded in the generated file. CI pins two Nodes (26.13.1 in most jobs, 22.23.4 in one), and their Unicode versions can differ: the table follows the Node the exhaustive check runs under, the check pins that version and fails under any other, and the PR names both. Like its model it runs by hand, not in `npm run lint`, since it fetches; the exhaustive check below is the gate.
- **Dispatch.** `STRING_METHODS` has no path to a std function, and `checkAsTemplateCall` is array-only. S3 adds one: the checker records the call as a call of the std function, and the emitter and linker pull that module in only for a program that calls it.
- **Semantics** are `String.prototype.toUpperCase` and `toLowerCase`: full mappings from SpecialCasing (`ß` to `SS`, `ŉ`, the Greek iota-subscript forms) and the Final_Sigma context for `Σ`. There is no locale, so `toLocaleUpperCase` stays refused. Invalid UTF-8 cannot be in a Nish string. The ASCII fast path stays a byte loop.
- **Proof.** A `tests/run.js` check runs a Nish program over every scalar value, and over sigma before and after cased, case-ignorable and other letters, and diffs the output against Node. A mutant entry drops Final_Sigma and must fail the check.
- **Cost.** The ASCII fast path allocates nothing when no byte changes: it answers the receiver itself. A string with a changing byte gets one allocation, sized up front for the common case and grown once only where a special casing lengthens it (`ß` to `SS`). The table is linked only by a program that calls a case method. Measure its `.text`/`.rodata` at `-O2` and `-Oz` and pin a ceiling in `tests/run.js`. Record the size in the PR.
- **Licence.** Unicode License v3 goes in `THIRD_PARTY_NOTICES.md` (`.claude/licensing.md`).
- **Docs.** `std/text.ts` says it is ASCII-only (lines 20-28); its doc comment points at the new methods. The new module gets its guide entry in `docs/guide/using-nish/standard-library.md` and a reference page.

## Docs per stage

Each stage updates the same documents in the same PR:

- [`docs/LANGUAGE.md`](../../docs/LANGUAGE.md): the no-other-methods list, the arrow-callback list, and `includes` beside `indexOf`.
- [`runtime/nish.d.ts`](../../runtime/nish.d.ts), with a doc comment, `@param` and `@returns` for each method.
- [`docs/guide/language/arrays-and-strings.md`](../../docs/guide/language/arrays-and-strings.md) and [`docs/AI.md`](../../docs/AI.md). `docs/AI.md` near lines 56 and 199 uses `reduce` as its example of an unknown method; pick another. Near line 3569 it says "there is no `reduce`"; that sentence names the scalar `reduce` and keeps the loop for every other accumulator.
- The pinned "supported:" lists in [`tests/cases/reject_arr_method_unknown.err`](../../tests/cases/reject_arr_method_unknown.err) and [`tests/cases/reject_str_method_unknown.err`](../../tests/cases/reject_str_method_unknown.err), and the same message grepped across the repo.
- `docs/guide/language/not-supported.md` and its `tests/run.js` check ([WP107](wp107-ts-surface.plan.md) S10), once they exist. A form the stage accepts leaves the page. A refusal that gets a new code, such as `concat`, `flat` or `reduceRight`, moves its row's code in the same PR.
- The reference pages, regenerated with `node scripts/gen-reference.mjs`.

A `std/` edit that moves lines also regenerates the pinned `std/<file>.ts:LINE` sites (CLAUDE.md).

## Refusals that stay

| Form | Why it stays refused | What the message names |
| --- | --- | --- |
| `reduce(f)` with no init | Node throws a TypeError on `[]` | the initial value |
| `reduceRight`, `findLast`, `findLastIndex` | a rare second direction | a `for` loop counting down |
| `reduce` with a non-scalar accumulator | O(n²) copies or a hidden mutation | a `for` loop with `push`, or `join` |
| string `includes(sub, from)` | second spelling; byte offsets cannot give Node's UTF-16 answer | `indexOf(sub, from) >= 0` |
| `concat` | a second spelling of an append, O(n²) as `a = a.concat(b)` in a loop | a `push` loop |
| `flat` | a second spelling of a nested loop | a `push` loop |
| `flatMap` | one allocation per element | a `push` loop |
| `shift`, `unshift`, `splice` | O(n) per call, O(n²) in a loop | an index, or a new array |
| `toLocaleUpperCase`, `toLocaleLowerCase` | needs locale data Nish does not link | `toUpperCase` |

## Out of scope

- `shift`, `unshift` and `splice`, which are O(n) on Nish arrays.
- `localeCompare`, `Intl`, `normalize` and `toLocale*Case`.
- `concat`, `flat`, `flatMap`, `reduceRight`, `findLast` and `findLastIndex`, which stay refused.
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
