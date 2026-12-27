---
name: WP110 — close the TypeScript spellings that hide a bug
priority: 335
overview: Five forms Nish 0.74.0 accepts let a wrong program compile without a word — a case that forgets its break, an assignment read as a value, a label, a bare number that means i32, and nish:unsafe one import away. The first two are refused, labels move behind --compat, number warns, and nish:unsafe needs its file named in package.json.
issue: 3779
stages:
  - id: s1-fallthrough
    title: WP110 S1 — a case that runs into the next one is an error
    goal: A switch clause that has statements and can reach its own end is refused in both dialects, so a forgotten break is a compile error; empty clauses still share one body
    verification: node tests/run.js reject_switch_fallthrough && node tests/run.js cf_switch && node tests/run.js compat_string_switch && npm run check && npm run lint; the new negatives fail when the check in src/checker/statements.ts is reverted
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
        content: Add reject_switch_fallthrough, its default-clause and string-switch twins and a block-bodied one, rewrite the five positive cases that fall through, and settle reject_switch_fall_narrow — see WP110 S1
        status: pending
      - id: s1-docs
        content: Rewrite the rule in docs/LANGUAGE.md, docs/AI.md, the guide's control-flow.md, from-typescript.md and compat.md, retire docs/cookbook/stmt-switch-fallthrough.ts, and add the DECLARED entries — see WP110 S1
        status: pending
  - id: s2-assignment-value
    title: WP110 S2 — an assignment is a statement, not a value
    goal: An assignment read as a value is refused in both dialects, so = where === was meant, a chained assignment and a store inside a condition are compile errors
    verification: node tests/run.js reject_assign_value && node tests/run.js cf_incdec && node tests/run.js bounds && npm run check && npm run lint; the new negatives fail when the check is reverted
    status: pending
    issue: 3781
    todos:
      - id: s2-check
        content: Refuse an assignment, compound assignment, and per the decision an increment or decrement, whose parent reads its value, in src/checker/expressions.ts, under a new code whose message names the rewrite — see WP110 S2
        status: pending
      - id: s2-delete
        content: Delete what only a value assignment needed in src/checker, src/analysis and src/codegen, each deletion with the case that covered it now a negative — see WP110 S2
        status: pending
      - id: s2-tests
        content: Add the reject_assign_value negatives, rewrite the 36 positive cases (and per the decision the 13 with an increment) as statements, and re-pin the 24 negatives that use one so each still fails for its own reason, and stop tests/differential/fuzz.js writing an increment inside an expression — see WP110 S2
        status: pending
      - id: s2-docs
        content: State the rule in docs/LANGUAGE.md and docs/AI.md, remove the two passages that describe a value assignment, update the guide and docs/cookbook/expr-compound.ts, and add the DECLARED entries — see WP110 S2
        status: pending
  - id: s3-labels
    title: WP110 S3 — labels move behind the compat feature labels
    goal: A label, and a break or continue that names one, compile only under --compat or --compat=labels; strict refuses them with the rewrite and lowers everything else to the same bytes
    verification: node tests/run.js compat && node tests/run.js label && npm run check && npm run lint; the strict negative fails when the gate is reverted
    status: pending
    issue: 3782
    todos:
      - id: s3-gate
        content: Add labels to compatFeatureNames in src/features/compat/compat.ts and refuse a LabeledStatement in strict through ctx.errorFeature, naming the function-with-return rewrite — see WP110 S3
        status: pending
      - id: s3-tests
        content: Give the label cases --compat=labels --number-mode i32 so their .ll does not move, add reject_label_strict and a check that --compat=date alone refuses a label, and extend the compat-erasure check — see WP110 S3
        status: pending
      - id: s3-docs
        content: Move the label rules in docs/LANGUAGE.md and docs/AI.md under compat, update the guide's control-flow.md and compat.md and the stmt-labelled cookbook entry, correct the C1 labels row of the WP28 note, and add the DECLARED entries — see WP110 S3
        status: pending
  - id: s4-number
    title: WP110 S4 — a bare number warns, and the compiler stops writing it
    goal: The root package's modules get one warning each for writing number where it means i32, with a --fix; src/ writes no number, and std/ writes it only where the type must follow the number mode
    verification: node tests/run.js number_warning && node tests/run.js compat && npm run check && npm run lint, where lint now fails on a number in src/ or on an unlisted one in std/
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
        content: Report NL7003 once per root-package module on its first bare number, with the count and one i32 edit per site for --fix, silent when the number mode is f64 or --compat is on, and take it out of what tests/compat-erasure.js compares — see WP110 S4
        status: pending
      - id: s4-samples
        content: Rewrite number in examples/, bench/, docs/cookbook/, the guide's snippets, skills/ and the four compiler messages that suggest it, leaving the pages that teach what number means — see WP110 S4
        status: pending
      - id: s4-docs
        content: Widen the deprecation-warning paragraph of docs/LANGUAGE.md to a form kept for ported code, and update docs/AI.md, from-typescript.md, compat.md and cli.md — see WP110 S4
        status: pending
  - id: s5-unsafe-key
    title: WP110 S5 — package.json can name the files that use nish:unsafe
    goal: A release reads nish.unsafe, a list of the root package's modules, and refuses a malformed or stale entry, without yet requiring one
    verification: node tests/run.js caps_unsafe_list && npm run check && npm run lint; caps_unsafe_list_missing_file and caps_unsafe_list_outside fail when the check is reverted
    status: pending
    issue: 3784
    todos:
      - id: s5-read
        content: Read the unsafe key in src/driver/manifest.ts beside noPanic, refusing a wrong shape, a duplicate, a path outside the package and a path that is no file, under new codes — see WP110 S5
        status: pending
      - id: s5-tests
        content: Add tests/link cases caps_unsafe_list_ok, caps_unsafe_list_missing_file, caps_unsafe_list_outside, caps_unsafe_list_shape and caps_unsafe_list_dependency — see WP110 S5
        status: pending
      - id: s5-docs
        content: Document the key in docs/LANGUAGE.md's capability policy, docs/wp36-capability-policy.md and the guide's sandbox.md, saying the next release will require it — see WP110 S5
        status: pending
  - id: s6-unsafe-required
    title: WP110 S6 — nish:unsafe is refused in a file package.json does not name
    goal: Importing nish:unsafe from a module of the root package that nish.unsafe does not name is a compile error that prints the line to add
    verification: node tests/run.js caps_unsafe && node tests/run.js performance && WASI_SYSROOT=/usr node tests/run.js wasi && npm run check && npm run lint; caps_unsafe_unlisted fails when the gate is reverted
    status: pending
    issue: 3785
    todos:
      - id: s6-gate
        content: Refuse the import in src/driver/compilation.ts for a root-package module that is not listed, whether or not anything is called, leaving std/ and the dependency grant as they are — see WP110 S6
        status: pending
      - id: s6-repo
        content: List this repository's own modules (src/, bench/, docs/cookbook/, tests/) and the programs its test harnesses write to a scratch directory, and add a check that fails on a committed module that imports nish:unsafe unlisted — see WP110 S6
        status: pending
      - id: s6-messages
        content: Name u32 before the wrapping calls, and the list a wrapping call needs, in src/analysis/panics.ts and src/checker/checker.ts, and move the pins in tests/run.js and tests/nish/cli.ts — see WP110 S6
        status: pending
      - id: s6-tests
        content: Add caps_unsafe_unlisted, caps_unsafe_import_only, caps_unsafe_no_manifest, caps_unsafe_reexport and caps_unsafe_std_ungated under tests/link — see WP110 S6
        status: pending
      - id: s6-docs
        content: Replace every sentence that calls the import the opt-in in docs/LANGUAGE.md, docs/AI.md, the seven guide pages and skills/writing-nish/SKILL.md, update docs/security/codegen.md, and add the DECLARED entries — see WP110 S6
        status: pending
