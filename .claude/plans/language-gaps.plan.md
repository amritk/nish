---
name: LANG — Language, runtime and codegen gaps from real programs
overview: Gaps found by real programs (a C++ formatter in Nish, a recursion benchmark, the discriminated-unions run). The checked-accumulator recursion is done; left are the union shapes the loop pre-pass accepts though tsc refuses them, and NL2559 and NL2523 printing once per reference. Byte search and zero-fill are WP65's.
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
    title: LANG 2 — close or re-scope the loop pre-pass accept-gaps LANGUAGE.md lists for unions
    goal: Either the union shapes are followed or refused, or they are documented as accept-gaps and pinned by a union_loop_join_gap case, and NL2559 and NL2523 print once per site.
    verification: node tests/run.js enum_loop_join_gap && node tests/run.js link && npm run check && npm run lint
    status: pending
    issue: 800
    labels: [needs-decision]
    todos:
      - id: l4-decide
        content: Record the decision between closing the union shapes and re-scoping them in docs/LANGUAGE.md's "Accepted here, refused by tsc" (lines 1310 to 1338 on 2026-12-21) — see LANG 2
        status: pending
      - id: l4-implement
        content: Follow a union tag held by a path in the loop pre-pass and make a union over 29 variants a refusal, or pin each shape in tests/cases/union_loop_join_gap.ts — see LANG 2
        status: pending
      - id: l4-double-print
        content: Make NL2559 and NL2523 print once per variant, not once per reference to the union, in text and --json, with a regression test that names the union three times — see LANG 2
        status: pending
---

# LANG — Language, runtime and codegen gaps from real programs

## Context
No roadmap page. These gaps came from real programs: the recursion follow-up #1605 and the unions run #800. The formatter tracker #1633's two open gaps, #1629 and #1630, are the same work as WP65 S1 and S2 ([its plan](wp65-lexer-surface.plan.md)) and are tracked there; #1628, #1631 and #1632 are done.

## LANG 1 — widen the checked-accumulator recursion loop beyond i32 free-function sums
Done: issue #1605 was closed as completed by the owner on 2026-12-06. Built: the panic-equivalence check under the loop and `--no-elision` (#1614), the loop widened to methods (#1616), the tree-sum benchmark (#1619), every checked integer width (#1626) and per-step arena scopes (#1635). An effect-free `Y` that may panic is declined and not planned.

## LANG 2 — close or re-scope the loop pre-pass accept-gaps LANGUAGE.md lists for unions
Issue #800. The behaviour holds (NL2531, `reject_union_narrow_second_*`), but `docs/LANGUAGE.md`'s "Accepted here, refused by `tsc`" (lines 1310 to 1338 on 2026-12-21) still lists shapes where Nish compiles a comparison `tsc` refuses as TS2367: a tag held by a path (`h.k`), a store inside an expression, a value the pass cannot read, an arm that holds nothing, and a union of more than 29 variants. They are also in AI.md and `docs/guide/language/unions.md`. `tests/cases/enum_loop_join_gap.ts` pins only enum shapes.

NL2559 and NL2523 print more than once, and not only twice: they print once per reference to the union. Probe with the seed on a union `Both` whose variant `First` types its tag with the whole enum, named at three sites (the alias, a parameter, a return): `nish dp.ts` prints "dp.ts:4:13: error: `First` cannot be a union variant: its tag `kind` has the whole enum …" three times, and `--json` holds `"code":"NL2559"` three times. With the union named once (`tests/wordings/nl2559_union_whole_enum.ts`, `nl2523_union_untagged_variant.ts`) each prints once, which is why the wordings pass.

### Decision — close the union shapes or re-scope them
Each shape lets a program compile here that `tsc` refuses, so a Nish program stops being a TypeScript program.

1. **Close them (Recommended).** Follow a union tag held by a path through the loop pre-pass, and the other shapes as the enum work does, and refuse a union of more than 29 variants (NL-coded, naming the rewrite: split the union). The pass costs compile time only; no IR moves for a program that compiles today. This is the owner's direction during the unions run, "real fixes, not accept-gaps".
2. **Re-scope.** Keep them documented, pin each with `@ts-expect-error` in a new `tests/cases/union_loop_join_gap.ts`, and amend #649's criterion 2.

Default if skipped: option 1.
