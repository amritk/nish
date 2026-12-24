---
name: WP60 — dynamic dispatch over interfaces
overview: Dyn<I> (a tag and a pointer, calls lowered to a per-place switch of direct calls). Stage 1 landed as #3597; stage 2 is built on its branch and open as #3924; stages 2 and 3 are each gated on their own build's timing.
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
    status: pending
    issue: 1901
    todos:
      - id: s2-gate
        content: Build the stage and measure it against the note's stage 2 gate before landing — see WP60 S2 — Dyn of an interface in locals, parameters, returns and calls
        status: pending
      - id: s2-lowering
        content: Lower a Dyn call to a per-place switch of direct calls with the escape-join refusal in src/ — see WP60 S2 — Dyn of an interface in locals, parameters, returns and calls
        status: pending
      - id: s2-docs
        content: Add golden .ll, round trip, negatives (NL2779), LANGUAGE.md rule, cookbook and guide page — see WP60 S2 — Dyn of an interface in locals, parameters, returns and calls
        status: pending
  - id: s3-dyn-stored
    title: WP60 S3 — Dyn of an interface in fields, arrays, Map values, null unions and Result arms
    goal: Dyn<I> may be stored (fields, arrays, Map values, | null, Result arms and threads) as one tagged word, replacing the NL2779 refusal.
    verification: npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs && WASI_SYSROOT=/usr node tests/run.js wasi && node tests/run.js performance && node tests/nish-cmp.js --no-sidecars
    status: pending
    issue: 1984
    todos:
      - id: s3-gate
        content: Build the stage after S2 and measure it against the note's stage 3 gate before landing — see WP60 S3 — Dyn of an interface in fields, arrays, Map values, null unions and Result arms
        status: pending
      - id: s3-places
        content: Extend the per-place pass to the stored places and drop NL2779 in src/ — see WP60 S3 — Dyn of an interface in fields, arrays, Map values, null unions and Result arms
        status: pending
  - id: s4-idiom
    title: WP60 S4 — the agents' idiom, docs only
    goal: docs/AI.md and the guide teach Dyn as the way to dispatch, and describe NL2079's refusal of an imported interface as it stands until #1987 lands.
    verification: npm run lint && node docs/check-links.mjs
    status: pending
    issue: 1986
    todos:
      - id: s4-ai-md
        content: Add the Dyn idiom to docs/AI.md and the guide and describe the NL2079 refusal as it stands — see WP60 S4 — the agents' idiom, docs only
        status: pending
---

# WP60 — dynamic dispatch over interfaces