---

# WP110 — close the TypeScript spellings that hide a bug

## Context

Nish is meant to be a language where an LLM's plausible mistake is a compile error. Five forms the 0.74.0 seed accepts break that. Each was compiled with the seed on 2026-12-22 and gave no diagnostic:

| Form | What goes wrong |
| --- | --- |
| `case Role.Admin: s = "all"` with no `break` before `case Role.Guest:` | the admin runs the guest's clause |
| `if ((a = i) === 0)`, `a = b = 1`, `while (i++ < 3)` | a store hidden in a test; a reader looking for a comparison finds a write |
| `outer: for (…)` with `break outer` | a jump to a name; the reader finds where it lands by scanning up |
| `(n: number): number => n / 2` | `half(7)` is `3`, and `3.5` in Node and under `--compat` |
| `import { uncheckedGet } from "nish:unsafe"` | an out-of-bounds read, one import away, with nothing outside the file saying so |

What a stage touches, counted over the TypeScript AST of the tracked files at `d71b43e3` (occurrences/files):

| | `src/` | `std/` | `examples/` | `bench/` | `docs/` | tests, positive | tests, negative |
| --- | --- | --- | --- | --- | --- | --- | --- |
| non-empty fallthrough | 0 | 0 | 0 | 0 | 2/1 | 9/5 | 1/1 |
| assignment as a value | 0 | 0 | 0 | 0 | 0 | 52/36 | 29/24 |
| `++` or `--` as a value | 0 | 0 | 0 | 0 | 2/1 | 47/13 | 0 |
| labels | 0 | 0 | 0 | 0 | 1/1 | 21/11 | 12/11 |
| `number` as a type | 21/7 | 47/14 | 72/10 | 93/33 | 247/88 | 2786/1463 | 945/680 |
| `nish:unsafe` imports | 4/4 | 17/17 | 0 | 21/21 | 6/6 | 54/54 | 16/16 |

