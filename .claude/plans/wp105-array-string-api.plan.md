---
name: WP105 — the missing array and string methods, with Node's exact answers
priority: 350
overview: Ported TypeScript reaches for reduce, find, includes and toUpperCase, and Nish refuses each one (docs/LANGUAGE.md near line 15600). Add those four and toLowerCase, giving Node's answer for every input, including the NaN, empty-array and Unicode corners. Forms with no exact native answer, and the rarer second spellings (reduceRight, findLast, findLastIndex, concat, flat, flatMap), stay refused by name, so no compiling program's IR moves and no new panic site appears.
issue: 3152
stages:
  - id: s1-callbacks
    title: WP105 S1 — reduce and find
    goal: A scalar fold and a search compile with direct calls, as map and filter do, with the one Node form that would throw refused
    verification: 'node tests/run.js arr_reduce && node tests/run.js arr_find && node tests/run.js arr_ && node tests/run.js selfhost && WASI_SYSROOT=/usr node tests/run.js wasi'
    issue: 3153
    todos:
      - id: s1-templates
        content: Add a reduce template (accumulator a number or boolean, see the reduce decision) with its Indexed variant at the end of std/array.ts and register it in src/checker/std-modules.ts (isArrayMethod, arrayMethodTemplate) and ARRAY_METHODS in src/checker/arrays.ts — see S1 Callbacks
        status: pending
      - id: s1-arity
        content: Teach checkCallbackMethod in src/checker/arrays.ts the two-argument fold (callback plus init) the three-parameter Indexed fold callback and the type a bare literal init takes, and check arrayMethodTemplateCount and arrayMethodOfLocal in src/checker/std-modules.ts against every new template name; cases arr_reduce_* and reject_arr_reduce_*, one per rule of the init type — see S1 Callbacks
        status: pending
      - id: s1-name-lists
        content: Add the new names to every per-method list (mentionsArrayMethod in src/checker/checker.ts, lendSafeMethod in src/features/module-storage/storage.ts, src/features/fnrefs/places.ts, src/emit-ts/records.ts) with a case per list that fails when the name is missing — see Name lists
        status: pending
      - id: s1-reduce-noinit
        content: Refuse reduce with no initial value under a new code, since Node throws on an empty array, and reduceRight, findLast and findLastIndex under a code naming a loop that counts down, each with a tests/cases reject and a tests/link negative with expected.err — see S1 Callbacks
        status: pending
      - id: s1-find
        content: Add find answering a maybe that holds the element as it was before the callback ran, refused everywhere a maybe is, counted as an element reference when the array holds its records inline, with a new code refusing a callback that stores into or resizes an array of that record type, cases arr_find_* and reject_arr_find_*, and retire NL2697 with tests/cases/reject_arr_find and its docs — see S1 find
        status: pending
      - id: s1-docs
        content: Update docs/LANGUAGE.md (the no-other-methods list, the arrow-callback list, the There-is-no-find paragraphs), runtime/nish.d.ts with doc comments, docs/guide/language/arrays-and-strings.md, docs/AI.md, the pinned supported-method lists, and the rows of docs/guide/language/not-supported.md the stage changes — see Docs per stage
        status: pending
  - id: s2-shape
    title: WP105 S2 — includes
    goal: Membership on arrays and strings gives Node's answer for every element type with no allocation, and the array-building methods stay refused with a message naming the push loop
    verification: 'node tests/run.js arr_includes && node tests/run.js str_includes && node tests/run.js arr_ && node tests/run.js str_ && node tests/run.js selfhost && WASI_SYSROOT=/usr node tests/run.js wasi'
    issue: 3154
    after: [s1-callbacks]
    todos:
      - id: s2-includes
        content: Add includes on arrays with SameValueZero (oeq, or both operands NaN) beside emitArrayIndexOf in src/codegen/arrays.ts, leaving indexOf's fcmp oeq alone, and includes(sub) on strings, one argument only, beside indexOf in src/checker/members.ts and src/codegen/strings.ts, refusing a from argument under a new code that names indexOf(sub, from) >= 0; add an array includes on a loop-invariant array inside a loop to the repeated-work walk in src/checker/checker.ts; cases arr_includes_*, str_includes_* and reject_*_includes_* — see S2 Shape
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
    verification: 'node tests/run.js "case mapping" && node tests/run.js str_ && node tests/run.js selfhost && WASI_SYSROOT=/usr node tests/run.js wasi'
    issue: 3155
    after: [s2-shape]
    todos:
      - id: s3-generator
        content: Write scripts/gen-case-tables.mjs on the model of scripts/gen-regex-unicode.mjs (sha256-pinned UCD files in build/ucd), reading UnicodeData.txt, SpecialCasing.txt and DerivedCoreProperties.txt at Unicode 17.0.0, writing a marked region of std/case.ts, with a --check — see S3 Case mapping
        status: pending
      - id: s3-dispatch
        content: Add the string-method dispatch that calls a std function (STRING_METHODS in src/checker/members.ts has none, and checkAsTemplateCall is array-only), with its emit and link wiring — see S3 Case mapping
        status: pending
      - id: s3-std
        content: Add toUpperCase and toLowerCase over UTF-8 in std/case.ts, outside its generated region, with no locale argument (toLocaleUpperCase stays refused) — see S3 Case mapping
        status: pending
      - id: s3-exhaustive
        content: Add a tests/run.js check whose title starts with "case mapping" that compares every scalar value and the sigma contexts with Node, and a mutant that drops the final-sigma rule and must fail it — see S3 Case mapping
        status: pending
      - id: s3-size
        content: Measure the table's linked size, and pin a ceiling so a program that never calls the methods links none of it — see S3 Case mapping
        status: pending
      - id: s3-notice
        content: Record the Unicode data licence in THIRD_PARTY_NOTICES.md and update both ASCII-only passages of std/text.ts (module header and asciiUpper), docs/guide/using-nish/standard-library.md and the new module's guide entry — see S3 Case mapping
        status: pending
