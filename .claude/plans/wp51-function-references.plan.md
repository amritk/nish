---
name: WP51 — references to capture-free top-level functions
overview: Stages 1 and 2 shipped function references in places, as arguments, | null and Map values; stage 3 (capture-free arrows in value position, #3354) and stage 2's two acceptance follow-ups (one instance per set, #3402; a field or element argument read once, #3448) have since merged, so the plan is done.
spec: docs/wp51-function-references.md
priority: 40
issue: 1892
stages:
  - id: s3-arrows
    title: WP51 S3 — capture-free arrows in value position
    goal: A capture-free arrow in value position is admitted as a function reference with its own per-place set, through the same dispatcher lowering as a top-level function.
    verification: node tests/run.js fnref && node tests/run.js wasi && node tests/run.js performance && npm run check && npm run lint
    status: completed
    issue: 1899
    todos:
      - id: s3-checker
        content: Admit a capture-free arrow as a reference member in the per-place pass and signature sets in src/ — see WP51 S3 — capture-free arrows in value position — done in #3354 (5661bef4)
        status: completed
      - id: s3-tests
        content: Add golden .ll, native round trip, negative tests, LANGUAGE.md rule, cookbook entry and guide page for arrows in value position — see WP51 S3 — capture-free arrows in value position — done in #3354 (5661bef4)
        status: completed
  - id: s2-acceptance-decisions
    title: WP51 S2 acceptance — per-call-site instantiation and refused field or element arguments
    goal: The owner has decided each item, and the kept ones are documented as final or the chosen ones scheduled.
    verification: node tests/run.js fnref && npm run lint
    status: completed
    issue: 1476
    todos:
      - id: acc-decide-record
        content: Record each decision in docs/wp51-function-references.md section 9 — see WP51 S2 acceptance — per-call-site instantiation and refused field or element arguments — done in #3402 (c082cd0a) and #3448 (33279010)
        status: completed
---

# WP51 — references to capture-free top-level functions

## Context
The design, the escape proof, stage 1 (references in fields, locals, arrays, returns, calls, `===`, per-place sets, the debug tag check) and stage 2 (arguments, `| null`, `Map` values) have landed; see [the design note](../../docs/wp51-function-references.md). Stage 3 merged in #3354 and both #1476 follow-ups merged (#3402, #3448); nothing is left. Spec: [design note §9](../../docs/wp51-function-references.md#9-if-it-ships-stages).

## WP51 S3 — capture-free arrows in value position
Extends references to arrows that capture nothing, in value position. Closures, `Function` and references across the C ABI stay out of scope. It is a construct stage: golden `.ll`, `llvm-as` pass, native round trip, a negative test, the `docs/LANGUAGE.md` rule, cookbook entry and guide page, and goldens regenerated (`node tests/self/goldens.js --update`). Because it touches `src/`, run `node tests/run.js wasi` and `node tests/run.js performance`.
Likely files: `src/` per-place pass and dispatcher generation, `docs/LANGUAGE.md`, `docs/guide/`.

## WP51 S2 acceptance — per-call-site instantiation and refused field or element arguments
#1476 is the acceptance pass of stage 2. Two criteria differ from the plan, both deliberate:
- Criterion 2: stage 2 instantiated the callee once per call site. Settled by #3361 (PR #3402): one instance per set, `$fn.ref.<set>`, as `tests/cases/fnref_arg.ll` now shows (`apply$fn.ref.0`, `apply$fn.ref.1`, `apply$fn.ref.2`).
- Criterion 1: stage 2 refused a field read or array element passed directly with NL2759. Settled by #3362 (PR #3448): the argument is read once at the call, `tests/cases/reject_fnref_arg_field` is gone, and NL2759 is retired (it stays in `src/diagnostics/codes.ts` as a retired code).
Related: NL2761 (a later argument assigns a reference argument) and NL2762 (a reference inside a `Result`; making a `Result` arm a place of the per-place pass would lift it).

### Decided — per-set instantiation and the field argument
Both were settled the strict way: one instance per set (smaller code) and an evaluate-once argument (no second spelling through a `const`). No decision is open.