So S1 to S3 take away nothing the compiler, the standard library, the examples or the benches use.

## Approach

**Decided by the owner on 2026-12-22**, in the review of the open roadmap: `number` is not removed, the repository stops using it and it warns (S4); `nish:unsafe` is denied by default with a per-package opt-in (S5, S6); a non-empty fallthrough is an error (S1); an assignment is not a value (S2); labels are for `--compat` only (S3). The same review cancelled WP28's C2b, C5, C6 and C7 ([the WP28 plan](wp28-compatibility-mode.plan.md)), and kept the performance warnings as warnings.

- **Order.** S1 to S5 do not depend on each other. S6 needs a published release that carries S5: the seed refuses an unknown key of `nish` (`` `unsafe` is no key of `nish` ``, exit 1), and the seed reads this repository's `package.json` when it builds `src/`.
- **S1 to S3 and S6 are breaking changes.** Their subjects are `type!`, which moves the minor on 0.x. Each program the seed accepts and the new compiler refuses needs its `DECLARED` entry in a file of its own under [`tests/nish-cmp/`](../../tests/nish-cmp/README.md), and the PR subject carries that entry's `changelog` words.
- **S1 and S2 hold under `--compat` too.** A ported program with either form gets the error and the rewrite; both rewrites are valid TypeScript with the same meaning, so the ported file still runs under Node. No compat construct is added for them.
- **S4 reuses the deprecation warnings** rather than adding a fourth class: they are on by default, never change the exit code, have no flag to silence them, print under `--json`, and `--fix` already reads them ([`src/diagnostics/fix.ts`](../../src/diagnostics/fix.ts)). Their definition in `docs/LANGUAGE.md` says the form is going away, which is not true of `number`, so S4 widens it.
- **S6's gate is on the import, not on a call.** Today's `--deny unsafe` works by reach, so a module that imports `nish:unsafe` and calls nothing passes it (probed with the seed, exit 0). A list of files is only useful if it is the whole answer to "which files can do this".

No runtime unit, `std/` code path or instruction row should move. A stage that finds one does moves its budget in the same PR, with the measurement.

## WP110 S1 — a case that runs into the next one is an error

**Decided by the owner on 2026-12-22.** A clause of a `switch` that is not the last one, has at least one statement, and can reach its own end is refused, in strict and under `--compat`:

```ts
switch (role) {
  case Role.Admin:
    access = "all" // refused: control runs on into `case Role.Guest`
  case Role.Guest:
    access = "read"
    break
}
```

"Can reach its own end" is the termination rule the language already has ([`docs/LANGUAGE.md`](../../docs/LANGUAGE.md), Termination): a clause that ends in `break`, `return`, `continue` or `process.exit`, in a block that does, or in an `if`/`else` whose arms both do, is fine. An empty clause stays legal, so `case 1: case 2:` still gives several labels one body. A clause holding only `{}` has a statement and is refused. The last clause has nothing to run into.

The message names the clause it runs into and the rewrites: end it with `break` or `return`; if both labels should do the same work, write them together (`case 1: case 2:`); if one does extra work first, put the shared part in a function both call. **No `--fix`:** inserting `break` changes what the program does, and the compiler cannot know which was meant.

