---
name: WP56 — generators whose memory stays flat, a string builder and a scope per file
overview: All six stages are open. The design is accepted and every question decided, so the work is the baseline, the patterns, the builder, files from a builder, the diagnostics and CI gate, and object graphs in an arena block.
spec: docs/wp56-flat-memory-generators.md
priority: 60
issue: 1926
stages:
  - id: s0-baseline
    title: WP56 S0 — the baseline, a 25 MB spec, a generator written two ways, peak memory at 1,000 to 8,000 files
    goal: bench/wp56-generator/ exists and docs/BENCHMARKS.md has both generators at four sizes with a noise band.
    verification: bash bench/wp56-generator/run.sh && npm run lint
    status: pending
    issue: 1940
    todos:
      - id: s0-bench
        content: Add bench/wp56-generator/ with the spec maker, naive.ts, today.ts and run.sh — see WP56 S0
        status: pending
      - id: s0-table
        content: Record the table in docs/BENCHMARKS.md with the commit and noise band — see WP56 S0
        status: pending
  - id: s1-patterns
    title: WP56 S1 — the patterns with today's tools, a guide page and file I/O inside a region
    goal: A guide page shows shapes 1 to 3 over parts and join, the cookbook has two entries, and file I/O inside a region is tested.
    verification: node tests/run.js region && node tests/run.js guide && NISH=build/nish bash docs/cookbook/regen.sh --check && npm run lint
    status: pending
    issue: 1941
    todos:
      - id: s1-tests
        content: Add tests/cases and tests/link for file reads and writes inside enter and region_per_target — see WP56 S1
        status: pending
      - id: s1-guide
        content: Write the guide page with shapes 1 to 3 and link it from memory.md and regions.md in docs/guide/ — see WP56 S1
        status: pending
      - id: s1-cookbook
        content: Add mem-file-per-function.ts and mem-region-per-target.ts to the cookbook — see WP56 S1
        status: pending
  - id: s2-builder
    title: WP56 S2 — builder() from nish:string
    goal: A builder keeps its bytes outside the arena and its appends keep a loop's scope, with the checker facts, the nish:string module, the emit-ts lowering and the wasm32 refusal in place.
    verification: node tests/run.js builder && node tests/run.js diagnostics && node tests/run.js budget && node tests/run.js c-symbols && node tests/run.js guide && WASI_SYSROOT=/usr node tests/run.js wasi && node tests/run.js performance && node bench/run.mjs --instructions --check && node tests/nish-cmp.js && node scripts/gen-reference.mjs --check && node scripts/security-scope.mjs && NISH=build/nish bash docs/cookbook/regen.sh --check && npm run lint
    status: pending
    issue: 1944
    todos:
      - id: s2-runtime
        content: Add the builder runtime in runtime/ with its security record rows — see WP56 S2
        status: pending
      - id: s2-checker
        content: Add the makes-builders fact, the builder-stack brackets (an inline depth load and an inline compare before any release call, pinned by a bench/instructions.json row for a loop whose callee makes builders) and the refusals in src/ — see WP56 S2
        status: pending
      - id: s2-appends
        content: Ship append as the only text append, and lower a template-literal argument to appends of its parts with no temporary string; edit the note's §4, §9 Deferred and §10 Q4 to match — see WP56 S2 Decided
        status: pending
      - id: s2-module
        content: Add the nish:string module and runtime/nish.d.ts declarations with doc comments, and the emit-ts lowering — see WP56 S2
        status: pending
      - id: s2-tests
        content: Add golden .ll, llvm-as, a native round trip, negative tests and mem_builder_pass_scope — see WP56 S2
        status: pending
      - id: s2-docs
        content: Add the LANGUAGE.md section, cookbook entry, guide page switch to the builder and regenerate docs/reference/ — see WP56 S2
        status: pending
  - id: s3-files-from-builder
    title: WP56 S3 — files from a builder, writeFileSync of a builder and a write handle that flushes
    goal: writeFileSync and appendFileSync take a builder and answer Result<void, i32>, and the write handle, a handle class closed with using, flushes within G2's bound.
    verification: node tests/run.js link && node tests/run.js file_create && node tests/run.js builder_file && node tests/run.js capabilities && node tests/run.js diagnostics && node tests/run.js budget && node tests/run.js guide && WASI_SYSROOT=/usr node tests/run.js wasi && node tests/run.js performance && node tests/nish-cmp.js && node scripts/gen-reference.mjs --check && node scripts/security-scope.mjs && NISH=build/nish bash docs/cookbook/regen.sh --check && npm run lint
    status: pending
    issue: 1945
    todos:
      - id: s3-api
        content: Add the writeFileSync and appendFileSync overloads answering Result<void, i32>, and fileCreate answering a handle class closed with using, to nish:fs with capability rows — see WP56 S3 Decided
        status: pending
      - id: s3-tests
        content: Add tests/link for a short write and EINTR as WP44's tests do on the read side — see WP56 S3
        status: pending
      - id: s3-note
        content: Edit the design note to the decided handle class (D4 in §3, the comment in §4, §7, and the S3 row of §9), replacing fileWrite and fileWriteBytes — see WP56 S3 Decided
        status: pending
      - id: s3-guide
        content: Add the guide's flush section and bench flush.ts — see WP56 S3
        status: pending
  - id: s4-diagnostics-gate
    title: WP56 S4 — the diagnostics name the builder, and the flat-memory gate runs in CI
    goal: NL9002, NL9016 and NL9018 hints name the builder, gen_flat_memory (G3) runs in CI, and G1 to G3 are green.
    verification: node tests/run.js diagnostics && node tests/run.js gen_flat_memory && node tests/run.js guide && WASI_SYSROOT=/usr node tests/run.js wasi && node tests/run.js performance && node tests/nish-cmp.js && npm run lint
    status: pending
    issue: 1947
    todos:
      - id: s4-hints
        content: Add builder hints to NL9002, NL9016 and NL9018 in src/ with wordings and goldens — see WP56 S4
        status: pending
      - id: s4-gate
        content: Add gen_flat_memory (G3) to tests/link, which CI's test shards already run, and update docs/AI.md — see WP56 S4
        status: pending
  - id: s5-arena-graphs
    title: WP56 S5 — an object graph made inside a using arena block belongs to the block
    goal: Constructors and methods that store into a graph made inside a using arena() block are admitted, with Arena.mark() unmoved over 2,000 iterations.
    verification: node tests/run.js mem_using_arena_graph && node tests/run.js reject_using_arena && node tests/nish-cmp.js && node tests/run.js guide && WASI_SYSROOT=/usr node tests/run.js wasi && node tests/run.js performance && node scripts/gen-reference.mjs --check && NISH=build/nish bash docs/cookbook/regen.sh --check && npm run lint
    status: pending
    issue: 1950
    todos:
      - id: s5-analysis
        content: Add the confined-graph analysis and the split callee summary in src/analysis/escape.ts — see WP56 S5
        status: pending
      - id: s5-tests
        content: Add mem_using_arena_graph and one negative per route a graph member can leave by — see WP56 S5
        status: pending
      - id: s5-docs
        content: Rewrite the NL2424 row of LANGUAGE.md's using arena() table, memory.md and the guide page's shape 2, and regenerate docs/reference/ — see WP56 S5
        status: pending
