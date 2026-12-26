---
name: Region arrow messages point a function parameter outside the arrow
overview: Two messages about a function parameter used inside a region arrow still mislead. NL2587 suggests passing the parameter where the region arrow refuses it too, and NL2335 on a value read does not say what the parameter can be used for. This corrects both texts and their tests, and changes nothing the compiler accepts.
stages:
  - id: region-param-wording
    title: NL2587 and NL2335 wording inside a region arrow
    goal: Inside a region arrow, neither message suggests a use of a function parameter that the compiler refuses, and a test compiles the uses they do name
    verification: npm run build && node tests/run.js region_ && node tests/run.js diagnostics && node tests/run.js fnarg_capture && node tests/run.js selfhost
    status: pending
    todos:
      - id: nl2587-region-text
        content: Give NL2587 its own ending where any arrow around the refused one is a region arrow — see The wording
        status: pending
      - id: nl2335-ending
        content: Replace the ending of NL2335 for every use that has no named fix — see The wording
        status: pending
      - id: tests
        content: Pin both texts, the ordinary NL2587 text beside them, and a program that uses what they name — see Tests
        status: pending
      - id: regenerate
        content: Regenerate the self goldens and the generated reference pages — see Generated files
        status: pending
---

# Region arrow messages point a function parameter outside the arrow

## Context

An arrow given to `region`, `regionWith`, `enter`, `enterWith`, `child` or `childWith` (a region arrow, below) captures nothing. PR #4033 made NL2335 name only a fix that compiles when such an arrow uses a function parameter of the function around it. Two gaps were left, and the owner decided on #4034 (2026-12-25) to fix both messages:

> Fix both messages — NL2587 stops suggesting `f` itself when the arrow is inside a region arrow, and NL2335 for `const g = f` says to call or pass on `f` itself outside the arrow.

```ts
const run = (f: (n: i32) => i32): void => {
  // Gap 1, NL2587: "pass `f` itself where the arrow stands", which is refused there too (NL2335).
  const a = region((): Item => new Item(apply(1, (x: i32): i32 => f(x))))
  // Gap 2, NL2335: "whatever uses `f` has to be done … outside the arrow", where `const g = f` is refused as well.
  const b = region((): Item => {
    const g = f
    return new Item(1)
  })
}
```

Probes compiled with a build of `main` at 6ddecf12 settled what each message may say:

| attempt | result |
| --- | --- |
| `apply(1, f)` in the region arrow, where NL2587 says to put `f` | refused, NL2335 |
| a callee with a function parameter of its own, NL2587's other suggestion, called in the region arrow with `f` | refused, NL2335 |
| `const g = f` outside every arrow | refused: `f` can only be called or passed on as a function argument |
| `f(4)`, `a.map(f)` and `apply(5, f)` outside, the answer handed in through `regionWith` | compiles and runs |
| an `f` that answers nothing or a string, called and passed on outside | compiles and runs |
| `(x) => f(x)` as an ordinary arrow outside | refused, NL2587 with today's text, whose advice holds there |

## Approach

One stage, one PR. Only message text changes: no program starts or stops compiling, and both codes stay.

## NL2587 and NL2335 wording inside a region arrow

**Owns:** `src/checker/generics.ts`, `src/checker/context.ts`, `src/features/parallel/parallel.ts`, `tests/link/region_capture_function_param/**`, `tests/link/region_capture_function_param_fixes/**`, `tests/wordings/nl2587_region_function_param.ts`, `tests/wordings/nl2587_region_function_param.err`, `tests/wordings/nl2335_region_function_param_value.ts`, `tests/wordings/nl2335_region_function_param_value.err`, `tests/runner-costs.json`, `tests/self/goldens/checked/src/**`, `docs/reference/**`

### The wording

**NL2587, when any arrow around the refused one is a region arrow.** The text up to "cannot reach it; pass" stays, because `src/diagnostics/codes.ts` finds the code by it. The ending becomes:

> pass `f` itself on, or call it, only in the function it belongs to, outside the arrow given to `region`, `regionWith`, `enter`, `enterWith`, `child` or `childWith` that this one is written in, which captures nothing either

`outerFunctionMessage` in [`src/checker/generics.ts`](../../src/checker/generics.ts) chooses it: `ctx.arrowModes` holds the mode of every arrow being checked, so the test is that some entry is `CAPTURE_REGION` and `ctx.outerFunction(name)` is not `null`. The second half matters: today NL2587 also catches an ordinary local of the region arrow that a plain arrow inside it passes on, and wrongly calls it a function parameter. That local belongs inside the region arrow, so the new ending would be false for it, and it keeps today's text. The text goes beside `functionParamCaptureMessage` in [`src/features/parallel/parallel.ts`](../../src/features/parallel/parallel.ts). The other caller, `captureOuter`, reaches that message only for an arrow with no arrow around it, so it does not change.

