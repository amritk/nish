---
name: WP106 — a call-site arrow reads and assigns the let it captures
priority: 360
overview: An arrow passed at a call may read a const and write through an object, but reading a let is NL2585 and assigning a captured name is NL2586. So `xs.forEach((x) => { total += x })` has to become a reduce or a box. Lift both refusals for an arrow that runs inside its call, where Node's reading is exact. A read stays a value argument. A write passes the slot's address, and the prover, the loop hoist and every other reader that assumes a call cannot move a local learn which locals a call may write. Tasks, parallel forms, expose and stored closures keep every refusal.
stages:
  - id: s1-design
    title: WP106 S1 — the safety note
    goal: Write down, before any code, every place in src/ that assumes a call cannot change a local, and how each one learns otherwise
    verification: docs/wp106-let-capture.md is merged and linked from docs/README.md and docs/MASTER_PLAN.md, it lists every reader found with file and function, its Questions section records each decision with the owner's answer or its default, and node docs/check-links.mjs passes
    todos:
      - id: s1-audit
        content: List every reader in src/ that relies on NL2585 or NL2586 (holdsAcrossLoop in src/emit-arrays.ts, the arrow-free rule near src/bounds.ts:2897, the receiver comment near bounds.ts:4739, the narrowing rules, region and escape rules) with the change each needs — see S1 Safety audit
        status: pending
      - id: s1-modes
        content: List each captureMode in src/generics.ts and say which ones lift the refusals (call only) and which keep them (task, parallel, expose, spawn-forwarded, WP93 stored closures) — see S1 Safety audit
        status: pending
      - id: s1-note
        content: Write docs/wp106-let-capture.md with the lowering, the audit, the cost model and the Questions, and link it — see S1 Safety audit
        status: pending
  - id: s2-read
    title: WP106 S2 — reading a let
    goal: A call-mode arrow reads a let as the value it has at the call, which is Node's value because nothing can assign it during the call while NL2586 still stands
    verification: fnarg_capture_let (golden .ll, llvm-as, native round trip, differential against Node) passes, the reject cases for the kept modes pass, tests/fix/fnarg-capture-let is retired or narrowed to the kept modes, and node tests/run.js performance, WASI_SYSROOT=/usr node tests/run.js wasi, npm run check, npm run lint, npm run lint:dead and node docs/check-links.mjs pass; nish-cmp reports no corpus IR change
    todos:
      - id: s2-lift
        content: Accept a let read in captureOuter (src/generics.ts) when the capture mode is a plain call, passing it as the value argument a const capture gets, and keep NL2585 for every other mode — see S2 Read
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
    verification: The by-reference cases (forEach running total, a counter, a captured index, golden .ll and round trip, differential against Node) pass, each audit reader has a case that fails when its new guard is removed, the differential fuzz runs clean, and node tests/run.js performance, WASI_SYSROOT=/usr node tests/run.js wasi, node bench/run.mjs --instructions --check, npm run check, npm run lint, npm run lint:dead and node docs/check-links.mjs pass; nish-cmp shows no corpus IR change
    todos:
      - id: s3-lower
        content: Pass a captured let the arrow assigns as a pointer to its slot, loading and storing through it in the lifted arrow, in src/generics.ts captureOuter and its emit — see S3 Write
        status: pending
      - id: s3-written-by-call
        content: Record on each call the locals its arrows may write (a nodeCallWrites table in src/program.ts) and make holdsAcrossLoop, src/bounds.ts and the narrowing rules treat the call as an assignment of each one — see S3 Write
        status: pending
      - id: s3-guards
        content: For each audit reader add a case that reads a fact across such a call (a bound, a narrowing, a hoisted loop value) and fails when the new guard is removed, run once with it reverted — see S3 Write
        status: pending
      - id: s3-refusals
        content: Keep NL2586 for a parameter, a const, a narrowed nullable whose narrowing the write would break, a Secret, and every non-call mode, with a reject case each — see S3 Write
        status: pending
      - id: s3-docs
        content: Rewrite the NL2586 rule in docs/LANGUAGE.md (near 1338, 4258, 14553), the guide pages and docs/AI.md, add a cookbook entry for the by-reference lowering, and regenerate the goldens — see S3 Write
        status: pending
---

## Context

[`docs/LANGUAGE.md`](../../docs/LANGUAGE.md) near line 4240 describes the current capture rules:

- An arrow passed at a call is lifted to a function of its own. Each name it reads is passed as an extra argument (`captureOuter`, `liftArrow` in [`src/generics.ts`](../../src/generics.ts)).
- It may write through an object it captured.
- It may not read a `let` (NL2585, `reject_fnarg_capture_let`). `nish --fix` copies the `let` into a `const` (`tests/fix/fnarg-capture-let`).
- It may not assign a captured name (NL2586, `reject_fnarg_capture_write`, `reject_foreach_capture_sum`), because the assignment would change only its own copy.

Two later passes lean on NL2586. `holdsAcrossLoop` ([`src/emit-arrays.ts`](../../src/emit-arrays.ts)) says "A closure cannot assign what it captures (NL2586), so a call in the loop cannot move it either". [`src/bounds.ts`](../../src/bounds.ts) limits some rules to bodies with no arrow (near 2897 and 4739).

[WP93](wp93-closures.plan.md) keeps NL2585, NL2586 and NL2590 for stored closures (S4, #2413), and its Out of scope lists `let` capture. This plan changes only arrows that run inside their call, so the two plans compose. [WP28 C2b](wp28-compatibility-mode.plan.md) (#1912) covers compatibility mode, not this.

## Approach

- **Why reading is safe now.** A call-mode arrow runs only during its call, and nothing else runs then. While NL2586 holds, nothing can assign the `let` during the call, so its value at the call is the value Node's closure sees. The refusal guarded the forwarded and deferred routes, and those keep it.
- **Why writing needs care.** A write must reach the caller's slot, so the arrow takes the slot's address. That address escapes into a call, and LLVM keeps the slot in memory until the call is inlined. Every Nish pass that assumes a call cannot change a local is now wrong for that local at that call.
- **The rule that keeps the passes sound.** At such a call, the passes treat each `let` the call's arrows may write as assigned there. A program that writes no captured `let` records nothing, so its IR is byte for byte unchanged. nish-cmp and `bench/instructions.json` confirm this.
- **Not by copy-in/copy-out.** Returning the new value after the call is wrong when the template calls the arrow more than once and reads the value between calls. The pointer is Node's semantics.

## S1 Safety audit

The note `docs/wp106-let-capture.md` lists, with file and function:

- each reader that relies on NL2585 or NL2586, and its change;
- each `captureMode` and whether it lifts the refusals;
- what `nish --fix`'s NL2585 fix becomes.

The readers include `holdsAcrossLoop`, the bounds rules, null narrowing (a captured nullable `let` that the arrow assigns `null` must lose its narrowing after the call), definite assignment, region and escape rules, and `src/emit-ts-*.ts`, which must print the arrow as written.

### Decision needed

May a call-mode arrow assign a captured `let` that is narrowed at the call?

- **(a) Refuse it, keeping NL2586 for that case (recommended).** The narrowing then holds across the call, and the message says to copy the value into a local first.
- **(b) Allow it, and drop the narrowing after the call.**

Default if unanswered: (a).

## S2 Read

In call mode, `captureOuter` accepts a `let` read as a value argument, exactly as it accepts a `const`. NL2585 stays for:

- task and parallel bodies;
- `expose`;
- an arrow forwarded to `spawn` or a parallel form (`tests/link/fnarg_capture_forward`, `reject_fnarg_capture_spawn_write`);
- WP93 stored closures.

New case `fnarg_capture_let` (accept). `reject_fnarg_capture_let` moves to a kept mode.

## S3 Write

- **Lowering.** A captured `let` that the arrow assigns becomes a pointer parameter. The arrow loads and stores through it, and the caller passes the slot's `alloca`. After inlining, `mem2reg` promotes it again, and the PR shows the `.ll` before and after `opt -O2`.
- **Bookkeeping.** The checker records, per call node, the locals its arrows may write. `holdsAcrossLoop`, the bounds facts and the narrowing rules treat that call as an assignment of each one.
- **Proof that every reader learned it.** For each reader in the S1 list, add a case that would compile to wrong code if the reader ignored the write: a bound on `i` proved before a call that bumps `i`, a hoisted loop value, a narrowing. Run each once with its guard reverted (CLAUDE.md: a test cited for a change fails without it).
- **Fuzz.** Add the by-reference form to the differential fuzz generator, and run it.

## Out of scope

- Stored closures (WP93).
- Capturing `this`.
- Nested arrows (NL2501).
- Task, parallel and `expose` captures.

## Verification

```bash
node tests/run.js <function-reference sections>
node tests/run.js performance
WASI_SYSROOT=/usr node tests/run.js wasi
node bench/run.mjs --instructions --check
npm run check
npm run lint
npm run lint:dead
node docs/check-links.mjs
node tests/self/goldens.js --update
```

Also run nish-cmp and the differential fuzz.
