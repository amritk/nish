---
name: LANG — Language, runtime and codegen gaps from real programs
overview: Gaps found by real programs (a C++ formatter in Nish, a recursion benchmark, the discriminated-unions run). The checked-accumulator recursion is done; left are the paths and wide types the loop pre-pass does not follow, so it accepts comparisons tsc refuses, and NL2559 and NL2523 printing once per reference. Byte search and zero-fill are WP65's.
priority: 70
issue: 1856
stages:
  - id: lang3-accumulator-recursion
    title: LANG 1 — widen the checked-accumulator recursion loop beyond i32 free-function sums
    goal: Overflow cases are pinned against the recursion under both the loop and no-elision by stdout, stderr and exit status, the comment gaps are closed, and at least one widening (methods, other widths) is proven or declined with a recorded reason.
    verification: node tests/run.js accumulate && node tests/run.js performance && node tests/nish-cmp.js && npm run lint
    status: completed
    issue: 1605
    todos:
      - id: l3-pin-overflow
        content: Run each panicking acc_overflow, acc_effects and acc_soundness case under the loop and --no-elision and compare stdout, stderr and exit status in tests/run.js — done in #1614
        status: completed
      - id: l3-docs
        content: Point the emitter's comment at the recorder's argument in src/features/accumulate/check.ts and commit the tree-sum program under bench/ so docs/wp9-optimisation.md's 318 to 191 ms figure reproduces — done in #1619
        status: completed
      - id: l3-widen
        content: Evaluate methods, other integer widths, arena-scope functions and an effect-free Y in src/features/accumulate/check.ts, each needing its own proof, and record which are built — methods #1616, every checked width #1626, arena scopes #1635; an effect-free Y that may panic declined (owner, 2026-12-06, #1605 closed)
        status: completed
  - id: lang4-union-loop-gaps
    title: LANG 2 — follow wide types and paths in the loop pre-pass, and print NL2559 and NL2523 once
    goal: The loop pre-pass follows every variant of a union and every member of an enum however many there are, and follows a tag or enum held by a path through a loop, so the "A path" and "A wide type" accept-gaps leave the docs; NL2559 and NL2523 print once per site; and the compile-time cost is measured.
    verification: node tests/run.js enum_loop && node tests/run.js union_ && node tests/run.js wordings && node tests/run.js selfhost && WASI_SYSROOT=/usr node tests/run.js wasi && node tests/run.js guide && node scripts/gen-reference.mjs --check && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs
    status: pending
    issue: 800
    todos:
      - id: l4-decide
        content: Record the owner's decision — close the gaps (2026-12-21, #800) by raising the limit for unions and enums (2026-12-26, #1856)
        status: completed
      - id: l4-wide
        content: Replace the 29-bit limit in src/checker/loop-flow.ts with sets as wide as the type, for unions and enums, refusing no wide type — see LANG 2
        status: pending
      - id: l4-path
        content: Follow a union tag or enum held by a path (h.k) through a loop, dropping what is known at every write or call that may change it — see LANG 2
        status: pending
      - id: l4-double-print
        content: Make NL2559 and NL2523 print once per variant, not once per reference to the union, in text and --json, with a regression test that names the union three times — see LANG 2
        status: pending
      - id: l4-measure
        content: Measure the compile time of tests/cases/union_scale.ts and of the compiler itself before and after, with the noise band — see LANG 2
        status: pending
      - id: l4-docs
        content: Remove the path and wide-type entries from docs/LANGUAGE.md, docs/AI.md and docs/guide/language/unions.md and regenerate docs/reference — see LANG 2
        status: pending
---

# LANG — Language, runtime and codegen gaps from real programs

## Context
No roadmap page. These gaps came from real programs: the recursion follow-up #1605 and the unions run #800. The formatter tracker #1633's two open gaps, #1629 and #1630, are the same work as WP65 S1 and S2 ([its plan](wp65-lexer-surface.plan.md)) and are tracked there; #1628, #1631 and #1632 are done.

## LANG 1 — widen the checked-accumulator recursion loop beyond i32 free-function sums
Done: issue #1605 was closed as completed by the owner on 2026-12-06. Built: the panic-equivalence check under the loop and `--no-elision` (#1614), the loop widened to methods (#1616), the tree-sum benchmark (#1619), every checked integer width (#1626) and per-step arena scopes (#1635). An effect-free `Y` that may panic is declined and not planned.

