---
name: WP59 — the wasm arena in a second, unexported memory
overview: A page that holds the module's one memory can still forge a pointer inside the arena. Four stages keep the program's memory unexported as memory 0 and export a second memory for the values that cross, then make it the default and close WH-10's "what stays".
spec: docs/wp59-wasm-arena-memory.md
priority: 60
issue: 1861
stages:
  - id: s1-second-memory
    title: WP59 S1 — a second memory added after wasm-ld and exported as memory, behind a build flag
    goal: With NISH_WASM_MEMORIES=2 a wasm-host build has memory 1 exported as memory and the runtime's copy, fill and grow over it, and nothing moves without the flag.
    verification: node tests/run.js wasm-host && node tests/run.js c-symbols && node tests/run.js wasi && npm run lint
    status: done
    issue: 1917
    todos:
      - id: s1-check-forge
        content: Check whether a forged trace descriptor reaches outside the arena before building, and record the answer — see WP59 S1 and §10 question 1
        status: done
      - id: s1-rewrite
        content: Write runtime/wasm-memories.mjs, the post-link rewrite of §3.2, with a fixture test — see WP59 S1
        status: done
      - id: s1-link
        content: Run the rewrite in the wasm-host link step behind NISH_WASM_MEMORIES=2, with wasm-opt --enable-multimemory after it — see WP59 S1
        status: done
      - id: s1-runtime
        content: Add nish_page_copy_in, nish_page_copy_out, nish_page_fill, nish_page_grow and nish_memory_bytes in runtime/runtime-wasm.c, compiled with -mmultimemory — see WP59 S1
        status: done
  - id: s2-crossings
    title: WP59 S2 — every crossing goes through the exchange area
    goal: Array and string arguments and results, host-import strings and windows, panic text and the storage mirror cross through memory 1 and the page cannot read or write memory 0.
    verification: node tests/run.js wasm-memories && npm run lint
    status: done
    issue: 1934
    todos:
      - id: s2-loader
        content: Move the loader's array and string crossings onto the exchange area — see WP59 S2
        status: done
      - id: s2-imports
        content: Route host-import strings, buffer windows and panic text through the exchange area — see WP59 S2
        status: done
      - id: s2-storage
        content: Add the module-storage mirror synced at the edges of a call, as the note decides — see WP59 S2
        status: done
  - id: s3-default
    title: WP59 S3 — two memories the default for the wasm-host profile, the Safari fallback and the budget
    goal: Two memories are the default for --profile wasm-host, --memories 1 builds today's single-memory module for Safari, the exchange area has a fixed default with its own flag beside --memory, the forge test is rewritten, the wasm-host and wasm-arena sections run under two memories, and the perf and size budget holds within an A-vs-A band.
    verification: node tests/run.js wasm-host && node tests/run.js wasm-arena && node tests/run.js wasm-memories && node tests/run.js persist && node tests/run.js wasm-size && node tests/run.js gfx-demos && node tests/run.js budget && node tests/run.js performance && WASI_SYSROOT=/usr node tests/run.js wasi && node scripts/gen-reference.mjs --check && node examples/break-web/build.mjs --check && node examples/gfx/demos/build.mjs --check && npm run lint
    status: in-progress
    issue: 1953
    todos:
      - id: s3-default-build
        content: Make two memories the default in the wasm-host link step and update the guide pages — see WP59 S3 (built on #3544)
        status: in-progress
      - id: s3-fallback
        content: Add the --memories 1 flag that builds today's single-memory module for Safari, and the exchange-area flag beside --memory with its fixed default of about 1 MiB — see WP59 S3, Decisions (built on #3544)
        status: in-progress
      - id: s3-forge
        content: Rewrite the forge test in tests/ for the two-memory layout, and run the wasm-host and wasm-arena sections under the two-memory default, recording the 4 KiB panic-text cut in the note as the one stated difference (#3548) — see WP59 S3
        status: in-progress
      - id: s3-budget
        content: Bring the graph drive to 1.00x within its A-vs-A band and the module growth to at most 2,200 bytes (+1 KiB for a module that no value crosses), pinned by a wasm-size check that fails above it, and rerun the storage sweep with an A-vs-A pair of its own, every table with 5 or more interleaved rounds and the CPU model — see WP59 S3, The budget
        status: pending
  - id: s4-security-record
    title: WP59 S4 — the security record, WH-10's "what stays" closed
    goal: docs/security/wasm-host.md records WH-10's remaining surface as closed with a before and after test.
    verification: node scripts/security-scope.mjs && node docs/check-links.mjs && npm run lint
    status: pending
    issue: 1964
    todos:
      - id: s4-record
        content: Close WH-10's what-stays in docs/security/wasm-host.md, rewrite its "Root storage" and "A window is lent whole memory" divergences, record the single-memory (--memories 1) residual, and update its row in docs/security/README.md — see WP59 S4
        status: pending
---

# WP59 — the wasm arena in a second, unexported memory

## Context
S1 (#3526) and S2 (#3542) landed behind `NISH_WASM_MEMORIES=2` ([design note](../../docs/wp59-wasm-arena-memory.md)); without the flag a `--profile wasm-host` module still has one exported memory. The four stages are the note's [§9](../../docs/wp59-wasm-arena-memory.md#9-stages). LLVM 18 loads and stores only memory 0, so the program's memory stays index 0 and hidden and the page's memory is added after `wasm-ld`.

S3 and S4 form one chain, merged in order: S4's record cites S3's forge test.

**Shared (append-only):** `tests/run.js` (new checks; S3 may also rewrite the existing checks that pin the single-memory default), `tests/nish-cmp.js` (`DECLARED` entries).

**Generated (regenerate with the repo's tooling, never by hand):** `tests/self/goldens/checked/**` (`node tests/self/goldens.js --update`), `demos/manifest.json` (`node examples/gfx/demos/build.mjs`), `docs/site/break/**` and `examples/break-web/help.ts` (`node examples/break-web/build.mjs`), `docs/reference/**` (`node scripts/gen-reference.mjs`), `docs/IR_COOKBOOK.md` (`NISH=build/nish bash docs/cookbook/regen.sh`), `tests/link/*/expected.panics` (`--update-link-goldens`).

## Decisions
Recorded by the owner on #1953:
- **Safari fallback** (2026-11-22): two memories are the default for `--profile wasm-host`; a `--memories 1` flag builds today's single-memory module for a page that must run in Safari.
- **Storage** (2026-11-22): the S-copy mirror, as S1 and S2 built it. S3's measured sweep confirms it.
- **Exchange-area size** (2026-11-22): a fixed default (about 1 MiB) with its own flag beside `--memory`; the footprint is `--memory <MiB>` plus the exchange area.
- **The budget holds** (2026-12-21): finish #3544, bring the storage sweep and the wasm growth inside the budget with an A-vs-A band, before merging.
- **The growth ceiling** (2026-12-22): a two-memory module may grow by up to 2.2 KiB. #3544 settles its conflict with `main`, gets its second review round, and merges with a test that fails above 2,200 bytes; S4 then starts. This replaces the +1 KiB figure of 2026-12-21. The other budget figures stand.
- **Two-memory test runs** (#3548, 2026-12-21): the `wasm-host` and `wasm-arena` sections run under two memories, now or in S3, and the 4 KiB panic-text cut is recorded in the note.

## WP59 S1 — a second memory added after wasm-ld and exported as memory, behind a build flag
Done: #3526.
Spec: [§3](../../docs/wp59-wasm-arena-memory.md#3-the-decision-this-note-proposes). Adds `runtime/wasm-memories.mjs`, the link step behind `NISH_WASM_MEMORIES=2` (off by default, objects built with `-O` and linked with none), `nish_memory_bytes()` for tests that read `memory.buffer.byteLength`, and the copy, fill and grow functions over memory 1. Before building, check whether a forged trace descriptor reaches outside the arena ([§10](../../docs/wp59-wasm-arena-memory.md#10-open-questions), question 1).
Likely files: `runtime/wasm-memories.mjs`, `runtime/runtime-wasm.c`, `src/capabilities/c-symbols.ts`, `tests/run.js`.

## WP59 S2 — every crossing goes through the exchange area
Done: #3542.
Spec: [§5](../../docs/wp59-wasm-arena-memory.md#5-how-values-cross-and-what-each-copy-costs). Array and string arguments and results, host-import strings and windows, panic text and the storage mirror. The storage design is an owner decision in [§8](../../docs/wp59-wasm-arena-memory.md#8-decisions-for-the-owner); implement the option it picks.
Likely files: `runtime/runtime-wasm.c`, `src/codegen/emit.ts`, `src/interop/wasm.ts`, `tests/wasm-memories/`.

## WP59 S3 — two memories the default for the wasm-host profile, the Safari fallback and the budget
Spec: [§6](../../docs/wp59-wasm-arena-memory.md#6-engines-and-the-fallback) and [§8](../../docs/wp59-wasm-arena-memory.md#8-decisions-for-the-owner), as decided (Decisions, above). Built on the open PR #3544 (branch `feature/wp59-wasm-arena-memory/s3-default`), which already flips the default, adds `--memories 1` and `--exchange <MiB>`, rewrites the forge test and measures the budget; this stage finishes it. Its round-1 review (four blocking findings at 293df6ef4: the emit-dts page module links two memories with wrong values, `--memories` is not passed by `pushRecipeFlags`, the one-memory persist drivers were dropped, the size ceilings were moved to the `--memories 1` build) is answered at e0581583c, which no round has seen yet; the head since is d1fb5d04, and round 2 reads it after the merge of `main`.

The tests: the flags are parsed in `scripts/build.sh` and `src/driver/options.ts`; the guide page is `docs/guide/using-nish/interop.md`, which `cli.md` and `browser-games.md` cite; other pages that quote `--memory` (`gfx-games.md`, `standard-library.md`, and the doc comments in `std/host/game.ts` and `std/host/socket.wasm32.ts`, which feed `docs/reference/`) say what the footprint now is. The forge test is `tests/module-storage/persist/forge.ts` driven by `tests/persist/drive.mjs forge`. With the default flipped, the `wasm-host` and `wasm-arena` sections of `tests/run.js` run under two memories (#3548's decision: `NISH_WASM_MEMORIES=2` reaches only wasm-host links, never `--profile wasm`), and the note records the 4 KiB panic-text cut as the one stated difference between one memory and two.

### The budget
The owner's decision on #1953 (2026-12-21): the stage merges only with the budget held, measured with an A-vs-A band. S3's first measurement (the note's §5.8) missed both figures, and they are recorded open there; this stage closes them or the stage escalates with the measurement:
- The graph drive (`node tests/persist/drive.mjs graph` on `tests/module-storage/persist/graph.ts`, 20,000 steps) runs at 1.00× within its A-vs-A band, `two` against `one`. The first run was 1.023× against a 0.987–1.017× band, a fixed cost per run (cachegrind: no rise per step).
- A two-memory module grows by at most 2,200 bytes over its `--memories 1` build (Decisions, 2026-12-22; #3544 measured +2,127 B on the wasm-arena client at d1fb5d04), and a module that no value crosses stays under +1 KiB. `WASM_TWO_MEMORY_OVERHEAD` in `tests/runtime-budgets.js` pins the new ceiling and the `wasm-size` section fails past it.
- The storage sweep (4 KiB to 4 MiB of exported storage, `touch` and the 1,000-import `chatter`) gets an A-vs-A pair of its own, so each cell is read against a band, and stays inside §5.7's estimate.
Each table follows CLAUDE.md's measurement rules: 5 or more interleaved rounds, each side's median and spread, the A-vs-A band, the CPU model, a commit `main` can reach, and `bench/wasm-memories/run.mjs --base <compiler>` so it can be rerun from `main`. Narrowing the sync with a new construct (§10, question 3) is not this stage.

`tests/run.js` is shared append-only, and this stage may also rewrite the existing checks that pin the single-memory default.
**Owns:** `scripts/build.sh`, `runtime/wasm-memories.mjs`, `runtime/runtime-wasm.c`, `runtime/page*.mjs`, `src/interop/wasm.ts`, `src/interop/dts.ts`, `src/codegen/emit.ts`, `src/codegen/arrays.ts`, `src/compile.ts`, `src/driver/options.ts`, `src/driver/compilation.ts`, `src/driver/cli-style.ts`, `src/capabilities/c-symbols.ts`, `std/host/game.ts`, `std/host/socket.wasm32.ts`, `docs/guide/using-nish/interop.md`, `docs/guide/using-nish/cli.md`, `docs/guide/using-nish/browser-games.md`, `docs/guide/using-nish/gfx-games.md`, `docs/guide/using-nish/standard-library.md`, `tests/persist/**`, `tests/module-storage/**`, `tests/wasm-memories/**`, `tests/host-import/**`, `tests/host-socket/**`, `tests/game-page/**`, `tests/page-frame/**`, `tests/break-web/**`, `tests/panic/**`, `tests/gfx/**`, `tests/interop/**`, `examples/wasm-arena/**`, `examples/gfx/demos/build.mjs`, `examples/break-web/build.mjs`, `tests/runtime-budgets.js`, `docs/wp7-runtime.md`, `docs/wp50-wasm-host.md`, `docs/wp59-wasm-arena-memory.md`, `docs/BENCHMARKS.md`, `bench/wasm-memories/**`

## WP59 S4 — the security record, WH-10's "what stays" closed
Spec: [§9](../../docs/wp59-wasm-arena-memory.md#9-stages). Closes the "what stays" residue in `docs/security/wasm-host.md`, with the rewritten forge test as its before and after, and the §10 question 1 answer S1 recorded. A new finding id takes the next free `WH-` number on `main` when the PR opens. Starts once S3 has merged.
**Owns:** `docs/security/wasm-host.md`, `docs/security/README.md`, `docs/wp59-wasm-arena-memory.md`
