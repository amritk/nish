---
name: WP107 — the TypeScript a ported program still trips on
priority: 370
overview: Nish 0.73.0 still refuses many forms that TypeScript 7.1 and Node 26 accept and that ported code uses daily — satisfies, ??=, **, export lists, tuples, nested and parameter destructuring, spread, getters, static methods, about forty Math, Number, array, string and Set builtins, and ES2026's Map getOrInsert and Uint8Array hex and base64. Each stage accepts one family with Node's exact answer, or records why the form stays refused. Every program that compiles today keeps its IR, each new form costs no more memory or instructions than its hand-written spelling, and docs/AI.md moves with each stage so a model writes the form on the first try. A last stage writes down the by-design refusals.
issue: 3530
stages:
  - id: s1-erasable
    title: WP107 S1 — forms that erase — satisfies, import type, the empty statement
    goal: Forms that change no value — x satisfies T, import type and the type modifier on a name, and a lone semicolon — compile to what the same program without them compiles to
    verification: tests/cases satisfies_erase, import_type_erase and empty_statement each have a golden .ll equal to the program without the form, an llvm-as pass and a native round trip; the tests/run.js erase check passes on all three; reject_satisfies_mismatch and reject_import_type_value pass; reject_satisfies, reject_stmt_empty and reject_import_type_only are retired with their sweep pins; node tests/run.js satisfies import_type empty_statement passes; every command under Verification passes
    issue: 3531
    todos:
      - id: s1-satisfies
        content: Accept SatisfiesExpression in src/parser.ts and src/checker.ts as the operand's own type, refusing a T the operand's type is not assignable to under a new code — see S1 Shape
        status: pending
      - id: s1-import-type
        content: Accept import type and the type modifier on one name in src/parser.ts and the module loader, binding only type names and refusing a value use under a new code — see S1 Shape
        status: pending
      - id: s1-empty
        content: Accept EmptyStatement in src/parser.ts and src/validator.ts as no statement — see S1 Shape
        status: pending
      - id: s1-as
        content: Apply the as T and as const decision in src/parser.ts and src/checker.ts, with a case per accepted form and a tests/link negative per new code — see S1 Shape
        status: pending
      - id: s1-erase-check
        content: Add the tests/run.js erase check that compiles each S1 case and its twin with the form removed and fails when their .ll differ — see S1 Shape
        status: pending
      - id: s1-docs
        content: Retire the S1 negatives under Retired negatives, update docs/LANGUAGE.md (the import rules near line 3207, the expression list), docs/guide/language/modules.md and types.md, docs/IR_COOKBOOK.md entries and the tests/nish-cmp.js file exit entries for each corpus program the stage flips, and docs/AI.md — see Docs per stage
        status: pending
  - id: s2-operators
    title: WP107 S2 — the exponent operator and the logical assignments
    goal: Exponentiation and the assignments that only store when they must compile with Node's answer and Node's evaluation order
    verification: tests/cases op_exponent, op_nullish_assign and op_logical_assign each have a golden .ll, an llvm-as pass, a native round trip and a Node differential; a field target and an element target each run their receiver once and store only when Node stores; reject_exponent_i32_overflow names the panic site under the no-panic default; reject_op_exponent, reject_op_exponent_template and reject_exponent_assign_local are retired with their sweep pins; every command under Verification passes
    issue: 3532
    todos:
      - id: s2-pow
        content: Lex and parse the exponent operator and its compound assignment with right associativity and the unary-operand refusal TypeScript gives, lower f64 to the same call node Math.pow builds, so it takes whichever path Math.pow takes in that program, and integers to a checked power — see S2 Shape
        status: pending
      - id: s2-logical-assign
        content: Lex and parse the nullish, or and and assignments, lowering each to a branch that evaluates the target's receiver once and stores only on the taken side, with null narrowing after the nullish form — see S2 Shape
        status: pending
      - id: s2-bounds
        content: Teach src/bounds.ts the integer power's range where both operands are proved, so a proved power adds no panic site, with a check in tests/run.js that fails without the rule — see S2 Shape
        status: pending
      - id: s2-docs
        content: Retire the S2 negatives under Retired negatives, update docs/LANGUAGE.md's operator table, docs/guide/language/types.md, the cookbook and the par-reduce operator list near docs/LANGUAGE.md line 5293, and docs/AI.md — see Docs per stage
        status: pending
  - id: s3-modules
    title: WP107 S3 — export lists, re-exports and namespace imports
    goal: The module forms a library's index file is written in — export lists with renames, re-exports and namespace imports read as a qualifier — resolve to the same symbols as the named forms they stand for
    verification: tests/link cases export_list, reexport_named, reexport_star and namespace_import each build and print their expected.out; reject_namespace_import_value (the namespace used as a value), reject_reexport_star_clash and reject_export_list_unknown pass; reject_namespace_import and reject_export_list are retired with their sweep pins; every command under Verification passes
    issue: 3533
    todos:
      - id: s3-export-list
        content: Accept a local export list with renames in the module loader, binding each exported name to its declaration's symbol — see S3 Shape
        status: pending
      - id: s3-reexport
        content: Accept a named re-export and a star re-export, refusing two star sources that export one name under a new code — see S3 Shape
        status: pending
      - id: s3-namespace
        content: Accept a namespace import whose binding is used only as the qualifier of a call, a type or a constant, refusing any other use under a new code — see S3 Shape
        status: pending
      - id: s3-emit-ts
        content: Carry each form through src/emit-ts-*.ts so --emit-ts writes it back, with an emit-ts control case per form — see S3 Shape
        status: pending
      - id: s3-docs
        content: Retire the S3 negatives under Retired negatives, update docs/LANGUAGE.md near lines 3056 and 3203, docs/guide/language/modules.md, the cookbook and nish-cmp file exit entries, and docs/AI.md — see Docs per stage
        status: pending
  - id: s4-tuples
    title: WP107 S4 — fixed tuples
    goal: A tuple type of fixed length is a value with one fixed layout that a function can return, a local can hold and a destructuring can take apart, so a pair no longer needs a declared class
    verification: tests/cases tuple_return, tuple_destructure, tuple_array_element and tuple_field each have a golden .ll, an llvm-as pass, a native round trip and a Node differential; reject_tuple_index_dynamic, reject_tuple_optional_element, reject_tuple_rest_element and reject_tuple_length_mismatch pass; every command under Verification passes
    issue: 3534
    todos:
      - id: s4-design
        content: Write the tuple section of docs/wp107-ts-surface.md with the layout, equality, copy and JSON rules, and the readers of struct layout in src/ that must learn a tuple — see S4 Shape
        status: pending
      - id: s4-parse-check
        content: Parse tuple types and literals in src/parser.ts and src/annotations.ts and check them in src/checker.ts, refusing a non-constant index, an optional element and a rest element under new codes — see S4 Shape
        status: pending
      - id: s4-emit
        content: Lower a tuple as an anonymous record in src/structs.ts and the emitters, reusing the class path, so a returned pair is passed as a struct return — see S4 Shape
        status: pending
      - id: s4-docs
        content: Add docs/guide/language/tuples.md with its scalar.config.json route, the docs/LANGUAGE.md rule, the cookbook entry and the line-8430 sentence that says a tuple has no parser, and docs/AI.md — see Docs per stage
        status: pending
  - id: s5-destructure-spread
    title: WP107 S5 — nested and parameter destructuring, rest elements and spread
    goal: The rest of destructuring and spread compiles — nested patterns, destructured parameters, an array rest element, array-literal spread and a spread call into a rest parameter — each as the explicit loads, slice or copy a reader would write by hand
    verification: tests/cases destructure_nested, destructure_param, destructure_rest_array, spread_array_literal and spread_call_rest each have a golden .ll, an llvm-as pass, a native round trip and a Node differential; reject_destructure_rest_object, reject_spread_call_fixed_params and reject_spread_iterable pass; the S5 negatives under Retired negatives are retired with their sweep pins; every command under Verification passes
    issue: 3535
    todos:
      - id: s5-nested
        content: Accept nested object and array patterns, with defaults at any level, by lowering each to the flat loads the existing destructuring path emits — see S5 Shape
        status: pending
      - id: s5-param
        content: Accept a destructured parameter by binding a hidden parameter and destructuring it at entry, keeping the function's symbol and ABI as the plain form's — see S5 Shape
        status: pending
      - id: s5-rest
        content: Accept an array rest element as a slice from the pattern's length, and refuse an object rest element under a new code — see S5 Shape
        status: pending
      - id: s5-spread
        content: Accept array-literal spread of arrays of the literal's element type as one allocation sized from the parts, and a spread call only into a callee's rest parameter of the same element type — see S5 Shape
        status: pending
      - id: s5-docs
        content: Retire the S5 negatives under Retired negatives, update docs/guide/language/destructuring.md and arrays-and-strings.md, docs/LANGUAGE.md near line 2052, the cookbook and nish-cmp file exit entries, and docs/AI.md — see Docs per stage
        status: pending
  - id: s6-class-sugar
    title: WP107 S6 — getters, setters, static members, parameter properties and hash-private fields
    goal: The class forms that add no dynamic dispatch compile as the methods, top-level functions, constants and fields they stand for
    verification: tests/cases cls_accessor, cls_static_method, cls_static_readonly, cls_param_property and cls_hash_private each have a golden .ll, an llvm-as pass, a native round trip and a Node differential; reject_cls_static_mutable_field and reject_cls_accessor_on_interface pass; the S6 negatives under Retired negatives are retired and the reject_cls_sweep_together pins in tests/run.js near line 12689 move with them; every command under Verification passes
    issue: 3536
    todos:
      - id: s6-accessors
        content: Accept get and set accessors as methods called at a property read or assignment, with interfaces and typed JSON leaving accessors out of the field layout — see S6 Shape
        status: pending
      - id: s6-static
        content: Accept static methods as top-level functions named under the class, and static readonly fields with a constant initializer as module constants, refusing a mutable static field under a new code — see S6 Shape
        status: pending
      - id: s6-param-props
        content: Accept parameter properties with public, private, protected or readonly as a field declared first and assigned at the constructor's entry — see S6 Shape
        status: pending
      - id: s6-hash-private
        content: Lex PRIVATE_IDENT as a member name and accept hash-private fields and methods as the private keyword's rule — see S6 Shape
        status: pending
      - id: s6-docs
        content: Retire the S6 negatives under Retired negatives, update docs/LANGUAGE.md near lines 3713-3735, docs/guide/language/classes-and-interfaces.md, the cookbook and nish-cmp file exit entries, and docs/AI.md — see Docs per stage
        status: pending
  - id: s7-math-number
    title: WP107 S7 — the rest of Math and Number
    goal: Every Math and Number member Node 26 has that takes and gives numbers compiles with V8's exact bits, as the existing members do
    verification: tests/cases math_inverse_trig, math_hyperbolic, math_log_family, math_cbrt and number_predicates each print, on a table of special and random inputs, the bits Node 26.13.1 prints; reject_math_cbrt_f32 and reject_number_isnan_string pass; node tests/run.js math_ passes; THIRD_PARTY_NOTICES.md and std/math.ts name each new fdlibm file; every command under Verification passes
    issue: 3537
    todos:
      - id: s7-port
        content: Port fdlibm's cbrt, log2, log10, log1p, expm1, asin, acos, sinh, cosh, tanh, asinh, acosh and atanh into std/math.ts with their notices, and extract an exported atanF64 from the s_atan.c core atan2F64 already holds — see S7 Shape
        status: pending
      - id: s7-builtins
        content: Wire the new Math members and Math.fround into src/builtins.ts (SUPPORTED_BUILTINS near line 652 and the arity rules beside isF64Binary near line 78), scanMathCalls in src/checker.ts near line 4610, the emit-ts helper list in src/emit-ts-edits.ts near line 763 and src/emit-builtins.ts, with runtime/nish.d.ts doc comments — see S7 Shape
        status: pending
      - id: s7-number
        content: Add Number.isInteger, isNaN, isFinite and isSafeInteger and the Number constants, as folds where the argument is an integer type — see S7 Shape
        status: pending
      - id: s7-radix
        content: Apply the n.toString(radix) decision in src/members.ts and the emitter, with a case against Node's digits for every radix and a tests/link negative per new code — see S7 Shape
        status: pending
      - id: s7-docs
        content: Update the Math table in docs/LANGUAGE.md near line 10694, the guide's numbers section, docs/reference/ and the instruction baseline for any new math row, and docs/AI.md — see Docs per stage
        status: pending
      - id: s7-bench
        content: Add bench rows for the new Math and Number functions beside the math and std-math-kernel rows in bench/instructions.json, each against the hand-written std/math call it replaces — see No memory or performance regression
        status: pending
  - id: s8-collections
    title: WP107 S8 — array, string and Set methods outside WP105
    goal: The array, string and Set methods WP105 does not take compile with Node's answer, the string ones as the method spelling of nish/text's functions
    verification: tests/cases arr_at_reverse, arr_change_by_copy, arr_splice_shift, arr_from_length, str_methods_text, str_at_charat_repeat and set_algebra each have a golden .ll, an llvm-as pass, a native round trip and a Node differential that covers negative indexes, empty inputs and NaN; reject_arr_from_iterable and reject_set_algebra_mixed pass; the supported-method lists pinned in tests/cases/reject_arr_method_unknown.err and reject_str_method_unknown.err are regenerated; every command under Verification passes
    issue: 3538
    todos:
      - id: s8-array
        content: Add at, lastIndexOf, reverse, toReversed, toSorted, toSpliced and with to src/arrays.ts ARRAY_METHODS and std/array.ts, and shift, unshift and splice as the decision says — see S8 Shape
        status: pending
      - id: s8-array-from
        content: Add Array.from with a length object and a mapping arrow as the existing new-array path, refusing any other source under a new code — see S8 Shape
        status: pending
      - id: s8-string
        content: Add at, charAt, repeat, trim, trimStart, trimEnd, padStart, padEnd, split, replaceAll and codePointAt as string methods in src/members.ts STRING_METHODS, delegating to std/text.ts where it has the function — see S8 Shape
        status: pending
      - id: s8-set
        content: Add union, intersection, difference, symmetricDifference, isSubsetOf, isSupersetOf and isDisjointFrom to Set in std/collections.ts with Node's insertion order — see S8 Shape
        status: pending
      - id: s8-docs
        content: Update docs/guide/language/arrays-and-strings.md and maps-and-sets.md, docs/LANGUAGE.md's method lists, docs/reference/ and the cookbook, and docs/AI.md — see Docs per stage
        status: pending
  - id: s9-es2026
    title: WP107 S9 — Map getOrInsert and Uint8Array hex and base64
    goal: The ES2026 calls TypeScript 7.1's lib and Node 26 have and a Nish program wants compile — the getOrInsert methods on Map, the Uint8Array family of names, and Uint8Array's hex and base64 encoders and decoders, with a decoder that answers a Result where Node throws
    verification: tests/cases map_get_or_insert_method and typed_array_names have a golden .ll, an llvm-as pass and a native round trip, and a tests/run.js check fails when their .ll differs from the nish/map and u8[] spellings; tests/link u8_hex_base64 prints Node's strings and each malformed-input Result, and a Node differential runs it unchanged; reject_u8_from_base64_unchecked passes; the decoder's docs/security record and index row land; node scripts/security-scope.mjs passes; every command under Verification passes
    issue: 3539
    todos:
      - id: s9-map
        content: Accept m.getOrInsert(k, v) as the MAP_GET_OR_INSERT lowering and m.getOrInsertComputed(k, f) as a new template and role, through the Map member table in src/members.ts near line 1445, src/generics.ts near line 253, src/program.ts, src/emit-map.ts and std/map.ts — see S9 Shape
        status: pending
      - id: s9-names
        content: Add Uint8Array, Int8Array, Uint16Array, Int16Array, Uint32Array and BigUint64Array at every reader of the typed-array names listed in S9 Shape, with the supported-types message in src/annotations.ts and src/codes.ts rewritten — see S9 Shape
        status: pending
      - id: s9-codec
        content: Add toHex and toBase64 on a Uint8Array and Uint8Array.fromHex and fromBase64 answering a Result, as std/ functions next to std/base64.ts reached through member and builtin entries in src/arrays.ts and src/builtins.ts, with every option Node 26 takes or a named refusal — see S9 Shape
        status: pending
      - id: s9-security
        content: Write the decoder's docs/security record and its README row, with a before-after test per finding — see S9 Shape
        status: pending
      - id: s9-docs
        content: Correct docs/LANGUAGE.md line 15462's claim that JavaScript's Map has no call for getOrInsert, and update maps-and-sets.md, the reference and the cookbook, and docs/AI.md — see Docs per stage
        status: pending
      - id: s9-bench
        content: Add a bench row for the Uint8Array hex and base64 codec beside std-base64-encode in bench/instructions.json, and a tests/run.js check that the method and the nish/map free function give equal .ll — see No memory or performance regression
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
        content: Rewrite docs/LANGUAGE.md's Rejected by the checker section to the compiler's current refusals, dropping the forms earlier stages accept — see S10 Kept refusals
        status: pending
      - id: s10-check
        content: Add the tests/run.js check that compiles one program per kept refusal and expects that row's code, or its message where the refusal is a syntax error or an unknown builtin — see S10 Kept refusals
        status: pending
      - id: s10-ai-card
        content: Sweep docs/AI.md against the compiler — every accepted form leaves What you must unlearn and Lines that type-check and are still refused with a nish-ok example, every kept refusal is a row naming its rewrite and links the not-supported page — see Better LLM-written Nish
        status: pending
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