**NL2335, for every use of a function parameter that has no named fix** (read as a value, passed on, called in a nested arrow, called for an answer that is not copied). The opening stays, and "whatever uses `f` has to be done in the function it belongs to, outside the arrow" becomes:

> `f` can only be called, or passed on itself as a function argument, and only in the function it belongs to, outside the arrow

One ending serves all of these because it is true of each, so the read path needs no flag of its own. The ending that names a fix for a direct call, and the one for an assignment, stay word for word.

Before the PR opens, write programs that try to break each sentence, and list them in the PR body. If one fails, state the plain limit rather than adding a condition.

### Tests

- `tests/link/region_capture_function_param/`: add plain arrows inside a region arrow that call `f` and pass it on, one in a generic function, one two plain arrows deep, one in a `child` arrow inside an `enter` arrow, and one whose region arrow is itself inside a plain arrow. Add one that must keep today's NL2587 text: a function with an ordinary arrow naming its own `f`, called from inside a region arrow. Add one more that keeps it: a `const g: i32` declared in the region arrow and passed on by a plain arrow inside it. Existing cases change only in the ending above.
- `tests/link/region_capture_function_param_fixes/`: add `f` passed on itself outside the arrow, to `map` and to a function, and an `f` that answers nothing called and passed on outside.
- `tests/wordings/`: one shortest refused program for each new text.
- `tests/wordings/nl2587_fnarg_capture_function_param.err` and `tests/cases/reject_fnarg_capture_function_param.err` pass unchanged.
- Run the refused and wording cases once with the `src/` change reverted, and say in the PR that they fail.

### Generated files

- `node tests/self/goldens.js --update`: read the diff, which should move only the checker and parallel files this stage edits.
- `node scripts/gen-reference.mjs`, then its `--check`: the diagnostics page shows every `tests/wordings/` case, so the two new ones appear in it. #3924 edits that page too. No rule changes, so `docs/LANGUAGE.md` and the guide do not either.
- `node tests/nish-cmp.js` reports nothing new, because no program's output moves. If it does report one, stop and tell the lead.

### Other open work on these files

#3924 also edits `src/checker/generics.ts`. No open PR edits `parallel.ts` or these tests, but #3822, #3763 and #3649 edit its golden, which is regenerated rather than merged by hand. Expect at most one `npm run sync-main` before the merge.

## Decisions

- **Not approved yet.** Written and reviewed against `main` at 6ddecf12; the owner has not signed it off, and nothing is built.
- **Decided by the owner on #4034:** fix both messages, as quoted under Context.
- **Assumed:** the new NL2335 ending also replaces the old one for passing on, nested calls and answers that are not copied, not only for `const g = f`. It is true of all of them, and one text is simpler than two.
- **Assumed:** NL2587 inside an `expose` arrow stays as it is, although passing `f` there is refused too. The decision names region arrows, and moving work on a secret's plaintext outside the arrow is not advice to give without its own look. It is recorded on #4035, which covers the `expose` message.
- **Assumed:** `const g = f` in a plain arrow inside a region arrow keeps its NL2501 text, which is about nested arrows in general. The run files it as a follow-up, with the ordinary local that NL2587 calls a function parameter.
- **Decided from the plan review:** the new NL2587 ending needs `ctx.outerFunction(name)` as well as a region arrow; the earlier draft would have printed it for a local of the region arrow. The review also corrected the reference-page and verification steps.
- **If a sentence proves false for a program that prints it:** it is cut back to the plain limit, and the lead records the final text on #4034.

**Run:** merges on its own · report as a file · deadline 8h

## Acceptance

1. A plain arrow inside a region arrow that calls or passes on `f` is refused with NL2587, and the message says to call or pass on `f` outside the region arrow, not where the arrow stands.
2. `const g = f` in a region arrow is refused with NL2335, and the message says `f` can only be called or passed on itself, outside the arrow.
3. A test program that calls `f` and passes it on outside the region arrow compiles, runs and prints its pinned answer.
4. An ordinary arrow that names `f`, with no region arrow around it, gets exactly the NL2587 text it got before.
5. No program changes between accepted and refused, and no diagnostic changes code.

## Out of scope

- The `expose` and `exposeWith` messages, and NL2501.
- Letting any arrow capture a function parameter, or making one a value.
- `docs/LANGUAGE.md` and how the documentation quotes messages (#3885, #4035, #4036).

## Verification

`npm run build`, then `npm run check`, `npm run lint`, `npm run lint:dead`, `node docs/check-links.mjs`, `node tests/run.js region_`, `diagnostics` (which runs the `tests/wordings` cases), `fnarg_capture`, `selfhost`, and `WASI_SYSROOT=/usr node tests/run.js wasi`, reading its skip line. CI runs the full suite.