---

## Context

- Array methods today: `push, pop, indexOf, join, set, fill, sort, map, filter, some, every, findIndex, forEach, slice` (`ARRAY_METHODS`, [`src/checker/arrays.ts`](../../src/checker/arrays.ts)). String methods: `charCodeAt, substring, slice, indexOf, startsWith, endsWith` (`STRING_METHODS`, [`src/checker/members.ts`](../../src/checker/members.ts)).
- Anything else is "Unknown method", documented as "There are no other array or string methods (`shift`, `find`, `reduce`, `toUpperCase`, …)" in [`docs/LANGUAGE.md`](../../docs/LANGUAGE.md) near line 15600. `find` has its own refusal, NL2697 ([`src/checker/arrays.ts`](../../src/checker/arrays.ts) near line 712).
- The callback methods are templates in `nish/array` ([`std/array.ts`](../../std/array.ts), registered in [`src/checker/std-modules.ts`](../../src/checker/std-modules.ts)). Each arrow is lifted per call site (`liftArrowArgument`, [`src/checker/generics.ts`](../../src/checker/generics.ts)), so every call is direct.
- `std/text.ts` has only ASCII `asciiUpper` and `asciiLower`. Its doc comment says JavaScript's table "is more than this runtime has room for". Strings are UTF-8.

## Approach

