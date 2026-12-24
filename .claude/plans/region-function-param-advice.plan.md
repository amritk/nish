---
name: NL2335 names a fix that works for a function parameter
overview: When an arrow given to a region call uses a function parameter of the function around it, NL2335 suggests two fixes the compiler also refuses. This gives that case its own wording, naming only fixes that compile, and leaves every other capture's message as it is.
stages:
  - id: function-param-advice
    title: Function parameter wording for NL2335
    goal: NL2335 on a captured function parameter names only a fix that compiles or says there is none, and a test compiles the fix
    verification: npm run build && node tests/run.js region_ && node tests/run.js diagnostics && node tests/run.js performance
    status: pending
    todos:
      - id: outer-function-param-lookup
        content: Add a CheckContext method that says whether a name is a function parameter of a function around the arrow, a shadowing local winning — see Telling the case apart
        status: pending
      - id: function-param-message
        content: Add the three wordings and use them on the call, pass-on, read and assignment paths in generics.ts and expressions.ts — see The wording
        status: pending
      - id: refused-cases
        content: Add tests/link/region_capture_function_param and a tests/wordings/nl2335 case that pin the new text on every path — see Tests
        status: pending
      - id: fixes-compile-case
        content: Add tests/link/region_capture_function_param_fixes, which compiles and runs the fix the message names in each form it can take — see Tests
        status: pending
      - id: language-rule
        content: State the rule for a function parameter in the Regions section of docs/LANGUAGE.md — see Documentation and generated files
        status: pending
      - id: regenerate
        content: Regenerate the goldens and docs/reference, and declare in tests/nish-cmp.js any program whose output moved — see Documentation and generated files
        status: pending
---

# NL2335 names a fix that works for a function parameter

## Context

The arrows given to `region`, `regionWith`, `enter`, `enterWith`, `child` and `childWith` capture nothing. When one names a function parameter of the function around it, NL2335 ends with advice written for ordinary values ([`src/checker/generics.ts`](../../src/checker/generics.ts), `regionCapturedMessage`):

```ts
const captured = (f: (n: i32) => i32): void => {
  const r = region((): Item => new Item(f(1)))
}
```

It suggests passing `f` as `regionWith`'s argument, which is refused because a function parameter is not a value, and declaring the function at the top level, when `f` is a parameter with nothing to declare. The issue is #3902.

Probes compiled with a build of `main` at 809e7150, and again at af16522e, settled which fixes work:

| attempt | result |
| --- | --- |
| `regionWith(f, …)`, storing `f` in an object, an arrow parameter of function type | refused |
| call `f` outside, hand the answer in through `regionWith`, `enterWith`, or `enterWith` then `childWith` | compiles and runs |
| `region(f)`, `regionWith(v, f)`, `enter(r, f)`, `enterWith(r, v, f)`, where `f`'s type fits | compiles and runs |
| the same hand-in through `regionWith` or `enterWith`, for an `f` that answers a number, a `boolean` or an `enum`, kept in the region | compiles and runs |
| the same hand-in when `f` answers an object the arrow answers as its root | refused, NL2614 |
| the same hand-in when `f` answers a string or an object the region's memory keeps | refused, NL2610 |
| calling `f` outside the arrow, when `f` makes a child region | refused, NL2702 |
| `child(f)` inside an `enter` arrow | refused, NL2335 again |
| `f = other`, inside an arrow or outside one | refused |
| a local `f` declared inside the arrow, shadowing the parameter | compiles |

## Approach

One stage. The code path is small, but its output is pinned in tests, goldens and generated pages that must move in the same PR.

The message names one fix, on the one path where it holds: a direct call of `f`, in an arrow that is not inside another arrow, when `f` answers a number, a `boolean` or an `enum`. Those are copied into a region, so nothing in the Regions rules refuses them. Everywhere else it states the plain limit and names no fix. Three fixes that work in some programs are left out because they fail in others that would print them:

| left out | fails when |
| --- | --- |
| giving `f` itself in the arrow's place | its type does not fit, it answers nothing, or the call is `child(f)` inside an `enter` arrow |
| handing in an answer that is a string, an object or an array | the region keeps it (NL2610) or answers it as its root (NL2614) |
| handing the answer in through an outer arrow | the outer arrow is `expose`'s, or the body of a parallel call, where region calls are refused |