These already compile: the `private` keyword, `parseFloat`, an async `main`, and flat object and array destructuring with defaults.

Other plans already cover part of the surface, and this plan does not repeat it:

| Plan | Covers |
| --- | --- |
| [wp105-array-string-api](wp105-array-string-api.plan.md) (#3152) | reduce, reduceRight, find, findLast, findLastIndex, array and string includes, concat, flat, flatMap, Unicode case mapping; it puts shift, unshift and splice out of its scope as O(n) |
| [wp104-interface-extends](wp104-interface-extends.plan.md) (#3148) | `interface A extends B` |
| [wp106-let-capture](wp106-let-capture.plan.md) (#3156) | an arrow that reads or assigns a captured `let` |
| [wp32-map](wp32-map.plan.md) S8 (#1862) | `for (const [k, v] of m)`, with no tuple type |
| [wp60-dyn-dispatch](wp60-dyn-dispatch.plan.md) (#1872) | dynamic dispatch |
| [wp28-compatibility-mode](wp28-compatibility-mode.plan.md) | try/catch, generators, inheritance, under `--compat` |
| [wp18-generics](wp18-generics.plan.md) G9, G10 | return-only inference, explicit type arguments |
| [wp65-lexer-surface](wp65-lexer-surface.plan.md) S4 | `n.toString()` with no argument, refused, naming the template literal |

## Approach

- **Exact or refused.** Each accepted form gives the answer Node 26.13.1 gives, the Node that CI pins, for every input it accepts. Where Node's answer depends on something Nish cannot see, or Node throws, the form is refused with a code that names the rewrite, as WP105 does.
- **Nothing that compiles today moves.** Each stage turns refusals into programs. A program that compiled before keeps its IR, and a nish-cmp difference on one is a defect, not a `DECLARED` entry. The exceptions are the corpus programs a stage flips from refused to compiling, which get `file: "exit"` entries.
- **Lower to what exists.** Each new form lowers to a path the compiler already proves and measures: `satisfies` to its operand, `**` to `Math.pow`, a static method to a top-level function, a tuple to an anonymous record, a spread to a sized copy. No stage adds a runtime representation the prover has not seen.
- **The rolling freeze applies.** `src/` may not use any form this plan adds until the release after it ships.
- **Stage order is by dependency, then reach.** S1 and S2 are small and independent. S4 and S5 are independent of each other: tuple destructuring is S4's own case, and a destructured tuple parameter lands with whichever of the two lands second. S9 is "those": the ES2026 calls the first answer recommended.
- **No memory or performance regression.** Each new form lowers to the IR of its hand-written spelling, so it can cost no more than the code a user writes today; the stage proves it, it does not assume it — see No memory or performance regression.
- **Better LLM-written Nish.** A model writes TypeScript by reflex. Each form this plan accepts is one fewer rewrite a model has to know, and each form it keeps refusing gets a message that names the rewrite. `docs/AI.md` is the card a model reads, so every stage moves it in the same PR — see Better LLM-written Nish.
- **One stage per PR.** S4, S5 and S6 are the largest. If one grows past a single reviewable PR, split it at its todos.

## S1 Shape

- `e satisfies T` checks that `e`'s type is assignable to `T` and keeps `e`'s type. In Nish, a type assignable to `T` is the type itself, or a class or interface that implements `T`. A mismatch gets a new code whose message names both types.
- `import type { P }`, `import { type P, f }`, and `export type` re-exports of types bind only type names. A type-only name used as a value is refused under a new code. `reject_import_type_only` is retired.
- An empty statement is no statement. It also covers the `;` after a class body and after a function declaration.
- `reject_satisfies` (`Unsupported expression in Phase 1: SatisfiesExpression`) and `reject_stmt_empty` are retired with `reject_import_type_only`.
- None of these changes IR. A new `tests/run.js` erase check compiles each S1 case and a twin with the form removed, and fails when the two `.ll` files differ. No such check exists today, so S1 adds it.

### Decision needed — `as T` and `as const`

`as T` is refused today, even when `T` is the expression's own type (`AsExpression`). Options:
1. **Accept `as T` only where `T` is the expression's own type, or an interface it implements, and refuse every narrowing cast (Recommended).** It erases exactly as `satisfies` does.
2. Keep refusing every `as`, and point the message at `satisfies`.

`as const` on an object literal makes TypeScript infer readonly literal types, and on an array it makes a readonly tuple. Nish infers neither. Options:
1. **Keep refusing it, and name a string enum or a `readonly` field in the message (Recommended).**
2. Accept it on a primitive literal only, where it changes nothing.

`as const` is a syntax error today (`` expected a type name, found `const` ``), so option 1 still needs a parser change that recognises it and a new code with its `tests/link` negative. Todo `s1-as` carries whichever option is taken.

If this is skipped, the stage takes both recommended options.

## S2 Shape

- `**` is right associative. TypeScript refuses a unary operand on its left (`-2 ** 2`), and Nish keeps that refusal. `**=` follows `*=`.
- On `f64`, `a ** b` lowers to the same call node `Math.pow(a, b)` builds, so it takes whichever path `Math.pow` takes in that program: `emitMathPow` (`src/emit-builtins.ts` near line 318, `llvm.pow.f64` with the two ECMAScript special cases) or `powF64` in `std/math.ts` where `scanMathCalls` (`src/checker.ts` near line 4610) routes `pow` to it. Node's answer is then exactly `Math.pow`'s, by construction.
- On integers, it is a checked power by squaring, with the overflow panic that `*` already has. A negative exponent on an integer type is refused, because Node gives a fraction. Where `src/bounds.ts` proves both operands' ranges, the result's range is proved too, and no panic site is added.
- `a ??= b`, `a ||= b` and `a &&= b` evaluate `a`'s receiver and index once. They evaluate `b` and store only on the side Node stores. After `x ??= v`, `x` narrows to non-null. The case `o.f ??= g()` checks that `g` is not called when `o.f` is not null, and that `o` is evaluated once.

## S3 Shape

- `export { a, b as c }` exports declarations of this module. `export { a } from "./m"` and `export * from "./m"` re-export. Each resolves to the declaration's own symbol, so no stub or wrapper is emitted. `tests/link` checks that two importers of one name share one `define`.
- A star re-export follows ECMAScript's rule. When two star sources export the same name, a module that imports that name is refused under a new code, because Node makes the name ambiguous.
- `import * as L from "./m"` binds `L` as a qualifier only. `L.f(x)`, `L.T` in a type and `L.K` for a constant are accepted. Passing, storing or printing `L` is refused under a new code, because a namespace object would need a runtime value.
- `export default` and default imports stay refused. They go in S10's Kept refusals table, with the named-export rewrite.
- `--emit-ts` writes each form back, so a program's TypeScript output stays a module that Node loads.

## S4 Shape

- `[A, B]` with a fixed length is a record with one field per element, laid out as a class with those fields. A function returning one uses the struct return the class path uses. An array of tuples is an array of that record.
- Indexing takes a constant index only, `t[0]`, and that also gives each element its own type. A computed index is refused under a new code.
- Optional elements (`[A, B?]`), rest elements (`[A, ...B[]]`) and labelled elements (`[x: A]`) are refused under new codes. They have no fixed layout or fixed meaning here. Labelled elements could come later.
- Equality, copying and typed JSON follow the class rules. JSON writes an array, as Node does. `readonly [A, B]` is accepted and checked as `readonly`.
- The design note `docs/wp107-ts-surface.md` lists every reader of struct layout that must learn the anonymous record before code lands. Start from `src/structs.ts`, `src/tbaa.ts`, `src/emit-ts-records.ts`, `src/interop-header.ts` and `src/module-storage.ts`.
- When this lands, WP32 S8 can widen to a stored or returned `m.entries()`. That is a follow-up, not this stage.

## S5 Shape

- A nested pattern is the flat pattern applied to a temporary. Defaults apply at each level with the rule the flat path has, where `undefined` cannot occur and only an absent optional field takes the default.
- A destructured parameter is a hidden parameter destructured at entry. The function's symbol, ABI and `--emit-ts` signature are those of the plain form. A function reference to it keeps the parameter's type.
- `const [h, ...t] = xs` binds `t` to `xs.slice(1)`, which is one allocation. Object rest (`{ a, ...r }`) is refused under a new code, because `r`'s type is a record no declaration names.
- `[...a, x, ...b]` with `a` and `b` arrays of the literal's element type is one allocation of the summed length, filled by copies. Spreading a `Map`, `Set` or string is refused under a new code, which names `Array.from` or the loop.
- `f(...xs)` is accepted only when `f`'s last parameter is a rest parameter of `xs`'s element type, and `xs` lands in it without a copy. Spreading into fixed parameters is refused, because the length is unknown.

## S6 Shape

- `get p()` and `set p(v)` are methods. `o.p` calls the getter and `o.p = v` calls the setter. A getter with no setter makes `o.p = v` an error, as in TypeScript. Accessors take no slot, so interfaces, typed JSON, the struct layout and `--emit-ts` records leave them out. An interface accessor is refused under a new code.
- `static m()` is a top-level function with a name mangled under the class. `C.m()` calls it, `this` in a static body is refused, and `C.m` as a function reference is accepted where a top-level function's is.
- `static readonly K: T = <constant>` is a module constant. A mutable static field is refused under a new code, because Nish forbids mutable module state. The typed JSON form `static readonly json = { ... }` keeps its meaning.
- A parameter property (`constructor(private readonly x: T)`) declares the field first in member order and assigns it at the constructor's entry, before the body, which is Node's order.
- `#x` is a field or method name that only the class body can use. It follows the `private` keyword's rule, plus the check that the name is used only inside the class. The emitted symbol is the field's plain name.
- Abstract classes stay refused, because they need inheritance. They go in S10's table.

## S7 Shape

- V8 computes these functions with its fdlibm port (`ieee754.cc`), so a port of the same fdlibm sources gives the same bits. That is how `std/math.ts` already does `sin`, `atan2`, `exp`, `log` and `pow` (`THIRD_PARTY_NOTICES.md` line 590). The new files are FreeBSD msun's `s_cbrt.c`, `e_log2.c`, `e_log10.c`, `s_log1p.c`, `s_expm1.c`, `e_asin.c`, `e_acos.c`, `e_sinh.c`, `e_cosh.c`, `s_tanh.c`, `s_asinh.c`, `e_acosh.c` and `e_atanh.c`. `std/math.ts` has no `atan` function today: the `s_atan.c` core sits inside `atan2F64` (near line 534) with its `atanhi` and `atanlo` tables, so `atan` extracts that core as an exported `atanF64`, and `atan2F64` calls it, with `math_atan2`'s output unchanged.
- Each case runs a table of special values (±0, ±Infinity, NaN, subnormals, the domain edges) and a few thousand seeded random inputs, and compares the bits with Node 26.13.1's output, which is committed as `expected.out`.
- `Math.fround` is a round trip through `f32`. `Math.f16round` is in Node 26. Add it only if the half-float conversion is exact on every target; otherwise refuse it by name.
- `Number.isInteger`, `isNaN`, `isFinite` and `isSafeInteger` fold to `true` or `false` on an integer argument type, and are one or two compares on `f64`. `Number.MAX_SAFE_INTEGER`, `MIN_SAFE_INTEGER`, `EPSILON`, `MAX_VALUE`, `MIN_VALUE`, `POSITIVE_INFINITY`, `NEGATIVE_INFINITY` and `NaN` are constants.
- `Math.sumPrecise` is out, because Node 26.13.1 lacks it (`node -e 'Math.sumPrecise'` is `undefined`).

### Decision needed — `n.toString(radix)`

WP65 S4 refuses `n.toString()` with no argument and names the template literal instead. `n.toString(16)` has no template-literal spelling. Options:
1. **Accept `toString(radix)` on integer types only, with a constant radix from 2 to 36 (Recommended).** It gives Node's digits, and a non-constant radix is refused. `f64` stays refused, because V8's radix digits for fractions are their own algorithm.
2. Keep it refused, and add a `toStringRadix` function to `nish/text`.

Today `n.toString(16)` gives `` Unknown method `toString` on i32 ``. Todo `s7-radix` carries whichever option is taken, and keeps WP65 S4's no-argument refusal as it is.

If this is skipped, the stage takes option 1.

## S8 Shape

- Arrays: `at(i)` takes a negative index from the end and gives `T | null` where Node gives `undefined`. `lastIndexOf` uses `indexOf`'s compare. `reverse` works in place and returns the receiver. `toReversed`, `toSorted`, `toSpliced` and `with` return a copy, and `with` refuses an out-of-range index under a new code, because Node throws there. WP105 owns `includes`, `find*`, `concat` and `flat*`; S8 adds none of them.
- `Array.from({ length: n }, (_, i) => e)` is the `new Array(n)` fill path with the arrow inlined. Any other source (a `Set`, a string, a `Map`) is refused under a new code until a stage takes it.
- Strings: the methods are the spelling of the `std/text.ts` functions that already exist (`trim`, `trimStart`, `trimEnd`, `split`, `padStart`, `padEnd`, `replaceAll`), with the same answer. `at`, `charAt` and `repeat` are new. `codePointAt` gives `i32 | null`. `repeat` with a negative count is refused, or panics as `--allow-panics` permits, because Node throws a RangeError.
- Both plans add names to `ARRAY_METHODS` (`src/arrays.ts` line 55) and `STRING_METHODS` (`src/members.ts` line 1544), and both lists are pinned in `tests/cases/reject_arr_method_unknown.err` and `reject_str_method_unknown.err`. Whichever lands second merges the lists and regenerates both files.
- `padStart` and `padEnd` in `std/text.ts` take `(text, width, fill)`; the method form passes the receiver as `text`. `std/text.ts` has no `at`, `charAt`, `repeat` or `codePointAt`, so those are new functions.
- Set: the seven ES2025 methods take a `Set<T>` of the same `T`. The result's iteration order is Node's: the receiver's order, then the argument's new members. The case checks order, not only membership.

### Decision needed — `shift`, `unshift` and `splice`

WP105 leaves these three out because each moves every later element, so a loop of `shift` is quadratic. Ported code uses `shift` for queues and `splice` to remove an element. Options:
1. **Accept all three with Node's length and return rules, and state the O(n) cost on the guide page (Recommended).** A port compiles unchanged, and the cost is the one Node's arrays have when V8 does not optimise them.
2. Keep refusing them, add them to S10's table with the rewrite (a head index for a queue, `toSpliced` or `filter` for a removal), and point the refusal at it.

If this is skipped, the stage takes option 1.

## S9 Shape

- `m.getOrInsert(k, v)` uses `MAP_GET_OR_INSERT`'s lowering (`src/generics.ts` near lines 248-253, which maps `nish/map`'s `getOrInsert` template to it), so `m.getOrInsert(k, v)` and `getOrInsert(m, k, v)` get one IR, and a `tests/run.js` check fails when they differ. Today the method form is refused by the Map member table (`src/members.ts` near line 1445, `` Unknown member `getOrInsert` ``), which gains both names.
- `getOrInsertComputed` has no lowering yet: `std/map.ts` exports only `reserve` and `getOrInsert`. It needs a `getOrInsertComputed` template in `std/map.ts` whose body is what Node runs, a new `MAP_*` role in `src/program.ts`, its case in `src/generics.ts` and its lowering in `src/emit-map.ts`. It calls `f(k)` only on a miss, and the case counts its calls. `WeakMap` stays out.
- `Uint8Array` and its siblings become names over `u8[]`, `i8[]`, `u16[]`, `i16[]`, `u32[]` and `u64[]`, as `Int32Array` is over `i32[]` (`typedArrayElement`, `src/annotations.ts` line 58). `Float32Array` is already accepted, so six names are new. The names are read in more places than `typedArrayElement`, and each one learns them: the emit-ts type-name list `WIDTH_TYPES` (`src/emit-ts-edits.ts` near line 100), `src/emit-ts-records.ts` near lines 512-526, `src/arrays.ts` near lines 304, 430, 710 and 938, `src/bounds.ts` near line 3411, `src/builtins.ts` near line 1736 and `src/checker.ts` near line 1399. A `git grep -n Float32Array -- src` before the change lists them.
- The supported-types message in `src/annotations.ts` line 53 and `src/codes.ts` line 366 omits `Float32Array` today, so it is rewritten, not appended to, and every pinned copy of it is grepped and regenerated.
- Under Node a `u8[]` built from an array literal is a plain array, which has no `toHex`, so the methods are only exact on a real `Uint8Array`. The decision below settles which values may call them, and the Node differential runs `u8_hex_base64` unchanged.
- `bytes.toHex()` and `bytes.toBase64({ alphabet, omitPadding })` encode. `Uint8Array.fromHex(s)` and `Uint8Array.fromBase64(s, { alphabet, lastChunkHandling })` decode and answer `Result<u8[], ...>` where Node throws a SyntaxError. A call that ignores the Result is refused, as `Temporal`'s fallible calls are. `setFromHex` and `setFromBase64` are refused by name. They are kept out until asked for.
- The decoders read untrusted text, so they land with a `docs/security/` record: scope, whitespace and padding handling, `lastChunkHandling`'s three modes, and the length bound. Each property gets a failing check, as the CLAUDE.md citation rules require. Where the existing `std/crypto/base64url.ts` decoder can be shared, the record says which code both use.
- Then correct `docs/LANGUAGE.md` line 15462: `getOrInsert` now has a JavaScript call, and `nish/map`'s free function stays for `reserve`'s sake and for code that already calls it.

### Decision needed — compile-time `bytes` and `text` imports

TypeScript 7.1 types `import data from "./f.bin" with { type: "bytes" }`, and Node 26 does not load it. Phase 0 refuses every import attribute, saying no release could give one a meaning (`reject_import_attributes`, `docs/LANGUAGE.md` near line 3214). Options:
1. **Keep the refusal, and record it in S10's table with the reason that Node cannot run the program unchanged (Recommended).**
2. Accept `type: "bytes"` and `type: "text"` as compile-time embedding into a constant `u8[]` or `string`, and accept that the program then needs a loader under Node.

If this is skipped, the stage takes option 1.

### Decision needed — what a `Uint8Array` is

TypeScript refuses `const b: Uint8Array = [1, 2]`, and under Node a `u8[]` from a literal has no `toHex`. Options:
1. **`Uint8Array` is its own type name with `u8[]`'s layout (Recommended).** A value of it comes only from `new Uint8Array(n)`, `Uint8Array.from(xs)` (a copy), the decoders, or a `slice` of one. A `u8[]` or an array literal does not convert to it implicitly, as TypeScript refuses. The hex and base64 methods take only a `Uint8Array`, so every call runs unchanged under Node. The other five names follow the same rule.
2. Make the names plain aliases of the arrays, as `Int32Array` is today, and give the codec only as `nish/` free functions with no method spelling, so Node never calls `toHex` on a plain array.

If this is skipped, the stage takes option 1.

## Retired negatives

Each stage deletes the `tests/cases` negatives whose form it accepts, the pins of that form in the five `reject_*_sweep_together` files (`tests/run.js` near line 12664, each pin a `line:col NLcode`), and the `docs/LANGUAGE.md` lines that name them. The CLAUDE.md grep of `docs/wp*.md`, `docs/MASTER_PLAN.md` and `tests/**` comments for each name and its message runs before the stage pushes.

| Stage | Negatives retired or rewritten |
| --- | --- |
| S1 | `reject_satisfies`, `reject_stmt_empty`, `reject_import_type_only` |
| S2 | `reject_op_exponent`, `reject_op_exponent_template`, `reject_exponent_assign_local` |
| S3 | `reject_export_list`, `reject_namespace_import` |
| S5 | `reject_arr_spread`, `reject_param_spread_call`, `reject_param_destructured`, `reject_destructure_nested`, `reject_destructure_nested_object`, `reject_destructure_rest`, `reject_destructure_for_of_nested`, `reject_destructure_for_of_rest` (an object rest keeps a refusal, under its new code) |
| S6 | `reject_cls_accessor`, `reject_cls_static`, `reject_cls_static_block`, `reject_cls_static_field_untyped`, `reject_cls_static_interface`, `reject_cls_method_static`, `reject_cls_method_static_readonly`, `reject_cls_ctor_static`, `reject_cls_param_property`, and the static, parameter-property and accessor pins in `reject_cls_sweep_together` |

A negative whose form stays refused under the new rule (a mutable static field, a static block, an object rest) is rewritten to the new code, not deleted. Each stage reads its rows' `.ts` files to sort them before it starts.

## No memory or performance regression

Every stage holds these, and its PR body shows each result:

| Guard | How it is checked |
| --- | --- |
| The sugar costs what its spelling costs | A `tests/run.js` check compiles each new form and its hand-written twin and fails when the `.ll` differs: `satisfies`, `import type` and `;` against the program without them (S1's erase check), `a ** b` against `Math.pow(a, b)` (S2), a static method against a top-level function and a parameter property against an assigned field (S6), a destructured parameter against a plain one and a nested pattern against the chained reads (S5), `m.getOrInsert` against `nish/map`'s free function (S9). Each check is run once with the lowering broken and must fail then. |
| No new allocation hides in a form | A form whose lowering allocates (an array spread, a rest element, `toSorted`, `Array.from`, a set operation) allocates once, sized to its result, never in a grow loop. A `tests/run.js` check counts the allocation calls in its `.ll` and fails on one more. A tuple allocates exactly what the anonymous record it lowers to allocates, by the same `.ll` equality. A claim that a form allocates nothing names the forms it holds for and the check that pins it. |
| No instruction count rises | `node bench/run.mjs --instructions --check`, read against the same check run at the base commit in the same container, shows no rise. A stage that adds runtime work adds its rows: S7's Math and Number functions, S8's array and string methods where they replace a loop, S9's codec beside `std-base64-encode`. |
| No new unproven index | `node tests/run.js performance` passes its ratchet: every index the new lowerings emit is one `src/bounds.ts` proves, or the form refuses. A `std/` addition that removes or adds a panic site follows the instruction-count rule in `CLAUDE.md`. |
| Nothing that compiles today moves | `node tests/nish-cmp.js --no-sidecars` shows no IR change on a program that compiled before the stage. |

A stage that cannot meet a guard does not land the form. It keeps the form refused and records why under S10.

## Better LLM-written Nish

The aim is that a model porting TypeScript writes Nish that compiles on the first try more often. Three things move with each stage:

- **The card.** `docs/AI.md` is what a model reads before it writes Nish. Each stage that accepts a form deletes its row from "What you must unlearn" (line 188) or "Lines that type-check and are still refused" (line 272) and adds a `<!-- nish:ok -->` example of the form. The existing `tests/run.js` check "docs/AI.md and docs/guide: the examples compile" (near line 37312) then fails if the form ever stops compiling. New builtins go into "The builtins, in full" and "Map and Set".
- **The messages.** Each refusal a stage keeps or adds names the rewrite in its message, as WP105's codes do. A message that only says "not supported" is rewritten.
- **The kept refusals.** S10 puts every refusal that stays in one guide page, links it from `docs/AI.md`, and gives each a row in "What you must unlearn" with a `<!-- nish:err NLxxxx -->` example. The same check then fails when a row's form starts compiling or changes its code.

The examples check is the measure. It is a fixed corpus of the forms a model writes by reflex, each with its expected outcome, and it runs on every CI push.

## S10 Kept refusals

This table seeds the guide page and the `tests/run.js` check. Each row is a form TypeScript accepts and Nish keeps refusing, the reason, and the rewrite:

| Form | Why it stays refused | Rewrite |
| --- | --- | --- |
| Non-discriminated unions, string-literal unions, overloads | values have one fixed layout | a string enum, a discriminated union |
| `extends` on a class, `abstract` | no inheritance in strict mode (compat plan C7) | `implements` and a free function |
| `try`/`catch`/`throw` | no unwinding | `Result<T, E>` |
| `instanceof`, `typeof`, `in`, `delete`, `void` | no runtime type tags | a discriminant field |
| optional parameters | every call passes every argument | a default |
| optional interface fields | every field has a fixed slot | a class field with a default |
| `export default`, default imports | one name per symbol | a named export |
| `as const`, narrowing `as` | per S1's decision | an enum, `satisfies` |
| object rest, `Object.keys` and `Object.entries` | the result's record or element type has no declaration | name the fields |
| inline object types, mapped, conditional, `keyof`, `Partial`, `Record<string, T>` | types are declared classes and interfaces | a class, `Map<string, T>` |
| type predicates (`p is P`) | narrowing is by null and discriminant only | a null check |
| user `[Symbol.dispose]`, `Symbol.iterator` | `using` takes only compiler-emitted disposals (std resources per WP99) | a `close` method |
| tagged templates | no template-strings array value | a function call |
| nested function declarations, object-literal methods | functions are top-level or arrows | a top-level function or an arrow |
| `const enum` | every enum member already folds | `enum` |
| default type arguments | type arguments are inferred | pass the type |
| generators, `for await`, `Iterator.*`, `Array.fromAsync` | no suspended frames (compat plan C6) | a loop |
| `bigint`, `symbol`, `Proxy`, `Reflect`, `eval`, regex literals, `WeakMap`, `WeakRef`, `Intl`, `structuredClone` | no runtime for them | `i64` or `u64`, `nish/regex` |
| namespaces, decorators, `declare global`, dynamic `import()`, `import.meta`, import attributes, `import defer`, source-phase imports | modules are compile-time source | named imports |
| `Math.sumPrecise`, `Error.isError`, `Promise.allKeyed` | not in Node 26.13.1, or no error object | a loop, `Result` |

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
- `Map.entries()` stored or returned as tuples. That is a WP32 follow-up once S4 lands.
- Using any new form inside `src/`. The rolling freeze keeps that until the next release.
- `Iterator.concat`, `Iterator.zip`, `Promise.allKeyed`, `RegExp.escape` and source-phase imports.
- Moving the repository's own type-check to TypeScript 7. That is a toolchain change, not a language feature. TypeScript 7.1.2 passes `tsconfig.json` and `tsconfig.wasm32.json` unchanged, but its package drops the old JS API, which 14 import sites in 13 files use (`git grep -E 'from "typescript"|require\("typescript"\)'`, plus `node_modules/typescript/lib` in `scripts/gen-reference.mjs`). It belongs in its own plan.

## Tests

Mirror the existing tests:
- `tests/cases/destructure_array` for S5;
- `tests/cases/map_fused_*` for S9's Map methods;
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
node bench/run.mjs --instructions --check
WASI_SYSROOT=/usr node tests/run.js wasi
NISH=build/nish bash docs/cookbook/regen.sh --check
node tests/nish-cmp.js --no-sidecars
node scripts/gen-reference.mjs --check
node examples/break-web/build.mjs --check
```

Before those commands, regenerate what the stage moves: `node tests/self/goldens.js --update` (with `--seed build/seed/bin/nish` when `build/nish` is not built) and `node tests/differential/goldens.js --update` for new positive cases, and read the diff. Run `bash scripts/fetch-seed.sh --force` if the seed is stale. Read the instructions check against the same check run at the base commit in the same container. Then CI's nine `test` shards green on the head, with each shard's skip count read.