Where: `checkSwitch` in [`src/checker/statements.ts`](../../src/checker/statements.ts) (about line 1514) and the lowering in [`src/codegen/control.ts`](../../src/codegen/control.ts) (about line 214). With no fall-in, the rule that a tag test does not narrow a clause reached by falling into it has nothing left to cover except a group of empty labels; delete what is dead and keep the group rule with a case.

Cases that fall through today: `cf_label_walks`, `cf_switch_fallthrough`, `compat_string_switch`, `compat_string_switch_flow`, `union_switch_flow` under `tests/cases/`, and [`docs/cookbook/stmt-switch-fallthrough.ts`](../../docs/cookbook/stmt-switch-fallthrough.ts). `cf_switch_fallthrough` becomes the negative; the others are rewritten so they still test what their names say. `reject_switch_fall_narrow` pins the narrowing rule for a clause reached by falling in: move it to a group of empty labels if that rule survives there, or delete it with its mention in `docs/LANGUAGE.md` (about line 9560). `reject_union_narrow_none_fallthrough` is about an `if`, and does not move.

Docs: `docs/LANGUAGE.md` ("A clause falls through, as in TypeScript"), `docs/AI.md` (about lines 2260 and 2296), [`control-flow.md`](../../docs/guide/language/control-flow.md), [`from-typescript.md`](../../docs/guide/getting-started/from-typescript.md), [`compat.md`](../../docs/guide/using-nish/compat.md), the cookbook, then `node scripts/gen-reference.mjs`.

## WP110 S2 — an assignment is a statement, not a value

**Decided by the owner on 2026-12-22.** An assignment or compound assignment may stand only where its value is dropped: as an expression statement, and in the initializer or incrementor of a `for`, comma lists there included. Anywhere else it is refused, in strict and under `--compat`:

| Refused | Rewrite the message names |
| --- | --- |
| `if ((a = next()) === 0)` | assign on the line above, then test |
| `while ((line = read()) !== null)` | `for (let line = read(); line !== null; line = read())` |
| `a = b = 1` | two statements |
| `if (a = b)` where `b` is a boolean | says that `===` compares |
| `(x) => (x.done = true)` | a block body, `(x) => { x.done = true }` |

The last row is an arrow whose value is dropped when the parameter's type returns `void`; it is refused anyway, so that the rule needs no type to read. The seed accepts it today for a field and refuses it for a captured name; no file in the repository writes it.

Where: `checkAssignment` in [`src/checker/expressions.ts`](../../src/checker/expressions.ts) (about line 4029) and the increment at about line 1414. The check needs the parent's position, so it belongs where the statement and `for` walks call into expressions, not in the parser: [`src/syntax/parser.ts`](../../src/syntax/parser.ts) keeps parsing the form so that the error is this one. `xs[i++]` is refused today with "Element access requires a numeric index in Nish (no dynamic property lookup)", which is false for a numeric `i`; the new error replaces it.

What goes with it: the narrowing carried through a value assignment (about line 2452), the escape-analysis entries for "an assignment to it used as a value" (`docs/LANGUAGE.md`, about line 11984), the function-reference one (about line 4624), and the bounds rules that the `arr_bounds_*` and `perf_clamp_*` cases pin only for an assignment inside a condition. Delete an analysis path only when no remaining form reaches it.

Cases: rewrite as statements the 36 positive files that store in a value position, among them `arr_bounds_break_*`, `arr_bounds_cond_assign`, `fnref_assign_value` and `tests/differential/corpus/{i64_arith,int_incdec,short_circuit}.ts`. A case whose whole point was the value form becomes a negative. The `tests/parser/` files keep the form, because the parser still accepts it. The differential fuzzer writes the form too: cases 11 and 12 of [`tests/differential/fuzz.js`](../../tests/differential/fuzz.js) (about line 200) put `x++` and `++x` inside expressions, and CI runs it with `--emit-ts` and `--stage1`. Under the recommended answer below they become statements; if the owner keeps `i++` as a value they stay. The 24 negative files that use a value assignment keep their own reason: change the line so that the pinned message is still the one printed.

### Decision needed

**`i++` read as a value.** `const id = next++`, `while (n-- > 0)` and `s.charCodeAt(i++)` compile today. The owner's decision covered `=`; the question is whether `++` and `--` follow it.

- **Refuse it too.** `i++` stays as a statement and in a `for` header; anything else takes two lines. One rule, and nobody has to remember whether the old or the new value is read. It costs rewriting 13 test files, one cookbook entry and two cases of the fuzzer. `src/`, `std/`, `examples/` and `bench/` never do it.
- **Keep it.** Ported parsers and byte loops use `buf[i++]` often, though Nish already refuses it as an index, which is the commonest place.

