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
    verification: node tests/run.js wasm-host && node tests/run.js wasm-arena && node tests/run.js c-symbols && WASI_SYSROOT=/usr node tests/run.js wasi && node tests/run.js budget && node examples/break-web/build.mjs --check && node examples/gfx/demos/build.mjs --check && npm run lint
    status: pending
    issue: 1917
    todos:
      - id: s1-check-forge
        content: Check whether a forged trace descriptor reaches outside the arena before building, and record the answer — see WP59 S1 and §10 question 1
        status: pending
      - id: s1-rewrite
        content: Write runtime/wasm-memories.mjs, the post-link rewrite of §3.2 (the note's scripts/wasm-memories.mjs, moved under runtime/ so the npm package ships it), with a fixture test — see WP59 S1
        status: pending
      - id: s1-link
        content: Run the rewrite in the wasm-host link step behind NISH_WASM_MEMORIES=2, with wasm-opt --enable-multimemory after it — see WP59 S1
        status: pending
      - id: s1-runtime
        content: Add nish_page_copy_in, nish_page_copy_out, nish_page_fill, nish_page_grow and nish_memory_bytes in runtime/runtime-wasm.c, compiled with -mmultimemory — see WP59 S1
        status: pending
  - id: s2-crossings
    title: WP59 S2 — every crossing goes through the exchange area
    goal: With NISH_WASM_MEMORIES=2, array and string arguments and results, host-import strings and windows, panic text and the storage mirror cross through memory 1 and the page cannot read or write memory 0.
    verification: node tests/run.js wasm-host && node tests/run.js persist && node tests/run.js wasm-arena && node tests/run.js performance && WASI_SYSROOT=/usr node tests/run.js wasi && node examples/break-web/build.mjs --check && node examples/gfx/demos/build.mjs --check && npm run lint
    status: pending
    issue: 1934
    todos:
      - id: s2-loader
        content: Move the loader's array and string crossings onto the exchange area, with nish_exchange, nish_exchange_reset and nish_exchange_high exported from the link step — see WP59 S2
        status: pending
      - id: s2-imports
        content: Route host-import strings, buffer windows and panic text through the exchange area — see WP59 S2
        status: pending
      - id: s2-storage
        content: Add the module-storage mirror synced at the edges of a call, as the note decides, and the nish-cmp DECLARED entries for the programs whose IR moves — see WP59 S2
        status: pending
  - id: s3-default
    title: WP59 S3 — two memories the default for the wasm-host profile, the Safari fallback and the budget
    goal: Two memories are the default for --profile wasm-host, --memories 1 builds today's single-memory module for Safari, the exchange area has a fixed default with its own flag beside --memory, the forge test is rewritten and the perf and size budget holds.
    verification: node tests/run.js wasm-host && node tests/run.js persist && node tests/run.js wasm-arena && node tests/run.js gfx-demos && node tests/run.js performance && node scripts/gen-reference.mjs --check && node examples/break-web/build.mjs --check && node examples/gfx/demos/build.mjs --check && npm run lint
    status: pending
    issue: 1953
    todos:
      - id: s3-default-build
        content: Make two memories the default in the wasm-host link step and update the guide page — see WP59 S3
        status: pending
      - id: s3-fallback
        content: Add the --memories 1 flag that builds today's single-memory module for Safari, and the exchange-area flag beside --memory with its fixed default of about 1 MiB — see WP59 S3, Decisions
        status: pending
      - id: s3-forge
        content: Rewrite the forge test in tests/ for the two-memory layout, run the storage sweep (4 KiB to 4 MiB, and the 1,000-import case) that confirms or brings back the S-copy mirror, and record the perf and size budget — see WP59 S3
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
Only the design landed, as a docs-only proposal ([design note](../../docs/wp59-wasm-arena-memory.md)); no compiler code has changed. The four stages are the note's [§9](../../docs/wp59-wasm-arena-memory.md#9-stages). LLVM 18 loads and stores only memory 0, so the program's memory stays index 0 and hidden and the page's memory is added after `wasm-ld`.

The stages form one chain, merged in order: S2 consumes S1's runtime helpers, rewrite and flag; S3 flips the default over S1 and S2; S4's record cites S3's forge test. Each stage starts once the one before it has merged.

**Shared (append-only):** `tests/run.js` (new checks; a stage may also edit the existing checks that read `memory.buffer` — `memory.buffer.byteLength` moves to `nish_memory_bytes()`), `tests/nish-cmp.js` (`DECLARED` entries).

**Generated (regenerate with the repo's tooling, never by hand):** `tests/self/goldens/checked/**` (`node tests/self/goldens.js --update`), `demos/manifest.json` (`node examples/gfx/demos/build.mjs`), `docs/site/break/**` and `examples/break-web/help.ts` (`node examples/break-web/build.mjs`), `docs/reference/**` (`node scripts/gen-reference.mjs`), `docs/IR_COOKBOOK.md` (`NISH=build/nish bash docs/cookbook/regen.sh`), `tests/link/*/expected.panics` (`--update-link-goldens`).

Binaryen is optional: `scripts/build.sh` runs `wasm-opt` only when it is on `PATH`. A cloud container has none, so the with-binaryen half of each check (S1's `wasm-opt --enable-multimemory` step included) runs in CI.

The post-link rewrite lives at `runtime/wasm-memories.mjs`, not the note's `scripts/wasm-memories.mjs`: `package.json`'s `files` ships `runtime/` whole but only named scripts, and `package.json` is a CODEOWNERS path no stage owns.

## Decisions
Recorded by the owner on #1953 (2026-11-22), answering every question of [§8](../../docs/wp59-wasm-arena-memory.md#8-decisions-for-the-owner):
- **Safari fallback:** two memories are the default for `--profile wasm-host`; a `--memories 1` flag builds today's single-memory module for a page that must run in Safari.
- **Storage:** the S-copy mirror. Exported storage lives in memory 0 with a same-offset mirror in memory 1, copied at export entry and return and around host-import calls, as S1 and S2 build it. S3's measured sweep (4 KiB to 4 MiB, and the 1,000-import case) confirms it or brings it back.
- **Exchange-area size:** a fixed default (about 1 MiB) with its own flag beside `--memory`; the footprint is `--memory <MiB>` plus the exchange area.

## WP59 S1 — a second memory added after wasm-ld and exported as memory, behind a build flag
Spec: [§3](../../docs/wp59-wasm-arena-memory.md#3-the-decision-this-note-proposes). Adds `runtime/wasm-memories.mjs`, the link step behind `NISH_WASM_MEMORIES=2` (off by default, objects built with `-O` and linked with none), `nish_memory_bytes()` for tests that read `memory.buffer.byteLength`, and the copy, fill and grow functions over memory 1. Before building, check whether a forged trace descriptor reaches outside the arena ([§10](../../docs/wp59-wasm-arena-memory.md#10-open-questions), question 1), and record the answer in the note's §10.
A new script the link step runs is added to the inputs `examples/gfx/demos/build.mjs` and `examples/break-web/build.mjs` hash, so a change to it stales their manifests. A `.text` growth of `runtime/runtime-wasm.c` moves its ceiling in `tests/runtime-budgets.js` and its row in `docs/wp7-runtime.md`.
If `node scripts/security-scope.mjs` asks for the new file, S1 adds it to `docs/security/wasm-host.md`'s scope line and nothing else there. The checks S1 adds sit inside `tests/run.js`'s `wasm-host` section, so its filter runs them.
**Owns:** `runtime/wasm-memories.mjs`, `scripts/build.sh`, `runtime/runtime-wasm.c`, `src/c-symbols.ts`, `tests/wasm-memories/**`, `tests/runtime-budgets.js`, `docs/wp7-runtime.md`, `docs/wp59-wasm-arena-memory.md`, `docs/security/wasm-host.md`, `examples/gfx/demos/build.mjs`, `examples/break-web/build.mjs`

## WP59 S2 — every crossing goes through the exchange area
Spec: [§5](../../docs/wp59-wasm-arena-memory.md#5-how-values-cross-and-what-each-copy-costs). Array and string arguments and results, host-import strings and windows, panic text and the storage mirror (the S-copy mirror, under Decisions). The loader is generated by `src/interop-wasm.ts`; host-import string and window glue is `src/emit-strings.ts`; export and storage emission is in `src/emit-arrays.ts` and `src/emit-root.ts`; the page runtimes in `runtime/page*.mjs` read `memory.buffer` for rings and storage. Everything stays behind `NISH_WASM_MEMORIES=2`: a build without it is byte-for-byte unchanged.
The new exports join the list in `scripts/build.sh` (near line 1526). Every harness and page runtime that reads `memory.buffer` (`runtime/page*.mjs`, the page checks under `tests/`) moves to the exchange area under the flag.
**Owns:** `src/interop-wasm.ts`, `src/interop-dts.ts`, `src/emit-strings.ts`, `src/emit-arrays.ts`, `src/emit-root.ts`, `src/emit.ts`, `src/emit-ts-storage.ts`, `scripts/build.sh`, `runtime/wasm-memories.mjs`, `runtime/runtime-wasm.c`, `runtime/page*.mjs`, `std/host/ring.ts`, `tests/persist/**`, `tests/module-storage/**`, `tests/wasm-memories/**`, `tests/host-import/**`, `tests/host-socket/**`, `tests/game-page/**`, `tests/page-frame/**`, `tests/break-web/**`, `tests/panic/**`, `tests/gfx/**`, `tests/interop/**`, `examples/wasm-arena/**`, `tests/runtime-budgets.js`, `docs/wp7-runtime.md`, `docs/security/gfx.md`, `docs/wp59-wasm-arena-memory.md`

## WP59 S3 — two memories the default for the wasm-host profile, the Safari fallback and the budget
Spec: [§6](../../docs/wp59-wasm-arena-memory.md#6-engines-and-the-fallback) and [§8](../../docs/wp59-wasm-arena-memory.md#8-decisions-for-the-owner), as decided (Decisions, above). The flags are parsed in `scripts/build.sh` (`--profile` near line 255, `--memory` near 277, the wasm-host-only check near 370); the guide page is `docs/guide/using-nish/interop.md`, which `cli.md` and `browser-games.md` cite. The forge test is `tests/module-storage/persist/forge.ts` driven by `tests/persist/drive.mjs forge`. The sweep's table follows CLAUDE.md's measurement rules (5 or more interleaved rounds, each side's median and spread, the A-vs-A band, the CPU model).
Other pages that quote `--memory` (`gfx-games.md`, `standard-library.md`, and the doc comments in `std/host/game.ts` and `std/host/socket.wasm32.ts`, which feed `docs/reference/`) say what the footprint now is.
**Owns:** `scripts/build.sh`, `runtime/wasm-memories.mjs`, `runtime/runtime-wasm.c`, `runtime/page*.mjs`, `src/interop-wasm.ts`, `docs/guide/using-nish/interop.md`, `docs/guide/using-nish/cli.md`, `docs/guide/using-nish/browser-games.md`, `docs/guide/using-nish/gfx-games.md`, `docs/guide/using-nish/standard-library.md`, `std/host/game.ts`, `std/host/socket.wasm32.ts`, `tests/persist/**`, `tests/module-storage/**`, `tests/wasm-memories/**`, `tests/host-import/**`, `tests/host-socket/**`, `tests/game-page/**`, `tests/page-frame/**`, `tests/break-web/**`, `tests/panic/**`, `tests/gfx/**`, `tests/interop/**`, `examples/wasm-arena/**`, `examples/gfx/demos/build.mjs`, `examples/break-web/build.mjs`, `tests/runtime-budgets.js`, `docs/wp7-runtime.md`, `docs/wp50-wasm-host.md`, `docs/wp59-wasm-arena-memory.md`, `docs/BENCHMARKS.md`, `bench/wasm-memories/**`

## WP59 S4 — the security record, WH-10's "what stays" closed
Spec: [§9](../../docs/wp59-wasm-arena-memory.md#9-stages). Closes the "what stays" residue in `docs/security/wasm-host.md`, with the rewritten forge test as its before and after, and the §10 question 1 answer S1 recorded. A new finding id takes the next free `WH-` number on `main` when the PR opens.
**Owns:** `docs/security/wasm-host.md`, `docs/security/README.md`, `docs/wp59-wasm-arena-memory.md`
