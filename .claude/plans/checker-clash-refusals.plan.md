---
name: Checker clash refusals
overview: Three compiler bugs. A module can bind one local name twice and one silently wins, a generic method that takes a function panics the compiler, and an arrow that answers nothing to enter is reported inside std/region.ts, or to region compiles to invalid LLVM IR. Each becomes a diagnostic at the line the author wrote.
priority: 390
stages:
  - id: s1-import-clash
    title: S1 — refuse a second binding of an imported local name
    goal: An import whose local name the module already has is refused at that import, whatever the two names are and in either order
    verification: npm run build && node tests/run.js import_clash && node tests/run.js _import && node tests/run.js duplicate && node tests/run.js selfhost && WASI_SYSROOT=/usr node tests/run.js wasi
    todos:
      - id: s1-rule
        content: Ask one question of every table before bindImport dispatches, naming the earlier import's module when there is one — see S1
        status: pending
      - id: s1-wrapper
        content: Stop rejectSymbolClashes calling a generic function's clash with a plain one a clash with the entry wrapper — see S1
        status: pending
      - id: s1-tests
        content: Add the matrix check and the link cases, each run once with the change reverted — see S1 Tests
        status: pending
      - id: s1-docs
        content: Replace the sentence in docs/LANGUAGE.md that says not every clash is reported, and say the rule in docs/guide/language/modules.md — see S1
        status: pending
  - id: s2-method-function
    title: S2 — refuse a function type on a generic method's parameter
    goal: A generic method that declares a function parameter is refused at the declaration with NL2338, as a plain method already is
    verification: npm run build && node tests/run.js reject_fnarg && node tests/run.js spawn && node tests/run.js with_record && node tests/run.js selfhost && WASI_SYSROOT=/usr node tests/run.js wasi
    todos:
      - id: s2-rule
        content: Report functionTypeHereMessage from declareMethodTypeParameters, keeping spawn and withRecord — see S2
        status: pending
      - id: s2-tests
        content: Add the called, uncalled and imported cases, each run once with the change reverted — see S2 Tests
        status: pending
      - id: s2-docs
        content: Say in docs/LANGUAGE.md and the functions guide page that a generic method is no exception — see S2
        status: pending
  - id: s3-enter-void
    title: S3 — report a region function that answers nothing at the call
    goal: enter, region, child and their With forms, given a function that answers nothing, are refused at the author's own call in words that name the rewrite
    verification: npm run build && node tests/run.js region && node bench/wp108-language-server/refusals.mjs && node scripts/gen-diagnostic-codes.mjs --check && node tests/run.js selfhost && WASI_SYSROOT=/usr node tests/run.js wasi
    todos:
      - id: s3-rule
        content: Refuse a void answer before the instance body is checked, under a new code — see S3
        status: pending
      - id: s3-tests
        content: Add region_reject_void_answer for all six functions and move the wp108 bench program's expected code — see S3 Tests
        status: pending
      - id: s3-docs
        content: Add the rule to the places that list what these functions may answer — see S3
        status: pending
---

# Checker clash refusals

**Not approved.** Nothing here is built. The owner paused new work on 2026-12-26
before answering the approval question. Check it against current `main` first.

Requirements: issues #4002, #4001 and #4036, one stage each. All three were
reproduced again on `13b6352d`, after #3649 and #3822 merged.

## Decisions

- **Assumed: one module has one namespace.** A name is taken once, whether it
  names a value or a type. nish already refuses an imported constant beside a
  local interface of the same name, which TypeScript accepts, so S1 follows that.
- **Assumed: S2 refuses, and does not build the feature.** `docs/LANGUAGE.md`
  already says only a top-level function's parameter may have a function type.
  Generic methods miss that check by accident.
- **S3 refuses rather than accepts.** The owner chose this on 2026-12-25.
- **S1 starts beside #3924.** The owner chose this on 2026-12-25, for #3649 and
  #3822 too, which have since merged. Whichever pull request merges second takes
  the other in.
- **S1 and S2 refuse programs that compile today,** so their PR titles use `fix(checker)!:`
  and the version stays on 0.x.
- **If S1 breaks a program in `src/`, `std/`, `examples/` or `tests/`:** rename
  the import there with `as`, and list each one in the PR.