## Function parameter wording for NL2335

**Owns:** `src/checker/generics.ts`, `src/checker/context.ts`, `src/checker/expressions.ts`, `tests/link/region_capture_function_param/**`, `tests/link/region_capture_function_param_fixes/**`, `tests/wordings/nl2335_region_function_param.ts`, `tests/wordings/nl2335_region_function_param.err`, `tests/nish-cmp.js`, `tests/runner-costs.json`, `tests/self/goldens/checked/**`, `docs/LANGUAGE.md`, `docs/reference/**`, `scalar.config.json`

### Telling the case apart

`CheckContext.capturesOuter` in [`src/checker/context.ts`](../../src/checker/context.ts) already walks `arrowOuterScopes`, then `arrowOuterFunctions`. Add a method beside it that answers the outer function binding, or `null` when an outer scope has the name or no binding does, so a local that shadows the parameter keeps today's message and the caller can read `f`'s return type. The new wording applies only in `CAPTURE_REGION` mode. Four paths reach the message:

| the arrow | path |
| --- | --- |
| reads `f` as a value | `captureOuter` in `src/checker/generics.ts` |
| calls `f` | `outerFunctionMessage`, from `src/checker/expressions.ts` |
| passes `f` on to another function | `outerFunctionMessage`, from `src/checker/generics.ts` |
| assigns to `f` | `refuseOuterWrite` in `src/checker/expressions.ts` |

The two callers of `outerFunctionMessage` need different endings, so it takes whether the use is a call. An arrow is nested when `ctx.arrowFns.length > 1`. What `f` answers is the return type of its binding.

A plain arrow inside a region arrow that names `f` (`region(() => new Item(apply((x) => f(x), 1)))`) is refused as NL2587, not NL2335, and is out of scope.

### The wording

Every variant starts the same way. It keeps the fragment `src/diagnostics/codes.ts` matches NL2335 by, so the registry does not change.

> The arrow uses `f`, a function parameter of the function it is written in: an arrow given to `region`, `regionWith`, `enter`, `enterWith`, `child` or `childWith` reads only its own parameters and the module's top-level names, so nothing of the function around it is captured, and a function parameter is not a value `regionWith`, `enterWith` or `childWith` can take as its argument;

It then ends in one of three ways:

- **A direct call of `f`, arrow not nested, `f` answers a number, a `boolean` or an `enum`:** "a call of `f` can be made outside the arrow instead, when its arguments exist there and it makes no child region, and its answer handed in as `regionWith`'s or `enterWith`'s argument; any other use of `f` has to stay outside the arrow"
- **Every other use** (passed on, read as a value, a nested arrow, an `f` that answers nothing or anything else): "whatever uses `f` has to be done in the function it belongs to, outside the arrow"
- **Assignment:** "a function parameter cannot be assigned, inside the arrow or outside it"

Before the PR opens, write programs that try to break the first ending and list them in the PR body. Where one shows the fix failing for a reason the sentence does not cover, move that case to the second ending, and change the tests with it.

### Tests

- `tests/link/region_capture_function_param/`: refused programs for all six calls (`child` and `childWith` inside an `enter` arrow, so nested), plus `f` passed on, read as a value, assigned, used in a nested arrow and answering nothing, a captured ordinary parameter, and a captured local that shadows a function parameter and keeps the old message. Mirror `tests/link/region_capture_refused/` (`main.ts`, `expected.err`, `expected.json`).
- `tests/link/region_capture_function_param_fixes/`: a program that compiles, runs and prints a pinned answer, calling a function parameter outside and handing its answer in through `regionWith` and `enterWith`, for a number, a `boolean` and an `enum`, each kept in the region. Mirror `tests/link/region_file_io/`.
- `tests/wordings/nl2335_region_function_param.{ts,err}`: the shortest refused program.
- `tests/link/region_capture_refused/`, `tests/cases/reject_region_capture_this`, `tests/cases/reject_region_capture_write` and the two existing `tests/wordings/nl2335_*` cases pass with their expected files unchanged.
- `tests/link/region_capture_function_param/` also covers an `f` that answers an object and one that answers a string, which get the second ending.
- Run the refused and wording cases once with the `src/` change reverted, and say in the PR that they fail. If the runner asks for a cost row, add it to `tests/runner-costs.json`.

