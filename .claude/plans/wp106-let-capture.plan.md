---
name: WP106 — a call-site arrow reads and assigns the let it captures
priority: 360
overview: An arrow passed at a call may read a const and write through an object, but reading a let is NL2585 and assigning a captured name is NL2586. So `xs.forEach((x) => { total += x })` has to become a reduce or a box. Lift both refusals for an arrow that runs inside its call, where Node's reading is exact. A let no arrow of the call assigns stays a value argument. A let any arrow of the call assigns is passed by its slot's address to every arrow of that call, and the prover, the loop hoist and every other reader that assumes a call cannot move a local learn which locals a call may write. Tasks, parallel forms, regions, expose and stored closures keep every refusal.
issue: 3156
stages:
  - id: s1-design
    title: WP106 S1 — the safety note
    goal: Write down, before any code, every place in src/ that assumes a call cannot change a local, how each one learns otherwise, and the S3 lowering that S2's read rule must stay sound under
    verification: docs/wp106-let-capture.md is merged and linked from docs/README.md and docs/MASTER_PLAN.md, it lists every reader found with file and function, it states the S3 lowering including the sibling-arrow rule, its Questions section records each decision with the owner's answer or its default, and node docs/check-links.mjs passes
    labels: [needs-decision]
    issue: 3157
    todos:
      - id: s1-audit
        content: List every reader in src/ that relies on NL2585 or NL2586 or on a call not writing a local, each with the change it needs — see S1 Safety audit
        status: pending
      - id: s1-modes
        content: List each captureMode in src/checker/generics.ts (CAPTURE_REGION included) and the reference-held arrow path (FLAG_REFERENCE_ARROW), and say which lift the refusals (plain call only) and which keep them — see S1 Safety audit
        status: pending
      - id: s1-lowering
        content: Write down the S3 lowering in the note, with the rule that a let any arrow of a call assigns is a pointer for every arrow of that call, and S2's read justified under it — see Approach
        status: pending
      - id: s1-note
        content: Write docs/wp106-let-capture.md with the lowering, the audit, the cost model and the Questions, and link it — see S1 Safety audit
        status: pending
  - id: s2-read
    title: WP106 S2 — reading a let
    goal: A call-mode arrow reads a let that no arrow of the call assigns as the value it has at the call, which is Node's value; starts only once the S1 note is merged
    verification: fnarg_capture_let (golden .ll, llvm-as, native round trip, differential against Node) passes, the reject cases for the kept modes pass, reject_fnarg_capture_write and reject_foreach_capture_sum still pass, the tests/fix fnarg-capture-let and fnarg-nofix-capture-assigned cases are narrowed to the kept modes, every command under Verification passes, and each corpus program that now compiles has a file exit DECLARED entry in a file of its own under tests/nish-cmp/
    issue: 3158
    todos:
      - id: s2-lift
        content: Accept a let read in captureOuter (src/checker/generics.ts) when the capture mode is a plain call, passing it as the value argument a const capture gets, and keep NL2585 for every other mode — see S2 Read
        status: pending
      - id: s2-kept-rejects
        content: Rewrite reject_fnarg_capture_let to read a let in a parallel body, and add a reject reading a let in a region runner and in expose — see S2 Read
        status: pending
      - id: s2-forward
        content: Keep the refusal when the call forwards the arrow to spawn or a parallel form (tests/link/fnarg_capture_forward), with a case that reads a let through that route — see S2 Read
        status: pending
      - id: s2-docs
        content: Rewrite the NL2585 bullet in docs/LANGUAGE.md near line 4255, the nish --fix text, docs/guide/language/function-references.md and docs/AI.md, and grep docs/wp*.md, docs/MASTER_PLAN.md and tests/** for the old wording — see S2 Read
        status: pending
  - id: s3-write
    title: WP106 S3 — assigning a captured let
    goal: A call-mode arrow assigns a captured let through the slot's address, every reader from the S1 audit treats that call as a write of that local, and the IR of every program that writes no captured let is unchanged
    verification: The by-reference cases (forEach running total, a counter, a captured index, a reader and a writer arrow in one call, golden .ll and round trip, differential against Node) pass, each audit reader has a case that fails when its new guard is removed, the bench row and the promoted-slot .ll pin pass, and every command under Verification passes
    labels: [needs-decision]
    issue: 3159
    todos:
      - id: s3-lower
        content: Pass a captured let that any arrow of the call assigns as a pointer to its slot to every arrow of that call, loading and storing through it in the lifted arrow, in src/checker/generics.ts captureOuter and its emit — see S3 Write
        status: pending
      - id: s3-refusal-site
        content: Lift NL2586 for the plain call mode in refuseOuterWrite in src/checker/expressions.ts, keeping it for every other mode — see S3 Write
        status: pending
      - id: s3-written-by-call
        content: Record on each call the locals its arrows may write (a nodeCallWrites table in src/checker/program.ts) and read it in every S1 audit reader — see S3 Readers
        status: pending
      - id: s3-definite
        content: Refuse an arrow that reads or assigns a let not definitely assigned at the call, with a reject case each — see S3 Readers
        status: pending
      - id: s3-guards
        content: For each audit reader add a case that reads a fact across such a call (a bound, a narrowing, a hoisted loop value, an escape fact) and fails when the new guard is removed, run once with it reverted — see S3 Readers
        status: pending
      - id: s3-refusals
        content: Keep NL2586 for a parameter, a const, a narrowed nullable whose narrowing the write would break, a Secret, an owned array or arena string the write would replace, and every non-call mode, with a reject case each — see S3 Write
        status: pending
      - id: s3-forwarded-write
        content: Refuse a write whose arrow a template forwards to spawn, a parallel form or a region, so no slot address reaches another thread, with a tests/link negative beside fnarg_capture_forward — see S3 Write
        status: pending
      - id: s3-measure
        content: Add a bench row comparing a by-reference forEach sum with the reduce form (WP105), and a .ll pin that fails when the slot is not promoted at -O2 — see S3 Cost
        status: pending
      - id: s3-docs
        content: Rewrite the NL2586 rule in docs/LANGUAGE.md (near 1338, 4258, 14553), the guide pages and docs/AI.md, add a cookbook entry for the by-reference lowering, and regenerate the goldens — see S3 Write
        status: pending
---

## Context

[`docs/LANGUAGE.md`](../../docs/LANGUAGE.md) near line 4240 describes the current capture rules:

- An arrow passed at a call is lifted to a function of its own. Each name it reads is passed as an extra argument (`captureOuter`, `liftArrow` in [`src/checker/generics.ts`](../../src/checker/generics.ts)).
- It may write through an object it captured.
- It may not read a `let` (NL2585, `reject_fnarg_capture_let`). `nish --fix` copies the `let` into a `const` (`tests/fix/fnarg-capture-let.ts`; `fnarg-nofix-capture-assigned.nofix.ts` is the case it leaves alone).
- It may not assign a captured name (NL2586, `reject_fnarg_capture_write`, `reject_foreach_capture_sum`), because the assignment would change only its own copy. The refusal is `refuseOuterWrite` in [`src/checker/expressions.ts`](../../src/checker/expressions.ts).

Later passes lean on NL2586. `holdsAcrossLoop` ([`src/codegen/arrays.ts`](../../src/codegen/arrays.ts)) says "A closure cannot assign what it captures (NL2586), so a call in the loop cannot move it either". [`src/analysis/bounds.ts`](../../src/analysis/bounds.ts) limits some rules to bodies with no arrow, and its list of refusals that make `writesLocal` complete says nothing outside the frame has a pointer to a local.

[WP93](wp93-closures.plan.md) keeps NL2585, NL2586 and NL2590 for stored closures (S4, #2413), and its Out of scope lists `let` capture. This plan changes only arrows that run inside their call, so the two plans compose. [WP28 C2b](wp28-compatibility-mode.plan.md) (#1912) covers compatibility mode, not this; WP93 S6 rewrites the same LANGUAGE.md text, so whichever lands second rebases its doc edits on the other's.

[WP105](wp105-array-string-api.plan.md) S1 adds `reduce`, the rewrite the NL2586 message will keep pointing at for a non-call mode, and the form S3's bench compares against. It lands first. It has not yet: WP105 S1 (#3153) is pending, no array method table in `src/` lists `reduce`, and the seed (nish 0.73.0) refuses `xs.reduce((acc, x) => acc > x ? acc : x, 0)` with "Unknown method `reduce` on i32[] (supported: push, pop, indexOf, join, set, fill, sort, map, filter, some, every, findIndex, forEach, slice)". S3 does not start before #3153 merges.

## Approach

- **The sibling-arrow rule.** One call can pass two arrows: `f(() => x, () => { x++ })`. If only the writer got the slot's address, the reader would see the value at the call and Node would see the new one. So a `let` that any arrow of a call assigns is passed by address to every arrow of that call that names it. A `let` that no arrow of the call assigns is passed by value.
- **Why reading by value is safe.** A call-mode arrow runs only during its call. Under the sibling-arrow rule, a `let` passed by value is one no arrow of the call assigns, and nothing else runs during the call, so its value at the call is the value Node's closure sees. This holds with NL2586 in place (S2) and after it is lifted (S3). The refusal guarded the forwarded and deferred routes, and those keep it.
- **Why writing needs care.** A write must reach the caller's slot, so the arrow takes the slot's address. That address escapes into a call, and LLVM keeps the slot in memory until the call is inlined. Every Nish pass that assumes a call cannot change a local is now wrong for that local at that call.
- **The rule that keeps the passes sound.** At such a call, the passes treat each `let` the call's arrows may write as assigned there. A program that writes no captured `let` records nothing, so its IR is byte for byte unchanged. nish-cmp and `bench/instructions.json` confirm this.
- **Not by copy-in/copy-out.** Returning the new value after the call is wrong when the template calls the arrow more than once and reads the value between calls. The pointer is Node's semantics.
- **S2 waits for S1.** S2's read rule is only sound under the S3 lowering, so S1's note fixes that lowering before S2 merges.

## S1 Safety audit

The note `docs/wp106-let-capture.md` lists, with file and function:

- each reader that relies on NL2585 or NL2586, or on a call not writing a local, and its change;
- each `captureMode` and whether it lifts the refusals;
- the S3 lowering and the sibling-arrow rule;
- what `nish --fix`'s NL2585 fix becomes.

The readers found so far, each to be confirmed and completed:

| Reader | File | What it assumes |
| --- | --- | --- |
| `refuseOuterWrite` | [`src/checker/expressions.ts`](../../src/checker/expressions.ts) near 1319 | the NL2586 refusal itself |
| `holdsAcrossLoop`, `writesVariableNamed` and their callers | [`src/codegen/arrays.ts`](../../src/codegen/arrays.ts) near 2392-2532 | a syntactic scan finds every write |
| the arrow-free rules, the `writesLocal` refusal list, `callSummary` | [`src/analysis/bounds.ts`](../../src/analysis/bounds.ts) near 2897, 4730-4775, 7757-7790 | no pointer to a local leaves the frame; no function value calls back |
| `assignedIn` | [`src/checker/checker.ts`](../../src/checker/checker.ts) near 3339 | a syntactic scan finds every write |
| escape facts | [`src/analysis/escape.ts`](../../src/analysis/escape.ts) near 9, 340, 1824 | no local on the path is reassigned |
| region rules | [`src/features/region/rules.ts`](../../src/features/region/rules.ts) | what a store into a local may hold |
| accumulation | [`src/features/accumulate/check.ts`](../../src/features/accumulate/check.ts) | which captures an arrow writes |
| null narrowing | the checker's narrowing rules | a captured nullable `let` an arrow assigns `null` loses its narrowing after the call |
| definite assignment | the checker | a `let` an arrow reads or assigns is assigned at the call |
| emit-ts | `src/emit-ts/*.ts` | prints the arrow as written |

Capture modes: `captureMode` in [`src/checker/generics.ts`](../../src/checker/generics.ts) (near 2582) has the plain call, task, parallel, expose and `CAPTURE_REGION` (for `isRegionRunner` templates). Only the plain call lifts. A reference-held arrow (`FLAG_REFERENCE_ARROW`) keeps both refusals.

### Decision needed

May a call-mode arrow assign a captured `let` that is narrowed at the call?

- **(a) Refuse it, keeping NL2586 for that case (recommended).** The narrowing then holds across the call, and the message says to copy the value into a local first.
- **(b) Allow it, and drop the narrowing after the call.**

Default if unanswered: (a).

## S2 Read

In call mode, `captureOuter` accepts a `let` read as a value argument, exactly as it accepts a `const`. While NL2586 stands, no arrow can assign it, so the sibling-arrow rule never applies in S2. NL2585 stays for:

- task and parallel bodies;
- region runners (`CAPTURE_REGION`);
- `expose`;
- an arrow forwarded to `spawn` or a parallel form (`tests/link/fnarg_capture_forward`, `reject_fnarg_capture_spawn_write`);
- reference-held arrows and WP93 stored closures.

New case `fnarg_capture_let` (accept). `reject_fnarg_capture_let` is rewritten to read a `let` in a parallel body, with new rejects for a region runner and `expose`. `reject_fnarg_capture_write` and `reject_foreach_capture_sum` stay green through S2.

## S3 Write

- **Lowering.** A captured `let` that any arrow of the call assigns becomes a pointer parameter of every arrow of that call that names it. The arrow loads and stores through it, and the caller passes the slot's `alloca`. After inlining, `mem2reg` promotes it again, and the PR shows the `.ll` before and after `opt -O2`.
- **Refusal site.** `refuseOuterWrite` in [`src/checker/expressions.ts`](../../src/checker/expressions.ts) lifts for the plain call mode only.
- **Kept refusals.** A parameter, a `const`, a narrowed nullable (per the decision), a `Secret`, an owned array or arena string whose replacement the region and ownership rules cannot follow, and every non-call mode. Each gets a reject case.
- **No slot address leaves the thread.** A template that forwards the arrow to `spawn`, a parallel form or a region runner keeps NL2586, with a `tests/link` negative beside `fnarg_capture_forward`.

### Decision — whether S3 happens

Probed with the seed (nish 0.73.0): `xs.forEach((x) => { total = f(total, x); })` exits 1 with NL2586, and its message already names a rewrite that costs nothing: "a `forEach` is a `for...of` loop, whose body may assign `total`, so write that loop instead". `for (const x of xs) { total = f(total, x); }` is that loop. It keeps `total` in a register, and every pass in the S1 table already reads it soundly. S3 would make `forEach` with a by-address capture a second spelling of the same loop. It would also add a slot whose address escapes into the call, which stays in memory wherever the template is not inlined (S3 Cost says so). And every reader in the S1 table would have to learn a new way a local changes, where a missed reader compiles to wrong code, not to a refusal.

1. **Keep NL2586 (Recommended).** S3 closes as not planned. A running total is a `for...of` loop or, once WP105 S1 lands, a `reduce`. S2, reading a `let`, goes ahead on its own. Its soundness argument holds with NL2586 in place (Approach, "Why reading by value is safe"), and the S1 note records only the readers S2 touches.
2. **Build S3 as written.** It brings Node's by-reference semantics to call-mode arrows, behind the sibling-arrow rule and the audit.

Default if skipped: option 1.

## S3 Readers

- **Bookkeeping.** The checker records, per call node, the locals its arrows may write (`nodeCallWrites` in [`src/checker/program.ts`](../../src/checker/program.ts)). Every reader in the S1 table reads it and treats the call as an assignment of each one.
- **Definite assignment.** An arrow that reads or assigns a `let` not definitely assigned at the call is refused, with a case for each.
- **Proof that every reader learned it.** For each reader in the S1 table, add a case that would compile to wrong code if the reader ignored the write: a bound on `i` proved before a call that bumps `i`, a hoisted loop value, a narrowing, an escape fact. Run each once with its guard reverted (CLAUDE.md: a test cited for a change fails without it).
- **Differential.** The by-reference cases run against Node through `tests/differential/run.js` (`npm run test:diff`). The differential fuzz (`tests/differential/fuzz.js`) compares the seed's IR with HEAD's, and the seed refuses the new form, so it cannot test it until the next release; it runs to show that no existing program's IR moved.

## S3 Cost

A bench row compares a `forEach` running total by reference with the same sum as `reduce` (WP105), at `-O2`, and the PR's `Measured:` trailer gives both with their noise band. A `.ll` pin of the optimised output fails if the slot's `alloca` survives `-O2` for an inlined template. A template that is not inlined, or recursive (`reject_fnarg_capture_recursion` already covers recursion through an arrow), keeps the slot in memory; the note and LANGUAGE.md say so.

## Out of scope

- Stored closures (WP93).
- Capturing `this`.
- Nested arrows (NL2501).
- Task, parallel, region and `expose` captures.

## Verification

Regenerate first, then check:

```bash
node tests/self/goldens.js --update
node tests/differential/goldens.js --update
node scripts/gen-reference.mjs
```

```bash
node tests/run.js fnarg_capture
node tests/run.js foreach_capture
node tests/run.js fix
node tests/run.js performance
WASI_SYSROOT=/usr node tests/run.js wasi
node bench/run.mjs --instructions --check
npm run check
npm run lint
npm run lint:dead
node docs/check-links.mjs
node scripts/gen-diagnostic-codes.mjs --check
NISH=build/nish bash docs/cookbook/regen.sh --check
npm run test:diff
node tests/differential/fuzz.js
node tests/nish-cmp.js
node tests/nish-cmp.js --no-sidecars
```

`tests/run.js` takes a substring of a case or check name. A corpus program that was refused for NL2585 or NL2586 and now compiles gets a `file: "exit"` `DECLARED` entry in a file of its own under `tests/nish-cmp/`.