- **Exact or refused.** Each method gives Node's answer for every input it accepts. Where the answer depends on something Nish cannot see statically, or where Node would throw, the form is refused with a code that names the rewrite. No accepted form adds a panic site.
- **Templates where they fit.** `reduce` is Nish code in `std/array.ts`, so it reuses the lifting, inlining and bounds proofs that `map` and `filter` already get. `includes` needs emit work, because its float compare differs from `indexOf`'s. `find` cannot be a template, because a maybe never crosses a call ([`src/checker/members.ts`](../../src/checker/members.ts), `checkMapGet`).
- **Nothing moves for a compiling program.** The methods are new names. A program that never calls them links none of their code, which nish-cmp and `bench/instructions.json` confirm. A corpus program that was refused and now compiles gets a `file: "exit"` `DECLARED` entry in a file of its own under [`tests/nish-cmp/`](../../tests/nish-cmp/README.md), and `docs/wp*.md`, `docs/MASTER_PLAN.md` and `tests/**` comments are grepped for the old "no reduce" or "no find" wording.
- **The stages run one after another**, S1, S2, S3. All three rewrite the same lines of `src/checker/{arrays,members,checker,std-modules}.ts`, `docs/LANGUAGE.md`, `docs/AI.md` and `runtime/nish.d.ts`, so none can be built beside another. Each is worth merging alone.
- **Order with WP106.** WP106 (let capture) points at `reduce` as the rewrite for a captured sum, so this plan's S1 lands first.
- **Beside other runs.** [WP110](wp110-tight-surface.plan.md) runs at the same time and edits other functions of some of the same files: `src/checker/{arrays,checker,expressions,statements}.ts`, `src/analysis/**`, `src/driver/compilation.ts`, `src/diagnostics/codes.ts`, `std/array.ts`, `tests/run.js`, `docs/LANGUAGE.md`, `docs/AI.md`, the guide and the goldens. Whichever PR merges second takes `main`, regenerates, and re-runs its checks. New code here uses none of what WP110 closes: no `switch` fallthrough, no `x = y` or `i++` used as a value, no bare `number` where a fixed type works. The index of a callback template in `std/array.ts` stays `number`, as its neighbours' do: an `i32` index is refused under `--number-mode f64`. If WP110 S4's lint has landed, S1 adds the new sites to its allowlist; otherwise WP110 S4 does. PR #4166 widens the element-reference rule that `find` joins, so S1 merges it in if it has landed, and otherwise S1's PR says which of the two must take the other.
- **Diagnostic codes** are a shared numbered registry (`src/diagnostics/codes.ts`). A stage takes the next free numbers when it is about to merge, and renumbers when `node scripts/gen-diagnostic-codes.mjs --check` says one is taken.
- **The rolling freeze** holds: `src/` itself calls none of the new methods in this plan.

**Shared (append-only):** `src/diagnostics/codes.ts`, `tests/differential/goldens/unfrozen.txt`, `tests/runner-costs.json`, `tests/section-reads.json`

## S1 Callbacks

**Owns:** `src/checker/arrays.ts`, `src/checker/std-modules.ts`, `src/checker/checker.ts`, `src/checker/members.ts`, `src/checker/expressions.ts`, `src/checker/validator.ts`, `src/checker/statements.ts`, `src/checker/generics.ts`, `src/features/module-storage/storage.ts`, `src/features/fnrefs/**`, `src/features/collections/emit.ts`, `src/features/async/emit.ts`, `src/features/parallel/parallel.ts`, `src/features/region/rules.ts`, `src/driver/compilation.ts`, `src/codegen/arrays.ts`, `src/codegen/emit.ts`, `src/codegen/util.ts`, `src/emit-ts/**`, `src/analysis/**`, `std/array.ts`, `tests/wordings/unreachable.txt`, `runtime/nish.d.ts`, `tests/cases/**`, `tests/link/**`, `tests/run.js`, `tests/nish-cmp/wp105-*.js`, `tests/self/goldens/checked/**`, `tests/differential/goldens/**`, `docs/LANGUAGE.md`, `docs/AI.md`, `docs/guide/language/**`, `docs/guide/getting-started/from-typescript.md`, `docs/reference/**`, `scalar.config.json`

| Method | Answer | Notes |
| --- | --- | --- |
| `reduce(f, init)` | the fold, with the accumulator typed by `init` | `(acc, x, i) => …` has an Indexed variant, as `map` does |
| `reduce(f)` with no init | refused, new code | Node throws a TypeError on `[]`. The message says to pass the initial value. |
| `reduceRight`, `findLast`, `findLastIndex` | refused, new code | the message names a `for` loop that counts down |
| `reduce` with an array, string, object or class accumulator | refused, new code (decided below) | the message names a `for` loop with `push`, or `join` |

`checkCallbackMethod` ([`src/checker/arrays.ts`](../../src/checker/arrays.ts) near line 602) takes exactly one argument, refuses a callback of more than two parameters, and picks the Indexed template by `arity === 2`. The fold takes two arguments, and its callback takes `(acc, x)` or `(acc, x, i)`, so the arity check and the pick rule both change for `reduce` only. `arrayMethodTemplateCount` returns a fixed 2, and `arrayMethodOfLocal` strips `Indexed` to get the method name. Each new template name is checked against both. `arrayMethodTemplate` falls through to `findIndexIndexed` for a name it does not know, so a missing row compiles to the wrong method in silence: the fall-through becomes explicit, with a case.

**The type of `init`.** Probed with the 0.75.0 seed on a hand-written generic fold: over an `f64[]`, `fold(xs, (a, x) => a + x, 0)` is refused, because the bare `0` binds the accumulator to `i32`. That is the call everyone writes, so the rule is short, and only for a bare numeric literal as `init`:

1. Over an array of `f64`, `i32` or `i64`, it takes the element type.
2. Over anything else it takes the number mode's type, as a literal does elsewhere. An unsigned or narrow element type is not adopted, since the sum would wrap where Node's does not.

An `init` with a type of its own keeps it. A callback whose answer is not the accumulator's type is refused, and the message names the way to type it: `const zero: f64 = 0`, passed as `init`. So in the default number mode `items.reduce((a, it) => a + it.price, 0)` over an `f64` field is refused with that rewrite. There is no `reduce<f64>(…)` and the type of the surrounding expression is not consulted: neither exists for the other methods. The rule goes where [`src/checker/generics.ts`](../../src/checker/generics.ts) types a bare literal argument (near lines 1740 and 2856).

**Overflow is the callback's.** `(a, x) => a + x` over `i32` keeps the overflow site a hand-written loop has, and a package held to no panics refuses it at the `+`, as today. `reduce` adds no site of its own. The guide page's sum uses `f64`, and says so.

**Cases:** a sum, a max, a count over records, a boolean fold, the Indexed form, the empty array (answers `init`), a callback that pushes to and one that pops from the array (Node visits the length at the start and skips what is gone), the literal over `f64`, `i32` and `i64`, and a sum of an `f64` field from a typed zero. Rejects: the same sum from a bare `0`, and `(a, x) => a + x` from `0` over `u8` (`i32 + u8` is refused today).

### Decided — what `reduce` may accumulate

**Decided by the owner on 2026-12-22: numbers and booleans only.** `init` must be a number type or `boolean`; anything else is refused under a new code whose message names the `for` loop with `push`, or `join` for strings. Every accepted `reduce` is then a loop with no allocation of its own. `xs.reduce((acc, x) => [...acc, x], [])` and `(acc, x) => acc + x` over strings copy the whole accumulator on every element, which is O(n²), and `(acc, x) => { acc.push(x); return acc }` hides a `push` loop's mutation in a callback. A later stage can widen this with its own measurement; narrowing a shipped form breaks programs.

`reduceRight`, `findLast` and `findLastIndex` were dropped the same day: each is a rare second direction, and a `for` loop that counts down says it.

## S1 find

`find(f)` answers `T | undefined`. NL2697 refuses them today, because Nish has no `undefined`, so a test of the answer would pass `tsc` and mean something else under Node. WP32 has since given `Map.get` a maybe that holds only where it is bound to a `const`, defaulted with `??` or tested against `undefined` ([`src/checker/types.ts`](../../src/checker/types.ts) near line 175, LANGUAGE.md near line 15989). `find` gets the same rule by the same path:

- **The answer is the element as it was before its callback ran.** Under Node, `[1, 3, 5].find((x, i) => { xs[i] = 9; return x === 3 })` is `3`, and a callback that pops the array still gets its element back. An index from `findIndex` followed by a read of `xs[i]` gives `9`, or reads past the end. So the emitter reads each element once, passes it to the callback, and on `true` answers that same value. The pass over the array has the bounds `findIndex` has. No unproven index and no new panic site appear.
- A checker entry like `checkMapGet` returns `ctx.table.maybeOf(T)`. A maybe never crosses a call, so `find` is emitted in place around a direct call of the lifted callback rather than as a `std/array.ts` template.
- `resolveMaybeAnnotation` ([`src/checker/expressions.ts`](../../src/checker/expressions.ts) near line 4071) admits `T | undefined` on a `const` bound to `find`. Three more places know only `get`: `isMaybeDeclaration` ([`src/checker/validator.ts`](../../src/checker/validator.ts) near line 763), `emitMaybe` ([`src/features/collections/emit.ts`](../../src/features/collections/emit.ts) near line 620, which exits on "a maybe that is neither `get` nor a `const`"), and the maybe calls of [`src/analysis/attributes.ts`](../../src/analysis/attributes.ts) near line 4591. Grep `isMaybe`, `maybeOf` and `K_MAYBE` for the rest.
- **Arrays of interface records are in.** `Map.get` never answers one, since a map refuses an interface value, but `users.find((u) => u.id === 3)` is the common call. Such an array holds its records inline, so the answer is an element reference: a write through it reaches the array, as under Node, and no copy is made. The element-reference rule (LANGUAGE.md near line 10945, `referencesOf` in [`src/checker/arrays.ts`](../../src/checker/arrays.ts) near line 1799) counts a `const` bound to `find` and either side of `xs.find(f) ?? d`, so holding one across a `push` or `pop` is refused.
- **The callback over an array of inline records may not replace a slot.** The slot, unlike Node's object, would change under the answer. The rule goes by type, so a second name for the array does not escape it: over an array of `P`, the callback's body, nested arrows included, may not store to an element of any `P[]`, call a method that resizes, sorts or fills one, or pass one to a parameter that is not `readonly`. Each is refused under one new code, with a case each. Writing a field of the record stays allowed, since Node's object changes too. What a called function does to a module-level array is the limit the element-reference rule already has (CG-15 in [`docs/security/codegen.md`](../../docs/security/codegen.md)), and so is a slot overwritten later, as with `const u = xs[0]`. The guide states both.
- The callback takes `(x)` or `(x, i)`, as `findIndex` does. `T` is any other element type an array may hold. The exception is an element type that contains `null`: a maybe cannot be tested against `null`, so `find` is refused there and names `findIndex`.
- Every use a maybe refuses today (`r !== null`, passing it to a call, storing it) is refused for `find` too, each with a case that mirrors a `reject_map_get_*` one (NL2361 to NL2371), and the message names `find`, not `m.get`.
- **Cases that must fail if the design slips:** the callback that writes the element, the callback that pops, a write through a found record read back from the array, and a found record held across `push`.