**Run:** merges on its own · report as a file · deadline 10h

## Acceptance

1. For every ordered pair of kinds in S1's matrix, a module that binds one name
   twice exits 1 and the diagnostic is at a line of that module.
2. The three programs in #4002 print no program output and exit 1 from `nish`.
3. The program in #4001, with a named function and with an arrow, exits 1 with
   NL2338 at the method's declaration, and `nish` prints no `index out of range`.
4. A `void` arrow given to `enter`, `enterWith`, `region`, `regionWith`, `child`
   or `childWith` exits 1 with a diagnostic whose file is the author's, and the
   change that message names makes each one build and run.
5. `npm run build` on merged `main` exits 0, and so does every example's check.

## Out of scope

- Function parameters on methods as a feature.
- `enter` answering `void`.
- WP108's plan file, which is the owner's to change.
- The two region arrow messages in #4034, which has its own run.
- Two *declarations* of one name in one module, which are refused today.

## S1 — refuse a second binding of an imported local name

**Owns:** `src/checker/checker.ts`, `src/driver/compilation.ts`, `src/diagnostics/codes.ts`, `tests/suite/link.js`, `tests/suite/sections.js`, `tests/section-reads.json`, `tests/link/import_clash*/**`, `tests/nish-cmp/import-clash.js`, `docs/LANGUAGE.md`, `docs/guide/language/modules.md`, `docs/reference/**`, `tests/self/goldens/**`
**Merges after:** none

`bindImport` picks one of seven paths, and each looks in only some of the tables
of names. One shared question goes in front of them. It covers everything
`nameTaken` covers and the module's earlier builtin imports. It keeps today's
two messages: "already imported from" when the name came from an import, and
"already declared in this module" when it did not. No code is added.

`prebindFailureType` binds `Error` and `FailureField` before this point, so the
name is already taken by the same import. An import whose `imp.struct` is set by
then skips the question; without that, `import { Error } from "nish/failure"`
stops compiling.

What stops compiling, out of the pairs probed:

| Pair | Accepted today |
| --- | --- |
| an import, then a second import of the same name | most pairs with a generic function, a generic class, a C variable or a `nish:` builtin, and some with a class or a constant |
| an import beside the module's own declaration | most pairs, except those with a plain function or a class on both sides |

