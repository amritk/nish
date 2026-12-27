---
name: WP110 — close the TypeScript spellings that hide a bug
priority: 335
overview: Five forms Nish 0.76.0 accepts let a wrong program compile without a word — a case that forgets its break, an assignment read as a value, a label, a bare number that means i32, and an unchecked memory function one import away. The first two are refused, labels move behind --compat, number warns, and importing a memory function from nish:unsafe warns.
issue: 3779
stages:
  - id: s1-fallthrough
    title: WP110 S1 — a case that runs into the next one is an error
    goal: A switch clause that has statements and can reach its own end is refused in both dialects, so a forgotten break is a compile error; empty clauses still share one body
    verification: test -f tests/cases/reject_switch_fallthrough.ts && node tests/run.js switch && node tests/run.js dts && node tests/run.js selfhost && WASI_SYSROOT=/usr node tests/run.js wasi && npm run check && npm run lint
    status: pending
    issue: 3780
    todos:
      - id: s1-check
        content: Refuse in checkSwitch (src/checker/statements.ts) a clause that is not the last, has a statement and can complete normally, under a new code whose message names the three rewrites — see WP110 S1
        status: pending
      - id: s1-codegen
        content: Delete the lowering in src/codegen/control.ts and the narrowing rule for a clause reached by falling in, keeping only what an empty clause and a compat string switch need — see WP110 S1
        status: pending
      - id: s1-tests
        content: Add reject_switch_fallthrough, its default-clause and string-switch twins and a block-bodied one, rewrite the four positive cases that fall through, and settle reject_switch_fall_narrow — see WP110 S1
        status: pending
      - id: s1-docs
        content: Rewrite the rule in docs/LANGUAGE.md, docs/AI.md, the guide's control-flow.md, from-typescript.md and compat.md, retire docs/cookbook/stmt-switch-fallthrough.ts, and add the DECLARED entries — see WP110 S1
        status: pending
  - id: s2-assignment-value
    title: WP110 S2 — an assignment is a statement, not a value
    goal: An assignment, a compound assignment, an increment or a decrement read as a value is refused in both dialects, so = where === was meant, a chained assignment and a store inside a condition are compile errors
    verification: test -f tests/cases/reject_assign_value.ts && node tests/run.js reject_assign_value && node tests/run.js incdec && node tests/run.js bounds && node tests/run.js selfhost && WASI_SYSROOT=/usr node tests/run.js wasi && npm run check && npm run lint
    status: pending
    issue: 3781
    todos:
      - id: s2-check
        content: Refuse an assignment, compound assignment, increment or decrement anywhere but an expression statement and a for header's initializer or incrementor, under a new code whose message names the rewrite — see WP110 S2
        status: pending
      - id: s2-delete
        content: Delete what only a value assignment needed in src/checker, src/analysis, src/codegen and src/emit-ts, each deletion with the case that covered it now a negative — see WP110 S2
        status: pending
      - id: s2-tests
        content: Add the reject_assign_value negatives, rewrite the positive files that store in a value position as statements, re-pin the negatives that use one so each still fails for its own reason, and stop tests/differential/fuzz.js writing an increment inside an expression — see WP110 S2
        status: pending
      - id: s2-docs
        content: State the rule in docs/LANGUAGE.md and docs/AI.md, remove the passages that describe a value assignment, update the guide and docs/cookbook/expr-compound.ts, and add the DECLARED entries — see WP110 S2
        status: pending
  - id: s3-labels
    title: WP110 S3 — labels move behind the compat feature labels
    goal: A label, and a break or continue that names one, compile only under --compat or --compat=labels; strict refuses them with the rewrite and lowers everything else to the same bytes
    verification: test -f tests/cases/reject_label_strict.ts && node tests/run.js compat && node tests/run.js label && node tests/run.js selfhost && WASI_SYSROOT=/usr node tests/run.js wasi && npm run check && npm run lint
    status: pending
    issue: 3782
    todos:
      - id: s3-gate
        content: Add labels to compatFeatureNames in src/features/compat/compat.ts and refuse a labelled statement in strict through ctx.errorFeature, naming the function-with-return rewrite — see WP110 S3
        status: pending
      - id: s3-tests
        content: Give the label cases --compat=labels --number-mode i32 so their .ll does not move, add reject_label_strict and a check that --compat=date alone refuses a label, and extend the compat-erasure check — see WP110 S3
        status: pending
      - id: s3-docs
        content: Move the label rules in docs/LANGUAGE.md and docs/AI.md under compat, update the guide's control-flow.md, compat.md and cli.md and the stmt-labelled cookbook entry, correct the C1 labels row of the WP28 note, and add the DECLARED entries — see WP110 S3
        status: pending
  - id: s4-number
    title: WP110 S4 — a bare number warns, and the compiler stops writing it
    goal: The root package's modules get one warning each for writing number where it means i32, with a --fix; src/ writes no number, and std/ writes it only where the type must follow the number mode
    verification: test -f tests/cases/number_warning.ts && node tests/run.js number_warning && node tests/run.js compat && node tests/run.js selfhost && WASI_SYSROOT=/usr node tests/run.js wasi && node scripts/bare-number.mjs && npm run check && npm run lint
    status: pending
    issue: 3783
    todos:
      - id: s4-src
        content: Rewrite the 21 number annotations in src/ as i32 — see WP110 S4
        status: pending
      - id: s4-std
        content: Rewrite as i32 every std/ number that does not have to follow the number mode, and list the rest by file, declaration and reason — see WP110 S4
        status: pending
      - id: s4-lint
        content: Add scripts/bare-number.mjs to npm run lint, refusing any number type in src/ and any in std/ that the exact list does not name, and any listed entry that no longer exists — see WP110 S4
        status: pending
      - id: s4-warning
        content: Report NL7003 once per root-package module on its first bare number, with the count and one i32 edit per site for --fix, silent when the number mode is f64 and in every --compat build whatever its feature list or number mode, and take it out of what tests/compat-erasure.js compares — see WP110 S4
        status: pending
      - id: s4-samples
        content: Rewrite number in examples/, bench/, docs/cookbook/, the guide's snippets and the four compiler messages that suggest it, leaving the pages that teach what number means — see WP110 S4
        status: pending
      - id: s4-docs
        content: Widen the deprecation-warning paragraph of docs/LANGUAGE.md to a form kept for ported code, and update docs/AI.md, from-typescript.md, compat.md and cli.md — see WP110 S4
        status: pending
  - id: s5-unsafe-import
    title: WP110 S5 — importing a memory function from nish:unsafe warns
    goal: A module of the root package that imports a function of nish:unsafe that can break memory gets a warning at the import, and an editor shows the same words on hover; nothing is refused and no exit code moves
    verification: test -f tests/cases/unsafe_import_warns.ts && node tests/run.js unsafe && node tests/run.js dts && node tests/run.js caps_ && node tests/run.js selfhost && WASI_SYSROOT=/usr node tests/run.js wasi && npm run check && npm run lint
    status: pending
    issue: 3784
    todos:
      - id: s5-warning
        content: Report NL9032 at each import of nish:unsafe in a root-package module that names a memory function, listing the ones it names and what can go wrong, through ctx.performance — see WP110 S5
        status: pending
      - id: s5-doc-comments
        content: Give the six memory functions in runtime/nish.d.ts a first line that says unsafe and what the caller must hold true — see WP110 S5
        status: pending
      - id: s5-tests
        content: Add unsafe_import_warns, its wrapping-only, renamed, mixed, dependency and std twins, and move the pinned stderr of the test programs that import a memory function — see WP110 S5
        status: pending
      - id: s5-docs
        content: Say that the import warns in every sentence that calls it the opt-in in docs/LANGUAGE.md, docs/AI.md, the guide, skills/writing-nish/SKILL.md and docs/wp36-capability-policy.md, widen the performance kind's definition, and update docs/security/codegen.md — see WP110 S5
        status: pending