NL2697 keeps its entry in [`src/diagnostics/codes.ts`](../../src/diagnostics/codes.ts), since a number is never reused, and gets a "retired" line in [`tests/wordings/unreachable.txt`](../../tests/wordings/unreachable.txt). Retiring it removes or marks its row in `docs/reference/diagnostics/`, [`tests/cases/reject_arr_find.ts`](../../tests/cases/reject_arr_find.ts) and `.err` (replaced by rejects of the maybe misuses), and the "There is no find" paragraphs in `docs/LANGUAGE.md` (near lines 15170 and 15420), `docs/guide/language/arrays-and-strings.md` (near lines 48 and 146), `docs/AI.md` (near lines 66, 210, 2409 and 2845), `docs/guide/getting-started/from-typescript.md` (near line 379) and `runtime/nish.d.ts` (near lines 6753, 6950 and 7076).

### Decided — `find` replaces NL2697

NL2697 was a recorded choice to refuse `find` and point at `findIndex`. **Reversed by the owner on 2026-12-22:** the reason for the refusal was no `undefined`, and WP32's maybe now gives exactly the narrowing Node's answer needs. `find` adds no allocation and no panic site, since the maybe is read only on the found branch.

## Name lists

Per-method name lists that a new method would silently miss:

| List | File | Effect of a missing name |
| --- | --- | --- |
| `mentionsArrayMethod` | [`src/checker/checker.ts`](../../src/checker/checker.ts) near line 4693 | a text scan that skips `importArrayMethods`, so a program whose only callback method is `reduce` fails |
| `lendSafeMethod` | [`src/features/module-storage/storage.ts`](../../src/features/module-storage/storage.ts) near line 832 | it lists `find`, `includes` and `reduce` already; the case for this list removes the name and shows the refusal it causes |
| fn-ref places | [`src/features/fnrefs/places.ts`](../../src/features/fnrefs/places.ts) near lines 448-545 | names `find`, `findLast` and `includes`; `reduce`'s function-reference argument is unplaced |
| emit-ts | [`src/emit-ts/records.ts`](../../src/emit-ts/records.ts) near line 320 | handles `slice`, `map` and `filter`; per CLAUDE.md an untyped walk calls `walk.missType()` for anything it does not know |

`isMaybeDeclaration`, `emitMaybe` and `arrayMethodTemplate`, above, are lists of the same kind. Each list gets a case that fails when the new name is removed from it. Also stale after S2: the comment near [`src/checker/checker.ts`](../../src/checker/checker.ts) line 3362 that says the language refuses an array's `includes`. Missed but not unsafe: [`src/analysis/bounds.ts`](../../src/analysis/bounds.ts) near line 3652 proves NUL-freedom from `s.indexOf("\0")`; string `includes("\0")` gets the same fact or the PR says why not.

