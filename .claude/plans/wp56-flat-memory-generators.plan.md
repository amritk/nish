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
    verification: node tests/run.js region && node tests/run.js cookbook && npm run lint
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
    verification: node tests/run.js mem_builder && node tests/run.js wasi && node tests/run.js performance && node bench/run.mjs --instructions --check && node tests/nish-cmp.js && node scripts/gen-reference.mjs --check && node scripts/security-scope.mjs && npm run lint
    status: pending
    labels: [needs-decision]
    issue: 1944
    todos:
      - id: s2-runtime
        content: Add the builder runtime in runtime/ with its security record rows — see WP56 S2
        status: pending
      - id: s2-checker
        content: Add the makes-builders fact, the builder-stack brackets (an inline depth load and an inline compare before any release call, pinned by a bench/instructions.json row for a loop whose callee makes builders) and the refusals in src/ — see WP56 S2
        status: pending
      - id: s2-appends
        content: Ship the number and char appends as the S2 decision block records (one append with a lowered template, or Q4's appendInt, appendF64 and appendChar) — see WP56 S2 Decision needed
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
    goal: writeFileSync and appendFileSync take a builder and answer Result<void, i32>, and the write handle, in the shape S3's decision records, flushes within G2's bound.
    verification: node tests/run.js link && node tests/run.js capabilities && node scripts/gen-reference.mjs --check && npm run lint
    status: pending
    labels: [needs-decision]
    issue: 1945
    todos:
      - id: s3-api
        content: Add the writeFileSync and appendFileSync overloads answering Result<void, i32>, and the write handle in the shape the S3 decision block records, in std/ with capability rows — see WP56 S3 Decision needed
        status: pending
      - id: s3-tests
        content: Add tests/link for a short write and EINTR as WP44's tests do on the read side — see WP56 S3
        status: pending
      - id: s3-guide
        content: Add the guide's flush section and bench flush.ts — see WP56 S3
        status: pending
  - id: s4-diagnostics-gate
    title: WP56 S4 — the diagnostics name the builder, and the flat-memory gate runs in CI
    goal: NL9002, NL9016 and NL9018 hints name the builder, gen_flat_memory (G3) runs in CI, and G1 to G3 are green.
    verification: node tests/run.js wordings && node tests/run.js gen_flat_memory && npm run lint
    status: pending
    issue: 1947
    todos:
      - id: s4-hints
        content: Add builder hints to NL9002, NL9016 and NL9018 in src/ with wordings and goldens — see WP56 S4
        status: pending
      - id: s4-gate
        content: Add gen_flat_memory (G3) to the tests and CI, and update docs/AI.md — see WP56 S4
        status: pending
  - id: s5-arena-graphs
    title: WP56 S5 — an object graph made inside a using arena block belongs to the block
    goal: Constructors and methods that store into a graph made inside a using arena() block are admitted, with Arena.mark() unmoved over 2,000 iterations.
    verification: node tests/run.js mem_using_arena_graph && node tests/run.js reject_using_arena && node tests/nish-cmp.js && node tests/run.js wasi && node tests/run.js performance && npm run lint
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
Nothing has landed; the design is accepted and the note's open questions were decided on 2026-11-13 ([§10](../../docs/wp56-flat-memory-generators.md#10-decisions)). See the [design note](../../docs/wp56-flat-memory-generators.md). Each stage is one PR; S5 depends on nothing after S0 and can land before or after S2 to S4. The table of stages is [§9](../../docs/wp56-flat-memory-generators.md#9-stages). Review added two decisions, under S2 (number appends) and S3 (the write handle).

## WP56 S0 — the baseline, a 25 MB spec, a generator written two ways, peak memory at 1,000 to 8,000 files
Spec: [§8 The proof](../../docs/wp56-flat-memory-generators.md#8-the-proof). Add `bench/wp56-generator/` and record the table in `docs/BENCHMARKS.md`, naming the commit and only the fields that version prints.
Likely files: `bench/wp56-generator/`, `docs/BENCHMARKS.md`.

## WP56 S1 — the patterns with today's tools, a guide page and file I/O inside a region
Spec: [§7](../../docs/wp56-flat-memory-generators.md#7-the-patterns-the-guide-page). Tests for file I/O inside `enter` and `region_per_target`, the guide page over `parts` and `join`, two cookbook entries. The page's examples run under `nish:ok`.
Likely files: `tests/cases/`, `tests/link/`, `docs/guide/`, `docs/cookbook/`.

## WP56 S2 — builder() from nish:string
Spec: [§4](../../docs/wp56-flat-memory-generators.md#4-the-api), [§5](../../docs/wp56-flat-memory-generators.md#5-the-runtime), [§6](../../docs/wp56-flat-memory-generators.md#6-the-checker). The largest stage; if it grows past one PR, split runtime and checker from the docs. A new construct, so the construct checklist applies and the builder's runtime ships with its `docs/security/` rows. nish-cmp must report no difference, because no existing program makes a builder.
Likely files: `runtime/`, `src/analysis/escape.ts`, `std/`, `runtime/nish.d.ts`, `docs/LANGUAGE.md`.

The builder-stack bracket is on every scope whose body makes builders, transitively, so a hot loop that calls a formatting helper takes it each pass. The depth read is an inline load and the release an inline compare that calls the runtime only above the depth (§5); S2 adds a `bench/instructions.json` row that reaches such a loop, so a bracket of two calls per pass fails `--instructions --check`.

### Decision needed — one spelling for appending a number

The owner decided on 2026-11-13 (§10, Q4) that `appendInt` and `appendF64` ship in S2, beside `appendChar`. Each is a second spelling of `` sb.append(`${n}`) ``, which `append(text: string)` accepts anyway and which makes one arena temporary per call. `appendInt` takes an `i64`, so an `i32` counter needs `toI64(i)` (the seed refuses an `i32` argument for an `i64` parameter: "Argument 1 of `f`: expected i64, got i32"). Options:
1. **One spelling: `append` only, and S2 lowers a template argument (`` sb.append(`a${n}b`) ``) to appends of its parts with no intermediate string, moving that item out of §9's Deferred list; no `appendInt`, `appendF64` or `appendChar` (Recommended).** A model writes the template, and the template is then the fast form; there is no slower spelling left to pick.
2. Keep Q4: ship `appendInt`, `appendF64` and `appendChar`, and leave the template form making its temporary. The guide and `docs/AI.md` name the method as the form for a number.

If this is skipped, Q4 stands (option 2), because the owner has already answered it; todo `s2-appends` carries whichever option is taken.

## WP56 S3 — files from a builder, writeFileSync of a builder and a write handle that flushes
Spec: [§4](../../docs/wp56-flat-memory-generators.md#4-the-api). Overloads, the write handle, capability rows, the guide's flush section and `flush.ts` in the bench. Every answer is a `Result` with a positive errno, as `fileOpen`, `fileClose` and the string `writeFileSync` answer in `runtime/nish.d.ts`; the note's first draft had `void` and a negative errno in an `i32`.
Likely files: `std/`, `src/capabilities/capabilities.ts`, `tests/link/`.

### Decision needed — the write handle's shape

The note proposed `fileCreate`, `fileWrite` and `fileWriteBytes` over an `i32` descriptor closed by WP44's `fileClose`, mirroring the read side. The project rule for a new `std/` resource (`CLAUDE.md`, `.claude/architecture.md` → "A `std/` resource") is a handle class that owns its native handle and closes with `using`, and says a bare `close()` is not the standard for a new module. Options:
1. **A handle class from `fileCreate`, with `write(text: Builder)`, `writeBytes(bytes, start, end)` and a close that `using` calls, so a use after close and a leaked descriptor are refused at compile time with no runtime check (Recommended).** It holds the descriptor directly, as the rule's one-owner case does, so a write is one field load and the call.
2. A bare `i32` descriptor, as the note proposed, matching `fileOpen` and `fileClose`. A use after close answers `Err(9)` at run time, and a dropped descriptor leaks until exit.

If this is skipped, the stage takes option 1. Todo `s3-api` carries whichever option is taken; under option 1, `fileClose` stays `fs.read` and the read side is not changed here.

## WP56 S4 — the diagnostics name the builder, and the flat-memory gate runs in CI
Spec: [§8](../../docs/wp56-flat-memory-generators.md#8-the-proof). NL9002, NL9016 and NL9018 hints, `docs/AI.md`, and `gen_flat_memory` (G3).
Likely files: `src/`, `tests/wordings/`, `docs/AI.md`.

## WP56 S5 — an object graph made inside a using arena block belongs to the block
Spec: [§6](../../docs/wp56-flat-memory-generators.md#6-the-checker), decision D7. The deferred extension to parallel bodies and `scope()` tasks stays out and gets its own note.
Likely files: `src/analysis/escape.ts`, `docs/LANGUAGE.md`, `docs/guide/`.