TypeScript accepts a few of these, such as an imported function beside a local
interface of the same name. nish refuses them too, because a module has one
namespace. An imported C variable (`declare const`, #3649) already refuses what
comes after it in the module, but not the import after it.

The wrong message is separate. In `rejectSymbolClashes` a template is recorded
with no signature, which the function loop reads as the `main` wrapper. A plain
function that clashes with a generic one is then told it "collides with the
entry wrapper `@main`". It becomes the sentence the reverse order already gets,
without "Generic": "Function `f` is also defined in a.ts; a function name must be
unique across the program, and an instantiation is named after its template". If
the code generator cannot key it to that rule's code, it takes the next free one.

### S1 Tests

- **Matrix:** `import_clash_matrix` writes one module for each ordered pair of
  kinds (function, generic function, constant, class, generic class, interface,
  enum, alias, C variable, builtin), import with import and import with
  declaration (a builtin has no declaration). The two libraries export different names, renamed
  with `as` to the one local name, so no whole-program clash hides the answer. It
  fails unless one of the two clash messages is at a line of the module. This is
  the check that no path was missed.
- **Negative:** link cases `import_clash_builtin_then_fn`,
  `import_clash_generic_then_fn`, `import_clash_class_local_const` and
  `import_clash_entry_wrapper`, with the full text pinned.
- **Positive:** `import_clash_renamed` imports both under different names with
  `as`, builds, and prints both answers; `import_clash_error_type` imports `Error`
  from `nish/failure`.

## S2 — refuse a function type on a generic method's parameter

**Owns:** `src/checker/generics.ts`, `tests/cases/reject_fnarg*`, `tests/cases/fnarg_generic_method_alias.*`, `tests/differential/**`, `tests/link/reject_fnarg*/**`, `tests/nish-cmp/method-function-parameter.js`, `docs/LANGUAGE.md`, `docs/guide/language/functions.md`, `docs/reference/**`, `tests/self/goldens/**`
**Merges after:** S1

A plain method with a function parameter is refused (NL2338). A generic one is
not: its declaration is accepted, and a call then looks up a function argument
nobody recorded and panics. This happens in one module as well as across two,
for generic and plain classes, and for arrows as well as named functions.

`declareMethodTypeParameters` runs once for each class, so the refusal goes
there with the existing message, asking `isFunctionParameter`, which sees through
parentheses (`f: ((x: i32) => U)` is accepted today too). A parameter typed by an
alias is a function reference and stays accepted. `ThreadScope.spawn` and its siblings and
`Cursor.withRecord` keep working; they are recognised by package and path.

What stops compiling: a class that declares such a method and never calls it.
Every call of one crashes the compiler today.

The rewrite is a top-level generic function that takes the object first, or a
function reference through an alias, as `docs/LANGUAGE.md` says for a method.

### S2 Tests

- **Negative:** `reject_fnarg_generic_method` (called), `reject_fnarg_generic_method_uncalled`,
  `reject_fnarg_generic_method_paren`,
  and link case `reject_fnarg_generic_method_import`, which is #4001's program.
- **Positive:** `fnarg_generic_method_alias` keeps the alias forms, and the existing `spawn`, `spawnWith`, `spawnThunk` and `withRecord`
  cases pass unchanged.

## S3 — report a region function that answers nothing at the call

**Owns:** `src/checker/generics.ts`, `src/features/region/**`, `src/diagnostics/codes.ts`, `tests/link/region_reject_void_answer/**`, `tests/nish-cmp/region-void-answer.js`, `bench/wp108-language-server/refused/void-callback.ts`, `docs/wp108-language-server-memory.md`, `docs/LANGUAGE.md`, `docs/AI.md`, `docs/guide/language/regions.md`, `std/region.ts`, `docs/reference/**`, `tests/self/goldens/**`
**Merges after:** S2

This is WP108's S3, planned and not started, made wider. `enter`'s body keeps the
answer in a constant, so `void` is refused inside `std/region.ts`. `region`,
`regionWith`, `child` and `childWith` hand it to `close`, which compiles and
emits IR that `llvm-as` rejects (`void void`).

The check goes in `checkGenericCallBound` before `instantiate`, beside the
`nish:secret` one. It recognises the six functions by package and name, as
`isSpawnTemplate` does, and points at the function argument of that call. Inside
a user's own generic helper that forwards `f`, that is the call in the helper.

The message, with the called function's name in place of `enter`:

- `enter`, `enterWith`: "The function `enter` runs answers nothing, and `enter`
  returns what it answers: answer a number, such as `0`, and write that type in
  place of `void`"
- the other four: "The function `region` runs answers nothing, and it must answer
  the region's root: answer an object it allocated, and write that type in place
  of `void`"

Both take new codes, because NL2611's reason does not fit: `void` does not point
into the region. Take the next free NL2xxx when the PR opens (NL2931 today; NL2600
to NL2699 are full).

`std/region.ts` changes in its doc comments only, so no emitted code moves.
WP108's plan file is not edited; the report asks its owner to mark S3 done.

### S3 Tests

- **Negative:** `region_reject_void_answer`, with an `expected.err` and an
  `expected.json`, for all six functions, with an arrow and a named function.
- **Bench:** `void-callback.ts` expects the new code.
- **Positive:** the existing `region_*` cases pass with no change to their IR.

## Tests

Every new case is run once with its change reverted, and the PR says so.

## Plan review

One fresh reviewer probed the draft on `ea3cefe3`. Fixed from it: `region` and
`child` also accept a `void` answer and emit invalid IR; S1's rule would have
refused `Error`; the test filters missed cases they were cited for; the matrix
could pass on a different error; messages, codes and the parenthesised form were
unstated. Its scan of `src/`, `std/`, `examples/` and `tests/` found no working
program that S1 breaks. The lead then ran every pair again on `13b6352d` with C
variables added: no earlier answer moved, and C variables have the same holes.

## Verification

Each stage runs its own command above, then `npm run check`, `npm run lint`,
`npm run lint:dead`, `node docs/check-links.mjs`,
`node scripts/gen-reference.mjs --check`,
`NISH=build/nish bash docs/cookbook/regen.sh --check` and
`node examples/break-web/build.mjs --check`. CI's full suite is the gate.