## S2 Shape

**Owns:** `src/codegen/arrays.ts`, `src/codegen/strings.ts`, `src/codegen/util.ts`, `src/codegen/emit.ts`, `src/analysis/**`, `src/features/module-storage/storage.ts`, `src/features/fnrefs/**`, `src/emit-ts/**`, `runtime/nish.d.ts`, `tests/cases/**`, `tests/link/**`, `tests/run.js`, `tests/nish-cmp/wp105-*.js`, `tests/self/goldens/checked/**`, `tests/differential/goldens/**`, `docs/LANGUAGE.md`, `docs/AI.md`, `docs/guide/language/**`, `docs/guide/getting-started/from-typescript.md`, `docs/reference/**`, `scalar.config.json`, `src/checker/**`, `src/portability/**`, `src/features/collections/**`, `tests/suite/**`, `tests/nish-cmp.js`, `tests/wordings/unreachable.txt`, `skills/writing-nish/SKILL.md`, `std/README.md`, `scripts/long-paragraphs.txt`, `scripts/old-idioms.txt`, `docs/IR_COOKBOOK.md`, `examples/break-web/help.ts`, `docs/site/break/**`, `demos/**`, `std/array.ts`

- **`includes`** on arrays uses SameValueZero: two floats are equal when `fcmp oeq` holds, or when both are NaN (`fcmp uno a, a` and `fcmp uno b, b`). `fcmp ueq` is wrong, since it is true when either side is NaN. `-0` finds `+0` through `oeq`. `indexOf` keeps `fcmp oeq`, which matches Node's `indexOf`. Strings and integers reuse `emitElementEquals`. Cases: `[1].includes(NaN)` is false, `[NaN].includes(NaN)` is true, `[-0].includes(0)` is true.
- **String `includes(sub)` takes one argument.** It answers `indexOf(sub) >= 0`. The `fromIndex` form is refused under a new code whose message names `indexOf(sub, from) >= 0`: it would be a second spelling, and it cannot give Node's answer, because a Nish string's offsets count UTF-8 bytes where Node's count UTF-16 units. The seed shows the gap on `indexOf` today: on `"éa"`, `s.indexOf("a", 2)` is `2` and `s.length` is `3` under `nish run`, `-1` and `2` under Node 22. The one-argument form has no offset, so its answer is Node's for every string. The guide page says the unit is bytes wherever it shows `indexOf`.
- **Array `includes` joins the repeated-work walk.** The comment near [`src/checker/checker.ts`](../../src/checker/checker.ts) line 3362 leaves `includes` out of the walk only because the language refuses it. Once it compiles, an `includes` on an array the innermost loop did not declare is O(n) per pass, so the walk gives it the performance diagnostic with a `Set` as the rewrite, beside the other rules there, with a case that fails when the rule is removed.
- **`concat`, `flat` and `flatMap` stay refused** (decided by the owner on 2026-12-22), each under a code whose message names a `push` loop. `a = a.concat(b)` in a loop copies `a` on every pass, and `flatMap` allocates one array per element where the loop allocates none. When [WP107](wp107-ts-surface.plan.md) S5's array spread has landed, `concat`'s message names `[...a, ...b]` too, which is one presized copy. For `a = a.concat(b)` it names only the `push` loop, because S5 refuses an array spread back into its own target.
- **Array `includes(x, from)` is refused** under the same code as the string form. The message names a loop from `from`.
- Every new code gets a `tests/cases/reject_*` and a `tests/link` negative with `expected.err`, and `node scripts/gen-diagnostic-codes.mjs --check` passes.

## S3 Case mapping