---

# WP56 — generators whose memory stays flat, a string builder and a scope per file

## Context
Nothing has landed; the design is accepted and the note's open questions were decided on 2026-11-13 ([§10](../../docs/wp56-flat-memory-generators.md#10-decisions)). See the [design note](../../docs/wp56-flat-memory-generators.md). Each stage is one PR; **Order** below says which waits for which. The table of stages is [§9](../../docs/wp56-flat-memory-generators.md#9-stages). The owner settled the review's two decisions on 2026-12-21, on [#1944](https://github.com/amritk/nish/issues/1944) (number appends, under S2) and [#1945](https://github.com/amritk/nish/issues/1945) (the write handle, under S3).

**Order.** S0 and S1 run first, together. S2 starts when both have merged, because it extends S0's `run.sh` and edits S1's guide page. S3 and S5 start when S2 has merged and run side by side: S5 needs nothing S2 adds, but both edit `src/analysis/escape.ts` and `src/analysis/attributes.ts`, where S2 registers a builder's allocations and S5 rewrites the escape facts they feed. S4 starts after S3, whose handle its gate program uses. S4 and S5 have no order between them.

**Shared (append-only):** `tests/run.js` (new checks), `tests/nish-cmp.js` (`DECLARED` entries), `docs/BENCHMARKS.md` (one section per stage), `scalar.config.json` (routes), `bench/instructions.json` (new rows).

**Generated, by any stage that moves them:** `tests/self/goldens/checked/**`, `tests/differential/*.txt`, `docs/reference/**`, `docs/IR_COOKBOOK.md`, `docs/site/break/**`, `examples/break-web/help.ts`, `demos/manifest.json`. After a sync with `main` they are regenerated, never merged by hand.

No stage edits `.github/workflows/**`, `CLAUDE.md`, `AGENTS.md` or `.claude/**` (this plan file aside).

## WP56 S0 — the baseline, a 25 MB spec, a generator written two ways, peak memory at 1,000 to 8,000 files
Spec: [§8 The proof](../../docs/wp56-flat-memory-generators.md#8-the-proof). Add `bench/wp56-generator/` and record the table in `docs/BENCHMARKS.md`, naming the commit and only the fields that version prints.
**Owns:** `bench/wp56-generator/**`.

## WP56 S1 — the patterns with today's tools, a guide page and file I/O inside a region
Spec: [§7](../../docs/wp56-flat-memory-generators.md#7-the-patterns-the-guide-page). Tests for file I/O inside `enter` and `region_per_target`, the guide page over `parts` and `join`, two cookbook entries. The page's examples run under `nish:ok`.
**Owns:** `docs/guide/using-nish/generating-files.md` (new), one link each in `docs/guide/language/memory.md` and `docs/guide/language/regions.md`, `docs/cookbook/mem-file-per-function.ts` and `docs/cookbook/mem-region-per-target.ts` (new), `tests/cases/region_per_target*` and `tests/cases/region_file_io*` (new), `tests/link/region_file_io*` (new).

## WP56 S2 — builder() from nish:string
Spec: [§4](../../docs/wp56-flat-memory-generators.md#4-the-api), [§5](../../docs/wp56-flat-memory-generators.md#5-the-runtime), [§6](../../docs/wp56-flat-memory-generators.md#6-the-checker). The largest stage; if it grows past one PR, split runtime and checker from the docs. A new construct, so the construct checklist applies and the builder's runtime ships with its `docs/security/` rows. nish-cmp must report no difference, because no existing program makes a builder.
**Owns:** `src/features/builder/**` (new), `src/features/parallel/parallel.ts`, `src/features/async/check.ts`, `runtime/runtime-text.c`, `runtime/runtime-region.c`, `runtime/runtime-parallel.c`, `runtime/runtime-async.c`, `runtime/runtime.c`, `runtime/runtime-wasm.c`, `runtime/nish.h`, `runtime/nish.d.ts` (the `nish:string` module), `runtime/nish.mjs`, `runtime/node.mjs`, `runtime/core/**`, `web/modules.mjs`, `web/README.md`, `src/analysis/attributes.ts`, `src/analysis/escape.ts`, `src/analysis/panics.ts`, `src/analysis/arena-report.ts` (the makes-builders line), `src/checker/**`, `src/codegen/**`, `src/emit-ts/**`, `src/driver/compilation.ts`, `src/interop/abi.ts`, `src/diagnostics/codes.ts` (new codes), `scripts/gen-reference.mjs`, `tests/runtime-test.c`, `tests/runtime-budgets.js`, `tests/cases/mem_builder*`, `tests/cases/reject_builder*`, `tests/link/builder_*`, `tests/wordings/*builder*` (all new), `bench/wp56-generator/builder.ts` (new), `bench/wp56-generator/run.sh`, `bench/*builder*` (new), `docs/cookbook/mem-builder.ts` (new), `docs/LANGUAGE.md` (a new builder section), `docs/guide/using-nish/generating-files.md` (all but shape 2), `docs/guide/language/modules.md`, `docs/guide/using-nish/to-typescript.md`, `docs/RUN_UNDER_NODE.md`, `docs/security/runtime.md`, `docs/security/README.md` (its row), `docs/wp7-runtime.md`, `docs/wp56-flat-memory-generators.md`.

The builder-stack bracket is on every scope whose body makes builders, transitively, so a hot loop that calls a formatting helper takes it each pass. The depth read is an inline load and the release an inline compare that calls the runtime only above the depth (§5); S2 adds a `bench/instructions.json` row that reaches such a loop, so a bracket of two calls per pass fails `--instructions --check`.

The builder's C goes in `runtime/runtime-text.c`, and S2 raises `RUNTIME_TEXT_UNIT_BUDGET` with the measurement and its `docs/wp7-runtime.md` row. There is no new `runtime/runtime-builder.c`: a new unit would add rows to `AGENTS.md` and `.claude/architecture.md`, which no stage edits. `src/checker/members.ts` and `generics.ts` are being changed by WP60 as well, so edits there stay small.

### Decided — one spelling for appending a number

Decided by the owner on 2026-12-21 ([#1944](https://github.com/amritk/nish/issues/1944)), reopening Q4 of 2026-11-13: `builder()` ships only `append`. A template-literal argument (`` sb.append(`a${n}b`) ``) is lowered to appends of its parts with no intermediate string, which moves that item out of §9's Deferred list into S2. `appendInt`, `appendF64` and `appendChar` are dropped, and §4 and §10 of the note are edited to match. Under Node the template is an ordinary string, and the bytes are the same.

## WP56 S3 — files from a builder, writeFileSync of a builder and a write handle that flushes
Spec: [§4](../../docs/wp56-flat-memory-generators.md#4-the-api). Overloads, the write handle, capability rows, the guide's flush section and `flush.ts` in the bench. Every answer is a `Result` with a positive errno, as `fileOpen`, `fileClose` and the string `writeFileSync` answer in `runtime/nish.d.ts`; the note's first draft had `void` and a negative errno in an `i32`.
**Owns:** `runtime/runtime-os.c`, `runtime/nish.h`, `runtime/nish.d.ts` (`nish:fs`), `runtime/nish.mjs`, `runtime/node.mjs`, `runtime/wasm-memories.mjs`, `runtime/core/**`, `src/features/handles/handles.ts`, `src/checker/structs.ts`, `src/analysis/attributes.ts` (`noteHandleClose` only), `src/features/builder/**`, `src/capabilities/**`, `src/checker/builtins.ts`, `src/checker/nish-modules.ts`, `src/codegen/**`, `src/emit-ts/edits.ts`, `src/diagnostics/codes.ts` (new codes), `src/tools/c-import/c-import.ts`, `schemas/package.schema.json`, `tests/runtime-budgets.js`, `tests/cases/file_create*`, `tests/cases/reject_file_create*`, `tests/link/file_create*`, `tests/link/builder_file_*` (all new), `bench/wp56-generator/flush.ts` (new), `bench/wp56-generator/run.sh`, `docs/cookbook/mem-builder-flush.ts` (new), `docs/LANGUAGE.md` (the file builtins and handle class sections), `docs/guide/using-nish/generating-files.md` (the flush section), `docs/guide/language/modules.md`, `docs/guide/using-nish/standard-library.md`, `docs/security/runtime.md`, `docs/security/README.md` (its row), `docs/wp35-capabilities.md`, `docs/wp7-runtime.md`, `docs/wp56-flat-memory-generators.md`.

### Decided — the write handle's shape

Decided by the owner on 2026-12-21 ([#1945](https://github.com/amritk/nish/issues/1945)): `fileCreate` answers a handle class, not a bare `i32` descriptor, with `write(text: Builder)`, `writeBytes(bytes, start, end)` and a close that `using` calls. It holds the descriptor directly, so a write is one field load and the call, and a use after close or a leaked descriptor is refused at compile time with no runtime check. `fileClose` stays `fs.read` and the read side is not changed here.

Today a class is a [handle class](../../docs/LANGUAGE.md#a-handle-class-a-class-that-owns-a-cptr) when it has a `CPtr`, an opaque `declare class`, a `HostHandle` or another handle class as a field, and an `i32` descriptor is none of these. S3 therefore changes three places, for the class `fileCreate` answers and no other:

- `src/checker/structs.ts` decides what a handle class is: `declareHandle` marks it from its fields, `ownedFieldType` says which fields are owned, and `rejectEmptyHandle` unmarks one that owns nothing. WP60 is changing this file as well, so the edit stays small.
- `src/features/handles/handles.ts` stores an owned field's close as the signature of a declared function, which a builtin does not have. S3 gives the descriptor's close a form the emitter can call.
- `noteHandleClose` in `src/analysis/attributes.ts` records that close as a C callee, so it exercises `ffi`. The write handle's close must exercise the file capability instead.

It ships with a negative for a use after close, one for a handle never closed, and one showing that an ordinary class with an `i32` field and a dispose is still refused.

## WP56 S4 — the diagnostics name the builder, and the flat-memory gate runs in CI
Spec: [§8](../../docs/wp56-flat-memory-generators.md#8-the-proof). NL9002, NL9016 and NL9018 hints, `docs/AI.md`, and `gen_flat_memory` (G3).
**Owns:** `src/analysis/arena-report.ts`, `src/checker/checker.ts`, `src/diagnostics/codes.ts` (NL9002, NL9016, NL9018), `src/driver/compilation.ts`, `tests/cases/perf_arena_*`, `tests/cases/perf_str_concat_quiet*`, `tests/cases/reject_deny_retention_*`, `tests/wordings/nl2462*`, `tests/wordings/nl9016*`, `tests/wordings/nl9018*`, `tests/link/gen_flat_memory/**` (new), `tests/link/deny_retention_dependency/**`, `tests/link/nl9018_*/**`, `tests/nish/cli.ts`, `tests/perf-baseline.json`, `docs/AI.md`, `docs/LANGUAGE.md` (the NL9002, NL9016 and NL9018 text), `docs/guide/language/memory.md` (the same three), `docs/README.md` and `docs/MASTER_PLAN.md` (WP56's rows), `docs/wp56-flat-memory-generators.md`.

## WP56 S5 — an object graph made inside a using arena block belongs to the block
Spec: [§6](../../docs/wp56-flat-memory-generators.md#6-the-checker), decision D7. The deferred extension to parallel bodies and `scope()` tasks stays out and gets its own note.
WP6 S2 ([#1994](https://github.com/amritk/nish/issues/1994)) is deferred and also plans edits to `src/analysis/escape.ts` and `docs/LANGUAGE.md`; whichever lands second takes the other's change in.
**Owns:** `src/analysis/escape.ts`, `src/analysis/attributes.ts` (the escape and allocation facts), `src/diagnostics/codes.ts` (NL2424), `runtime/nish.d.ts` (the `arena` doc comment), `tests/cases/mem_using_arena_graph*` and `tests/cases/reject_using_arena_graph*` (new), `docs/LANGUAGE.md` (the `using` arena section and the NL2424 row), `docs/guide/language/memory.md` (the `using` arena section), `docs/guide/using-nish/generating-files.md` (shape 2), `docs/cookbook/mem-using-arena.ts`.