### Documentation and generated files

- `docs/LANGUAGE.md`, Regions: beside the sentence that an arrow captures nothing, say that a function parameter cannot come in as an argument either, and that a call made outside can hand in an answer that is a number, a `boolean` or an `enum`, citing the new test cases. Show no quotation of the message, because #3885 decided that the generated diagnostics page is where messages are shown in full.
- No `docs/guide/` page shows this message, so none changes.
- `node tests/self/goldens.js --update` and `node scripts/gen-reference.mjs`. Read both diffs. The first should move only the checker files this stage edits.
- `node tests/nish-cmp.js` and `node tests/nish-cmp.js --no-sidecars`: add a `DECLARED` entry for each program reported, and only those. The squash subject contains each `changelog` string word for word.

### Other open work on these files

At af16522e, open PRs #3974 and #3924 edit `generics.ts`, `expressions.ts` and `docs/LANGUAGE.md`, #3822 and #3649 edit `expressions.ts` and `docs/LANGUAGE.md`, and #3876 edits `docs/LANGUAGE.md` and `tests/nish-cmp.js`. #3758 moves parts of `docs/LANGUAGE.md` into pages of their own: if it lands first, the rule goes wherever the Regions section went, with the pointers to it. Expect one `npm run sync-main` before the merge.

## Decisions

- **Assumed:** the message for `expose` and `exposeWith` stays as it is, although it has the same flaw, because the issue says other captures keep today's message. The run files it as a follow-up.
- **Assumed:** the code stays NL2335. The rule is the same one, and a new code would change what existing readers match on.
- **Assumed:** the wording above is recorded on #3902 and #3885 before the build, and #3885 is not otherwise touched. Its owner decision (2026-12-23) adds an example for NL2394 and leaves `docs/LANGUAGE.md` alone; that is about quoting messages. The sentence this plan adds there states a rule and quotes nothing, so the two fit.
- **Assumed:** a nested arrow gets no suggested fix, although one works under `enterWith`, because the same advice fails under `expose` and parallel calls.
- **Decided from the plan review:** the fix is named only for an answer that is copied. The earlier draft named it for every answer, and it failed for an object or a string the region keeps.
- **If the named fix turns out to fail in a program that prints it:** that case gets the second ending, and the rest of the stage stands.

**Approved:** by the owner, 2026-12-24, as written: the wording above, one stage, and the run line below.

**Run:** merges on its own · report as a file · deadline 8h

## Acceptance

1. Compiling the program in #3902 (with `Item` declared) fails with NL2335, and the message neither offers the function parameter as `regionWith`'s argument nor suggests declaring a function at the top level.
2. The fix the message names is used in a test program that compiles, runs and prints its pinned answer.
3. Passing a function parameter on, reading it as a value, using it in a nested arrow, using one that answers nothing, a string or an object, and assigning to one each get a message that suggests no fix the compiler refuses.
4. A captured local, ordinary parameter or `this` gets exactly the message it got before: the expected files of the existing NL2335 tests do not change, and the new refused test pins an ordinary parameter.
5. `docs/LANGUAGE.md` says what to do when a region arrow needs a function parameter.

## Out of scope

- The `expose` and `exposeWith` message, and NL2587, the message for arrows that do capture.
- Letting a region arrow capture a function parameter, or making one a value.
- How the documentation quotes NL2335 (#3885).

## Verification

```bash
npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs
npm run build
node tests/run.js region_
node tests/run.js diagnostics
node tests/run.js performance
WASI_SYSROOT=/usr node tests/run.js wasi
node tests/self/goldens.js && node scripts/gen-reference.mjs --check && node scripts/gen-diagnostic-codes.mjs --check
node tests/nish-cmp.js && node tests/nish-cmp.js --no-sidecars
NISH=build/nish bash docs/cookbook/regen.sh --check
```