**Owns:** `scripts/gen-case-tables.mjs`, `scripts/gen-reference.mjs`, `std/case.ts`, `std/text.ts`, `std/README.md`, `src/driver/compilation.ts`, `src/codegen/strings.ts`, `src/codegen/util.ts`, `src/codegen/emit.ts`, `src/analysis/**`, `src/emit-ts/**`, `runtime/nish.d.ts`, `tests/cases/**`, `tests/link/**`, `tests/run.js`, `tests/nish-cmp/wp105-*.js`, `tests/self/goldens/checked/**`, `tests/differential/goldens/**`, `docs/LANGUAGE.md`, `docs/AI.md`, `docs/guide/language/**`, `docs/guide/using-nish/standard-library.md`, `docs/reference/**`, `scalar.config.json`, `THIRD_PARTY_NOTICES.md`, `src/checker/**`, `src/portability/**`, `src/features/collections/**`, `tests/suite/**`, `tests/nish-cmp.js`, `tests/wordings/unreachable.txt`, `skills/writing-nish/SKILL.md`, `scripts/long-paragraphs.txt`, `scripts/old-idioms.txt`, `docs/IR_COOKBOOK.md`, `examples/break-web/help.ts`, `docs/site/break/**`, `demos/**`, `scripts/shard-costs.mjs`, `tests/shard-costs.json`, `bench/**`, `src/features/module-storage/storage.ts`, `src/features/fnrefs/**`, `docs/guide/getting-started/from-typescript.md`

The new module is `nish/case` (`std/case.ts`), public like every `std/` module, with its table in a marked generated region of the same file, as `std/regex.ts` has. The code around the region is written by hand, and `node scripts/gen-case-tables.mjs --check` compares only the region.

