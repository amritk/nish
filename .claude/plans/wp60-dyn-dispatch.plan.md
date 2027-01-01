---
name: WP60 — dynamic dispatch over interfaces
overview: Dyn<I> (a tag and a pointer, calls lowered to a per-place switch of direct calls). Stage 1 landed as #3597 and stage 2 as #3924. Stage 3 stores a Dyn and is gated on its own build's timing; stage 4 documents the idiom.
spec: docs/wp60-dyn-dispatch.md
priority: 60
issue: 1872
stages:
  - id: s1-signatures
    title: WP60 S1 — interface method signatures and T extends I, with no IR moved
    goal: An interface may declare method signatures, implements checks them (NL2778), T extends I calls them, and a method call on a plain I is NL2774, with no IR change.
    verification: npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs && WASI_SYSROOT=/usr node tests/run.js wasi && node tests/run.js performance && node tests/nish-cmp.js --no-sidecars
    status: completed
    issue: 1883
    todos:
      - id: s1-collector
        content: Record interface method signatures in a list on StructInfo in src/checker/structs.ts and admit them in refuseMembers in src/checker/statements.ts — see WP60 S1 — interface method signatures and T extends I, with no IR moved
        status: completed
      - id: s1-implements
        content: Check implements against signatures (NL2778), refuse a method-bearing interface as an argument (NL2780) and add the NL2774 branch in src/checker/members.ts and src/checker/generics.ts — see WP60 S1 — interface method signatures and T extends I, with no IR moved
        status: completed
      - id: s1-docs
        content: Add the tests, LANGUAGE.md rule, cookbook entry, guide page and --emit-ts reading — see WP60 S1 — interface method signatures and T extends I, with no IR moved
        status: completed
  - id: s2-dyn-locals
    title: WP60 S2 — Dyn of an interface in locals, parameters, returns and calls
    goal: Dyn<I> works in locals, parameters, returns and calls with per-place sets, the escape-join refusal and the debug tag check, and a stored Dyn<I> is refused (NL2779).
    verification: npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs && WASI_SYSROOT=/usr node tests/run.js wasi && node tests/run.js performance && node tests/nish-cmp.js --no-sidecars
    status: completed
    issue: 1901
    todos:
      - id: s2-gate
        content: Build the stage and measure it against the note's stage 2 gate before landing — see WP60 S2 — Dyn of an interface in locals, parameters, returns and calls
        status: completed
      - id: s2-lowering
        content: Lower a Dyn call to a per-place switch of direct calls with the escape-join refusal in src/ — see WP60 S2 — Dyn of an interface in locals, parameters, returns and calls
        status: completed
      - id: s2-docs
        content: Add golden .ll, round trip, negatives (NL2779), LANGUAGE.md rule, cookbook and guide page — see WP60 S2 — Dyn of an interface in locals, parameters, returns and calls
        status: completed
  - id: s3-dyn-stored
    title: WP60 S3 — Dyn of an interface in fields, arrays, Map values, null unions and Result arms
    goal: Dyn<I> may be stored (fields, arrays, Map values, | null, Result arms and threads) as one tagged word, replacing the NL2935 refusal, with every row of the stage 3 gate inside its band.
    verification: npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs && WASI_SYSROOT=/usr node tests/run.js wasi && node tests/run.js selfhost && node tests/run.js dyn && node tests/diagnostic-coverage.js --require-coverage --strict-refusals && node tests/run.js guide && node tests/nish-cmp.js --no-sidecars
    status: pending
    issue: 1984
    todos:
      - id: s3-five-digit-codes
        content: "If #4575 is still open, make the readers it lists accept a five-digit code. Done when a test registers a five-digit code, runs each reader over it and fails with the old patterns; skip when #4575 is closed — see WP60 S3 — Dyn of an interface in fields, arrays, Map values, null unions and Result arms"
        status: pending
      - id: s3-arrays-first
        content: "Build the tagged word for Dyn<I>[] only (layout in src/checker/types.ts, tag and untag in src/features/dyn/emit.ts, debug check that the top 16 bits are 0), with dyn_array and its golden .ll. Done when tests/cases/dyn_array, which stores two classes, round-trips natively and its .ll shows the tag put on at the store and taken off at the load — see WP60 S3 — Dyn of an interface in fields, arrays, Map values, null unions and Result arms"
        status: pending
      - id: s3-gate
        content: "Add the ten array-row programs and the 1M-element RSS program to bench/wp60-dyn/ and run the gate before building the other places. Done when run.sh prints the ten rows with their bands and checksums ok, and every row is inside its band; on a miss, try the forms §11 leaves open, then stop with a Blocked: line and the table — see WP60 S3 — Dyn of an interface in fields, arrays, Map values, null unions and Result arms"
        status: pending
      - id: s3-places
        content: "Admit Dyn<I> as a field, Map value, Result arm, | null (stored and in a local) and across spawn and parallelMap. Done when dyn_field, dyn_field_two, dyn_field_set_of_one, dyn_generic_field, dyn_map_value, dyn_nullable, dyn_result and dyn_spawn round-trip natively, each storing two classes (dyn_field_set_of_one: one, called directly) with the tag and untag in its .ll — see WP60 S3 — Dyn of an interface in fields, arrays, Map values, null unions and Result arms"
        status: pending
      - id: s3-memory
        content: "Check invariant I4. Done when the PR body shows the peak RSS of the 1M-element array at 1x, 10x and 100x rounds, flat and equal to the hand program's within the noise; valgrind with 0 errors and 0 bytes lost; and an NISH_ASAN run of a program that keeps its objects live only through a Dyn<I>[], with what LeakSanitizer said — see WP60 S3 — Dyn of an interface in fields, arrays, Map values, null unions and Result arms"
        status: pending
      - id: s3-refusals
        content: "Add the class-limit refusal (255, and 7 on wasm32) under the next free code, the refusals the stage text names, and retire NL2935. Done when every reject_dyn_* case named there exists with its .err and fails with its refusal reverted, node scripts/gen-diagnostic-codes.mjs --check exits 0, and node tests/diagnostic-coverage.js --require-coverage --strict-refusals exits 0 — see WP60 S3 — Dyn of an interface in fields, arrays, Map values, null unions and Result arms"
        status: pending
      - id: s3-layout
        content: "Add the layout check (x86_64, aarch64 and wasm32; one and two Dyn fields equal their hand twins) to the tests/suite/ area file that holds the other WP60 checks. Done when it fails with the tagged word widened to two words, and passes without — see WP60 S3 — Dyn of an interface in fields, arrays, Map values, null unions and Result arms"
        status: pending
      - id: s3-pins
        content: "Move the pins: DECLARED entries (file exit) in a new tests/nish-cmp/ file, the unfrozen.txt lines, the goldens and tests/section-reads.json. Done when node tests/nish-cmp.js --no-sidecars and node tests/run.js selfhost exit 0 — see WP60 S3 — Dyn of an interface in fields, arrays, Map values, null unions and Result arms"
        status: pending
      - id: s3-docs
        content: "Update docs/LANGUAGE.md, the guide pages, runtime/nish.d.ts, the cookbook entry and the note (status, §2.3, §8 table), and regenerate. Done when node tests/run.js guide passes and each generator's --check exits 0 — see WP60 S3 — Dyn of an interface in fields, arrays, Map values, null unions and Result arms"
        status: pending
  - id: s4-idiom
    title: WP60 S4 — the agents' idiom, docs only
    goal: docs/AI.md and the guide teach Dyn as the way to dispatch over the places that shipped, and describe NL2079's refusal of an imported interface as it stands until #1987 lands.
    verification: npm run lint && node docs/check-links.mjs && node tests/run.js guide
    status: pending
    issue: 1986
    todos:
      - id: s4-ai-md
        content: "Add the Dyn idiom to docs/AI.md and the guide, when to use <T extends I> instead, the guide page's section on libraries, and the NL2079 refusal. Done when node tests/run.js guide compiles every new snippet — see WP60 S4 — the agents' idiom, docs only"
        status: pending
      - id: s4-note
        content: "Record in the note's status header what shipped, what S3 measured and what stays refused. Done when node docs/check-links.mjs exits 0 and the header names S3's PR — see WP60 S4 — the agents' idiom, docs only"
        status: pending