## Context
Stage 1 has landed (#3597). The design is a `Dyn<I>` of a tag and a pointer, calls lowered to a per-place `switch` of direct calls, against the hand-written dispatch; see [the design note](../../docs/wp60-dyn-dispatch.md). The note recommends shipping stage 1 now, with stages 2 and 3 each gated on its own build's timing (neither passes on the note's figures yet). Every stage changes `src/`: run `node tests/self/goldens.js --update`, `node tests/differential/goldens.js --update` for new positive cases, and `wasi` and `performance` before pushing. Spec: [design note §9](../../docs/wp60-dyn-dispatch.md#9-stages).

S1, S2 and S3 form one chain, merged in order: S2 builds on S1's signatures, S3 on S2's `Dyn<I>`. S4 waits on S3.

**The note's line numbers are stale.** `refuseMembers`, `checkImplements` and `satisfiesConstraint` are where it says; `collectMethod` (`src/checker/structs.ts`), `hasMethods` and NL2556's check (`src/checker/members.ts`), `emitMethodCall` (`src/codegen/classes.ts`) and the rest have moved. Find each site by name, never by the note's line.

**Diagnostic codes.** The note's numbers (NL2771 to NL2780, NL9020) now name other diagnostics in `src/diagnostics/codes.ts`; they stand for the refusal, not the number. Each stage takes the next free codes when its PR opens (`node scripts/gen-diagnostic-codes.mjs` prints them; on 2026-12-24 `main` had taken every code up to NL2918, NL2909 to NL2915 of #3924 included) and rechecks with `--check` after any merge of `main`. Each new code lands with its `tests/wordings/` pair and a `tests/link` negative with an `expected.err`, as CLAUDE.md requires.

**Shared (append-only):** `tests/run.js` (new checks), `tests/nish-cmp.js` (`DECLARED` entries), `tests/differential/goldens/unfrozen.txt`, `src/diagnostics/codes.ts` (a numbered registry: take the next free code when the PR opens, never a number the note names).

**Generated (regenerate with the repo's tooling, never by hand):** `tests/self/goldens/**` (`node tests/self/goldens.js --update`), `tests/differential/goldens/**` (`node tests/differential/goldens.js --update`), `docs/reference/**` (`node scripts/gen-reference.mjs`), `docs/IR_COOKBOOK.md` (`NISH=build/nish bash docs/cookbook/regen.sh`), `tests/link/*/expected.panics`, `examples/break-web/help.ts` and `docs/site/break/**` (`node examples/break-web/build.mjs`), `demos/manifest.json` (`node examples/gfx/demos/build.mjs`). `tests/differential/emit-ts-known.txt` is regenerated only under the Node that CI pins, never in a Node 22 container.

**Not owned by any stage.** `.claude/typescript.md` says interfaces describe layout only (lines 90 to 92). It sits under a CODEOWNERS path, so no stage edits it; the run files it as a follow-up once S1 lands.

## Decisions
Recorded by the owner:
- **How slow a `Dyn` call may be** (#1901 and #1984, 2026-12-21): every case of the stage 2 gate, and of the stage 3 gate, is inside the A-vs-A band or below it, not only the geomean; invariant I2 stands. A stage that misses on any case does not land, and tries §11's forms first (a set of two lowered to a `select`, the tag in the object). This replaces the note's "no case above 1.25x" in both gates.
- **NL2079** (#1986, 2026-12-22): a class may implement an imported interface, and #1987 builds that as its own stage, outside this work package. S4 is docs only and describes the refusal until #1987 lands.
- **Stage 2 continues from its branch** (#1901, 2026-12-22): the work already built is kept.

## WP60 S1 — interface method signatures and T extends I, with no IR moved
Spec: [§9, stage 1](../../docs/wp60-dyn-dispatch.md#9-stages). An interface may declare method signatures; `implements` checks them (NL2778); `<T extends I>` calls them on `T`; a method call on a plain `I` is NL2774; a method-bearing interface passed as a type argument for itself is NL2780. Signatures live in their own list on the interface's `StructInfo`, never in `methodSigs`, `methodIndex`, `collectMethod` or `program.functions`, so nothing emits them. Duplicate member checks must cover the new list (`hasMember` does not see it). `src/codegen/`, `runtime/` and `--emit-ts` are not touched: an interface method signature is already TypeScript.

No IR moves: `node tests/nish-cmp.js --no-sidecars` shows no difference except the `file: "exit"` entries for the new programs the seed refuses with NL2048, and `node tests/self/goldens.js --update` changes no existing module's golden. The `gen_constraint_iface_method` pair's `.ll` files are equal byte for byte after `stripHeader`, pinned in `tests/run.js`.
**Owns:** `src/checker/**`, `src/syntax/parser.ts`, `src/dump/dump.ts`, `tests/cases/iface_*`, `tests/cases/gen_constraint_iface_*`, `tests/cases/reject_iface_*`, `tests/cases/reject_implements_*`, `tests/cases/reject_multi_decl.*`, `tests/wordings/**`, `tests/link/**`, `tests/parser-oracle.js`, `docs/LANGUAGE.md`, `docs/AI.md`, `docs/guide/language/classes-and-interfaces.md`, `docs/guide/language/generics.md`, `docs/guide/getting-started/from-typescript.md`, `docs/cookbook/iface-*`, `docs/wp60-dyn-dispatch.md`

## WP60 S2 — Dyn of an interface in locals, parameters, returns and calls
Spec: [§9, stage 2](../../docs/wp60-dyn-dispatch.md#9-stages). `Dyn<I>` from `nish:dyn` in locals, parameters, returns and calls; per-place sets; the escape-join refusal; the debug tag check; a stored `Dyn<I>` refused (NL2779) until S3. Depends on S1.

**The gate.** The note's §8 stage 2 gate as the owner decided it (Decisions, above): §3.6's programs rebuilt with K real classes `C{i} implements Base` and `Dyn<Base>`, every one of the 15 strategy, periodic and aperiodic cases inside the A-vs-A band or below it, `reg2` reported beside them, and `checksums ok` printed. The harness is not in the repo; the note's §12 lists it (`gen.mjs`, `genreg.mjs`, `bench.py`, `buildone.sh`, `groups.json`). This stage commits it under `bench/wp60-dyn/` with a `--base <compiler>` switch and at least 5 interleaved rounds by default, and the PR body carries the table CLAUDE.md asks for (rounds, each side's median and spread, the A-vs-A band, the CPU model). A case outside the band after §11's forms have been tried means the stage does not land: the PR says so with the table and is escalated, which is an outcome of this run, not a failure of it.
**Owns:** everything S1 owns, plus `src/features/dyn/**`, `src/features/fnrefs/**`, `src/codegen/**`, `src/analysis/attributes.ts`, `src/analysis/escape.ts`, `src/analysis/bounds.ts`, `src/driver/compilation.ts`, `tests/self/parser-refusals.txt`, `src/interop/abi.ts`, `src/emit-ts/**`, `runtime/nish.d.ts`, `scripts/undocumented.txt`, `tests/cases/dyn_*`, `tests/cases/reject_dyn_*`, `tests/emit-ts/**`, `docs/guide/language/dynamic-dispatch.md`, `docs/guide/index.md`, `scalar.config.json`, `docs/cookbook/dyn-*`, `docs/FAQ.md`, `bench/wp60-dyn/**`, `bench/README.md`, `docs/BENCHMARKS.md`

## WP60 S3 — Dyn of an interface in fields, arrays, Map values, null unions and Result arms
Spec: [§9, stage 3](../../docs/wp60-dyn-dispatch.md#9-stages). `Dyn<I>` as fields, arrays, `Map` values, `| null`, `Result` arms and threads, as one tagged word; NL2779 retired in `tests/wordings/unreachable.txt`; `Dyn` refused in root storage (NL2766), as a `Map` key (NL2353), in JSON and in secrets. Depends on S2.

**The gate.** The note's §8 stage 3 gate as the owner decided it: §3.4's ten array rows rerun against the compiler's tagged word, each inside the A-vs-A band or below it, on the harness S2 committed (`bench/wp60-dyn/`, with §12.8's `mktp.mjs` added), with the same table in the PR body. A miss means the stage does not land and is escalated with the table.
**Owns:** everything S2 owns, plus `src/features/region/**`, `src/features/secret/**`, `src/features/module-storage/**`, `src/features/json/**`, `src/features/collections/**`, `docs/guide/language/maps-and-sets.md`, `docs/guide/language/arrays-and-strings.md`, `docs/security/**`

## WP60 S4 — the agents' idiom, docs only
Spec: [§9, stage 4](../../docs/wp60-dyn-dispatch.md#9-stages). The agents' idiom for `Dyn`, and the NL2079 refusal described as it stands; `std/` adoption is later work. `src/` itself can use `Dyn` one release after it ships ([§5.4](../../docs/wp60-dyn-dispatch.md#54-the-rolling-freeze)). Waits on S3, so the idiom is written once, over the whole surface.
**Owns:** `docs/AI.md`, `docs/guide/language/dynamic-dispatch.md`, `docs/guide/language/classes-and-interfaces.md`, `docs/wp60-dyn-dispatch.md`