- **Data.** `scripts/gen-case-tables.mjs` follows [`scripts/gen-regex-unicode.mjs`](../../scripts/gen-regex-unicode.mjs): it fetches the UCD files into `build/ucd`, checks their sha256 pins, and writes a compact range table into the marked region of `std/case.ts`. It reads `UnicodeData.txt` and `SpecialCasing.txt` for the mappings, and `DerivedCoreProperties.txt` for the Cased and Case_Ignorable properties that Final_Sigma needs. The version is **Unicode 17.0.0**, which Node 22.23.4, 22.24.0 and 26.13.1 all report as `process.versions.unicode`. It is recorded in the generated file, and the exhaustive check fails with a message naming both versions when it runs under a Node with another. (`gen-regex-unicode.mjs` still pins 16.0.0; that is not this plan's to move.) Like its model it runs by hand, not in `npm run lint`, since it fetches; the exhaustive check below is the gate.
- **Dispatch.** `STRING_METHODS` has no path to a std function, and `checkAsTemplateCall` is array-only. S3 adds one: the checker records the call as a call of the std function, and the emitter and linker pull that module in only for a program that calls it.
- **Semantics** are `String.prototype.toUpperCase` and `toLowerCase`: full mappings from SpecialCasing (`ß` to `SS`, `ŉ`, the Greek iota-subscript forms) and the Final_Sigma context for `Σ`. There is no locale, so `toLocaleUpperCase` stays refused. Invalid UTF-8 cannot be in a Nish string. The ASCII fast path stays a byte loop.
- **Proof.** A `tests/run.js` check runs a Nish program over every scalar value, and over sigma before and after cased, case-ignorable and other letters, U+02B0 and U+0345 among them, and diffs the output against Node. A mutant entry drops Final_Sigma and must fail the check. Those two characters are cased and case-ignorable at once, and Node skips them as ignorable: `"ʰΣ"` ends in `σ`, `"AʰΣ"` in `ς`.
- **Cost.** The ASCII fast path allocates nothing when no byte changes: it answers the receiver itself. A string with a changing byte gets one allocation, sized up front for the common case and grown once only where a special casing lengthens it (`ß` to `SS`). The table is linked only by a program that calls a case method. Measure its `.text`/`.rodata` at `-O2` and `-Oz` and pin a ceiling in `tests/run.js`. Record the size in the PR.
- **Licence.** Unicode License v3 goes in `THIRD_PARTY_NOTICES.md` (`.claude/licensing.md`).
- **Docs.** `std/text.ts` says twice that a character table is more than the runtime has room for (the module header near line 18, `asciiUpper` near line 938). Both point at the new methods instead, on the same number of lines, or the `expected.caps.json` files that pin its lines are regenerated. The new module gets its guide entry in `docs/guide/using-nish/standard-library.md` and a reference page.

## Docs per stage

Each stage updates the same documents in the same PR:

- [`docs/LANGUAGE.md`](../../docs/LANGUAGE.md): the no-other-methods list, the arrow-callback list, and `includes` beside `indexOf`.
- [`runtime/nish.d.ts`](../../runtime/nish.d.ts), with a doc comment, `@param` and `@returns` for each method.
- [`docs/guide/language/arrays-and-strings.md`](../../docs/guide/language/arrays-and-strings.md) and [`docs/AI.md`](../../docs/AI.md). `docs/AI.md` near lines 66 and 210 uses `reduce` as its example of an unknown method; pick another. Near line 3569 it says "there is no `reduce`"; that sentence names the scalar `reduce` and keeps the loop for every other accumulator.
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
| array `includes(x, from)` | a rare second form | a loop from `from` |
| `find` whose callback replaces a slot of an array of inline records | the slot would change under the answer | a loop, or `findIndex` |
| `find` over elements that may be `null` | a maybe cannot be tested against `null` | `findIndex` |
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
node tests/run.js arr_find
node tests/run.js arr_reduce
node tests/run.js performance
node tests/run.js selfhost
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

`tests/run.js` takes a substring of a case or check name, so `arr_` and `str_` select the array and string cases. `npm run ci:local` comes last, on the finished and clean commit, before every push to the pull request (CLAUDE.md, "Definition of done"). nish-cmp reads the seed from `$NISH_BOOTSTRAP`, which the session-start hook sets.

## Acceptance

Checked on merged `main`, with the compiler built there. Every program also runs under Node with the same output.

1. A program that sums an `f64[]` with `xs.reduce((a, x) => a + x, 0)`, takes an `i32` maximum and folds a boolean prints Node's answers, the empty array included.
2. `xs.reduce(f)` with no initial value, and `reduce` into a string, an array and an object, are each refused with a message naming what to write.
3. `users.find((u) => u.id === 3)` over an array of interface records gives the record. Its field prints after a test against `undefined`, a miss takes the `??` default, and a write through the result shows in the array.
4. `find` answers `3` for `[1, 3, 5]` when the callback overwrites the element it matches, and the right element when the callback pops the array.
5. A record from `find` used after a `push` on its array is refused, and so is storing, passing or returning the untested answer.
6. `[NaN].includes(NaN)` and `[-0].includes(0)` are true and `[1].includes(NaN)` is false. `"héllo".includes("llo")` is true. An array `includes` in a loop over the same array gets the performance diagnostic naming a `Set`.
7. `concat`, `flat`, `flatMap`, `reduceRight`, `findLast`, `findLastIndex` and both `includes` forms with a start index are refused by name, each message naming the rewrite.
8. `toUpperCase` and `toLowerCase` equal Node's for every Unicode scalar value, and for `"ß"`, `"ΟΔΟΣ"` and `"Σ"` alone.
9. A program that calls neither case method links none of the table, and the table's size is below the pinned ceiling.
10. `node tests/nish-cmp.js` passes, so no program that compiled before has different IR except where a `DECLARED` entry says why.
11. The guide page, `docs/LANGUAGE.md`, `docs/AI.md` and the reference show the five new methods, and none of them still says there is no `find`, `reduce`, `includes` or `toUpperCase`.

## Decisions

**Approved:** the whole plan, three stages (owner, 2026-12-26).

- **What may `reduce` accumulate?** Numbers and booleans only (owner, 2026-12-22).
- **Does `find` replace NL2697?** Yes (owner, 2026-12-22).
- **Which methods stay refused?** `concat`, `flat`, `flatMap`, `reduceRight`, `findLast`, `findLastIndex` (owner, 2026-12-22). Where the bodies or the 2026-12-21 comments of #3153 to #3155 differ, this plan and PR #3786 win.
- **Assumed:** this run goes beside WP110's rather than after it, because both were started together. PR #3786 had WP110 first so that new syntax lands under its rules; the avoid-list under Approach keeps that.
- **Assumed:** `find` works over arrays of interface records and answers a reference into the array.
- **Assumed:** a bare literal `init` takes the element type when that is `f64`, `i32` or `i64`, and the number mode's type otherwise, so summing an `f64` field in the default mode needs a typed zero.
- **Assumed:** `find` is refused over elements that may be `null`.
- **Assumed:** a number accumulator is any scalar number type. Enums, ranged integers and vectors are refused.
- **Assumed:** array `includes(x, from)` is refused, as the string form is.
- **Assumed:** the case tables live in one public module, `nish/case`, at Unicode 17.0.0.
- **Fallback:** if `find` over inline records cannot be made sound in S1, that element type alone is refused under a code naming `findIndex`, and a follow-up issue is filed. Acceptance 3 is then reported as not met.

**Run:** merges on its own · report as a file · deadline 9h