---

# WP110 — close the TypeScript spellings that hide a bug

## Context

Nish is meant to be a language where an LLM's plausible mistake is a compile error. Five forms the 0.76.0 seed accepts break that. Each was compiled with the seed on 2026-12-26 and gave no diagnostic:

| Form | What goes wrong |
| --- | --- |
| `case Role.Admin: s = "all"` with no `break` before `case Role.Guest:` | the admin runs the guest's clause |
| `if ((a = i) === 0)`, `a = b = 1` | a store hidden in a test; a reader looking for a comparison finds a write |
| `outer: for (…)` with `break outer` | a jump to a name; the reader finds where it lands by scanning up |
| `(n: number): number => n / 2` | `half(7)` is `3`, and `3.5` in Node and under `--compat` |
| `import { uncheckedGet } from "nish:unsafe"` | an out-of-bounds read, one import away, with no word from the compiler |

`while (n-- > 0)` and `const id = next++` are the same store in a test. The seed stops some of them only because it cannot prove the arithmetic in range, not because of the form.

What a stage touches, counted over the TypeScript AST of the tracked files at `265e977e` (occurrences/files):

| | `src/` | `std/` | `examples/` | `bench/` | `docs/` | tests, positive | tests, negative |
| --- | --- | --- | --- | --- | --- | --- | --- |
| non-empty fallthrough | 0 | 0 | 0 | 0 | 2/1 | 8/4 | 1/1 |
| assignment as a value | 0 | 0 | 0 | 0 | 0 | 83/42 | 33/28 |
| `++` or `--` as a value | 0 | 0 | 0 | 0 | 2/1 | 71/15 | 2/2 |
| labels | 0 | 0 | 0 | 0 | 1/1 | 21/11 | 12/11 |
| `number` as a type | 21/7 | 47/14 | 74/12 | 93/33 | 247/88 | 2835/1506 | 958/694 |
| imports of `nish:unsafe` | 4 | 18 | 0 | 23 | 6 | 63 | 17 |
| of those, naming a memory function | 0 | 4 | 0 | 8 | 5 | 33 | 16 |