---

# WP60 — dynamic dispatch over interfaces

## Context
Stages 1 (#3597) and 2 (#3924) have landed: an interface declares method signatures, and a `Dyn<I>` in a local, parameter or return dispatches through a per-place `switch` of direct calls. A `Dyn<I>` that would be stored is refused with NL2935. What is left is to store it (S3) and to document the idiom (S4, after S3). Spec: [design note §9](../../docs/wp60-dyn-dispatch.md#9-stages).

**The note's line numbers are stale.** `refuseMembers`, `checkImplements` and `satisfiesConstraint` are where it says; `collectMethod` (`src/checker/structs.ts`), `hasMethods` and NL2556's check (`src/checker/members.ts`), `emitMethodCall` (`src/codegen/classes.ts`) and the rest have moved. Find each site by name, never by the note's line.

**Diagnostic codes.** The note's numbers name other diagnostics now; they stand for the refusal, not the number. The note's two "as shipped" blocks at its top map each to the code that landed; the ones S3 and S4 meet are NL2907 (method call on a plain interface), NL2934 (conversion from a plain interface or another `Dyn`), NL2935 (stored, the note's NL2779), NL2936 (across C or the host), NL2938 (escape join) and NL2888 (closure capture). S3 needs one new code, for the note's NL2777 (too many classes for the stored tag). On 2027-01-01 the next checker code is NL21000, the first with five digits, and #4575 lists the readers that take only four. If #4575 is fixed when S3 starts, S3 takes the next free code. If it is not, S3 fixes those readers itself as its first todo, keeps NL21000 (no new band), and its PR says `Fixes #4575`; `.claude/plan-review.md` and `AGENTS.md` also describe four digits, and those two stay a follow-up because CODEOWNERS covers them.

**Reserves codes:** NL21000 (s3-dyn-stored)

**Shared (append-only):** the area files of `tests/suite/` (new checks), a new file under `tests/nish-cmp/` (`DECLARED` entries), `tests/differential/goldens/unfrozen.txt`, `src/diagnostics/codes.ts` (a numbered registry: take the next free code when the PR opens, never a number the note names).

**Generated (regenerate with the repo's tooling, never by hand):** `tests/self/goldens/**` (`node tests/self/goldens.js --update`), `tests/differential/goldens/**` (`node tests/differential/goldens.js --update`), `docs/reference/**` (`node scripts/gen-reference.mjs`), `docs/IR_COOKBOOK.md` (`NISH=build/nish bash docs/cookbook/regen.sh`), `tests/link/*/expected.panics`, `examples/break-web/help.ts` and `docs/site/break/**` (`node examples/break-web/build.mjs`), `demos/manifest.json` (`node examples/gfx/demos/build.mjs`), `tests/section-reads.json` (`node scripts/section-reads.mjs`). `tests/differential/emit-ts-known.txt` is regenerated only under the Node that CI pins, never in a Node 22 container.

**Not owned by any stage.** `.claude/typescript.md` says interfaces describe layout only (lines 90 to 92). It sits under a CODEOWNERS path, so no stage edits it; the run files it as a follow-up at close-out.

## Decisions

**Approved:** the owner, via /feature, 2027-01-01.
**Run:** merge each pull request without asking again once its review has converged and its CI is green; hand the report over as a file; deadline 8 hours from approval, not counting time held on other runs' pull requests.
**Pre-approved:** none.

Recorded by the owner:
- **How slow a `Dyn` call may be** (#1901 and #1984, 2026-12-21): every case of the stage 2 gate, and of the stage 3 gate, is inside the A-vs-A band or below it, not only the geomean; invariant I2 stands. A stage that misses on any case does not land, and tries §11's forms first (a set of two lowered to a `select`, the tag in the object). This replaces the note's "no case above 1.25x" in both gates.
- **NL2079** (#1986, 2026-12-22): a class may implement an imported interface, and #1987 builds that as its own stage, outside this work package. S4 is docs only and describes the refusal until #1987 lands.
- **Stage 2's two exceptions are stage 2's only** (#1901, 2026-12-24 and 2026-12-26): periodic K=2, and one reading of strategy K=16. Stage 3 gets none.
- **No hidden field** (2026-12-24): invariant I5 stands, so a tag added to every class is not a form S3 may try.

Made while planning, each cheap to undo:
- **`Dyn<I> | null` in a local is the tagged word**, as §2.3's prose says, and not the register pair its table gives. One form for every nullable keeps the null test a compare with 0. S3 corrects the table.
- **A closure still cannot capture a `Dyn<I>`** (NL2888): §9 does not list it for stage 3.
- **The gate runs before the other places are built**, so a miss costs the array work and not the whole stage.
- **If S3 misses its gate, S4 still runs** and documents the places that shipped (locals, parameters, returns), NL2935's refusal and S3's figures, which it quotes from S3's unmerged PR and links. Criteria 8 and 9 are then marked `escalated`, not met.
- **The class limit counts per interface, not per place**: every class converted to `Dyn<I>` anywhere in the program counts, when any place stores a `Dyn<I>`. The tag is the class's place in the interface's one member list, so a per-place count would need a second numbering.
- **`Ok(new C())` and `Err(new C())` convert** when the arm is a `Dyn<I>`, as they do for a union arm.

## Acceptance criteria
Criteria 1 to 5 belong to S1 and 6 and 7 to S2, and earlier runs checked them (criterion 1 in part: #3660). This run checks:
8. `Dyn<I>` in a class field, an array element, a `Map` value, `| null` and a `Result` arm round-trips natively with the expected output.
9. The stage 3 gate holds: §3.4's ten array rows are each inside the band, rerunnable from `main`.
10. The user guide documents interface method signatures and `Dyn<I>`, and its snippets compile.
11. Every program that compiled before the run compiles to the same IR: `node tests/nish-cmp.js --no-sidecars` shows no difference beyond the `DECLARED` entries the run adds.

## WP60 S1 — interface method signatures and T extends I, with no IR moved
Spec: [§9, stage 1](../../docs/wp60-dyn-dispatch.md#9-stages). An interface may declare method signatures; `implements` checks them (NL2778); `<T extends I>` calls them on `T`; a method call on a plain `I` is NL2774; a method-bearing interface passed as a type argument for itself is NL2780. Signatures live in their own list on the interface's `StructInfo`, never in `methodSigs`, `methodIndex`, `collectMethod` or `program.functions`, so nothing emits them. Duplicate member checks must cover the new list (`hasMember` does not see it). `src/codegen/`, `runtime/` and `--emit-ts` are not touched: an interface method signature is already TypeScript.

No IR moves: `node tests/nish-cmp.js --no-sidecars` shows no difference except the `file: "exit"` entries for the new programs the seed refuses with NL2048, and `node tests/self/goldens.js --update` changes no existing module's golden. The `gen_constraint_iface_method` pair's `.ll` files are equal byte for byte after `stripHeader`, pinned in `tests/run.js`.
**Owns:** `src/checker/**`, `src/syntax/parser.ts`, `src/dump/dump.ts`, `tests/cases/iface_*`, `tests/cases/gen_constraint_iface_*`, `tests/cases/reject_iface_*`, `tests/cases/reject_implements_*`, `tests/cases/reject_multi_decl.*`, `tests/wordings/**`, `tests/link/**`, `tests/parser-oracle.js`, `docs/LANGUAGE.md`, `docs/AI.md`, `docs/guide/language/classes-and-interfaces.md`, `docs/guide/language/generics.md`, `docs/guide/getting-started/from-typescript.md`, `docs/cookbook/iface-*`, `docs/wp60-dyn-dispatch.md`

## WP60 S2 — Dyn of an interface in locals, parameters, returns and calls
Spec: [§9, stage 2](../../docs/wp60-dyn-dispatch.md#9-stages). `Dyn<I>` from `nish:dyn` in locals, parameters, returns and calls; per-place sets; the escape-join refusal; the debug tag check; a stored `Dyn<I>` refused (NL2779) until S3. Depends on S1.

**The gate.** The note's §8 stage 2 gate as the owner decided it (Decisions, above): §3.6's programs rebuilt with K real classes `C{i} implements Base` and `Dyn<Base>`, every one of the 15 strategy, periodic and aperiodic cases inside the A-vs-A band or below it, `reg2` reported beside them, and `checksums ok` printed. The harness is not in the repo; the note's §12 lists it (`gen.mjs`, `genreg.mjs`, `bench.py`, `buildone.sh`, `groups.json`). This stage commits it under `bench/wp60-dyn/` with a `--base <compiler>` switch and at least 5 interleaved rounds by default, and the PR body carries the table CLAUDE.md asks for (rounds, each side's median and spread, the A-vs-A band, the CPU model). A case outside the band after §11's forms have been tried means the stage does not land: the PR says so with the table and is escalated, which is an outcome of this run, not a failure of it.
**Owns:** everything S1 owns, plus `src/features/dyn/**`, `src/features/fnrefs/**`, `src/codegen/**`, `src/analysis/attributes.ts`, `src/analysis/escape.ts`, `src/analysis/bounds.ts`, `src/driver/compilation.ts`, `tests/self/parser-refusals.txt`, `src/interop/abi.ts`, `src/emit-ts/**`, `runtime/nish.d.ts`, `scripts/undocumented.txt`, `tests/cases/dyn_*`, `tests/cases/reject_dyn_*`, `tests/emit-ts/**`, `docs/guide/language/dynamic-dispatch.md`, `docs/guide/index.md`, `scalar.config.json`, `docs/cookbook/dyn-*`, `docs/FAQ.md`, `bench/wp60-dyn/**`, `bench/README.md`, `docs/BENCHMARKS.md`

## WP60 S3 — Dyn of an interface in fields, arrays, Map values, null unions and Result arms
Spec: [§9, stage 3](../../docs/wp60-dyn-dispatch.md#9-stages) and [§2.3](../../docs/wp60-dyn-dispatch.md). A stored `Dyn<I>` is one tagged word: the tag in bits 48 to 55 (the low 3 bits on wasm32), and 0 for null. A stored set of one class still carries tag 1, and its call is direct. Depends on S2.

**Where the refusal is today.** `rejectStored` (`src/features/dyn/refuse.ts`) raises NL2935, and is called from `src/checker/arrays.ts`, `annotations.ts` (array element, `Result` arm), `structs.ts` (field) and `generics.ts` (type arguments, so `Map` and every generic class). The function also refuses a SIMD mask: keep that half. `Dyn<I> | null` is refused elsewhere: `nullableOfChecked` (`annotations.ts`) asks `isPointer` (`types.ts`), which does not know a `Dyn`. `dynLlvmType` in `types.ts` gives the register form (a bare pointer for a set of one); a stored slot needs its own answer, one 8-byte word. A generic class other than `Map` stores a `Dyn<I>` as a field of its instance, so it follows from the field case: give it a test (`dyn_generic_field`).

**Conversions.** Every sink reaches `recordDynConversion` (`src/checker/expressions.ts`), which returns unless the wanted type is a bare `Dyn`: strip the null first, or a class stored into a `Dyn<I> | null` gets no tag. `Ok(...)` and `Err(...)` pass the payload type down only for an entered or union payload (`sink` in `src/checker/result.ts`): add `Dyn<I>`. `slotHolds` (`src/features/fnrefs/fnrefs.ts`) tests `isDyn` without stripping the null, so once `| null` is accepted a closure could capture one: strip it there, and pin it with `reject_dyn_closure_nullable`.

**Refusals, each with its case:** `reject_dyn_wide_stored` (256 classes) and `reject_dyn_wide_stored_wasm32` (8), both counted as Decisions says; `reject_dyn_spawn_unsendable` (a member class that cannot cross a thread); `reject_dyn_root_storage` (a `Dyn` direct and inside a class); `reject_dyn_map_key`, `reject_dyn_set_element`, `reject_dyn_json`, `reject_dyn_secret` and `reject_dyn_closure_nullable`.

**What walks a type and must learn the stored form:** `holdsRegionIn` and `taskShareObstacle` (`src/features/region/rules.ts`), `rootFault` (`src/features/module-storage/storage.ts`, which must answer NL2766 for a `Dyn`; `root.ts` does not change), `escape.ts` and `attributes.ts` (`src/analysis/`), `jsonRefusal` (`src/features/json/typed.ts`), and the solver's store sites (`src/features/dyn/places.ts`). A store the solver misses is a wrong call, so each kind of place has a test that stores two classes. `isSecretPayload` already refuses a `Dyn` and is not edited; `reject_dyn_secret` pins it.

**Leaks.** A tag in the high bits can hide a pointer from LeakSanitizer. The `NISH_ASAN` run of `s3-memory` records what it says. A report on an object that valgrind and the flat RSS show is not lost is written in the PR and the note as the §10 risk, not silenced.

**The gate.** §3.4's ten array rows ("array same" and "array periodic", each at K = 2, 4, 8, 13 and 16) against the compiler's tagged word, each inside its A-vs-A band or below it. `bench/wp60-dyn/` has the serial programs only, so the stage adds the array programs from the text of the note's §12.1 and §12.8 (`mktp.mjs`, `mktp1m.py`), with K real classes and `Dyn<Base>` on one side and the hand `kind` and `switch` on the other. It keeps `--base <compiler>` and at least 5 interleaved rounds. The PR body has the table (rounds, each side's median and spread, the band, the CPU model).

**The gate may well fail.** The note's own model of this form costs 1.18x on arrays (§3.4). Of §11's other forms, a `select` changed nothing when stage 2 tried it, and a tag in the object is allowed only where every class of the set already begins with a discriminated union's tag. A miss means the stage does not land: the PR stays open with the table, opens with `Blocked:`, and the lead escalates it. NL2935 then stays.

**Pins that move:** `tests/cases/reject_dyn_stored_{array,field,map,result}`, `tests/link/dyn_stored_field` and `tests/wordings/nl2935_dyn_stored` go, and NL2935 is listed in `tests/wordings/unreachable.txt`; `tests/cases/reject_dyn_spawn`, whose classes are all sendable, becomes the accepted `dyn_spawn`.
**Owns:** `src/features/dyn/**`, `src/features/region/rules.ts`, `src/features/module-storage/storage.ts`, `src/features/parallel/**`, `src/features/collections/**`, `src/features/json/typed.ts`, `src/features/fnrefs/fnrefs.ts`, `src/checker/{arrays,annotations,expressions,result,structs,generics,members,types}.ts`, `src/codegen/{emit,classes,arrays,result,debug,strings,tbaa}.ts`, `src/analysis/{attributes,escape}.ts`, `src/driver/compilation.ts`, `runtime/nish.d.ts`, `tests/cases/dyn_*`, `tests/cases/reject_dyn_*`, `tests/link/dyn_*/**`, `tests/wordings/**`, `tests/diagnostic-coverage.js`, `scripts/codes-registry.js`, `scripts/gen-reference.mjs`, `tests/differential/emit-ts.js`, `tests/suite/{selfhost,release,docs,cli}.js` (only the code patterns #4575 lists), `bench/wp60-dyn/**`, `bench/README.md`, `docs/BENCHMARKS.md`, `docs/LANGUAGE.md`, `docs/README.md`, `docs/cookbook/dyn-*`, `docs/guide/language/{dynamic-dispatch,maps-and-sets,arrays-and-strings}.md`, `docs/wp60-dyn-dispatch.md`

## WP60 S4 — the agents' idiom, docs only
Spec: [§9, stage 4](../../docs/wp60-dyn-dispatch.md#9-stages). The agents' idiom for `Dyn`, and the NL2079 refusal described as it stands; `std/` adoption is later work. `src/` itself can use `Dyn` one release after it ships ([§5.4](../../docs/wp60-dyn-dispatch.md#54-the-rolling-freeze)). Waits until S3 has merged or been escalated, so the idiom is written once, over what shipped.
**Owns:** `docs/AI.md`, `docs/guide/language/dynamic-dispatch.md`, `docs/guide/language/classes-and-interfaces.md`, `docs/wp60-dyn-dispatch.md`