**Recommendation: refuse it too.** **Default if skipped:** refuse it too.

## WP110 S3 — labels move behind the compat feature labels

**Decided by the owner on 2026-12-22.** Strict refuses a labelled statement, on a loop, a block or a `switch`, and with it `break name` and `continue name`. `--compat`, `--compat=labels` or `"compat": ["labels"]` in `package.json` accepts them under exactly today's rules and lowering. This reverses WP28's C1, which moved labels into strict because they cost nothing at run time; the cost this plan counts is the reader's.

`ctx.errorFeature` in [`src/checker/context.ts`](../../src/checker/context.ts) already adds the note naming the feature to turn on. The message comes first and names the strict rewrite: put the loops in a function and `return` from it; for `continue outer`, put the inner loop in a function that returns whether to go on.

- **`.ll` files do not move.** `--compat` implies `--number-mode f64`, so each label case gets `--compat=labels --number-mode i32`. The cases are `cf_label_block`, `cf_label_dispose`, `cf_label_loops`, `cf_label_switch`, `cf_label_walks`, `perf_arena_unbounded_pass` and `perf_arena_unbounded_quiet` under `tests/cases/`, and `tests/link/cf_label_dispose_threads`. `compat_for_of_string` and `compat_string_switch` already run under `--compat`. `tests/parser/names.ts` is parsed only. If the `--compat` metadata line changes a golden, that line is the whole diff.
- **The `reject_label_*` negatives** pin rules that now hold under compat, so they take the same flags.
- **Erasure.** The compat-erasure check compiles every positive case with and without `--compat`; a case that needs the feature leaves its strict side, as the other compat cases do.
- **Docs.** `docs/LANGUAGE.md` ("`break` / `continue`" and the compat section), `docs/AI.md` (about line 2266), the guide's [`control-flow.md`](../../docs/guide/language/control-flow.md) and [`compat.md`](../../docs/guide/using-nish/compat.md), the cookbook's `stmt-labelled`, and the "C1, labels" row of [the WP28 note](../../docs/wp28-compatibility-mode.md), which says "Built in strict".

## WP110 S4 — a bare number warns, and the compiler stops writing it

**Decided by the owner on 2026-12-22:** `number` stays, because people coming from TypeScript write it; the repository stops using it; the compiler says so. `number` is `i32` by default, which is not what it means anywhere else, and `i32` or `f64` says which was meant.

**The warning, NL7003.** One per module of the root package, at its first `number` in a type position, with how many there are: `` `number` is `i32` here, not JavaScript's double (14 in this file); write `i32`, or `f64` for a fraction ``. It carries one edit per site, so `nish --fix` rewrites the file to `i32`, which is what it compiles to already and moves no IR. It is silent when the number mode is `f64`, however that was set, because `number` then means what TypeScript says. Dependencies and `std/` never warn: their reader cannot change them. It never changes the exit code.

**Checks that read stderr.** [`tests/compat-erasure.js`](../../tests/compat-erasure.js) compiles each case with and without `--compat` in one number mode and compares stderr byte for byte, so NL7003 on the strict side alone would fail nearly every case that writes `number`. Take the note out there the way NL9020 already is, count included. Then run the whole suite in CI once with the warning on and fix each check that expects an empty stderr by writing `i32` in its program, not by hiding the warning.

**`src/` drops it.** All 21 sites are `i32` returns and parameters, in `src/compile.ts`, `src/dump/{ast,checked,tokens}.ts`, `src/checker/hygiene.ts`, `src/features/accumulate/emit.ts` and `src/tools/schema/emit.ts`.

**`std/` cannot drop all of it.** Under `--number-mode f64`, `xs.length` and a callback's index are `f64`, so a library signature that said `i32` would refuse a compat program. Probed with the seed under `--compat`: `sortWith([3.5, 1.5], (a: number, b: number): number => a - b)` compiles, a comparator typed `=> i32` refuses `a - b` ("function returns i32 but expression is f64"), and `const m: i32 = xs.length` is refused. So the comparators in [`std/sort.ts`](../../std/sort.ts), the index parameters and `length`-bound locals in [`std/array.ts`](../../std/array.ts) and the like stay `number`. What does not have to follow the mode becomes `i32`; a constant such as `CHAIN_LIMIT` in `std/failure.ts` or `MESSAGE_CAP` in `std/gpu/context.ts` is a candidate. For each of the 47 sites in 14 files, change it, then compile a caller in both modes; revert the ones a mode refuses and list them.