`test/spec/` holds 31 more `number`s and `playground/` one. Recount before relying on a test count: it depends on whether `tests/wordings/` is in it.

So S1 to S3 take away nothing the compiler, the standard library, the examples or the benches use.

## Approach

Every choice the owner made is under [Decisions](#decisions). WP28's C2b, C5, C6 and C7 stay cancelled ([the WP28 plan](wp28-compatibility-mode.plan.md)), and performance warnings stay warnings.

- **Order.** S1 and S5 start together. S2 starts after both, and S3 after S2: S1 to S3 all edit the statement checker and the control-flow pages, and S2 rewrites cases and suite files S5 touches. S4 is last: it rewrites samples and pins across the files the others touch.
- **S1 to S3 are breaking changes; S4 and S5 are not.** A breaking stage's subject is `type!`, which moves the minor on 0.x. Each program the seed accepts and the new compiler refuses needs its `DECLARED` entry in a file of its own under [`tests/nish-cmp/`](../../tests/nish-cmp/README.md), and the PR subject carries that entry's `changelog` words.
- **S1 and S2 hold under `--compat` too.** A ported program with either form gets the error and the rewrite; the rewrites are valid TypeScript, so the ported file still runs under Node. No compat construct is added for them.
- **S4 reuses the deprecation warnings** rather than adding a fourth class: they are on by default, never change the exit code, have no flag to silence them, print under `--json`, and `--fix` already reads them ([`src/diagnostics/fix.ts`](../../src/diagnostics/fix.ts)). Their definition in `docs/LANGUAGE.md` says the form is going away, which is not true of `number`, so S4 widens it.
- **S5 reuses the performance warnings** for the same reason: a fifth kind of message would touch every reader of the four. They are on by default, never change the exit code, print under `--json`, and `--no-warn-performance` silences them. Their definition ("there is a faster way, or the arithmetic is not what you meant") gains "or the code can break memory".

No runtime unit, `std/` code path or instruction row should move. A stage that finds one that does moves its budget in the same PR, with the measurement.

### Rules for every stage

- `src/` is built by the seed, so it may not use anything this plan adds until a release ships it. Nothing here needs it to.
- **Run `npm run ci:local` before every push to the pull request**, on a finished, clean commit (`CLAUDE.md` → Definition of done).
- Each new refusing or warning branch lands with a case that fails when the branch is reverted; the PR body says it was run reverted.
- A program WP105 or another live run adds on `main` in a form this plan refuses is rewritten in the PR that finds it.
- **Codes:** S1 takes NL2940, S2 NL2941, S3 NL2942, S4 NL7003, S5 NL9032. If one is taken on `main` by then, take the next free one; `node scripts/gen-diagnostic-codes.mjs --check` says so.
- `node tests/run.js <filter>` exits 0 when the filter matches nothing, so each stage's verification first tests that its new case exists. Keep the names given there.
- A line number in this file is from `265e977e`. Find the text, not the line.

**Shared (append-only):** `src/diagnostics/codes.ts`, `docs/LANGUAGE.md`, `docs/AI.md`, `docs/guide/language/control-flow.md`, `docs/guide/using-nish/cli.md`, `docs/guide/using-nish/compat.md`, `tests/wordings/unreachable.txt`, `docs/security/README.md`. A stage also rewrites the passages of these files that its own section names; no other stage touches those passages.

**Generated, never edited by hand, rebuilt by any stage:** `tests/self/goldens/checked/**`, `tests/differential/goldens/**`, `docs/reference/**`, `scalar.config.json`, `docs/IR_COOKBOOK.md`, `docs/site/break/**`, `examples/break-web/help.ts`, `demos/**`, `tests/link/*/expected.panics`, `tests/link/*/expected.caps.json`.

## WP110 S1 — a case that runs into the next one is an error

**Owns:** `src/checker/statements.ts`, `src/checker/loop-flow.ts`, `src/codegen/control.ts`, `src/analysis/bounds.ts`, `src/analysis/panics.ts`, `tests/cases/cf_switch_*`, `tests/cases/cf_label_walks.*`, `tests/cases/compat_string_switch*`, `tests/cases/reject_switch_*`, `tests/suite/release.js`, `tests/nish-cmp/wp110-fallthrough.js` (new), `docs/cookbook/stmt-switch-fallthrough.*`, `docs/cookbook/regen.sh`, `docs/guide/getting-started/from-typescript.md`

A clause of a `switch` that is not the last one, has at least one statement, and can reach its own end is refused, in strict and under `--compat`:

```ts
switch (role) {
  case Role.Admin:
    access = "all" // refused: control runs on into `case Role.Guest`
  case Role.Guest:
    access = "read"
    break
}
```

"Can reach its own end" is the termination rule the language already has ([`docs/LANGUAGE.md`](../../docs/LANGUAGE.md), Termination): reuse that rule rather than write a second list. A clause that ends in `break`, `return`, `continue`, `process.exit` or `panic`, in a block or an `if`/`else` that does, in an endless loop, or in a nested `switch` whose clauses all leave, is fine; `panic`, the nested `switch` and the endless loop each get a positive case. `union_switch_flow` ends a clause in such a `switch` and stays as it is. An empty clause stays legal, so `case 1: case 2:` still gives several labels one body. A clause holding only `{}` has a statement and is refused. The last clause has nothing to run into.

The message names the clause it runs into and the rewrites: end it with `break` or `return`; if both labels should do the same work, write them together (`case 1: case 2:`); if one does extra work first, put the shared part in a function both call. **No `--fix`:** inserting `break` changes what the program does, and the compiler cannot know which was meant.

Where: `checkSwitch` in [`src/checker/statements.ts`](../../src/checker/statements.ts) (about line 1522) and the lowering in [`src/codegen/control.ts`](../../src/codegen/control.ts) (about line 214). With no fall-in, the rule that a tag test does not narrow a clause reached by falling into it has nothing left to cover except a group of empty labels; delete what is dead and keep the group rule with a case.

The bounds walk over a `switch` ([`src/analysis/bounds.ts`](../../src/analysis/bounds.ts), about line 6520) and `loop-flow.ts` (about line 908) also carry facts from one clause into the next; the same rule applies. `tests/suite/release.js` names the cases that fall through (`FALLTHROUGH_CASES`, about line 275) and checks that all of them exist, under the filter `dts`; the set and the project without `noFallthroughCasesInSwitch` go.

Cases that fall through today: `cf_label_walks`, `cf_switch_fallthrough`, `compat_string_switch`, `compat_string_switch_flow` under `tests/cases/`, and [`docs/cookbook/stmt-switch-fallthrough.ts`](../../docs/cookbook/stmt-switch-fallthrough.ts). `cf_switch_fallthrough` becomes the negative; the other three are rewritten so they still test what their names say. `reject_switch_fall_narrow` pins the narrowing rule for a clause reached by falling in: move it to a group of empty labels if that rule survives there, or delete it with its mention in `docs/LANGUAGE.md` (about line 9953). `reject_union_narrow_none_fallthrough` is about an `if`, and does not move.

Docs: `docs/LANGUAGE.md` ("A clause falls through, as in TypeScript"), `docs/AI.md` (about line 2276), [`control-flow.md`](../../docs/guide/language/control-flow.md), [`from-typescript.md`](../../docs/guide/getting-started/from-typescript.md), [`compat.md`](../../docs/guide/using-nish/compat.md), the cookbook, then `node scripts/gen-reference.mjs`.

## WP110 S2 — an assignment is a statement, not a value

**Owns:** `src/checker/expressions.ts`, `src/checker/statements.ts`, `src/checker/hygiene.ts`, `src/checker/validator.ts`, `src/checker/generics.ts`, `src/features/fnrefs/places.ts`, `src/analysis/attributes.ts`, `src/analysis/escape.ts`, `src/analysis/bounds.ts`, `src/codegen/**`, `src/emit-ts/**`, `tests/cases/**`, `tests/link/**`, `tests/differential/corpus/**`, `tests/differential/fuzz.js`, `tests/emit-ts/**`, `tests/fix/**`, `tests/wordings/**`, `tests/suite/{selfhost,runtime}.js`, `tests/ffi-string.js`, `tests/nish-cmp/wp110-assign-value.js` (new), `docs/cookbook/expr-compound.*`

**Starts after** S1, which edits the same statement checker and bounds walk, and S5, which moves goldens and suite files this stage owns.

An assignment, a compound assignment, `++` or `--` may stand only where its value is dropped: as an expression statement, and as the initializer or incrementor of a `for`. Anywhere else it is refused, in strict and under `--compat`:

| Refused | Rewrite the message names |
| --- | --- |
| `if ((a = next()) === 0)` | assign on the line above, then test; to the right of `&&`, `||` or `?`, or in an `else if`, nest an `if` instead, because the line above would always store |
| `while ((line = read()) !== null)` | `for (let line = read(); line !== null; line = read())` |
| `a = b = 1` | two statements |
| `const id = next++`, `s.charCodeAt(i++)` | the read and the step on two lines |
| `while (n-- > 0)` | `while (n > 0) { n--; … }`; `n` then ends at 0, not -1, and the message says so |
| `if (a = b)` where `b` is a boolean | says that `===` compares |
| `(x) => (x.done = true)` | a block body, `(x) => { x.done = true }` |

The last row is an arrow whose value is dropped when the parameter's type returns `void`; it is refused anyway, so that the rule needs no type to read. The seed accepts it today for a field and refuses it for a captured name; no file in the repository writes it.

Parentheses are looked through: `(n = 2);` and `for ((n = 0); …; (n++))` stay legal. Only the outermost assignment of a `for` header is dropped, so `for (i = k = 0; …; i = k += 1)` is refused twice. A parenthesised destructuring assignment keeps NL2773.

A comma list in a `for` header (`i++, j--`) is refused already (NL1040) and stays so.

Where: `checkAssignment` in [`src/checker/expressions.ts`](../../src/checker/expressions.ts) (about line 4141) and `checkIncrement` (about line 1515). A node has no parent pointer, so the check belongs where the statement and `for` walks call into expressions, not in the parser: [`src/syntax/parser.ts`](../../src/syntax/parser.ts) keeps parsing the form so that the error is this one. `xs[i++]` is refused today with "Element access requires a numeric index in Nish (no dynamic property lookup)", which is false for a numeric `i`; the new error replaces it.

What goes with it: the narrowing carried through a value assignment (`testedRead`, about line 2565), the escape-analysis entries for "an assignment to it used as a value" (`docs/LANGUAGE.md`, about line 12412), the function-reference one (about line 4743), and the bounds rules that the `arr_bounds_*` and `perf_clamp_*` cases pin only for an assignment inside a condition. Delete an analysis path only when no remaining form reaches it.

Cases: rewrite as statements the positive files that store in a value position (about 42 with an assignment, 15 with an increment), among them `arr_bounds_break_*`, `arr_bounds_cond_assign`, `fnref_assign_value` and `tests/differential/corpus/{i64_arith,int_incdec,short_circuit}.ts`. A case whose whole point was the value form becomes a negative. The `tests/parser/` files keep the form, because the parser still accepts it. The differential fuzzer writes the form too: cases 11 and 12 of [`tests/differential/fuzz.js`](../../tests/differential/fuzz.js) (about line 200) put `x++` and `++x` inside expressions, and CI runs it with `--emit-ts` and `--stage1`. Both leave the expression generator and the statement generator writes them instead. Programs held in JavaScript strings use it as well: `tests/ffi-string.js` (about line 635) and `tests/suite/selfhost.js` (about line 4158). `src/emit-ts/failure.ts` (about line 388) writes a value assignment into the TypeScript it emits: if any check compiles that output with nish, change what it writes. The 28 or so negative files that use a value assignment keep their own reason: change the line so that the pinned message is still the one printed.

Docs: `docs/LANGUAGE.md` (about lines 1032, 4743 and 12412, and the operator rows at about 10221 and 10387 that give the old and the new value), `docs/AI.md` (about lines 2110 and 2344), [`control-flow.md`](../../docs/guide/language/control-flow.md) and `docs/cookbook/expr-compound.ts`.

## WP110 S3 — labels move behind the compat feature labels

**Owns:** `src/features/compat/compat.ts`, `src/checker/validator.ts`, `src/checker/statements.ts`, `tests/cases/*label*`, `tests/cases/perf_arena_unbounded_*`, `tests/cases/reject_stmt_forms_together.*`, `tests/cases/compat_*`, `tests/link/cf_label_*/**`, `tests/link/compat_*/**`, `tests/parser/**`, `tests/compat-erasure.js`, `tests/suite/{cases,cli,runtime}.js`, `tests/wordings/**`, `tests/nish-cmp/wp110-labels.js` (new), `docs/cookbook/stmt-labelled.*`, `docs/cookbook/regen.sh`, `docs/wp28-compatibility-mode.md`

**Starts after** S2, which edits the same validator and statement checker.

Strict refuses a labelled statement, on a loop, a block or a `switch`, and with it `break name` and `continue name`. `--compat`, `--compat=labels` or `"compat": ["labels"]` in `package.json` accepts them under exactly today's rules and lowering. This reverses WP28's C1, which moved labels into strict because they cost nothing at run time; the cost this plan counts is the reader's.

`ctx.errorFeature` in [`src/checker/context.ts`](../../src/checker/context.ts) already adds the note naming the feature to turn on. The message comes first and names the strict rewrite: put the loops in a function and `return` from it; for `continue outer`, put the inner loop in a function that returns whether to go on.

- **`.ll` files do not move.** `--compat` implies `--number-mode f64`, so each label case gets `--compat=labels --number-mode i32`. The cases are `cf_label_block`, `cf_label_dispose`, `cf_label_loops`, `cf_label_switch`, `cf_label_walks`, `perf_arena_unbounded_pass` and `perf_arena_unbounded_quiet` under `tests/cases/`, and `tests/link/cf_label_dispose_threads`. `compat_for_of_string` and `compat_string_switch` already run under `--compat`. `tests/parser/names.ts` is parsed only. If the `--compat` metadata line changes a golden, that line is the whole diff.
- **The gate** goes in the `Labeled` case of [`src/checker/validator.ts`](../../src/checker/validator.ts) (about line 565). A label on something no jump can use keeps its own message in both dialects.
- **Feature lists.** The error for an unknown name in `nish.compat` prints every feature, so it gains `labels`, and so does each test that pins it.
- **The `reject_label_*` negatives** pin rules that now hold under compat, so they take the same flags.
- **Erasure.** The compat-erasure check compiles every positive case with and without `--compat`; a case that needs the feature leaves its strict side, as the other compat cases do.
- **Docs.** `docs/LANGUAGE.md` ("`break` / `continue`" and the compat section), `docs/AI.md` (about line 2282), the guide's [`control-flow.md`](../../docs/guide/language/control-flow.md) and [`compat.md`](../../docs/guide/using-nish/compat.md), the cookbook's `stmt-labelled`, and the "C1, labels" row of [the WP28 note](../../docs/wp28-compatibility-mode.md), which says "Built in strict".

## WP110 S4 — a bare number warns, and the compiler stops writing it

**Owns:** `src/compile.ts`, `src/dump/{ast,checked,tokens}.ts`, `src/checker/{hygiene,arrays,annotations,checker,context}.ts`, `src/features/accumulate/emit.ts`, `src/tools/schema/emit.ts`, `src/diagnostics/**`, `std/**/*.ts`, `examples/**`, `bench/**/*.ts`, `playground/**/*.ts`, `docs/cookbook/**`, `docs/guide/**`, `docs/wp10-ci.md`, `tests/**`, `scripts/bare-number.mjs` (new), `scripts/gen-reference.mjs`, `.claude/linting.md`, `.claude/node.md`, `package.json`

**Pre-approved:** `package.json` — `node scripts/bare-number.mjs` added to the `lint` script. Any other change to that file is asked about.

**Starts after** S3 and S5: it rewrites samples and pins in files they change.

`number` stays, because people coming from TypeScript write it; the repository stops using it; the compiler says so. `number` is `i32` by default, which is not what it means anywhere else, and `i32` or `f64` says which was meant.

**The warning, NL7003.** One per module of the root package, at its first `number` in a type position, with how many there are: `` `number` is `i32` here, not JavaScript's double (14 in this file); write `i32`, or `f64` for a fraction ``. It carries one edit per site (`ctx.deprecation` in `src/checker/context.ts` takes none today and gains them), so `nish --fix` rewrites the file to `i32`, which is what it compiles to already and moves no IR. It is silent when the number mode is `f64`, however that was set, because `number` then means what TypeScript says. It is also silent in every compat build, `--compat=labels` and `--compat --number-mode i32` included: compat accepts `number` with nothing said, so test `opts.compat`, not only the mode. A test pins each of those three, and fails when the compat condition is taken out. Dependencies and `std/` never warn: their reader cannot change them. It never changes the exit code.

**Checks that read stderr.** [`tests/compat-erasure.js`](../../tests/compat-erasure.js) compiles each case with and without `--compat` in one number mode and compares stderr byte for byte, so NL7003 on the strict side alone would fail nearly every case that writes `number`. Take the note out there the way NL9020 already is, count included. Then run the whole suite in CI once with the warning on and fix each check that expects an empty stderr by writing `i32` in its program, not by hiding the warning.

**`src/` drops it.** All 21 sites are `i32` returns and parameters, in `src/compile.ts`, `src/dump/{ast,checked,tokens}.ts`, `src/checker/hygiene.ts`, `src/features/accumulate/emit.ts` and `src/tools/schema/emit.ts`.

**`std/` cannot drop all of it.** Under `--number-mode f64`, `xs.length` and a callback's index are `f64`, so a library signature that said `i32` would refuse a compat program. Probed with the seed under `--compat`: `sortWith([3.5, 1.5], (a: number, b: number): number => a - b)` compiles, a comparator typed `=> i32` refuses `a - b` ("function returns i32 but expression is f64"), and `const m: i32 = xs.length` is refused. So the comparators in [`std/sort.ts`](../../std/sort.ts), the index parameters and `length`-bound locals in [`std/array.ts`](../../std/array.ts) and the like stay `number`. What does not have to follow the mode becomes `i32`; a constant such as `CHAIN_LIMIT` in `std/failure.ts` or `MESSAGE_CAP` in `std/gpu/context.ts` is a candidate. For each of the 47 sites in 14 files, change it, then compile a caller in both modes; revert the ones a mode refuses and list them.

**The list is a lint, not a convention.** `scripts/bare-number.mjs` joins `npm run lint` beside [`scripts/wrap-casts.mjs`](../../scripts/wrap-casts.mjs). It parses `src/` and `std/` with the `typescript` package, refuses any `number` type in `src/`, and refuses any in `std/` that its list of file, declaration and reason does not name. A listed entry that is gone fails too, so the list only shrinks. It ships with a test that plants one of each.

**Samples.** An LLM copies what it is shown, so `examples/` (74 in 12 files), `bench/` (93 in 33), `docs/cookbook/` and the guide's snippets move to `i32` or `f64`. The passages that teach what `number` means keep it, and so do the pages about TypeScript callers, where `number` is TypeScript's. Four compiler messages suggest it: `const xs: number[] = []` in `src/checker/arrays.ts:76`, the two lists of supported types in `src/checker/annotations.ts:65` and `:67`, and `export const main = (): number => ...` in `src/compile.ts:1836`, which must say `i32` in both modes, since `f64` refuses `number` there. `test/spec/` keeps its 31: vector generates those files, and the check that runs them reads only their exit status and stdout. The 2,200 test files are not rewritten as a sweep: they cover the form, and only a check that reads stderr needs its program changed.

A `std/` edit moves the goldens, the `std/` line pins and `docs/reference/`; `examples/` and `bench/` edits move their manifests and goldens. Regenerate them with the commands in `CLAUDE.md`. The IR does not move in strict; that is the check on every rewrite here. `docs/LANGUAGE.md` says "Nothing is deprecated today" (about line 19449) and stops saying it. A `std/gpu/` edit also needs `node examples/gfx/demos/build.mjs`.

## WP110 S5 — importing a memory function from nish:unsafe warns

**Owns:** `src/checker/nish-modules.ts`, `src/checker/program.ts`, `src/checker/checker.ts`, `src/checker/declarations.ts`, `src/driver/compilation.ts`, `runtime/nish.d.ts`, `tests/cases/*unsafe*`, `tests/cases/*unchecked*`, `tests/cases/ffi_*`, `tests/cases/panics_ffi_*`, `tests/cases/ct_asm_*`, `tests/link/{ffi_*,caps_*,c_callback_*,net_hpack_*,no_panic_unsafe_*}/**`, `tests/{ffi-string,ffi-struct}.js`, `tests/differential/asan.js`, `tests/nish/cli.ts`, `tests/suite/{bench,cases,cli,crypto,docs,link,runtime,selfhost}.js`, `docs/guide/using-nish/{sandbox,interop,compression}.md`, `docs/guide/language/{memory,modules}.md`, `docs/wp10-ci.md`, `docs/wp36-capability-policy.md`, `docs/security/codegen.md`, `.claude/testing.md`, `skills/writing-nish/SKILL.md`, `tests/nish-cmp/wp110-unsafe-import.js` (new, only if nish-cmp reports the warning)

A module of the root package that imports a memory function from `nish:unsafe` gets one warning per import statement, at the import, called or not:

```ts
import { uncheckedGet } from "nish:unsafe"
// warning NL9032: `uncheckedGet` is unsafe: nothing checks its index, so a wrong one reads memory the array does not own
```

The memory functions are `uncheckedGet`, `uncheckedSet`, `readCString`, `readStruct`, `readCBytes` and `writeCBytes`. The message names each one the import takes, by its exported name when it is renamed, and what the caller has to hold true. `wrappingAdd`, `wrappingSub`, `wrappingMul` and `cErrno` cannot break memory, so an import of those alone says nothing.

| Where the import is | What happens |
| --- | --- |
| the root package | the warning; the exit code does not move |
| `std/` | nothing: its reader cannot change it |
| a dependency | nothing new. The root's `unsafe` grant already decides whether it compiles |

`--deny unsafe` still refuses every reach, wrapping calls included. `import * as` and a re-export from `nish:unsafe` are refused already, so a named import is the only form to cover.

**The editor says it too.** Each of the six declarations in [`runtime/nish.d.ts`](../../runtime/nish.d.ts) opens with "Unsafe:" and what the caller must hold true, so a hover shows it. `node scripts/gen-reference.mjs` carries it to `docs/reference/`.

Where: the import is resolved in [`src/checker/nish-modules.ts`](../../src/checker/nish-modules.ts) (`isUnsafeExport`, about line 80), which gains the memory subset beside it. Whether a module is the root package's is the driver's to say.

**What the warning reaches.** 59 tracked files import one, by the AST. CI already holds `std/`, `examples/` and three benches to no performance warning and none of them moves: `std/` is exempt and the rest import none. `src/` imports only the wrapping functions. Programs whose stderr a test pins get the new line in their golden; a program that is about something else keeps its golden by the flag its section already uses (`--no-warn-performance`). Refused programs print no warnings, so the negatives do not move.

**Docs.** "The import is the opt-in" alone is no longer how `nish:unsafe` is described: the import is still what lets an unchecked read past the no-panic scope and still needs no flag, and now it warns. That changes `docs/LANGUAGE.md` (about lines 11688, 16896, 19852, 20479 and 20683), `docs/AI.md` (about lines 3042 and 3071), `docs/wp36-capability-policy.md` and `runtime/nish.d.ts` (about lines 1036 and 1041), and every page `grep -rl 'nish:unsafe' docs/guide skills` prints says that the import warns. [`docs/security/codegen.md`](../../docs/security/codegen.md) covers `nish:unsafe` and gains the warning and its limit: it tells the author, and does not stop anyone.

## Decisions

- **Approved:** by the owner, 2026-12-27, against main @ 577fd16facdbd38c5a272c1833efb05b25e5177d.
- **Compat still allows `number`.** The owner, 2026-12-27: "Compat should still allow number". No `--compat` build prints NL7003, whatever its feature list or number mode. S4.
- **`number` stays, warns, and the repository stops writing it.** Asked 2026-12-22: remove it, warn, or leave it. S4.
- **A non-empty clause that falls through is an error.** Asked 2026-12-22: refuse, warn, or leave it. S1.
- **An assignment is not a value.** Asked 2026-12-22: refuse, or leave it. S2.
- **`i++` and `i--` are not values either.** Asked 2026-12-26: whether they follow `=`, or stay for ported parsers. S2.
- **Labels compile only under `--compat`.** Asked 2026-12-22: strict, or compat only. S3.
- **Performance warnings stay warnings.** Asked 2026-12-22: whether any becomes an error.
- **`nish:unsafe` in your own files warns on import, and nothing in `package.json` lists it.** Asked 2026-12-26: a list of files in `package.json`, or a warning at the import with a doc comment. This replaces the opt-in decided on 2026-12-22 and folds the old S6 (#3785) into S5. Dependencies keep the grant they have.
- **Only the memory functions warn.** Asked 2026-12-26: the whole module, or only what can break memory. S5.
- **S4's one edit to the `lint` script in `package.json` may merge without asking.** Asked 2026-12-26. S4's **Pre-approved** line says which.
- **Assumed:** S5's warning is in the performance class, so `--no-warn-performance` silences it. A fifth class would add a flag and touch every reader of the four.
- **Assumed:** `cErrno` does not warn. It reads one integer and can only be out of date.
- **Assumed:** no `--fix` for S1, S2 or S3, because each needs a choice the compiler cannot make.

**Run:** merges on its own · report as a file · deadline 12h

## Acceptance

Each is settled on merged `main` with a compiler built there.

1. A `switch` clause with statements and no way out, followed by another clause, exits 1 in strict and under `--compat`, and the message says to end it with `break` or `return`. `case 1: case 2:` over one body still compiles and runs.
2. `if ((a = i) === 0)`, `a = b = 1`, `const id = next++`, `s.charCodeAt(i++)` and `while (n-- > 0)` each exit 1 with the new code, in strict and under `--compat`. `i++` as a statement and in a `for` header compiles.
3. `outer: for (…)` with `break outer` exits 1 in strict and the message names the `labels` feature; under `--compat=labels` it compiles and runs with the output it has today; under `--compat=date` it exits 1.
4. A root module with three `number` annotations prints one NL7003 that says 3 and exits 0; `nish --fix` rewrites all three to `i32` and the second build prints no NL7003. `--number-mode f64`, `--compat`, `--compat=labels` and `--compat --number-mode i32` each print none, and all of them still compile `number`.
5. `node scripts/bare-number.mjs` exits 0 on `main`, exits 1 when a `number` is added to a file in `src/`, and is part of `npm run lint`.
6. Importing `uncheckedGet` from `nish:unsafe` prints one NL9032 at the import and exits 0; importing only `wrappingAdd` prints no NL9032; `--deny unsafe` still refuses both when they are called.
7. A dependency that imports `nish:unsafe` is still refused without the root's grant, and prints no NL9032 with it.
8. `docs/LANGUAGE.md`, `docs/AI.md` and the guide state the five rules, and every passage in them that calls the `nish:unsafe` import an opt-in also says that it warns.
9. `examples/`, `bench/`, `docs/cookbook/` and `std/` use none of the forms S1 to S3 refuse outside a compat entry, and CI's last run on `main` is green.

## Out of scope

- Removing `number`, or changing what it means in either dialect.
- Performance warnings as errors (the owner kept them as warnings on 2026-12-22).
- An assignment operator WP107 S2 adds (`??=`, #3532): if both land, `??=` follows S2's rule, because it is an assignment.
- A `switch` over a plain enum that misses a member; only a `switch` over a union's tag is checked for that today.
- A key in `package.json` for `nish:unsafe`, a flag that turns S5's warning into an error, and any change to what a dependency may be granted.
- The "may panic here" messages that offer `wrappingAdd`: they stay as they are.

## Tests

Each refusal has a negative for every position its table or list names, run once with the check reverted. Mirror `tests/cases/reject_switch_duplicate_case`, `tests/cases/compat_string_switch`, `tests/link/caps_policy_manifest_unsafe` and, for the lint, the `wrap-casts` check in `tests/suite/selfhost.js`. Every new code gets its `tests/wordings/` entry where no case prints it, and `node scripts/gen-diagnostic-codes.mjs`.

## Verification

- `npm run check`, `npm run lint`, `npm run lint:dead` and `node docs/check-links.mjs`.
- `node tests/run.js selfhost` and `WASI_SYSROOT=/usr node tests/run.js wasi`, for every stage: all five edit `src/`.
- `node tests/self/goldens.js --update`, `node tests/differential/goldens.js --update`, `node scripts/gen-reference.mjs` and `NISH=build/nish bash docs/cookbook/regen.sh`, with the diff read.
- `npm run ci:local` last, before every push to the pull request.
