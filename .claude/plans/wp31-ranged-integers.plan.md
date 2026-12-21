---
name: WP31 — ranged integers
overview: integer<Lo, Hi> and its proofs landed, and so did the i >= n fact; two refinements are deferred until a program or measurement asks for them.
spec: docs/wp31-ranged-integers.md
priority: 80
labels: [deferred]
issue: 1863
stages:
  - id: w5-lower-bound
    title: WP31 W5 — a lower-bound fact family, i >= n
    goal: bounds.ts records a fact i >= n for n above zero and uses it to discharge proofs.
    verification: node tests/run.js bounds && npm run check && npm run lint
    status: completed
    issue: 1919
    todos:
      - id: w5-fact
        content: Add the i >= n fact family to src/analysis/bounds.ts with positive and negative cases — see WP31 W5 — already there as minValue (src/analysis/bounds.ts:67)
        status: completed
  - id: w6-merge-instantiations
    title: WP31 W6 — merging instantiations that differ only by range
    goal: Instantiations differing only by range share one body where the code-size gain is measured.
    verification: node tests/run.js generics && node tests/run.js performance && npm run lint
    status: pending
    labels: [deferred]
    issue: 1936
    todos:
      - id: w6-merge
        content: Merge range-only instantiations in src/checker/generics.ts and measure code size on a real program — see WP31 W6
        status: pending
  - id: w7-mask-min
    title: WP31 W7 — Math.min(x, 255) as a fact source
    goal: Math.min(x, 255) gives bounds.ts a range fact, justified by a measurement; x & 255 already does.
    verification: node tests/run.js bounds && node tests/run.js performance && npm run lint
    status: pending
    labels: [deferred]
    issue: 1957
    todos:
      - id: w7-sources
        content: Add the Math.min fact source to src/analysis/bounds.ts once a measurement asks — see WP31 W7 — x & 255
        status: pending
---

# WP31 — ranged integers

## Context
W1 to W4 landed: `integer<Lo, Hi>`, its range proofs, the host-boundary `RangeError` and the acceptance program (#261 to #274). See [the design note](../../docs/wp31-ranged-integers.md). Spec: [design note §11 Open](../../docs/wp31-ranged-integers.md#11-open). Not planned: a constant as a range bound, length floors in types. Stage ids W5 to W7 are this plan's numbering.

## WP31 W5 — a lower-bound fact family, i >= n
A fact `i >= n` for `n > 0`. It is already in `src/analysis/bounds.ts` as `minValue(i, n)` (line 67), recorded beside `nonNegative(i)`. With the seed (nish 0.73.0) and `--deny-panics`, `if (i >= 1 && i <= t.length) { return t[i - 1] }` compiles with no panic site. Nothing is left to build.

## WP31 W6 — merging instantiations that differ only by range
A code-size question for a real program.

## WP31 W7 — x & 255 and Math.min(x, 255) as fact sources
The mask half is already there: `x & C` is in `[0, C]` (`maskedRange` and `unsignedRange` in `src/analysis/bounds.ts`). With the seed and `--deny-panics`, `const m: i32 = x & 255` then `t[m]` under `t.length >= 256` compiles with no panic site. `const n: i32 = Math.min(x, 255)` then `t[n]` under the same guards is refused: "`n` is not proven to be in range for `t` here". Only `Math.min` is left. It comes only when a measurement asks for it, as wp15 §2 says of a peephole inside the proof.