**The list is a lint, not a convention.** `scripts/bare-number.mjs` joins `npm run lint` beside [`scripts/wrap-casts.mjs`](../../scripts/wrap-casts.mjs). It parses `src/` and `std/` with the `typescript` package, refuses any `number` type in `src/`, and refuses any in `std/` that its list of file, declaration and reason does not name. A listed entry that is gone fails too, so the list only shrinks. It ships with a test that plants one of each.

**Samples.** An LLM copies what it is shown, so `examples/` (72 in 10 files), `bench/` (93 in 33), `docs/cookbook/`, the guide's snippets and [`skills/writing-nish/SKILL.md`](../../skills/writing-nish/SKILL.md) move to `i32` or `f64`. The passages that teach what `number` means keep it, and so do the pages about TypeScript callers, where `number` is TypeScript's. Four compiler messages suggest it: ``const xs: number[] = []`` in `src/checker/arrays.ts:76`, the two lists of supported types in `src/checker/annotations.ts:61` and `:63`, and ``export const main = (): number => ...`` in `src/compile.ts:1760`, which must say `i32` in both modes, since `f64` refuses `number` there. The 2,143 test files are not rewritten as a sweep: they cover the form, and only a check that reads stderr needs its program changed.

A `std/` edit moves the goldens, the `std/` line pins and `docs/reference/`; `examples/` and `bench/` edits move their manifests and goldens. Regenerate them with the commands in `CLAUDE.md`. The IR does not move in strict; that is the check on every rewrite here.

## WP110 S5 — package.json can name the files that use nish:unsafe

**Decided by the owner on 2026-12-22:** `nish:unsafe` is denied by default, with an opt-in in the package. This stage teaches a release to read the opt-in; S6 requires it.

```json
{ "nish": { "unsafe": ["src/ring.ts", "src/hash.ts"] } }
```

The key sits beside `noPanic` in [`src/driver/manifest.ts`](../../src/driver/manifest.ts) and is read from the root package only. It is not `"unsafe"` in `capabilities.allow`: that list, once written, refuses every capability it does not name, so opting in to one thing would mean listing them all. An entry is the path of one module, relative to the `package.json`. Refused, each where it is written:

- a value that is not a list of strings, and an entry written twice;
- an absolute path, or one that leaves the package;
- a path that is no file. An entry for a file that exists but is not part of this program is fine, unlike `noPanic`'s (NL3031), because one package builds several programs.

A dependency's own `nish.unsafe` grants nothing: what a dependency may reach stays the root's grant (`capabilities.dependencies`, NL2576), and `caps_unsafe_list_dependency` pins that. There is no command-line form, because the command line may only narrow what the manifest grants.

The security record is [`docs/security/codegen.md`](../../docs/security/codegen.md), which already covers `nish:unsafe`; it gains the key and what a stale entry could hide.

### Decision needed

**What an entry may name.** The owner chose a per-package opt-in; the question is how much of the package one line opens.

- **One file per entry.** A diff to `package.json` shows each new file that can skip a check, and the next file still needs its own line. This repository then lists about 90 files, most of them test programs.
- **A whole package, `"unsafe": true`.** One line, once. After it, every file in the package can skip checks and nothing says which do.

**Recommendation: one file per entry.** **Default if skipped:** one file per entry.

## WP110 S6 — nish:unsafe is refused in a file package.json does not name

**Blocked until a published release carries S5**, and the seed is that release or later.

A module of the root package that imports or re-exports from `nish:unsafe` and is not in `nish.unsafe` is refused at the import, called or not. The message gives the line to add and says what the file may do once it is there. A program with no `package.json` above its entry has no list, so the import is refused and the message says to add the file.

Unchanged: `std/` modules are never refused, including when this repository compiles one as a root; a dependency needs the root's `unsafe` grant; `--deny unsafe` still refuses every reach, listed or not; `--allow unsafe` stays a usage error.

**This repository.** Every place that imports the module, from `git grep -l 'nish:unsafe'`:

| Where | What it needs |
| --- | --- |
| 4 modules of `src/`, 6 programs of `docs/cookbook/` | an entry in the root `package.json` |
| 21 programs of `bench/`, the programs of `tests/cases/`, `tests/differential/corpus/`, `tests/wordings/`, `tests/emit-ts/` and `tests/nish/` | an entry in the `package.json` nearest above them, which is the root's today. Whether to add a nested one is settled by trying it on `tests/cases/` first: it must change nothing else a case reads from the root's, module resolution included. If it does, they are listed in the root's |
| programs in `tests/link/` with their own `package.json` | an entry there. The 6 modules under `tests/link/*/node_modules/` are dependencies, so they keep the root's grant and take no entry |
| programs the harnesses write | a `package.json` written beside them. Known writers: `tests/run.js` (the FFI programs about lines 24230, 24262 and 24301, and the capabilities section about line 64018), `tests/ffi-string.js`, `tests/ffi-struct.js` and `tests/differential/asan.js` (about line 320) |

A committed module that is missed must fail a check, not wait for a reader: `tests/run.js` gains one that lists every tracked file importing `nish:unsafe` and fails on one that no list names. [`tests/nish-cmp.js`](../../tests/nish-cmp.js) compiles the same programs with the seed, which is why the seed must know the key.

**The compiler must stop recommending it.** Every "may panic here" error for arithmetic ends by offering `wrappingAdd(x, y)` from `nish:unsafe` ([`src/analysis/panics.ts`](../../src/analysis/panics.ts)), and an LLM takes the offer that makes the error go away. The message keeps the guard first and `u32` second, and says a wrapping call needs the file listed. The constant-overflow message in [`src/checker/checker.ts`](../../src/checker/checker.ts) (about line 4429) offers the same calls and gets the same change. Both wordings are pinned in `tests/run.js` (about line 8148) and `tests/nish/cli.ts` (about lines 704 and 795).

Sentences to replace: "the import is the opt-in" in `docs/LANGUAGE.md` (about lines 11256, 16313 to 16325, 18116, 18648 and 18764) and `docs/AI.md` (about line 3010), [`docs/wp36-capability-policy.md`](../../docs/wp36-capability-policy.md), and every page `grep -rl 'nish:unsafe' docs/guide skills` prints, seven guide pages and one skill today.

### Decision needed

**Whether the wrapping functions need the opt-in.** `nish:unsafe` holds two kinds of thing. `uncheckedGet`, `uncheckedSet` and the C memory readers and writers can break memory. `wrappingAdd`, `wrappingSub` and `wrappingMul` cannot: they give a wrong number at worst, and they are the honest spelling of a hash.

- **Gate the whole module.** One rule: the import needs the entry. A wrapping call is also the easiest way to make an overflow error disappear without fixing it, and the entry makes that visible in review. A program with a hash function lists one file.
- **Gate only what can break memory.** Hash functions need no entry, and an entry then always means "this file can corrupt memory". An overflow error can still be silenced with nothing to review.

**Recommendation: gate the whole module.** **Default if skipped:** gate the whole module.

## Out of scope

- Removing `number`, or changing what it means in either dialect.
- Performance warnings as errors (the owner kept them as warnings on 2026-12-22).
- An assignment operator WP107 S2 adds (`??=`, #3532): if both land, `??=` follows S2's rule, because it is an assignment.
- A `switch` over a plain enum that misses a member; only a `switch` over a union's tag is checked for that today.
- A command-line way to grant `nish:unsafe`, and any change to what a dependency may be granted.

## Tests

Each refusal has a negative for every position its table or list names, run once with the check reverted. Mirror `tests/cases/reject_switch_duplicate_case`, `tests/cases/compat_string_switch`, `tests/link/caps_policy_manifest_unsafe` and, for the lint, the `wrap-casts` check in `tests/run.js`. Every new code gets its `tests/wordings/` entry where no case prints it, and `node scripts/gen-diagnostic-codes.mjs`.

## Verification

- `npm run check`, `npm run lint`, `npm run lint:dead` and `node docs/check-links.mjs`.
- `node tests/run.js performance` and `WASI_SYSROOT=/usr node tests/run.js wasi`, for every stage: all six edit `src/`.
- `node tests/self/goldens.js --update`, `node tests/differential/goldens.js --update`, `node scripts/gen-reference.mjs` and `NISH=build/nish bash docs/cookbook/regen.sh`, with the diff read.
- S6 also runs `bash scripts/fetch-seed.sh --force` and `npm run bootstrap`.
