---
name: WP51 — references to capture-free top-level functions
overview: Stages 1 and 2 shipped function references in places, as arguments, | null and Map values; stage 3 (capture-free arrows in value position) is left, plus the owner's decisions on stage 2's per-call-site instantiation and refused field arguments.
spec: docs/wp51-function-references.md
priority: 40
issue: 1892
stages:
  - id: s3-arrows
    title: WP51 S3 — capture-free arrows in value position
    goal: A capture-free arrow in value position is admitted as a function reference with its own per-place set, through the same dispatcher lowering as a top-level function.
    verification: node tests/run.js fnref && WASI_SYSROOT=/usr node tests/run.js wasi && node tests/run.js performance && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs && node scripts/gen-reference.mjs --check && node scripts/gen-diagnostic-codes.mjs --check && NISH=build/nish bash docs/cookbook/regen.sh --check
    status: pending
    issue: 1899
    todos:
      - id: s3-checker
        content: Lift a capture-free arrow in value position to a generated top-level function and admit it as a reference member of its place's per-place set and signature set in src/, keeping NL2731 for an arrow that captures — done when fnref_arrow_* cases compile natively and print what Node prints — see WP51 S3 — capture-free arrows in value position
        status: pending
      - id: s3-identity
        content: Keep JavaScript's identity rule for === and !== on references derived from arrows (match Node or refuse at compile time), pinned by a fnref_arrow_* case or a tests/link negative — see WP51 S3 — capture-free arrows in value position
        status: pending
      - id: s3-retire-nl2336
        content: Retire or reword NL2336 for capture-free arrows and move every pin of it (tests/cases/reject_fnarg_arrow_value, tests/wordings/nl2336_*, tests/wordings/unreachable.txt, docs/LANGUAGE.md, docs/AI.md, the guide's function-references page, docs/reference/diagnostics) — see WP51 S3 — capture-free arrows in value position
        status: pending
      - id: s3-tests
        content: Add the construct checklist for arrows in value position (golden .ll, llvm-as pass, native round trip, negative test, LANGUAGE.md rule, cookbook entry, guide page) and regenerate the goldens, IR cookbook and reference — see WP51 S3 — capture-free arrows in value position
        status: pending
  - id: s2-acceptance-decisions
    title: WP51 S2 acceptance — per-call-site instantiation and refused field or element arguments
    goal: The owner has decided each item, and the kept ones are documented as final or the chosen ones scheduled.
    verification: node tests/run.js fnref && npm run lint && node docs/check-links.mjs
    status: pending
    issue: 1476
    todos:
      - id: acc-decide-record
        content: Record each decision in docs/wp51-function-references.md section 9 — see WP51 S2 acceptance — per-call-site instantiation and refused field or element arguments
        status: pending
---

# WP51 — references to capture-free top-level functions

## Context
The design, the escape proof, stage 1 (references in fields, locals, arrays, returns, calls, `===`, per-place sets, the debug tag check) and stage 2 (arguments, `| null`, `Map` values) have landed; see [the design note](../../docs/wp51-function-references.md). Left is stage 3 and the decisions in #1476. Spec: [design note §9](../../docs/wp51-function-references.md#9-if-it-ships-stages).

## WP51 S3 — capture-free arrows in value position
Extends references to arrows that capture nothing, in value position. Closures, `Function` and references across the C ABI stay out of scope. It is a construct stage: golden `.ll`, `llvm-as` pass, native round trip, a negative test, the `docs/LANGUAGE.md` rule, cookbook entry and guide page, and goldens regenerated (`node tests/self/goldens.js --update`). Because it touches `src/`, run `node tests/run.js wasi` and `node tests/run.js performance`.
Likely files: `src/` per-place pass and dispatcher generation, `docs/LANGUAGE.md`, `docs/guide/`.

The lift must keep JavaScript's identity rule: every evaluation of an arrow expression is a new function object, so two evaluations compare `!==` in Node. A lifted arrow that compares `===` to another evaluation of itself where Node says `false` is a silent difference; either match Node or refuse that comparison at compile time. Arrows that capture (NL2731) stay refused, with the capture named. New cases are named `fnref_arrow_*` (positive) and `reject_fnref_arrow_*` (negative) so the `fnref` section selects them; a positive case is registered with `node tests/differential/goldens.js --update`, and a corpus program it flips from refused to compiling gets a `file: "exit"` `DECLARED` entry in `tests/nish-cmp.js`. Never regenerate `tests/differential/emit-ts-known.txt` (workers run Node 22, CI pins 26). In the design note, this stage writes stage 3's "as shipped" record in §9 and updates the §6 row that says stage 3 still lifts arrows; it leaves the #1476 record to the next stage.

**Owns:** `src/**` · `tests/cases/**` · `tests/wordings/**` · `tests/link/**` · `tests/emit-ts/**` · `tests/differential/**` · `tests/self/**` · `bench/instructions.json` · `docs/LANGUAGE.md` · `docs/AI.md` · `docs/MASTER_PLAN.md` · `docs/wp*.md` · `docs/guide/**` · `docs/cookbook/**` · `docs/reference/**` · `docs/IR_COOKBOOK.md` · `scalar.config.json`
Shared numbered registry: `src/codes.ts` (a new diagnostic code may collide with another run's on an update; renumbering is mechanical).
Never `.claude/`: a stale mention there (`.claude/plans/wp92-ui.plan.md` quotes NL2336) is listed in the PR body for the lead, not edited.

## WP51 S2 acceptance — per-call-site instantiation and refused field or element arguments
#1476 is the acceptance pass of stage 2. Two criteria differ from the plan, both deliberate:
- Criterion 2: the callee is instantiated once per call site (`apply$fn.16.nish_main$arrow3` and `arrow4` in `tests/cases/fnref_arg.ll`), not once per set as `$fn.ref.<set>`. A code-size cost, not a correctness one; the note's §9 records it.
- Criterion 1: a field read or array element passed directly is refused with NL2759 (`tests/cases/reject_fnref_arg_field.err`), because the arrow rewrite would read the place at every call; read it into a `const` first.
Related: NL2761 (a later argument assigns a reference argument) and NL2762 (a reference inside a `Result`; making a `Result` arm a place of the per-place pass would lift it).

### Decided (owner, on #1476, 2026-11-21): schedule both
- Criterion 2: schedule per-set sharing (`$fn.ref.<set>`) in place of per-call-site instantiation.
- Criterion 1: schedule an evaluate-once lowering for a field or element reference argument (read once into a hidden temporary, so `swapThen(b, b.op, 3)` is admitted), after the escape analysis can see the calls through that temporary.

The lead files each scheduled item as its own `follow-up` issue, a sub-issue of #1892, before this stage starts, and the brief names their numbers. The stage adds a record of both decisions, linking those issues, to the design note's §9 (where the stage 2 criteria are discussed; the note does not mention #1476 yet). It starts after S3 merges, because both stages write the design note.

**Owns:** `docs/wp51-function-references.md`
**Model:** sonnet
**Depends on:** s3-arrows (starts after it merges or escalates)

## Risks
- `wp93-closures` (#2409) rewrites the dispatcher (`src/fnref-places.ts`, `src/emit-fnrefs.ts`) and edits the design note, and its S4 depends on #1899. It has no open PR or run; it should start after S3 merges.
- `router-prover-perf` (#2220) owns the design note and generated files too; no open PR or run.

## Shared (append-only)
`tests/run.js` · `tests/nish-cmp.js`

## Acceptance criteria
1. A capture-free arrow stored in a local, a field or an array element, returned, and passed as an argument compiles natively and prints what Node prints, and its `.ll` makes the call through a `$ref.*` switch dispatcher with no indirect `call ptr`.
2. A capture-free arrow and a top-level function stored into the same place share that place's per-place set (one dispatcher with both members).
3. `===` and `!==` between references derived from arrows either print what Node prints or are refused at compile time with a diagnostic; no program compiles and prints differently from Node.
4. An arrow that captures a variable in value position is still refused with a diagnostic that names the captured variable; `Function`-typed and C-ABI references are still refused.
5. `docs/LANGUAGE.md` and `docs/guide/language/function-references.md` state the arrow rule, and their example programs compile (or refuse, for `nish:err` blocks) on `main` as the page says.
6. The design note's §9 records both #1476 decisions, and each scheduled item has an open issue under #1892.