## LANG 2 — follow wide types and paths in the loop pre-pass, and print NL2559 and NL2523 once
Issue #800. `docs/LANGUAGE.md`'s "Accepted here, refused by `tsc`" lists the shapes where Nish compiles a comparison `tsc` refuses as TS2367. Two of its four entries close here:

- **A wide type.** `src/checker/loop-flow.ts` keeps each tracked variable's variants or members as bits of one `i32`, capped at `FLOW_BITS = 29`. A wider type is not tracked, and the checker falls back to its widened state. The sets become as wide as the type. No union or enum is refused for its size: `tests/cases/union_scale.ts` has 200 variants and the compiler's own `NodeKind` has 79 members. A program with a wide type may be newly refused only for a comparison `tsc` refuses too.
- **A path.** A tag or enum held by a field, `h.k`, is joined over the whole loop. It is followed as a variable is. What the pass knows about a path is dropped wherever the checker already drops it outside a loop: a store through the path or its root, and a call that may write it. Keeping too much here would accept or refuse wrongly, so each such write gets a case.

The other two entries, "A value the pass cannot read" and "An arm that holds nothing", are not in the recorded decision to close and stay documented and pinned as they are.

NL2559 and NL2523 print once per reference to the union, not once per variant: with the seed, a union named at three sites (the alias, a parameter, a return) whose variant types its tag with the whole enum prints NL2559 three times, in text and in `--json`. The check is `variantTagOf` in `src/checker/annotations.ts`.

Tests: each function of `tests/cases/enum_loop_join_gap.ts` whose gap closes (`pathLoop`, `wideLoop`) moves to a `reject_` case, with a wide union and a union tag held by a path beside it, and a positive case shows the same shapes compiling where `tsc` accepts them. Each new branch has a case that fails with that branch reverted.

Measurement: compile time of `tests/cases/union_scale.ts` and of `src/` itself, before and after, as `.claude/evidence.md` sets out. A type of 29 members or fewer should cost what it does today. A slowdown outside the noise band is reported in the PR with its cause, not waved through.

**Owns:** `src/checker/loop-flow.ts`, `src/checker/context.ts`, `src/checker/statements.ts`, `src/checker/expressions.ts`, `src/checker/annotations.ts`, `tests/cases/*enum_loop*`, `tests/cases/*union_loop*`, `tests/cases/*union_narrow*`, `tests/wordings/nl2559_*`, `tests/wordings/nl2523_*`, `docs/guide/language/unions.md`

**Waits on:** the pull requests of two other runs that change files this stage owns. WP99's `s6-layout` changes `src/checker/annotations.ts` and `src/checker/expressions.ts`, and WP105's `s3-case` (#4381) changes `src/checker/expressions.ts`. The stage starts when both have merged.

**Shared (append-only):** `tests/run.js`, `tests/suite/**`, `tests/nish-cmp.js`, `tests/nish-cmp/` (`DECLARED`, in a file of this stage's own), `tests/section-reads.json`, `tests/runner-costs.json`, `docs/wp48-layout-survey.txt`, `scripts/old-idioms.txt`. In `docs/LANGUAGE.md` and `docs/AI.md` this stage edits only the accept-gap entries.

**Generated, never edited by hand:** `tests/self/goldens/checked/**`, `tests/differential/goldens/**`, `docs/reference/**`, `docs/site/break/**`.

## Acceptance criteria
1. A loop over a union of more than 29 variants, and one over an enum of more than 29 members, is refused (NL2531) at a comparison `tsc` refuses as TS2367, and compiles where `tsc` accepts it.
2. No union or enum is refused for its size: `tests/cases/union_scale.ts` compiles and prints what it did before.
3. A union tag and an enum held by a path are followed through a loop: a comparison `tsc` refuses is refused, and one after a write or call that may change the path still compiles.
4. NL2559 and NL2523 each print once for a bad variant of a union named three times, in text and in `--json`.
5. "A path" and "A wide type" are gone from `docs/LANGUAGE.md`, `docs/AI.md`, `docs/guide/language/unions.md` and the generated reference, and the entries that stay still match what the compiler does.
6. The merged PR states the compile time of `union_scale.ts` and of the compiler before and after, with the noise band.

## Decisions
- **Approved:** the plan was signed off by the owner on 2026-11-25 (#1856).
- **2026-12-21 (#800):** close the gaps rather than re-scope them, by following a path-held tag, and take both entries out of the docs.
- **2026-12-26 (#1856):** raise the limit so the loop check follows as many variants as a type has, for unions and enums, and measure the compile-time cost. This replaces the earlier decision to refuse a union of more than 29 variants.
