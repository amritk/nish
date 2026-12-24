---
name: WP107 — the TypeScript a ported program still trips on
priority: 370
overview: Nish 0.73.0 still refuses many forms that TypeScript 7.1 and Node 26 accept and that ported code uses daily — satisfies, ??=, export lists, parameter destructuring, array spread, about thirty Math, Number, array, string and Set builtins, and hex and base64. Each stage accepts one family with Node's exact answer, or records why the form stays refused. Every program that compiles today keeps its IR apart from the std/ line-move pins a stage lists, each new form costs no more memory or instructions than its hand-written spelling, and docs/AI.md moves with each stage so a model writes the form on the first try. An early stage writes down the by-design refusals, and the later ones are held to it.
issue: 3530
stages:
  - id: s1-erasable
    title: WP107 S1 — forms that erase — satisfies, import type, the empty statement
    goal: Forms that change no value — x satisfies T, import type and the type modifier on a name, and a lone semicolon — compile to what the same program without them compiles to
    verification: tests/cases satisfies_erase, import_type_erase and empty_statement each have a golden .ll equal to the program without the form, an llvm-as pass and a native round trip; the tests/run.js erase check passes on all three; reject_satisfies_mismatch and reject_import_type_value pass; reject_satisfies, reject_stmt_empty and reject_import_type_only are retired with their sweep pins; node tests/run.js satisfies import_type empty_statement passes; every command under Verification passes
    issue: 3531
    todos:
      - id: s1-satisfies
        content: Accept SatisfiesExpression in src/syntax/parser.ts and src/checker/checker.ts as an annotation, so the operand is checked with T as its contextual type, refusing a T the operand's type is not assignable to under a new code — see S1 Shape
        status: pending
      - id: s1-import-type
        content: Accept import type and the type modifier on one name in src/syntax/parser.ts and the module loader, binding only type names and refusing a value use under a new code — see S1 Shape
        status: pending
      - id: s1-empty
        content: Accept EmptyStatement in src/syntax/parser.ts and src/checker/validator.ts as no statement — see S1 Shape
        status: pending
      - id: s1-as
        content: Keep refusing every as with a message naming an annotation or satisfies, and make as const parse and refuse under a new code naming a string enum or a readonly field, each with a tests/link negative — see S1 Shape
        status: pending
      - id: s1-erase-check
        content: Add the tests/run.js erase check that compiles each S1 case and its twin with the form blanked to spaces in place, so every later panic site keeps its line and column, and fails when their .ll differ — see S1 Shape
        status: pending
      - id: s1-docs
        content: Retire the S1 negatives under Retired negatives, update docs/LANGUAGE.md (the import rules near line 3207, the expression list), docs/guide/language/modules.md and types.md, docs/IR_COOKBOOK.md entries and the tests/nish-cmp.js file exit entries for each corpus program the stage flips, and docs/AI.md — see Docs per stage
        status: pending
  - id: s4-tuples
    title: WP107 S4 — tuples stay refused
    goal: Tuple types stay refused, as wp23 §5 decided, and the refusal names the spelling that allocates nothing — Pair from nish/pair for a returned pair, parallel arrays for a stored one
    verification: reject_tuple_type's message names Pair from nish/pair and parallel arrays, the S10 page carries the tuple row, docs/AI.md names nish/pair for a returned pair, and the decision with its answer to wp23 §5 and wp17 §2 is recorded in docs/wp107-ts-surface.md
    issue: 3534
    todos:
      - id: s4-decide
        content: Settle the tuple decision before any code, answering wp23 §5's rejection of tuple syntax and wp17 §2's refusal of a register-pair ABI — see S4 Shape
        status: completed
      - id: s4-design
        content: Under option 2, write the tuple section of docs/wp107-ts-surface.md with the layout, return, equality and JSON rules, and the readers of struct layout in src/ that must learn a tuple — see S4 Shape
        status: cancelled
      - id: s4-parse-check
        content: Under option 2, parse tuple types and literals in src/syntax/parser.ts and src/checker/annotations.ts and check them in src/checker/checker.ts, refusing a non-constant index, an optional element, a rest element, equality, a mutable tuple and a tuple array element under new codes — see S4 Shape
        status: cancelled
      - id: s4-emit
        content: Under option 2, lower a readonly tuple as SSA values and return it packed as nish/pair's Pair is, never through nish_alloc_struct — see S4 Shape
        status: cancelled
      - id: s4-docs
        content: Point reject_tuple_type's message at Pair from nish/pair and parallel arrays, and add the S10 row, the AI.md row and the decision's line in docs/wp107-ts-surface.md — see S4 Shape
        status: pending
  - id: s10-record
    title: WP107 S10 — the refusals that stay
    goal: Each TypeScript form Nish keeps refusing has one written reason a user can find, and the stale rejected list in docs/LANGUAGE.md matches the compiler
    verification: the guide page docs/guide/language/not-supported.md lists every form under Kept refusals with its reason and its rewrite, and node docs/check-links.mjs passes; a tests/run.js check compiles one program per listed form and fails when one starts compiling, or refuses with another message, without the page moving; docs/AI.md links the page and each kept refusal has a nish-err example the AI.md examples check compiles
    issue: 3540
    todos:
      - id: s10-page
        content: Write docs/guide/language/not-supported.md and its scalar.config.json route from the Kept refusals table, each row with the reason and the rewrite — see S10 Kept refusals
        status: pending
      - id: s10-rejected
        content: Rewrite docs/LANGUAGE.md's Rejected by the checker section to the compiler's current refusals — see S10 Kept refusals
        status: pending
      - id: s10-check
        content: Add the tests/run.js check that compiles one program per kept refusal and expects that row's code, or its message where the refusal is a syntax error or an unknown builtin — see S10 Kept refusals
        status: pending
      - id: s10-messages
        content: Rewrite the message of every kept refusal that names no rewrite today, getters, setters, static members, parameter properties and #x among them, each with its negative regenerated, and lex PRIVATE_IDENT as a member name so #x is not a syntax error — see S10 Kept refusals
        status: pending
      - id: s10-ai-card
        content: Sweep docs/AI.md against the compiler — every accepted form leaves What you must unlearn and Lines that type-check and are still refused with a nish-ok example, every kept refusal is a row naming its rewrite and links the not-supported page — see Better LLM-written Nish
        status: pending
  - id: s2-operators
    title: WP107 S2 — the nullish assignment
    goal: A store that happens only when the target is null compiles as ??= with Node's answer and Node's evaluation order
    verification: tests/cases op_nullish_assign has a golden .ll, an llvm-as pass, a native round trip and a Node differential; a field target and an element target each run their receiver once and store only when Node stores; the exponent operator, its assignment and the or and and assignments stay refused with a message naming the rewrite, each pinned by a negative; every command under Verification passes
    issue: 3532
    todos:
      - id: s2-pow
        content: The exponent operator and its compound assignment — dropped, see S2 Shape
        status: cancelled
      - id: s2-logical-assign
        content: Lex and parse the nullish assignment, lowering it to a branch that evaluates the target's receiver once and stores only when the target is null, with null narrowing after it, and refuse the or and and assignments with a message naming the rewrite — see S2 Shape
        status: pending
      - id: s2-bounds
        content: The integer power's range in src/analysis/bounds.ts — dropped with s2-pow
        status: cancelled
      - id: s2-docs
        content: Update docs/LANGUAGE.md's operator table, docs/guide/language/types.md, the cookbook and docs/AI.md — see Docs per stage
        status: pending
  - id: s3-modules
    title: WP107 S3 — export lists and named re-exports
    goal: The two module forms a library's index file needs — export lists with renames, and named re-exports — resolve to the same symbols as the named forms they stand for
    verification: tests/link cases export_list and reexport_named each build and print their expected.out; reject_export_list_unknown and reject_export_star pass; reject_namespace_import stays, with a message naming named imports; reject_export_list is retired with its sweep pins; every command under Verification passes
    issue: 3533
    todos:
      - id: s3-export-list
        content: Accept a local export list with renames in the module loader, binding each exported name to its declaration's symbol — see S3 Shape
        status: pending
      - id: s3-reexport
        content: Accept a named re-export, and refuse a star re-export under a new code naming the export list — see S3 Shape
        status: pending
      - id: s3-namespace
        content: Namespace imports read as a qualifier — dropped, see S3 Shape
        status: cancelled
      - id: s3-emit-ts
        content: Carry each form through src/emit-ts/*.ts so --emit-ts writes it back, with an emit-ts control case per form — see S3 Shape
        status: pending
      - id: s3-docs
        content: Retire the S3 negatives under Retired negatives, update docs/LANGUAGE.md near lines 3056 and 3203, docs/guide/language/modules.md, the cookbook and nish-cmp file exit entries, and docs/AI.md — see Docs per stage
        status: pending
  - id: s5-destructure-spread
    title: WP107 S5 — parameter destructuring and array-literal spread
    goal: A destructured parameter and a spread inside an array literal compile, each as the explicit loads or the one sized copy a reader would write by hand
    verification: tests/cases destructure_param and spread_array_literal each have a golden .ll, an llvm-as pass, a native round trip and a Node differential; reject_spread_self_append refuses xs = [...xs, x] on a local and on a field and names push; reject_destructure_default keeps NL2774; reject_destructure_rest_object, reject_spread_iterable and the rewritten nested-pattern and spread-call negatives pass; the array rest element follows the S5 decision; the S5 negatives under Retired negatives are retired with their sweep pins; every command under Verification passes
    issue: 3535
    todos:
      - id: s5-nested
        content: Nested patterns — dropped, see S5 Shape
        status: cancelled
      - id: s5-param
        content: Accept a destructured parameter by binding a hidden parameter and destructuring it at entry, keeping the function's symbol and ABI as the plain form's — see S5 Shape
        status: pending
      - id: s5-rest
        content: Keep refusing the array rest element with a message naming xs[0] and xs.slice(1), rewriting reject_destructure_rest and reject_destructure_for_of_rest to it, and refuse an object rest element under a new code — see S5 Shape
        status: pending
      - id: s5-spread
        content: Accept array-literal spread of arrays of the literal's element type as one allocation sized from the parts — see S5 Shape
        status: pending
      - id: s5-self-append
        content: Refuse an array literal that spreads the variable or field it is assigned back to, under a new code naming push, with a negative for a local, a field and an element target — see S5 Shape
        status: pending
      - id: s5-docs
        content: Retire the S5 negatives under Retired negatives, update docs/guide/language/destructuring.md and arrays-and-strings.md, docs/LANGUAGE.md near line 2052, the cookbook and nish-cmp file exit entries, and docs/AI.md — see Docs per stage
        status: pending
  - id: s7-math-number
    title: WP107 S7 — the rest of Math and Number
    goal: Every Math and Number member Node 26 has that takes and gives numbers compiles with V8's exact bits, as the existing members do
    verification: tests/cases math_inverse_trig, math_hyperbolic, math_log_family, math_cbrt and number_predicates each print, on a table of special and random inputs, the bits Node 26.13.1 prints; reject_math_cbrt_f32 and reject_number_isnan_string pass; node tests/run.js math_ passes; THIRD_PARTY_NOTICES.md and std/math.ts name each new fdlibm file; every command under Verification passes
    issue: 3537
    todos:
      - id: s7-port
        content: Port fdlibm's cbrt, log2, log10, log1p, expm1, asin, acos, sinh, cosh, tanh, asinh, acosh and atanh into std/math.ts with their notices, and extract an exported atanF64 from the s_atan.c core atan2F64 already holds, with the atan2 instruction row checked and every moved std/math.ts pin regenerated — see S7 Shape
        status: pending
      - id: s7-builtins
        content: Wire the new Math members and Math.fround into src/checker/builtins.ts (SUPPORTED_BUILTINS near line 652 and the arity rules beside isF64Binary near line 78), scanMathCalls in src/checker/checker.ts near line 4589, the emit-ts helper list in src/emit-ts/edits.ts and src/codegen/builtins.ts, with runtime/nish.d.ts doc comments — see S7 Shape
        status: pending
      - id: s7-number
        content: Add Number.isInteger, isNaN, isFinite and isSafeInteger and the Number constants, as folds where the argument type's whole range decides the answer — see S7 Shape
        status: pending
      - id: s7-radix
        content: Accept n.toString(radix) on integer types with a constant radix from 2 to 36 in src/checker/members.ts and the emitter, refusing a non-constant radix and f64 under new codes, with a case against Node's digits for every radix and a tests/link negative per new code — see S7 Shape
        status: pending
      - id: s7-docs
        content: Update the Math table in docs/LANGUAGE.md near line 10694, the guide's numbers section, docs/reference/ and the instruction baseline for any new math row, and docs/AI.md — see Docs per stage
        status: pending
      - id: s7-bench
        content: Add bench rows for the new Math and Number functions beside the math and std-math-kernel rows in bench/instructions.json as new baselines, which guard later changes and claim no comparison, since no std/math call exists for them today — see No memory or performance regression
        status: pending
  - id: s8-collections
    title: WP107 S8 — array, string and Set methods outside WP105
    goal: The array, string and Set methods WP105 does not take compile with Node's answer on every input they accept, the string ones only where nish/text's function gives Node's answer on non-ASCII text too
    verification: tests/cases arr_at_reverse, arr_copy_methods, arr_from_length, str_methods_text, str_repeat and set_algebra each have a golden .ll, an llvm-as pass, a native round trip and a Node differential that covers negative indexes, empty inputs, NaN and non-ASCII text (NBSP, U+FEFF, \v and an astral character); set_algebra prints [4,3] for {1,2,3,4}.intersection({4,3}) and for the reverse call, as Node does; reject_arr_from_iterable, reject_set_algebra_mixed, reject_arr_at_scalar, reject_arr_with_spliced, reject_str_at_charat, reject_str_codepointat, reject_str_split_empty and reject_str_pad_method pass; reject_arr_shift_splice refuses shift, unshift and splice and names the rewrite; the supported-method lists pinned in tests/cases/reject_arr_method_unknown.err and reject_str_method_unknown.err are regenerated; every command under Verification passes
    issue: 3538
    todos:
      - id: s8-array
        content: Add at (on arrays of a nullable element type only), lastIndexOf, reverse, toReversed and toSorted to src/checker/arrays.ts ARRAY_METHODS and std/array.ts, and refuse with, toSpliced, shift, unshift and splice under new codes naming the rewrite — see S8 Shape
        status: pending
      - id: s8-array-from
        content: Add Array.from with a length object and a mapping arrow as the existing new-array path, refusing any other source under a new code — see S8 Shape
        status: pending
      - id: s8-string
        content: First make std/text.ts trim, trimStart and trimEnd strip ECMAScript's WhiteSpace and LineTerminator set, then add repeat, trim, trimStart, trimEnd, split with a non-empty separator and replaceAll with a non-empty pattern as string methods in src/checker/members.ts STRING_METHODS, and refuse at, charAt, codePointAt and the padStart and padEnd methods under new codes naming the rewrite — see S8 Shape
        status: pending
      - id: s8-set
        content: Add union, intersection, difference, symmetricDifference, isSubsetOf, isSupersetOf and isDisjointFrom to Set in std/collections.ts with the order ECMAScript's algorithm gives, which for intersection walks the smaller set — see S8 Shape
        status: pending
      - id: s8-docs
        content: Update docs/guide/language/arrays-and-strings.md and maps-and-sets.md, docs/LANGUAGE.md's method lists, docs/reference/ and the cookbook, and docs/AI.md — see Docs per stage
        status: pending
  - id: s9-es2026
    title: WP107 S9 — hex and base64
    goal: Hex and base64 encode and decode as nish/ free functions over u8[], with a decoder that answers a Result where Node throws
    verification: tests/link u8_hex_base64 prints Node's strings for every valid input and each malformed-input Result, checked against Node through the emit-ts path, since a decoder that answers a Result is not Node's API; a tests/run.js check fails when the base64 decoder stops using the constant-time std/crypto/base64url.ts core; reject_u8_from_base64_unchecked passes; the decoder's docs/security record and index row land; node scripts/security-scope.mjs passes; every command under Verification passes
    issue: 3539
    todos:
      - id: s9-map
        content: The getOrInsert and getOrInsertComputed methods on Map — dropped, see S9 Shape
        status: cancelled
      - id: s9-names
        content: Six more typed-array names — dropped, see S9 Shape
        status: cancelled
      - id: s9-codec
        content: Add the hex and base64 codec as nish/ free functions over u8[] with no method spelling, the base64 decoder built on the constant-time std/crypto/base64url.ts core and answering a Result, with every option Node 26 takes or a named refusal — see S9 Shape
        status: pending
      - id: s9-security
        content: Write the decoder's docs/security record and its README row, with a before-after test per finding — see S9 Shape
        status: pending
      - id: s9-docs
        content: Update the guide page for the codec, docs/reference/, the cookbook and docs/AI.md — see Docs per stage
        status: pending
      - id: s9-bench
        content: Add a bench row for the hex and base64 codec beside std-base64-encode in bench/instructions.json — see No memory or performance regression
        status: pending
  - id: s11-text-retire
    title: WP107 S11 — one spelling for a string operation
    goal: An operation that has a string method is spelled only as the method, so nish/text stops exporting trim, trimStart, trimEnd, split, replaceAll and contains
    verification: tests/link reject_text_retired refuses an import of each of the six names under one new code whose message names the method; git grep finds no caller left in std, src, tests, examples, bench or docs; splitLimit(text, "", -1) still splits into code points and the refusal of an empty split names it; node tests/nish-cmp.js --no-sidecars shows only the declared entries; every command under Verification passes
    issue: 3807
    todos:
      - id: s11-callers
        content: Move the std callers (net/oidc.ts, term-probe.ts, credential.ts, release.ts and the text.ts doc example) and every test, example, bench and guide caller to the methods — see S11 Shape
        status: pending
      - id: s11-refuse
        content: Remove the six exports and refuse an import of each under a new code naming the method, with a tests/link negative and the DECLARED entries — see S11 Shape
        status: pending
      - id: s11-docs
        content: Update docs/LANGUAGE.md, docs/AI.md, the guide's strings and standard-library pages and docs/reference/ — see S11 Shape
        status: pending
  - id: s6-class-sugar
    title: WP107 S6 — getters, setters and static members stay refused
    goal: Cancelled by the owner on 2026-12-22 — a property read stays a field load, and a function has one spelling
    verification: Nothing ships from this stage; the refusal messages it owned land in S10
    issue: 3536
    status: cancelled
    todos:
      - id: s6-accessors
        content: Accept get and set accessors as methods called at a property read or assignment, with interfaces and typed JSON leaving accessors out of the field layout — see S6 Shape
        status: cancelled
      - id: s6-static
        content: Accept static methods as top-level functions named under the class, and static readonly fields with a constant initializer as module constants, refusing a mutable static field under a new code — see S6 Shape
        status: cancelled
      - id: s6-param-props
        content: Keep refusing parameter properties, rewrite reject_cls_param_property's message to name the field and assignment and the fact that node --experimental-strip-types refuses the form, and give it an S10 row — see S6 Shape
        status: cancelled
      - id: s6-hash-private
        content: Keep refusing #x under a new code naming the private keyword, lexing PRIVATE_IDENT as a member name so the refusal is not a syntax error — see S6 Shape
        status: cancelled
      - id: s6-docs
        content: Retire the S6 negatives under Retired negatives, update docs/LANGUAGE.md near lines 3713-3735, docs/guide/language/classes-and-interfaces.md, the cookbook and nish-cmp file exit entries, and docs/AI.md — see Docs per stage
        status: cancelled
---

# WP107 — the TypeScript a ported program still trips on

## Context

The question was which TypeScript features Nish still lacks, counting everything TypeScript 7.1 accepts and not only what 7.x added. TypeScript 7.0 (2026-07-08) changed one language rule, the Unicode inference of template-literal types. TypeScript 7.1 (2026-12-17) added import attributes in ambient modules, source-phase imports, and the ES2026 library: `Map.prototype.getOrInsert`, `Uint8Array` hex and base64, `Math.sumPrecise`, `Iterator.concat`, `Error.isError` and `Array.fromAsync`. So "what is left" is mostly the older language and library surface.

Each form below was compiled with the seed, nish 0.73.0 (`build/seed/bin/nish probe.ts -o /dev/null`), one program per form. Every one is refused today:

| Form | Today's message |
| --- | --- |
| `x satisfies T` | `Unsupported expression in Phase 1: SatisfiesExpression` |
| `import type { P }` | `Type-only imports are not supported` |
| `;` alone | `Unsupported statement in Phase 1: EmptyStatement` |
| `a ** b` | `` Unsupported binary operator `**` `` |
| `x ??= 3`, `b ||= c` | syntax error at `??=` / `||=` |
| `export { a }`, `export { a } from`, `export * from` | `` `export { ... }` / `export * from` are not supported `` |
| `import * as L` | `Namespace imports ... are not supported` |
| `[i32, string]` | `` expected a type name, found `[` `` |
| `const { i: { v } } = o` | `A nested destructuring pattern is not supported` |
| `({ a }: O) => a` | `Destructured parameters are not supported` |
| `const [h, ...t] = xs` | `A rest element in a destructuring pattern is not supported` |
| `[...a, 3]`, `f(...a)` | `Spread in array literals is not supported`, `Spread arguments are not supported` |
| `get dbl()` | `Getters and setters are not supported` |
| `static make()`, `static readonly K` | `` `static` members are not supported `` |
| `constructor(readonly x: i32)` | `Parameter properties ... are not supported` |
| `#x` | syntax error at `PRIVATE_IDENT` |
| `Math.cbrt/log2/log10/asin/acos/atan/tanh` | `` Unknown builtin `Math.cbrt` `` |
| `Number.isInteger`, `Number.isNaN` | `Unknown builtin` |
| `a.at/reverse/splice/shift/lastIndexOf/toSorted` | `` Unknown method `at` on i32[] `` |
| `s.at/charAt/repeat/trim/split` | `` Unknown method `charAt` on string `` |
| `Array.from({ length }, f)` | `` Unknown builtin `Array.from` `` |
| `set.union(b)` | `` Unknown member `union` on `Set<i32>` `` |
| `new Uint8Array(4)` | `` Unknown class `Uint8Array` `` |
| `m.getOrInsert(k, v)` | method missing; `nish/map` has the free function |

These already compile: the `private` keyword, `parseFloat`, an async `main`, and flat object and array destructuring. A default in a destructuring pattern does not: `const { x = 1 } = o` and `const [a = 2] = xs` are refused with NL2774, `A default in a destructuring pattern is not supported`.

The `src/` paths in this plan are the ones after #3529 grouped `src/` into folders: `src/syntax/parser.ts`, `src/checker/` (checker, members, arrays, builtins, generics, program, annotations, validator), `src/analysis/bounds.ts`, `src/codegen/` (builtins, arrays, tbaa), `src/emit-ts/`, `src/interop/` and `src/features/` (collections, module-storage). A line number is a hint; grep the symbol named beside it.

Other plans already cover part of the surface, and this plan does not repeat it:

| Plan | Covers |
| --- | --- |
| [wp105-array-string-api](wp105-array-string-api.plan.md) (#3152) | reduce, find, array and string includes, Unicode case mapping; it refuses reduceRight, findLast, findLastIndex, concat, flat and flatMap, and puts shift, unshift and splice out of its scope as O(n) |
| [wp104-interface-extends](wp104-interface-extends.plan.md) (#3148) | `interface A extends B`, deferred by the owner on 2026-12-22, so the form stays refused and has an S10 row |
| [wp106-let-capture](wp106-let-capture.plan.md) (#3156) | an arrow that reads or assigns a captured `let` |
| [wp32-map](wp32-map.plan.md) S8 (#1862) | `for (const [k, v] of m)`, with no tuple type |
| [wp60-dyn-dispatch](wp60-dyn-dispatch.plan.md) (#1872) | dynamic dispatch |
| [wp28-compatibility-mode](wp28-compatibility-mode.plan.md) | try/catch, generators, inheritance, under `--compat` |
| [wp18-generics](wp18-generics.plan.md) G9, G10 | return-only inference, explicit type arguments |
| [wp65-lexer-surface](wp65-lexer-surface.plan.md) S4 | `n.toString()` with no argument, refused, naming the template literal |

## Approach

- **Exact or refused.** Each accepted form gives the answer Node 26.13.1 gives, the Node that CI pins, for every input it accepts. Where Node's answer depends on something Nish cannot see, or Node throws, the form is refused with a code that names the rewrite, as WP105 does.
- **Nothing that compiles today moves, except what a stage lists.** Each stage turns refusals into programs. A program that compiled before keeps its IR, and an unlisted nish-cmp difference on one is a defect. A stage lists two kinds of movement in advance, each with its `DECLARED` entry: the corpus programs it flips from refused to compiling (`file: "exit"`), and the panic-site strings that move because it adds lines to a `std/` file (`std/<file>.ts:LINE:COL` in every program that reaches that file), plus any IR a `std/` refactor moves, such as `atan2F64` calling `atanF64` in S7.
- **Lower to what exists.** Each new form lowers to a path the compiler already proves and measures: `satisfies` to an annotation, `??=` to a null check and a store, a spread to a sized copy. No stage adds a runtime representation the prover has not seen. So a form that would need one, such as an optional scalar (`i32 | null`, refused today with "a scalar has no null value"), is refused, not given a new representation inside this plan.
- **One spelling where Nish has one.** Strict rules are what keep a model from writing bad Nish, and every second spelling of one thing is one more form to recognise and one more place for a cost to hide. A form that duplicates an existing spelling is accepted only when ported code needs it unchanged, Node's type stripping runs it, and it costs exactly what its twin costs. Otherwise it stays refused with a message naming the one spelling. Each stage's `docs/AI.md` edit names the house spelling where two remain. The owner applied this rule to every stage on 2026-12-22 and dropped what fails it: `**`, `||=`, `&&=`, `export *`, `import * as`, nested patterns, `f(...xs)`, getters, setters, static members, `with`, `toSpliced`, `getOrInsert` as a method and the six typed-array names. Each is a row under S10 Kept refusals.
- **No hidden quadratic, no hidden allocation.** A form whose ordinary use in a loop is quadratic (`shift` as a queue, `[h, ...t]` recursion) or allocates per call where the hand-written form does not (`s.charAt(i)` against `s.charCodeAt(i)`) is refused with the rewrite, so the cost is spelled in the source.
- **The rolling freeze applies.** `src/` may not use any form this plan adds until the release after it ships.
- **Stage order.** S1, S4 and S10 come first (decided by the owner on 2026-12-22): S1's forms erase, and S10 writes the refusals down with S4's tuple row, so it is the rule the later stages are held to. S2, S3, S5, S7, S8 and S9 are independent of each other. S11 comes last, after a release that ships S8 and WP105 S2. S6 is cancelled.
- **No memory or performance regression.** Each new form lowers to the IR of its hand-written spelling, so it can cost no more than the code a user writes today; the stage proves it, it does not assume it — see No memory or performance regression.
- **Better LLM-written Nish.** A model writes TypeScript by reflex. Each form this plan accepts is one fewer rewrite a model has to know, and each form it keeps refusing gets a message that names the rewrite. `docs/AI.md` is the card a model reads, so every stage moves it in the same PR — see Better LLM-written Nish.
- **One stage per PR.** S7 and S8 are the largest. If one grows past a single reviewable PR, split it at its todos.

## S1 Shape

- `e satisfies T` is checked as an annotation: `e` gets `T` as its contextual type, as `const x: T = e` gives it. That matters because most `satisfies` in ported code sits on an object literal, and a Nish object literal needs a contextual class or interface type ("Object literal needs a contextual class or interface type"). Keeping "`e`'s own type" would refuse that common case. Where `e` already has a type, it keeps it, and that type must be `T` itself or a class that implements `T`. A mismatch gets a new code whose message names both types. `docs/AI.md` names the annotation as the house spelling.
- `import type { P }`, `import { type P, f }`, and `export type` re-exports of types bind only type names. A type-only name used as a value is refused under a new code. `reject_import_type_only` is retired.
- An empty statement is no statement. It also covers the `;` after a class body and after a function declaration.
- `reject_satisfies` (`Unsupported expression in Phase 1: SatisfiesExpression`) and `reject_stmt_empty` are retired with `reject_import_type_only`.
- None of these changes IR. A new `tests/run.js` erase check compiles each S1 case and a twin with the form removed, and fails when the two `.ll` files differ. No such check exists today, so S1 adds it. Panic messages embed `file:line:col` (`c"tests/cases/err_chain_object.ts:19:14"`), so the twin is made by replacing the form's characters with spaces in place, never by deleting them, and each later site keeps its column. The check reuses that rule for every twin under No memory or performance regression.

### Decided — `as T` and `as const`

`as T` is refused today, even when `T` is the expression's own type (`AsExpression`). Options:
1. Accept `as T` only where `T` is the expression's own type, or an interface it implements, and refuse every narrowing cast. It erases exactly as `satisfies` does.
2. **Keep refusing every `as`, and point the message at an annotation or `satisfies` (Recommended).** A rule with no exceptions is one a model learns; an `as` that works in some places teaches it to reach for `as` everywhere, and the narrowing casts it then writes are refused one by one. An upcast to an interface is also not obviously an erasure in Nish, where a class value and an interface value may not share a representation.

`as const` on an object literal makes TypeScript infer readonly literal types, and on an array it makes a readonly tuple. Nish infers neither. Options:
1. **Keep refusing it, and name a string enum or a `readonly` field in the message (Recommended).**
2. Accept it on a primitive literal only, where it changes nothing.

`as const` is a syntax error today (`` expected a type name, found `const` ``), so option 1 still needs a parser change that recognises it and a new code with its `tests/link` negative. Todo `s1-as` carries the decided options.

**Decided by the owner on 2026-12-21: option 2 for `as T` and option 1 for `as const`, as recommended.**

## S2 Shape

- `a ??= b` evaluates `a`'s receiver and index once. It evaluates `b` and stores only when `a` is null. After `x ??= v`, `x` narrows to non-null. The case `o.f ??= g()` checks that `g` is not called when `o.f` is not null, and that `o` is evaluated once.
- It is a statement, not a value, by WP110's rule for every assignment.

**Decided by the owner on 2026-12-22: `??=` only.** These stay refused, each with a message naming the rewrite and an S10 row:

- `a ** b` and `a **= b`. `Math.pow(a, b)` is the one spelling on `f64`, and `x * x` on integers, where the overflow check is the one `*` has. A second spelling would also need an integer power with its own panic site.
- `a ||= b` and `a &&= b`. They take booleans only, since Nish has no truthiness, so they never mean what a model writes them for (`s ||= "d"`). `if (!a) a = b` says it, and the message names `??=` for a nullable.

## S3 Shape

- `export { a, b as c }` exports declarations of this module. `export { a } from "./m"` and `export { a as b } from "./m"` re-export. Each resolves to the declaration's own symbol, so no stub or wrapper is emitted. `tests/link` checks that two importers of one name share one `define`.
- `--emit-ts` writes each form back, so a program's TypeScript output stays a module that Node loads.
- `export default` and default imports stay refused. They go in S10's Kept refusals table, with the named-export rewrite.

**Decided by the owner on 2026-12-22: every exported and imported name is written down.** `export * from` hides what a module exports, and two stars can make a name ambiguous; `import * as L` is a second way to name an import. Both stay refused, with a message naming the export list and the named import.

## S4 Shape

This stage was first written as "a tuple is an anonymous record laid out as a class, returned through the struct return the class path uses". No such struct return exists: a function returning a class instance calls `nish_alloc_struct` on every call (0.73.0, `@mk` returning a two-field class), because wp17 §2 refused a register-pair ABI. Lowered that way, `return [a, b]`, the reason a port writes a tuple, becomes one arena allocation per call where two out-parameters or a packed `Pair` cost none. An array of such tuples is also the array-of-structs layout `std/pair.ts` documents as the slower shape. And wp23 §5 already decided against tuple syntax, for `nish/pair`, on the cost to the grammar, mangling, `sameType`, DWARF and every interop generator. So the stage started with a decision, and the answer is to keep refusing tuples.

### Decided — tuples

1. **Keep refusing tuple types, and give the S10 row the rewrite: `Pair<A, B>` from `nish/pair` for a returned pair, parallel arrays for a stored one (Recommended).** This keeps wp23 §5's answer and keeps one spelling for a returned pair.
2. Accept a narrow tuple that costs what `Pair` costs:
   - only `readonly [A, B]`, with a fixed length and scalar or pointer elements;
   - held as SSA values in a local, returned packed or by value exactly as `nish/pair`'s `Pair` is, never through `nish_alloc_struct`, which a `tests/run.js` check counts in the `.ll`;
   - a constant index only (`t[0]`), which gives each element its own type;
   - refused under new codes: a computed index, optional, rest and labelled elements, `===` on tuples (Node compares identity, which a value tuple does not have), a tuple as an array element or class field, and a mutable tuple;
   - typed JSON writes an array, as Node does.

   The design note `docs/wp107-ts-surface.md` answers wp23 §5 point by point and lists every reader of struct layout that must learn the type before code lands: start from `src/checker/structs.ts`, `src/codegen/tbaa.ts`, `src/emit-ts/records.ts`, `src/interop/header.ts`, `src/interop/abi.ts` and `src/features/module-storage/`.

**Decided by the owner on 2026-12-21: option 1, as recommended.**

## S5 Shape

- A default stays refused (NL2774): Nish has no `undefined`, no optional field and no out-of-range read that yields a value, so a default has nothing to apply to. The flat path has no default rule to reuse.
- A destructured parameter is a hidden parameter destructured at entry. The function's symbol, ABI and `--emit-ts` signature are those of the plain form. A function reference to it keeps the parameter's type.
- Object rest (`{ a, ...r }`) is refused under a new code, because `r`'s type is a record no declaration names.
- `[...a, x, ...b]` with `a` and `b` arrays of the literal's element type is one allocation of the summed length, filled by copies. Spreading a `Map`, `Set` or string is refused under a new code, which names the loop.
- **An array literal may not spread what it is assigned back to.** `xs = [...xs, x]` copies the whole array to add one element, so a loop of it is quadratic, and it is the append a model writes first. It is refused under a new code naming `xs.push(x)`, wherever the target of the assignment (a local, a field or an element) is also a spread part of the literal. `ys = [...xs, x]` is accepted, because the copy is the point there.

**Decided by the owner on 2026-12-22: destructured parameters and array-literal spread, and no more.** These stay refused, each with an S10 row:

- A nested pattern (`const { i: { v } } = o`). Two flat patterns read the same fields and name the middle value.
- `f(...xs)`. Node gives the callee a fresh array, so an exact answer is a copy the call does not show. A callee that takes an array is passed `xs`. `reject_param_spread_call` stays, with that message.

### Decided — the array rest element

`const [h, ...t] = xs` is `xs.slice(1)`, one allocation of `n - 1` elements. Written the way a model writes head-and-tail recursion, it is O(n²) time and arena memory, with nothing in the source that says so. Options:
1. **Keep refusing it, and name `xs[0]` and `xs.slice(1)` in the message, so the copy is spelled where it happens (Recommended).** `reject_destructure_rest` and `reject_destructure_for_of_rest` are rewritten to the new message, not retired.
2. Accept it as `slice(1)`, state the copy on the guide page, and add a `docs/AI.md` row that names an index loop for recursion over an array.

**Decided by the owner on 2026-12-21: option 1, as recommended.**

## S6 Shape

**Cancelled by the owner on 2026-12-22.** `o.total` looks like a field read, and a getter behind it could loop, allocate or panic. A static method is a second way to write a top-level function, and a `static readonly` field is a second way to write a module constant. All three stay refused, with S10 rows naming the method, the function and the constant. The typed JSON form `static readonly json = { ... }` keeps its meaning. The messages this stage owned, for parameter properties and `#x`, move to `s10-messages`. What follows is the record of the two decisions of 2026-12-21, which stand.

- A parameter property (`constructor(private readonly x: T)`) stays refused. It is not erasable: `node --experimental-strip-types` refuses it, as it refuses `enum`, so accepting it would break the path that runs a Nish program unmodified under Node, and TypeScript's own `erasableSyntaxOnly` flag points the same way. It is also a second spelling of a field and an assignment. `reject_cls_param_property` is kept, its message rewritten to name that rewrite, and it gets an S10 row.

### Decided — `#x`

`#x` is a second spelling of `private x`. A class may declare both `#x` and `x`, and Node runs that (a probe printed 3), so an emitted name that is the field's plain name would make the two collide. Options:
1. **Keep refusing `#x`, with a message naming the `private` keyword (Recommended).** One spelling, and nothing to mangle. The lexer still learns `PRIVATE_IDENT`, so the refusal names the rewrite instead of being a syntax error.
2. Accept `#x` under the `private` keyword's rule, plus the check that the name is used only inside the class, with its own name in every table that keys by field name (the struct layout, DWARF, `--emit-ts` records, typed JSON), and refuse a class that declares both `#x` and `x` under a new code.

**Decided by the owner on 2026-12-21: option 1, as recommended.**
- Abstract classes stay refused, because they need inheritance. They go in S10's table.

## S7 Shape

- V8 computes these functions with its fdlibm port (`ieee754.cc`), so a port of the same fdlibm sources gives the same bits. That is how `std/math.ts` already does `sin`, `atan2`, `exp`, `log` and `pow` (`THIRD_PARTY_NOTICES.md` line 590). The new files are FreeBSD msun's `s_cbrt.c`, `e_log2.c`, `e_log10.c`, `s_log1p.c`, `s_expm1.c`, `e_asin.c`, `e_acos.c`, `e_sinh.c`, `e_cosh.c`, `s_tanh.c`, `s_asinh.c`, `e_acosh.c` and `e_atanh.c`. `std/math.ts` has no `atan` function today: the `s_atan.c` core sits inside `atan2F64` (near line 534) with its `atanhi` and `atanlo` tables, so `atan` extracts that core as an exported `atanF64`, and `atan2F64` calls it, with `math_atan2`'s output unchanged. That refactor moves the IR of every program that calls `atan2`, and the added lines move every `std/math.ts:LINE:COL` pin: the stage lists both, regenerates the pins, gives the moved corpus programs `DECLARED` entries, and reads the `math_atan2` instruction row against the base commit, since an added call can raise it.
- Each case runs a table of special values (±0, ±Infinity, NaN, subnormals, the domain edges) and a few thousand seeded random inputs, and compares the bits with Node 26.13.1's output, which is committed as `expected.out`.
- `Math.fround` is a round trip through `f32`. `Math.f16round` is in Node 26. Add it only if the half-float conversion is exact on every target; otherwise refuse it by name.
- `Number.isInteger`, `isNaN` and `isFinite` fold to `true` or `false` on an integer argument type, and are one or two compares on `f64`. `isSafeInteger` folds to `true` only where the type's whole range fits in ±(2^53 − 1), so on `i8` through `i32` and `u8` through `u32`; on `i64` and `u64` it is a range compare, and a case checks 2^53 on both. `Number.MAX_SAFE_INTEGER`, `MIN_SAFE_INTEGER`, `EPSILON`, `MAX_VALUE`, `MIN_VALUE`, `POSITIVE_INFINITY`, `NEGATIVE_INFINITY` and `NaN` are constants.
- `Math.sumPrecise` is out, because Node 26.13.1 lacks it (`node -e 'Math.sumPrecise'` is `undefined`).

### Decided — `n.toString(radix)`

WP65 S4 refuses `n.toString()` with no argument and names the template literal instead. `n.toString(16)` has no template-literal spelling. Options:
1. **Accept `toString(radix)` on integer types only, with a constant radix from 2 to 36 (Recommended).** It gives Node's digits, and a non-constant radix is refused. `f64` stays refused, because V8's radix digits for fractions are their own algorithm.
2. Keep it refused, and add a `toStringRadix` function to `nish/text`.

Today `n.toString(16)` gives `` Unknown method `toString` on i32 ``. Todo `s7-radix` carries option 1, and keeps WP65 S4's no-argument refusal as it is.

**Decided by the owner on 2026-12-21: option 1, as recommended.**

## S8 Shape

- Arrays: `at(i)` takes a negative index from the end and gives `T | null` where Node gives `undefined`, so it is accepted only where `T` is a type with a null value (a class, an interface, an array, a string, a function reference). On a scalar element type `T | null` does not exist, so it is refused under a new code that names `xs[xs.length - 1]` and the length check. `lastIndexOf` uses `indexOf`'s compare. `reverse` works in place and returns the receiver. `toReversed` and `toSorted` return a copy. `with` and `toSpliced` stay refused (decided by the owner on 2026-12-22): each copies the whole array to change one place, and the message names `const ys = xs.slice()` and the assignment, or `filter` for a removal. WP105 owns `includes` and `find`; S8 adds neither.
- `Array.from({ length: n }, (_, i) => e)` is the `new Array(n)` fill path with the arrow inlined. Any other source (a `Set`, a string, a `Map`) is refused under a new code until a stage takes it.
- The `nish/text` functions these methods repeat are retired by S11, one release later.
- Strings: a method spelling is accepted only where the `std/text.ts` function gives Node's answer on every string, non-ASCII included. Nish strings are UTF-8 bytes, so they do not all qualify as they stand:
  - `std/text.ts` `trim`, `trimStart` and `trimEnd` strip only space, tab, `\n` and `\r`. ECMAScript also strips `\v`, `\f`, NBSP, U+FEFF, U+1680, U+2000–U+200A, U+2028, U+2029, U+202F, U+205F and U+3000. The functions are fixed to that set first, which is a `std/` behaviour change with its own `DECLARED` entries and guide line, and then the methods land.
  - `split` and `replaceAll` give Node's pieces with a non-empty separator or pattern on well-formed text, because a UTF-8 match and a UTF-16 match fall on the same characters. An empty separator splits between code points in `std/text.ts` and between UTF-16 code units in Node, so it is refused under a new code whose message names `splitLimit(s, "", -1)`, which splits into code points and stays in `nish/text`. An empty `replaceAll` pattern leaves the text unchanged in `std/text.ts` and inserts between UTF-16 code units in Node, so it is refused too, with a message naming a loop. A separator or pattern the prover cannot show to be non-empty is a panic site, as a `repeat` count it cannot show to be non-negative is.
  - `padStart` and `padEnd` count width in `length` units, bytes natively and UTF-16 code units under Node, and their own doc comment shows `padEnd("é", 3, " ")` differing. The method spellings are refused under a new code that names the `nish/text` functions and their byte count.
  - `at` and `charAt` index bytes natively and code units under Node, and each call allocates a one-character string where `charCodeAt` allocates nothing. Both are refused under a new code naming `charCodeAt`.
  - `codePointAt` would give `i32 | null`, which does not exist, so it is refused under a new code naming `charCodeAt` and the surrogate-pair arithmetic, until a stage gives `nish/text` a code-point reader.
  - `repeat` is new, one allocation sized to its result. A negative count is refused, or panics as `--allow-panics` permits, because Node throws a RangeError.
- Both plans add names to `ARRAY_METHODS` (`src/arrays.ts` line 55) and `STRING_METHODS` (`src/members.ts` line 1544), and both lists are pinned in `tests/cases/reject_arr_method_unknown.err` and `reject_str_method_unknown.err`. Whichever lands second merges the lists and regenerates both files.
- `std/text.ts` has no `repeat`, so that is a new function.
- Set: the seven ES2025 methods take a `Set<T>` of the same `T`. The result's iteration order is the one ECMAScript's algorithms give, which is not always the receiver's. `union` and `symmetricDifference` give the receiver's order, then the argument's new members. `intersection` walks the smaller set: Node prints `[4,3]` for `new Set([1,2,3,4]).intersection(new Set([4,3]))` and also for the reverse call. The case checks order, not only membership, and covers both sizes.

### Decided — `shift`, `unshift` and `splice`

WP105 leaves these three out because each moves every later element, so a loop of `shift` is quadratic. Ported code uses `shift` for queues and `splice` to remove an element. Options:
1. Accept all three with Node's length and return rules, and state the O(n) cost on the guide page. A port compiles unchanged, and the cost is the one Node's arrays have when V8 does not optimise them.
2. **Keep refusing them, add them to S10's table with the rewrite (a head index for a queue, `filter` for a removal), and point the refusal at it (Recommended).** `while (q.length > 0) { const x = q.shift() }` is the queue a model writes first, and under option 1 it compiles and is quadratic with no word from the compiler. A refusal that names the head index puts the cost in the source, which is the point of strict rules. A `nish/` deque can take these names later, in its own plan.

**Decided by the owner on 2026-12-21: option 2, as recommended.**

## S9 Shape

**Decided by the owner on 2026-12-22: the codec only.** Two parts of this stage are dropped, each with an S10 row:

- `m.getOrInsert(k, v)` as a method. `getOrInsert(m, k, v)` from `nish/map` has the lowering, and one spelling is enough. `getOrInsertComputed` has no function either: a `get`, a null check and a `set` say when the work runs.
- `Uint8Array`, `Int8Array`, `Uint16Array`, `Int16Array`, `Uint32Array` and `BigUint64Array`. Each would be a second name for `u8[]`, `i8[]`, `u16[]`, `i16[]`, `u32[]` or `u64[]`. The message for each names its array type. The four names accepted today (`Int32Array`, `Float32Array`, `Float64Array`, `BigInt64Array`) stay.

- Under Node a `u8[]` built from an array literal is a plain array, which has no `toHex`, so the method spellings would only be exact on a real `Uint8Array`. The decision below gives the codec as free functions only, so no call depends on which kind of array it gets. A decoder that answers a `Result` is not Node's API, so `u8_hex_base64` cannot run unmodified under Node: it is checked against Node through the emit-ts path, and the stage claims no more.
- `toHex(bytes)` and `toBase64(bytes, { alphabet, omitPadding })` encode, as `nish/` free functions over `u8[]`. `fromHex(s)` and `fromBase64(s, { alphabet, lastChunkHandling })` decode and answer `Result<u8[], ...>` where Node throws a SyntaxError. A call that ignores the Result is refused, as `Temporal`'s fallible calls are. The method spellings (`bytes.toHex()`, `Uint8Array.fromBase64`) and `setFromHex` and `setFromBase64` are refused by name, naming the free functions. They are kept out until asked for.
- The decoders read untrusted text, and a model will decode keys and tokens with them, so the base64 decoder is built on the constant-time core of `std/crypto/base64url.ts` (masks, no secret-indexed table), not on `std/base64.ts`, whose table lookup is documented as "pixels, not secrets". A `tests/run.js` check fails when the decoder stops calling that core. They land with a `docs/security/` record: scope, constant-time claim and what it covers, whitespace and padding handling, `lastChunkHandling`'s three modes, and the length bound. Each property gets a failing check, as the CLAUDE.md citation rules require.

### Decided — compile-time `bytes` and `text` imports

TypeScript 7.1 types `import data from "./f.bin" with { type: "bytes" }`, and Node 26 does not load it. Phase 0 refuses every import attribute, saying no release could give one a meaning (`reject_import_attributes`, `docs/LANGUAGE.md` near line 3214). Options:
1. **Keep the refusal, and record it in S10's table with the reason that Node cannot run the program unchanged (Recommended).**
2. Accept `type: "bytes"` and `type: "text"` as compile-time embedding into a constant `u8[]` or `string`, and accept that the program then needs a loader under Node.

**Decided by the owner on 2026-12-21: option 1, as recommended.**

### Decided — what a `Uint8Array` is

On 2026-12-21 the owner chose plain aliases of the arrays over a nominal type, with the codec as free functions. On 2026-12-22 the owner dropped the six new names, so `Uint8Array` stays refused and `u8[]` is the one name. The codec stays free functions with no method spelling, so Node never calls `toHex` on a plain array.

## Retired negatives

Each stage deletes the `tests/cases` negatives whose form it accepts, the pins of that form in the five `reject_*_sweep_together` files (`tests/run.js` near line 12664, each pin a `line:col NLcode`), and the `docs/LANGUAGE.md` lines that name them. The CLAUDE.md grep of `docs/wp*.md`, `docs/MASTER_PLAN.md` and `tests/**` comments for each name and its message runs before the stage pushes.

| Stage | Negatives retired or rewritten |
| --- | --- |
| S1 | `reject_satisfies`, `reject_stmt_empty`, `reject_import_type_only` |
| S2 | none; `reject_op_exponent`, `reject_op_exponent_template` and `reject_exponent_assign_local` stay, with the message naming `Math.pow` |
| S3 | `reject_export_list`; `reject_namespace_import` stays, with the message naming the named import |
| S5 | `reject_arr_spread`, `reject_param_destructured`; `reject_param_spread_call`, `reject_destructure_nested`, `reject_destructure_nested_object` and `reject_destructure_for_of_nested` stay, with the rewrite in the message; `reject_destructure_rest` and `reject_destructure_for_of_rest` are rewritten, not retired, under the rest-element decision's option 1 (an object rest keeps a refusal, under its new code) |
| S10 | none; `reject_cls_accessor`, the `reject_cls_static*` and `reject_cls_method_static*` family, `reject_cls_ctor_static` and `reject_cls_param_property` stay, with the rewrite in the message and their pins in `reject_cls_sweep_together` regenerated |

A negative whose form stays refused under the new rule (an object rest) is rewritten to the new code, not deleted. Each stage reads its rows' `.ts` files to sort them before it starts.

## S11 Shape

**Decided by the owner on 2026-12-22: one spelling for a string operation.** A program that can write both `trim(s)` and `s.trim()` has two forms to recognise and one meaning. The method is the one a model writes, so the function goes.

- `trim`, `trimStart`, `trimEnd`, `split` and `replaceAll` leave `nish/text`'s exports, and `contains` with them, whose method is WP105 S2's `includes`. The functions stay in `std/text.ts` as what the methods lower to.
- Importing one is refused under a new code that names the method. That breaks a program that compiles today, so it is `feat!`, with `file: "exit"` `DECLARED` entries for the corpus programs it flips.
- It waits for a release that ships both S8 and WP105 S2. The seed compiles `src/`, and a program needs one release in which both spellings work, to move.
- `padStart`, `padEnd`, `splitLimit`, `splitLines`, `splitWhitespace`, `asciiUpper`, `asciiLower` and the rest have no method that gives the same answer, and stay.
- The `std/` callers today are `std/net/oidc.ts` (`trim`), `std/term-probe.ts` (`replaceAll`), `std/credential.ts` and `std/release.ts` (`split`). `src/` has none.

## No memory or performance regression

Every stage holds these, and its PR body shows each result:

| Guard | How it is checked |
| --- | --- |
| The sugar costs what its spelling costs | A `tests/run.js` check compiles each new form and its hand-written twin and fails when the `.ll` differs: `satisfies`, `import type` and `;` against the program without them (S1's erase check), `x ??= v` against `if (x === null) x = v` (S2), an export list against inline exports (S3), a destructured parameter against a plain one (S5), each string method against the `std/text.ts` function it lowers to, called by its internal name so that the twin outlives S11 (S8). Each twin keeps the form's line and column by padding with spaces, so panic-site `file:line:col` strings match. Each check is run once with the lowering broken and must fail then. |
| No new allocation hides in a form | A form whose result size is known before it runs (an array spread, `toSorted`, `toReversed`, `Array.from({ length })`, `repeat`) allocates once, sized to its result, never in a grow loop. A form whose size is not (a set operation, `split`) allocates what its hand-written loop allocates, and says so on the guide page. A `tests/run.js` check counts the allocation calls in each case's `.ll` and fails on one more. A claim that a form allocates nothing names the forms it holds for and the check that pins it. |
| No instruction count rises | `node bench/run.mjs --instructions --check`, read against the same check run at the base commit in the same container, shows no rise. A stage that adds runtime work adds its rows: S7's Math and Number functions, S8's array and string methods where they replace a loop, S9's codec beside `std-base64-encode`. |
| No new unproven index | `node tests/run.js selfhost` passes its ratchet: every index the new lowerings emit is one `src/bounds.ts` proves, or the form refuses. A `std/` addition that removes or adds a panic site follows the instruction-count rule in `CLAUDE.md`. |
| Nothing that compiles today moves, except what the stage lists | `node tests/nish-cmp.js --no-sidecars` shows no IR change on a program that compiled before the stage, except the movements the stage listed in advance (see Approach), each with its `DECLARED` entry. A stage that adds lines to a `std/` file greps `std/<file>.ts:[0-9]` and `"module":"std/<file>.ts"` across `tests/` and `docs/` and regenerates every pin. |

A stage that cannot meet a guard does not land the form. It keeps the form refused and records why under S10.

## Better LLM-written Nish

The aim is that a model porting TypeScript writes Nish that compiles on the first try more often. Three things move with each stage:

- **The card.** `docs/AI.md` is what a model reads before it writes Nish. Each stage that accepts a form deletes its row from "What you must unlearn" (line 188) or "Lines that type-check and are still refused" (line 272) and adds a `<!-- nish:ok -->` example of the form. The existing `tests/run.js` check "docs/AI.md and docs/guide: the examples compile" (near line 37321) then fails if the form ever stops compiling. New builtins go into "The builtins, in full" and "Map and Set".
- **The messages.** Each refusal a stage keeps or adds names the rewrite in its message, as WP105's codes do. A message that only says "not supported" is rewritten.
- **The kept refusals.** S10 puts every refusal that stays in one guide page, links it from `docs/AI.md`, and gives each a row in "What you must unlearn" with a `<!-- nish:err NLxxxx -->` example. The same check then fails when a row's form starts compiling or changes its code.

The examples check is the measure. It is a fixed corpus of the forms a model writes by reflex, each with its expected outcome, and it runs on every CI push.

## S10 Kept refusals

This table seeds the guide page and the `tests/run.js` check. Each row is a form TypeScript accepts and Nish keeps refusing, the reason, and the rewrite:

| Form | Why it stays refused | Rewrite |
| --- | --- | --- |
| Non-discriminated unions, string-literal unions, overloads | values have one fixed layout | a string enum, a discriminated union |
| `interface B extends A` | decided in WP104: deferred until a port needs it | list every field in `B` |
| `extends` on a class, `abstract` | no inheritance in strict mode (compat plan C7, cancelled 2026-12-22) | `implements` and a free function |
| `try`/`catch`/`throw` | no unwinding | `Result<T, E>` |
| `instanceof`, `typeof`, `in`, `delete`, `void` | no runtime type tags | a discriminant field |
| optional parameters | every call passes every argument | a default |
| optional interface fields | every field has a fixed slot | a class field with a default |
| `export default`, default imports | one name per symbol | a named export |
| `as const`, `as` | decided in S1: no exceptions to learn | an annotation, an enum, `satisfies` |
| parameter properties | not erasable: Node's type stripping refuses them | a field and an assignment in the constructor |
| `#x` | decided in S6: a second spelling of `private` | `private x` |
| tuple types | decided in S4, as wp23 §5 did: a returned tuple would allocate per call | `Pair<A, B>` from `nish/pair`, parallel arrays |
| a default in a destructuring pattern | no `undefined` and no optional field, so a default has nothing to apply to | a plain binding |
| an array rest element | decided in S5: the copy is spelled where it happens | `xs[0]` and `xs.slice(1)`, an index loop |
| `xs = [...xs, x]` | decided in S5: copies the array to add one element, quadratic in a loop | `xs.push(x)` |
| a nested destructuring pattern | decided in S5: hides the middle value | two flat patterns |
| `f(...xs)` | decided in S5: a copy the call does not show | pass `xs` to an array parameter |
| `a ** b`, `a **= b` | decided in S2: a second spelling | `Math.pow(a, b)`, `x * x` |
| `a \|\|= b`, `a &&= b` | decided in S2: no truthiness | `if (!a) a = b`; `if (a === null) a = b` on a nullable, `??=` once S2 lands |
| getters and setters | decided in S6: a field read that can loop, allocate or panic | a method |
| static methods, fields and blocks | decided in S6: a second spelling of a module's functions and constants | a top-level function, a module `const` |
| `export * from` | decided in S3: hides what the module exports | import each name from the module that declares it; an export list once S3 lands |
| `import * as L` | decided in S3: a second spelling of an import | named imports |
| `m.getOrInsert`, `m.getOrInsertComputed` | decided in S9: one spelling | `getOrInsert` from `nish/map`; a `get`, a null check and a `set` |
| `Uint8Array` and the five other unaccepted typed-array names | decided in S9: a second name for an array | `u8[]`, `i8[]`, `u16[]`, `i16[]`, `u32[]`, `u64[]` |
| `shift`, `unshift`, `splice` | decided in S8: quadratic as a queue | a head index, `filter` |
| `with`, `toSpliced` | decided in S8: a whole copy to change one place | `slice()` and an assignment, `filter` |
| `reduceRight`, `findLast`, `findLastIndex` | decided in WP105 S1: a rare second direction | a `for` loop counting down |
| `concat`, `flat`, `flatMap` | decided in WP105 S2: a second spelling of an append | a `push` loop; `[...a, ...b]` once S5 lands |
| `at` on a scalar array, `codePointAt` | `i32 \| null` does not exist | an index with a length check |
| `s.at`, `s.charAt`, string `padStart` and `padEnd`, an empty `split` or `replaceAll` pattern | UTF-8 bytes against Node's UTF-16 units, and a string per call | `charCodeAt`; `padStart`, `padEnd` and `splitLimit(s, "", -1)` from `nish/text`; a loop for the empty pattern |
| object rest, `Object.keys` and `Object.entries` | the result's record or element type has no declaration | name the fields |
| inline object types, mapped, conditional, `keyof`, `Partial`, `Record<string, T>` | types are declared classes and interfaces | a class, `Map<string, T>` |
| type predicates (`p is P`) | narrowing is by null and discriminant only | a null check |
| user `[Symbol.dispose]`, `Symbol.iterator` | `using` takes only compiler-emitted disposals (std resources per WP99) | a `close` method |
| tagged templates | no template-strings array value | a function call |
| nested function declarations, object-literal methods | functions are top-level or arrows | a top-level function or an arrow |
| `const enum` | every enum member already folds | `enum` |
| default type arguments | type arguments are inferred | pass the type |
| generators, `for await`, `Iterator.*`, `Array.fromAsync` | no suspended frames (compat plan C6, cancelled 2026-12-22) | a loop |
| `bigint`, `symbol`, `Proxy`, `Reflect`, `eval`, regex literals, `WeakMap`, `WeakRef`, `Intl`, `structuredClone` | no runtime for them | `i64` or `u64`, `nish/regex` |
| namespaces, decorators, `declare global`, dynamic `import()`, `import.meta`, import attributes, `import defer`, source-phase imports | modules are compile-time source | named imports |
| `Math.sumPrecise`, `Error.isError`, `Promise.allKeyed` | not in Node 26.13.1, or no error object | a loop, `Result` |

- This stage lands before the ones that build S2, S3, S5, S8 and S9, so the page lists only forms that stay refused, never one a later stage accepts. A message names only a rewrite that compiles when it ships: where the better rewrite waits on a later stage (`??=`, an export list, `[...a, ...b]`), that stage adds it to the message, and a stage that gives a row a new code moves the row in the same PR.
- The check compiles one program per row and expects that row's code. Some rows refuse with a syntax error or an `Unknown builtin` message and no code (`as const`, type predicates such as `a is A`), so each row carries its expected code or, for those, its exact message. When an earlier stage of this plan, or a later plan, makes a row compile, the check fails until the row moves off the page.
- Rewrite `docs/LANGUAGE.md`'s "Rejected by the checker" section (about lines 19707-20125) from the same table, because parts of it are stale.

## Docs per stage

Each stage that accepts a form ships what `docs/ARCHITECTURE.md` → "How to add a construct" lists:

- a golden `.ll`, an `llvm-as` pass, a native round trip and at least one negative;
- the `docs/LANGUAGE.md` rule, with the retired refusals' names removed;
- a cookbook entry regenerated by `docs/cookbook/regen.sh`;
- its `docs/guide/language/` page, and `docs/reference/` regenerated where `std/` or `runtime/nish.d.ts` moved;
- `tests/self/goldens/checked/` regenerated, and `tests/differential/goldens.js --update` for new positive cases;
- each new code's `tests/link` negative and reference page;
- a grep of `docs/wp*.md`, `docs/MASTER_PLAN.md` and `tests/**` comments for the old refusal's wording;
- `docs/AI.md` moved as Better LLM-written Nish says;
- the guards under No memory or performance regression, with their results in the PR body.

## Out of scope

- Everything that the plans in the Context table cover.
- Dynamic dispatch, inheritance, exceptions and generators outside `--compat`.
- `Map.entries()` stored or returned as tuples: S4 keeps tuple types refused, so a stored pair is `nish/pair`'s `Pair`.
- Using any new form inside `src/`. The rolling freeze keeps that until the next release.
- `Iterator.concat`, `Iterator.zip`, `Promise.allKeyed`, `RegExp.escape` and source-phase imports.
- Moving the repository's own type-check to TypeScript 7. That is a toolchain change, not a language feature. TypeScript 7.1.2 passes `tsconfig.json` and `tsconfig.wasm32.json` unchanged, but its package drops the old JS API, which 14 import sites in 13 files use (`git grep -E 'from "typescript"|require\("typescript"\)'`, plus `node_modules/typescript/lib` in `scripts/gen-reference.mjs`). It belongs in its own plan.

## Tests

Mirror the existing tests:
- `tests/cases/destructure_array` for S5;
- `tests/cases/math_atan2` and `math_hypot` for S7;
- WP105's case layout for S8;
- `tests/link/json_ref` for a module-level link case in S3.

Each new refusal gets a `tests/link` `expected.err`. Each accept or refuse branch in `src/` is run once with the branch reverted, and must fail then, before it is cited.

## Verification

Per stage, before pushing:

```
npm run check
npm run lint
npm run lint:dead
node docs/check-links.mjs
node tests/run.js <each case the stage adds>
node tests/run.js performance
node tests/run.js selfhost
node bench/run.mjs --instructions --check
WASI_SYSROOT=/usr node tests/run.js wasi
NISH=build/nish bash docs/cookbook/regen.sh --check
node tests/nish-cmp.js --no-sidecars
node scripts/gen-reference.mjs --check
node examples/break-web/build.mjs --check
```

Before those commands, regenerate what the stage moves: `node tests/self/goldens.js --update` (with `--seed build/seed/bin/nish` when `build/nish` is not built) and `node tests/differential/goldens.js --update` for new positive cases, and read the diff. Run `bash scripts/fetch-seed.sh --force` if the seed is stale. Read the instructions check against the same check run at the base commit in the same container. Then CI's nine `test` shards green on the head, with each shard's skip count read.
