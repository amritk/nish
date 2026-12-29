---
name: WP115 — phone games, and C libraries in web pages
priority: -70
overview: Fills what a phone game on nish/gfx still lacks. A web page can link a C library, so a game can use an existing physics engine directly. A touch says when it really happened. A game can keep the screen on, lock landscape, stay clear of the notch, vibrate, share a score, and install to the home screen. Ends with two test pages, one running Box3D and one running Jolt.
issue: 4210
stages:
  - id: phone-s1-link
    title: WP115 S1 — C sources in a page link
    goal: scripts/build.sh links C sources and wasm libraries into a page, with a C heap and a C library, and refuses by name anything a page cannot give them.
    verification: WASI_SYSROOT=/usr node tests/run.js page-c && node tests/run.js package-link && node tests/run.js budget && node tests/run.js wasm && node tests/run.js ci-scope && node scripts/security-scope.mjs && node examples/gfx/demos/build.mjs --check && node examples/break-web/build.mjs --check && node docs/check-links.mjs && npm run check && npm run lint && npm run lint:dead
    issue: 4211
    todos:
      - id: phone-s1-flags
        content: Take --link-file and --c-heap in scripts/build.sh for the wasm and wasm-host profiles and compile each source with the WASI sysroot's headers; done when a hand-written .ll calling two C files runs in Node under both profiles and exports only what the .ll defines — see WP115 S1
        status: pending
      - id: phone-s1-libc
        content: Add runtime/page-libc.c with the C heap and the stand-ins for the console and the clock, and runtime/page-libc/ with one-thread pthread.h and semaphore.h; done when a C program that allocates, frees and prints in a loop holds its memory flat and links with no wasi import left — see WP115 S1
        status: pending
      - id: phone-s1-refuse
        content: Read the link map in scripts/build.sh and refuse a reachable file, socket or process call by its name; done when a case for each row of the refusal table exits 2 with its message — see WP115 S1
        status: pending
      - id: phone-s1-ctors
        content: Export _initialize from a page whose libraries have constructors; done when a C++ archive whose constructor counts itself reads 1 after ten calls and the same case reads more with the guard reverted — see WP115 S1
        status: pending
      - id: phone-s1-record
        content: Record the page link in docs/security/package-link.md, its size row in docs/wp7-runtime.md and tests/runtime-budgets.js, and the sysroot step in docs/INSTALL.md; done when security-scope and budget pass — see WP115 S1
        status: pending
  - id: phone-s2-compiler
    title: WP115 S2 — Nish calls C from a page
    goal: A page module declares C functions and structs as a native program does, and its build is told what to link by the compiler.
    verification: WASI_SYSROOT=/usr node tests/run.js page-c && node tests/run.js ffi && node tests/run.js package-link && node tests/run.js pkg_link && node tests/run.js diagnostics && node tests/run.js selfhost && WASI_SYSROOT=/usr node tests/run.js wasi && NISH=build/nish bash docs/cookbook/regen.sh --check && node scripts/gen-reference.mjs --check && node scripts/gen-diagnostic-codes.mjs --check && node tests/run.js page-sizes && node examples/gfx/demos/build.mjs --check && node examples/break-web/build.mjs --check && node tests/nish-cmp.js --no-sidecars && node docs/check-links.mjs && npm run check && npm run lint && npm run lint:dead
    issue: 4212
    todos:
      - id: phone-s2-accept
        content: Take a C declare function and declare class in a page module in src/checker/declarations.ts and src/checker/structs.ts; done when the cases that expected NL2666 and NL2757 compile and run in Node, and a page module still refuses a C global with NL2920 — see WP115 S2
        status: pending
      - id: phone-s2-emit
        content: Add --emit-link <file> to src/compile.ts and write the granted nish.link entries there, one argument a line; done when a page program with a granted dependency links through the file and an ungranted one is refused with NL3061 as natively — see WP115 S2
        status: pending
      - id: phone-s2-keys
        content: Refuse the nish.link keys a page cannot use with NL3060 and accept wasm objects in src/driver/link-inputs.ts; done when every key has a case that is either linked or refused — see WP115 S2
        status: pending
      - id: phone-s2-hosts
        content: Call _initialize once in the generated loader and in runtime/page-gfx.mjs, and pass the link file in runtime/vite.mjs; done when the S1 constructor case reads 1 under each — see WP115 S2
        status: pending
      - id: phone-s2-inline
        content: Take --cpu simd128 for a wasm32 target in src/compile.ts and write it on every function; done when a one-line C function is inlined into its Nish caller in an --opt speed --cpu simd128 page, and is not with the change reverted — see WP115 S2
        status: pending
      - id: phone-s2-guide
        content: Write docs/guide/using-nish/c-in-a-page.md and correct every page that says a page cannot call C; done when no page under docs/ still says so and the guide's program is one the suite builds — see WP115 S2
        status: pending
  - id: phone-s3-touch
    title: WP115 S3 — when a touch really happened
    goal: A game reads the moment a finger landed or lifted to about a millisecond, and never misses a tap shorter than a step.
    verification: node tests/run.js "gfx checks" && node tests/run.js ui_app_events && node tests/run.js selfhost && WASI_SYSROOT=/usr node tests/run.js wasi && node tests/run.js c-symbols && node tests/run.js page-sizes && node tests/run.js instruction-coverage && node scripts/security-scope.mjs && node scripts/gen-reference.mjs --check && node examples/gfx/demos/build.mjs --check && node examples/break-web/build.mjs --check && node tests/nish-cmp.js --no-sidecars && node docs/check-links.mjs && npm run check && npm run lint && npm run lint:dead
    issue: 4213
    todos:
      - id: phone-s3-record
        content: Add the time word to each GFX_INPUT record in std/gfx/input.ts, runtime/page-gfx.mjs, runtime/page-gfx-input.mjs and runtime/gfx/nish-gfx.c; done when every reader of the old width is moved and the input checks pass on both halves — see WP115 S3
        status: pending
      - id: phone-s3-clock
        content: Give each step its moment on the app's clock in std/gfx/clock.ts, std/gfx.ts and std/gfx.wasm32.ts; done when three steps of one slow frame read three moments one interval apart — see WP115 S3
        status: pending
      - id: phone-s3-touch-fields
        content: Add pressed, released, downAt and changedAt to GfxTouch; done when a tap that lands and lifts inside one step is seen by exactly one step, and the check fails with the change reverted — see WP115 S3
        status: pending
      - id: phone-s3-guide
        content: Show timing a swing in docs/guide/using-nish/gfx-games.md and update the input section of docs/security/gfx.md; done when the guide's program is one a check builds — see WP115 S3
        status: pending
  - id: phone-s4-screen
    title: WP115 S4 — the screen stays on, turns and clears the notch
    goal: A game asks for a screen that stays on and for landscape, and knows how much of each edge the phone covers.
    verification: node tests/run.js "gfx checks" && node tests/run.js selfhost && WASI_SYSROOT=/usr node tests/run.js wasi && node tests/run.js c-symbols && node tests/run.js page-sizes && node scripts/security-scope.mjs && node scripts/gen-reference.mjs --check && node examples/gfx/demos/build.mjs --check && node examples/break-web/build.mjs --check && node tests/nish-cmp.js --no-sidecars && node docs/check-links.mjs && npm run check && npm run lint && npm run lint:dead
    issue: 4214
    todos:
      - id: phone-s4-awake
        content: Add app.keepAwake and app.landscape to std/gfx.ts and act on them in runtime/page-gfx-screen.mjs; done when a check with a stand-in navigator sees the lock taken, retaken after the page is hidden and given back on close — see WP115 S4
        status: pending
      - id: phone-s4-edges
        content: Give safeLeft, safeTop, safeRight and safeBottom on GfxInput from env(safe-area-inset-*); done when a page check with set insets reads them in canvas pixels at two pixel ratios — see WP115 S4
        status: pending
      - id: phone-s4-native
        content: Answer the same settings natively in runtime/gfx/nish-gfx.c; done when the same program builds and runs natively with the insets SDL gives — see WP115 S4
        status: pending
      - id: phone-s4-guide
        content: Write the phone section of docs/guide/using-nish/gfx-games.md with what an iPhone does not do; done when each limit it states has a source or a check — see WP115 S4
        status: pending
  - id: phone-s5-device
    title: WP115 S5 — nish/host/device, vibrate and share
    goal: A game vibrates the phone and opens its share sheet, and is told when it cannot.
    verification: node tests/run.js host-device && node tests/run.js std_host_device && node tests/run.js host-fetch && node tests/run.js std-panics && node tests/run.js selfhost && WASI_SYSROOT=/usr node tests/run.js wasi && node tests/run.js ci-scope && node tests/run.js page-sizes && node tests/run.js instruction-coverage && node scripts/security-scope.mjs && node scripts/gen-reference.mjs --check && node examples/gfx/demos/build.mjs --check && node examples/break-web/build.mjs --check && node tests/nish-cmp.js --no-sidecars && node docs/check-links.mjs && npm run check && npm run lint && npm run lint:dead
    issue: 4215
    todos:
      - id: phone-s5-module
        content: Add std/host/device.ts and std/host/device.wasm32.ts with deviceVibrate, deviceShare and deviceShareState; done when tests/link/std_host_device prints the unsupported answers natively and the wasm32 twin type-checks beside it — see WP115 S5
        status: pending
      - id: phone-s5-page
        content: Add runtime/page-device.mjs and its entry in PARTS; done when tests/host-device/check.mjs sees each call reach a stand-in navigator, held to its limits — see WP115 S5
        status: pending
      - id: phone-s5-tap
        content: Keep a share the browser refused for want of a tap and try it again inside the next one; done when a check whose navigator.share refuses outside a tap still opens it once — see WP115 S5
        status: pending
      - id: phone-s5-record
        content: Write docs/security/host-device.md and the section of docs/guide/using-nish/browser-games.md; done when security-scope names every new file — see WP115 S5
        status: pending
  - id: phone-s6-install
    title: WP115 S6 — a starter that installs and plays offline
    goal: The starter game built from examples/game-starter can be added to a home screen and opens with no network.
    verification: node tests/run.js game-page && node tests/run.js game-install && node tests/run.js ci-scope && node docs/check-links.mjs && npm run check && npm run lint && npm run lint:dead
    issue: 4216
    todos:
      - id: phone-s6-page
        content: Add the viewport, the web manifest and the icons to examples/game-starter; done when Chromium reports the page installable with no error — see WP115 S6
        status: pending
      - id: phone-s6-offline
        content: Write a service worker from examples/game-starter/build.mjs that keeps the built files by their hash; done when Chromium loads the game with the server stopped, and a second build replaces the first after one reload — see WP115 S6
        status: pending
      - id: phone-s6-link
        content: Pass the link file from S2 in examples/game-starter/build.mjs; done when a copy of the starter with one C file in nish.link builds and runs — see WP115 S6
        status: pending
      - id: phone-s6-guide
        content: Show installing in docs/guide/using-nish/browser-games.md for Android and iPhone; done when the page names what each needs — see WP115 S6
        status: pending
  - id: phone-s7-box3d
    title: WP115 S7 — a page that runs Box3D
    goal: Box3D, fetched at a pinned commit, runs in a page through the types nish c-import writes, with no C written for it.
    verification: WASI_SYSROOT=/usr node tests/run.js page-box3d && node tests/run.js ci-scope && node docs/check-links.mjs && npm run check && npm run lint && npm run lint:dead
    issue: 4217
    todos:
      - id: phone-s7-fetch
        content: Fetch Box3D at its pin with a sha256 check in examples/box3d-page/fetch.sh; done when a changed byte is refused — see WP115 S7
        status: pending
      - id: phone-s7-page
        content: Write examples/box3d-page with the bindings generated at build time; done when sixteen boxes stacked in Node settle to the same positions as the native build — see WP115 S7
        status: pending
      - id: phone-s7-numbers
        content: Record step time and page size in examples/box3d-page/README.md; done when both are measured as evidence.md asks, with the machine and the noise band — see WP115 S7
        status: pending
  - id: phone-s8-jolt
    title: WP115 S8 — a page that runs Jolt
    goal: Jolt, a C++ engine, runs in a page through its C interface, built by the example into a library the page links.
    verification: WASI_SYSROOT=/usr node tests/run.js page-jolt && node tests/run.js ci-scope && node docs/check-links.mjs && npm run check && npm run lint && npm run lint:dead
    issue: 4218
    todos:
      - id: phone-s8-library
        content: Fetch Jolt and joltc at their pins and build them into one wasm library in examples/jolt-page; done when the library links into a page with no import left but Nish's own — see WP115 S8
        status: pending
      - id: phone-s8-page
        content: Drop a ball and sixteen boxes through the generated bindings; done when two runs in Node print the same positions and the ball comes to rest — see WP115 S8
        status: pending
      - id: phone-s8-numbers
        content: Record step time and page size in examples/jolt-page/README.md, beside how to add a C++ library to a page; done when both are measured as evidence.md asks — see WP115 S8
        status: pending
---

## Context

The owner wants to build a mobile baseball home run derby, and asked for the tickets that game needs and no plan covers. The game gets a repository and a plan of its own. This plan holds only what is missing here.

| The game needs | Today | After |
| --- | --- | --- |
| Real 3D physics | A native program can call Box3D or Jolt. A page cannot call C at all (NL2666, NL2757), and [build.sh](../../scripts/build.sh) refuses every `--link-*` flag for a page | S1 and S2: a page links C as a native program does |
| Swing timing | A touch record carries no time, so a game knows the step it was read in, 16 ms wide | S3: the moment it landed, to about a millisecond |
| Quick taps | A tap that lands and lifts inside one step is lost | S3: seen once |
| A screen that behaves | It dims after a while, turns with the phone, and buttons can sit under the notch | S4 |
| Vibrate and share | Nothing | S5 |
| Install and play offline | Nothing: [the starter's page](../../examples/game-starter/index.html) has no viewport and no manifest | S6 |

What other plans already bring: bloom, shapes and smooth images (WP113), big scenes, skeletons and saves (WP114), sound (WP112), and buttons and text (WP92).

**What was measured on 2026-12-26**, with clang 18, the 0.76.0 seed and Node 22, before this plan was written. The page figures are a stand-in for a page, not a phone.

| | Box3D `804557e` | Jolt v5.7.0 through joltc |
| --- | --- | --- |
| Native: one call from Nish against one from C | 0.444 ns and 0.448 ns | not measured |
| Page: one call from Nish against one from C | 1.02 ns and 1.04 ns | not measured |
| Page: a step with 16 boxes | 0.027 ms | 0.013 to 0.022 ms |
| Page: a step with 512 boxes | 0.32 ms | 1.9 to 2.0 ms, with no SIMD |
| Size, gzipped | 206 KB | 455 KB |

The two columns ran different scenes and build flags, so they do not rank the engines.

## Approach

```mermaid
flowchart LR
  S1[S1 C in a page link] --> S2[S2 Nish calls C from a page] --> S8[S8 Jolt page]
  S2 --> S7[S7 Box3D page]
  B["#2796 structs by value"] --> S7
  S3[S3 touch times] --> S4[S4 screen]
  S5[S5 vibrate and share] --> S6[S6 installable starter]
  S2 --> S6
```

S1, S3 and S5 can start at once. Nothing waits for another plan except S7, which waits for WP99 S5 (#2796), and that waits for #4012.

This plan edits files that open stages of others also own. WP113 S6 to S8, WP114 S1 to S4 and WP112 edit `runtime/page-gfx.mjs`, `std/gfx.ts` and `runtime/gfx/**`, as S3 and S4 here do. WP114 S5 (#4151) adds a host module as S5 here does, to the same lists. WP99 S5 (#2796) and S12 (#2803) edit the checker and `src/compile.ts` as S2 here does, and the other open WP99 stages edit `src/driver/**` and `scripts/build.sh` as S1 and S2 do. WP97 S9, S10, S13 and S14 own `runtime/vite.mjs`, which S2 changes, and WP92 S14 owns `std/ui/app.ts`, which S3 changes. Whichever lands second merges `main` and keeps both.

1. **The compiler decides what links, build.sh links it.** A page is built in two steps today: `nish` writes `.ll` files, and `build.sh` links them. Which package may link what is decided in the compiler, so the compiler writes its answer to a file and `build.sh` reads that. There is no second reader of `nish.link`.
2. **Refuse what is reached, not what is present.** A big library holds file and thread code a game never calls. After dead code is dropped, Box3D reached no file, socket or process call. So the refusal reads the finished link, and names the function.
3. **The C library is WASI's,** from the sysroot `--profile wasi` already looks for. It is not in the npm package, so a game that links C installs it, as for a WASI build. A game that links no C needs nothing new.
4. **The C heap is one fixed block, set aside in the page's memory before Nish's own.** The arena in [runtime-wasm.c](../../runtime/runtime-wasm.c) takes everything above `__heap_base`. A C heap that grew there would overwrite it, and one below it needs no change to the arena.
5. **An engine is not wrapped.** The game calls it with the types `nish c-import` writes. Nothing here is a physics library.

### Rules for every stage

- A new test section takes four entries: its key in `tests/suite/sections.js`, its import and call in `tests/run.js`, its row in `tests/section-reads.json` and its costs. Without the key, `scripts/ci-scope.mjs` drops the section's name and selects nothing.
- A page that uses none of this is the same size and costs the same as before. The page-size rows and the `demos/` manifest show it.
- Nothing in `nish/gfx` or `nish/host` allocates after setup. Every `std/` module builds under `--deny-panics`. A bad argument answers false or 0 and never ends the program.
- Page code checks again everything it reads from the module, as [docs/security/gfx.md](../../docs/security/gfx.md) records for each area.
- A new storage name is checked against [section 4](../../docs/wp111-realtime-3d-pages.md#4-the-storage-keys) and gets a row there.
- A page-size ceiling a stage moves becomes the new size and 3%, with both sizes in the PR.
- A stage that changes `runtime/gfx/nish-gfx.c` states its `.text` before and after.

**Shared (append-only):** `src/checker/std-modules.ts`, `std/README.md`, `scalar.config.json`, `docs/security/README.md`, `docs/wp48-layout-survey.txt`, `scripts/page-sizes.mjs` (one ceiling a line), `docs/wp111-realtime-3d-pages.md` (section 4: a row a new name, and S3's correction), `tests/nish-cmp/**` (one new file a change), `tests/section-reads.json`, `scripts/section-reads.mjs` (a new section's row), `tests/runner-costs.json`, `tests/shard-costs.json`, `bench/instructions-exempt.txt`, `tests/suite/bench.js` (`EXEMPT_LINES`), `tests/suite/wasm.js` (a new section, a new name in a list, or S6's `GAME_PAGE_CHECKS` count), `tests/suite/sections.js` (a new section's key), `tests/run.js` (a new section's import and call), `tests/suite/ci.js` (a new name in a list), `docs/guide/using-nish/standard-library.md`, `docs/guide/index.md`, `scripts/old-idioms.txt`, `tests/std-panics.json`, `runtime/page-gfx.d.ts`, `runtime/page-gfx.mjs` (S2's one line after the module is instantiated), `scripts/ci-scope.mjs` and `scripts/security-scope.mjs` (only the lines a stage has pre-approved). A count that follows a list is worked out again after a conflict and never picked from one side.

**Generated, never edited by hand, rebuilt by any stage:** `tests/self/goldens/checked/**`, `docs/reference/**`, `docs/site/break/**`, `examples/break-web/help.ts`, `demos/**`.

## WP115 S1 — C sources in a page link

**Owns:** `scripts/build.sh`, `runtime/page-libc.c` (new), `runtime/page-libc/**` (new), `tests/page-c/**` (new), `tests/suite/cli.js`, `tests/runtime-budgets.js`, `docs/wp7-runtime.md`, `docs/security/package-link.md`, `docs/security/runtime.md`, `docs/INSTALL.md`, `tests/suite/release.js`

**Pre-approved:** `scripts/ci-scope.mjs` — one row for `runtime/page-libc.c` and `runtime/page-libc/*`, naming the section `pageC`. Any other change to it is asked about.

Needs nothing. The compiler still refuses C in a page until S2, so every case here is a hand-written `.ll` in `tests/page-c/`, run by a new section `page-c` in Node.

```bash
bash scripts/build.sh main.ll runtime/runtime-wasm.c -o game.wasm \
  --profile wasm-host --link-file game.link --c-heap 16
```

```text
--link-source
/abs/engine/src/world.c
--link-include
/abs/engine/include
--link-define
NDEBUG
```

- **`--link-file <file>`** holds the `--link-*` arguments a native link would be given, one argument a line, in the same order and with the same checks. An empty file is no C at all. It is taken with every profile, so there is one spelling. A page also takes the flags themselves.
- **What a page takes:** `--link-source`, `--link-include`, `--link-define`, `--link-depends`, `--link-prebuilt` (a wasm `.a` or `.o`), and `--link-lib` for `m`, `c` and `pthread`, which add nothing. Any other `--link-lib`, and `--link-dir`, `--link-framework` and `--link-rpath`, exit 2 and say to name the library's sources instead. Today every one of these is refused at build.sh:1432.
- **How C is compiled:** `--target=wasm32-wasi --sysroot=<sysroot>`, the page's optimization, `-ffp-contract=off -mbulk-memory`, `-msimd128` under `--cpu simd128`, and `-isystem runtime/page-libc`.
- **How it is linked,** only when the link has C in it: `runtime/page-libc.c` first, then `libc.a` and compiler-rt's builtins, found and refused exactly as `--profile wasi` does at build.sh:2144. The stack becomes 1 MiB with `--stack-first`, so an overflow traps and does not write over data. A page with no C keeps its 64 KiB and its bytes.
- **Exports.** The `wasm` profile exports everything today. With C in the link it exports what the `.ll` files define, as `wasm-host` does, or no C could be dropped as unused.
- **A page with threads refuses C,** exit 2. So does `--c-heap` without C.

**The C heap.** `page-libc.c` holds a static block of `--c-heap` MiB, 1 to 1024, 16 when not given, and `malloc`, `calloc`, `realloc`, `free`, `aligned_alloc`, `posix_memalign`, `malloc_usable_size`, `__libc_malloc`, `__libc_calloc` and `__libc_free` over it. All ten are needed: Jolt's link pulled in WASI's own allocator through `posix_memalign` and `__libc_malloc`, which would grow into the arena. Freed blocks are joined with their neighbours and used again. `malloc` answers null when the block is spent. A program with a `--memory` too small for the block gets the linker's refusal with a line that names `--c-heap`.

**The stand-ins.** The C library reaches the system through `wasi_snapshot_preview1` calls. `page-libc.c` answers the harmless ones itself, so none is left to import:

| Call | Answer |
| --- | --- |
| `fd_write`, `fd_seek`, `fd_close`, `fd_fdstat_get` on 1 and 2 | taken and dropped, as `console.log` is in a page (`nish_write` in runtime-wasm.c) |
| `clock_time_get`, `random_get` | not supported, the C library's own error |
| `environ_sizes_get`, `environ_get` | an empty environment |
| `proc_exit` | a trap |
| `sched_yield` | 0 |
| `pthread_create` | `EAGAIN` |
| `pthread_mutex_*`, `sem_*` and the rest of the two headers | right for one thread |

**The refusal.** `build.sh` links with `-Map`, and a `__wasi_` function that is live and not in the table above is refused, exit 2. This was tried on 2026-12-26: a program that calls `fopen` shows `__wasi_path_open` in its map, and one that only prints does not.

| Reached | Message says |
| --- | --- |
| `path_*`, `fd_read` and other file calls | the C opens or reads a file, which a page has none of |
| `sock_*` | the C uses the network; use `nish/host/fetch` or `nish/host/socket` |
| any other | the call's name |
| an undefined function | its name, and that its source belongs in `nish.link` `sources` |

`setjmp` is an undefined function here and gets that last row.

**Constructors.** A C++ library may have code that runs before `main`. Tried on 2026-12-26: with nothing calling it, wasm-ld wraps every export so that it runs again on every call. `page-libc.c` therefore exports `_initialize`, the WASI name for this, which runs it once however often it is called, and is linked so whenever the link has a `--link-prebuilt`. S2 makes the loaders call it.

`page-libc.c` compiles to nothing natively (its body is under `__wasm32__`), because [codeql.yml](../../.github/workflows/codeql.yml) builds each `runtime/*.c` for the host. That file does not change.

**The record.** PL-12 in [package-link.md](../../docs/security/package-link.md) says a wasm link refuses every key. It becomes: a page takes sources and prebuilt wasm the root granted, and C there has the page's power and no more, since it imports nothing. The `__wasi_` check fails closed: a name it does not know is a refusal. State that C shares one memory with Nish, so a C bug can write over Nish's data, as natively.

## WP115 S2 — Nish calls C from a page

**Owns:** `scripts/build.sh`, `runtime/page-libc.c`, `runtime/page-libc/**`, `tests/nish/cli.ts`, `src/compile.ts`, `src/checker/declarations.ts`, `src/checker/structs.ts`, `src/checker/visibility.ts`, `src/checker/context.ts`, `src/diagnostics/**`, `src/driver/**`, `src/codegen/**`, `src/analysis/attributes.ts`, `src/interop/**`, `runtime/vite.mjs`, `runtime/vite.d.ts`, `runtime/nish.d.ts`, `tests/page-c/**`, `tests/ffi-*.js`, `tests/wordings/nl2666_*`, `tests/wordings/nl2757_*`, `tests/cases/ffi_buffer_export_written.*`, `tests/link/pkg_link*/**`, `tests/link/ffi_*/**`, `tests/suite/{cli,link}.js`, `docs/LANGUAGE.md`, `docs/AI.md`, `docs/wp27-ffi.md`, `docs/security/{package-link,c-import,wasm-host,runtime}.md`, `docs/guide/using-nish/{interop,c-import,cli,cross-compiling,c-in-a-page}.md` (the last new)

Starts after S1.

```bash
nish game.ts --target wasm32 --emit-dts out/game.d.ts --emit-link out/game.link -o ll/
bash scripts/build.sh ll/*.ll runtime/runtime-wasm.c -o game.wasm --profile wasm-host --link-file out/game.link
```

- **Accepted.** A C `declare function` and a `declare class` with a C layout, in a page module, with the parameter types a native program has. NL2666 and NL2757 have no other use and are retired as [testing.md](../testing.md) asks. A function from a `nish.host` module stays an import of the page, and every other one is C, as today.
- **Still refused:** a C global (NL2920) and `cErrno`. A C function that gives the value does both.
- **`--emit-link <file>`** is taken with `-o` and no `--link`, and always writes the file, empty when there is nothing. A page compile with a non-empty link set and no `--emit-link` is an error that names the flag: today it drops `nish.link` without a word. Dependencies need the root's grant as natively (NL3061).
- **Keys on a page.** `sources`, `includeDirs`, `defines`, `objects` and `staticLibraries` work, and `libraries` may name `m`, `c` and `pthread`. `libraryDirs`, `pkgConfig`, `frameworks`, `rpath` and any other library are NL3060, which says to name the sources. `isObjectFile` in [link-inputs.ts](../../src/driver/link-inputs.ts) takes the wasm magic for a page and refuses it natively. A `--profile wasi` link refuses every key, as today.
- **Bindings.** `nish c-import --target wasm32-wasi -I <sysroot headers>` writes them. A module written for a 64-bit host is refused on wasm32 already, with a message that says to regenerate. The guide shows keeping one file for each target.
- **`_initialize`.** The generated loader calls it right after it instantiates, only when the link set was not empty, and `runtime/page-gfx.mjs` calls it when the module exports it. `page-game.mjs` goes through the generated loader and needs nothing.
- **`runtime/vite.mjs`** passes `--emit-link` and `--link-file`, and rebuilds when a named C source changes. Its `cHeap` option is `--c-heap`.
- **`nish --cpu simd128`** is taken for a wasm32 target and writes `"target-features"="+simd128"` on each function. Without it LLVM will not inline C built for SIMD into Nish. Measured: a one-line call went from 1.69 ns to 0.134 ns. Without the flag no `.ll` changes.
- **Pointers.** Nish's data and C's are in the page's first memory, so an array or a struct goes to C as a pointer to it and is not copied. A case reads and writes a Nish `Float32Array` in C under one memory and under two.

`src/` is built by the last release, so nothing here is used in `src/` itself.

**If retiring the two codes is refused by a check that keeps codes stable:** keep both rows, marked as no longer given, as the check's own message says.

## WP115 S3 — when a touch really happened

**Owns:** `std/gfx/input.ts`, `std/gfx/touch.ts`, `std/gfx/clock.ts`, `std/gfx.ts`, `std/gfx.wasm32.ts`, `std/gpu/sys.ts`, `std/ui/app.ts`, `runtime/page-gfx.mjs`, `runtime/page-gfx-input.*`, `runtime/gfx/**`, `tests/gfx/triangle.c`, `tests/gfx/input-page.mjs`, `tests/gfx/input-look.mjs`, `tests/gfx/input-files.mjs`, `tests/gfx/input-native.ts`, `tests/gfx/bounds.ts`, `tests/gfx/fake-page.mjs`, `tests/gfx/checks/{input,ui,audio,game}.js`, `tests/gfx/checks/touch-time.js` (new), `tests/gfx/touch-time*` (new), `tests/cases/ui_app_events/**`, `tests/nish-cmp.js`, `tests/suite/gfx.js`, `docs/security/gfx.md`, `docs/wp89-gfx.md`, `docs/guide/using-nish/gfx-games.md`, `examples/game-starter/native.ts`

Needs nothing.

```ts
app.step = (input: GfxInput): void => {
  const touch: GfxTouch = input.touches[0]
  if (touch.pressed) {
    const early: f64 = ballAtPlate - touch.downAt // ms, below 0 when late
    swing(early)
  }
}
```

- **One clock.** The app's clock starts at 0 when it opens and counts in milliseconds. `input.at` is the moment the step stands for. In a frame that runs `n` steps, step `i` stands for `now − left over − (n − 1 − i) × interval`, from the numbers `FrameClock.advance` already has. When a long pause is cut short, the clock moves on with the real time and no step repeats a moment.
- **`GfxTouch` gains four fields.** `pressed` and `released` are true for one step. `downAt` is when the finger landed, and `changedAt` when it last landed, moved or lifted. A finger that lands and lifts inside one step gives one step with both true and `down` false. If a new finger lands in the same step, it takes the next free slot, so the first is not lost. With all ten slots busy a new finger is dropped, as today.
- **A touch can be a little later than the step that reads it,** by up to one step, because a step stands for a moment before the frame. The guide says so, and that a game compares two times and does not use the step's count.
- **The record.** `GFX_EVENT_WORDS` goes from 7 to 8. The new word is the last one. It is the event's time in eighths of a millisecond on the app's clock, held at the largest `i32` after 74 hours. The ring keeps 256 records and grows by 1 KiB. A page takes it from `event.timeStamp`, and native from SDL's own event time. A page checks that the time is a number and not ahead of now.
- **Every reader of the old width moves:** `std/gfx/input.ts` (three places that say 7 or 1792), `GFX_UNRELEASED`, `GFX_WINDOW_EVENT_WORDS` and `NISHGFX_EVENT_WORDS` (10 to 11), `NishGfxEvent` in `nish-gfx.h`, `EVENT_WORDS` in `page-gfx.mjs`, `page-gfx-input.mjs`, `std/ui/app.ts`, and the tests in Owns: `input-look.mjs` and `checks/game.js` slice records by a bare 7. `examples/game-starter/native.ts` takes 7 words off the ring for each record, so it falls out of step at 8: it takes `GFX_EVENT_WORDS` words and passes on the first seven. A program copied from it needs the same change, and the commit body says so. [Section 4 of the 3D pages note](../../docs/wp111-realtime-3d-pages.md#4-the-storage-keys) says the record layout is kept, and S3 corrects it. A check holds the numbers equal across the TypeScript, the C header and the page file.
- **Unchanged:** `nish/host/game`, which has a ring of its own for 2D pages. Keys, the mouse and pads carry the time in the ring, and no field shows it.
- `tests/nish-cmp.js` is owned only for the lines that name this ring.

## WP115 S4 — the screen stays on, turns and clears the notch

**Owns:** `std/gfx.ts`, `std/gfx.wasm32.ts`, `std/gfx/clock.ts`, `std/gfx/input.ts`, `std/gpu/sys.ts`, `runtime/page-gfx.mjs`, `runtime/page-gfx-screen.*` (new), `runtime/gfx/**`, `src/capabilities/c-symbols.ts`, `tests/gfx/triangle.c`, `tests/gfx/fake-page.mjs`, `tests/gfx/checks/screen.js` (new), `tests/gfx/checks/page-files.js`, `tests/gfx/screen*` (new), `tests/suite/gfx.js`, `tests/cases/ui_app_events/**`, `examples/gfx/demos/build.mjs`, `docs/security/gfx.md`, `docs/guide/using-nish/gfx-games.md`

**Pre-approved:** `scripts/ci-scope.mjs` — one entry, `runtime/page-gfx-screen.mjs`, in `GFX_PATHS`. Any other change to it is asked about.

Starts after S3, which edits the same files.

```ts
app.keepAwake = true
app.landscape = true
app.draw = (): void => {
  const x: i32 = app.input.safeLeft + 24
}
```

- **`runtime/page-gfx-screen.mjs` holds all of it** and is loaded only when a game sets one of the two or its module holds the edges' storage, so no other page grows by more than the line that loads it.
- **`keepAwake`.** The page takes a screen wake lock when it starts, again each time it becomes visible, and gives it back on close. A browser without it, or that refuses, changes nothing.
- **`landscape`.** Browsers lock only a page in full screen, so the lock follows the full screen `app.fullscreen` already asks for on the first tap. Without `fullscreen` it does nothing, and the guide says so. An iPhone has no such lock: the game reads its width and height, as it can today, and the guide shows a "turn your phone" screen.
- **The edges.** `safeLeft`, `safeTop`, `safeRight` and `safeBottom` on `GfxInput`, in the canvas's pixels, 0 when nothing covers the edge. The page reads `env(safe-area-inset-*)` from a hidden element, on start, on resize and on a turn, and counts only what covers the canvas. They are 0 unless the page's viewport says `viewport-fit=cover`, which the guide's page and the demos' page have.
- **Natively** the same names work. `keepAwake` stops the screen saver through SDL, `landscape` does nothing on a desktop, and the edges come from SDL's window safe area. A new SDL name is reserved in `src/capabilities/c-symbols.ts` if `c-symbols` asks for it.

## WP115 S5 — nish/host/device, vibrate and share

**Owns:** `std/host/device.ts` (new), `std/host/device.wasm32.ts` (new), `runtime/page-device.*` (new), `runtime/page-parts.mjs`, `runtime/page-game.d.ts`, `examples/break-web/build.mjs`, `examples/game-net-chat/build.mjs`, `examples/game-starter/build.mjs`, `tests/host-device/**` (new), `tests/link/std_host_device*/**` (new), `tests/suite/net.js`, `docs/security/host-device.md` (new), `docs/guide/using-nish/browser-games.md`

**Pre-approved:** `scripts/ci-scope.mjs` — one entry, `runtime/page-device.mjs`, in `GFX_PATHS`; `scripts/security-scope.mjs` — `page-device.mjs` in the list of page files, `device` in the pattern of `std/host` files, and both in the comment at its top. Any other change to either is asked about.

Needs nothing. `examples/gfx/demos/build.mjs` also lists page files: S4 owns it, and this stage adds its one name there under **Registered in** in the PR body.

```ts
import { deviceShare, deviceVibrate } from "nish/host/device"

deviceVibrate(40)                                  // the hit
deviceShare("Home run!", `I hit one ${feet} feet`) // after a tap
```

- **Built as [`nish/host/fetch`](../../std/host/fetch.wasm32.ts) is:** module storage named `DEVICE_CTRL`, one page file, one entry in `PARTS`. It works under `startGame` and `startGfx`.
- **`deviceVibrate(ms)`** takes 1 to 1,000 and answers true when the request was left for the page. Two in one step are one, the last. An iPhone has no vibration for web pages, so nothing happens there.
- **`deviceShare(title, text)`** answers true when it was taken. Each is held to 1,024 bytes of UTF-8, and over that it answers false. The page adds its own address and takes none from the game, so a game cannot share a link to another site.
- **`deviceShareState()`** answers `DEVICE_IDLE` 0, `DEVICE_WAITING` 1, `DEVICE_SHARED` 2, `DEVICE_CANCELLED` 3 or `DEVICE_UNSUPPORTED` 4.
- **The tap.** A browser opens the share sheet only close after a tap, and a game's step runs a little later. The page tries at once. If the browser refuses for want of a tap, it keeps the request and tries once more inside the next tap, for up to 10 seconds, then answers cancelled.
- **Natively** both answer false and the state is `DEVICE_UNSUPPORTED`.
- **The record** covers what a game could do to a player: how long and how often it can vibrate, that a share always shows the system's own sheet, and that the text is not markup.

## WP115 S6 — a starter that installs and plays offline

**Owns:** `examples/game-starter/{build.mjs,index.html,game.ts}`, `examples/game-starter/install/**` (new: the manifest, the icons and the worker), `tests/game-page/**`, `tests/game-install/**` (new), `docs/guide/using-nish/browser-games.md`

**Pre-approved:** `scripts/ci-scope.mjs` — `gameInstall` in the `sections` and `game-install` in the `words` of `NEEDS.browser`. Any other change to it is asked about.

Starts after S2, whose link file it passes, and S5, which edits the same build file. S3 owns `native.ts`, which this stage does not touch.

- **The page** gains `<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">`, a manifest link, a theme colour, an `apple-touch-icon`, and `touch-action: none` on the canvas.
- **The manifest** has relative `start_url` and `scope`, `display: "fullscreen"` with `standalone` after it, `orientation: "any"`, and 192 and 512 pixel icons, one of them maskable. The icons are drawn for this repository, a plain shape, and are kept as PNG files.
- **The worker.** `build.mjs` writes `dist/sw.js` with the list of files it built and one hash of them all. On install it stores every file, and serves only those, from the store first. Any other request goes to the network untouched. A new build has a new hash, takes over on the next load and deletes the old store. A failed install leaves the old one working.
- **It is a choice.** `node build.mjs --no-install` writes neither the worker nor its registration, for a game being worked on. The page registers it only over HTTPS or on localhost.
- **C.** `build.mjs` passes `--emit-link` and `--link-file` always. With no `nish.link` the file is empty.
- **Tests.** `tests/game-page/check.mjs` gains checks of the files, and `GAME_PAGE_CHECKS` moves with them. The new section `game-install` runs Chromium the way `host-datagram-e2e` does.
- **An iPhone** has no install prompt: the player uses Share, then Add to Home Screen. The guide says so.

## WP115 S7 — a page that runs Box3D

**Owns:** `examples/box3d-page/**` (new), `tests/page-box3d/**` (new)

**Pre-approved:** `scripts/ci-scope.mjs` — one row for `examples/box3d-page/*`, naming the section `pageBox3d`. Any other change to it is asked about.

Starts after S2 and after WP99 S5 (#2796). Box3D passes small structs by value nearly everywhere: `nish c-import` bound 119 of its functions on 2026-12-26 and left out 585 for that reason, `b3CreateWorld`, `b3World_Step` and `b3CreateBody` among them.

- **Pinned** to `804557e` or a later commit, stated in the PR, fetched as an archive with a sha256 check as [fetch-gfx.sh](../../scripts/fetch-gfx.sh) does. It is not copied into this repository. It is C17 and MIT.
- **No C written for it.** The build runs `nish c-import` on `box3d.h` for the page's target and names the sources in `nish.link`. The flags that worked: `--std gnu17 --max-ast-bytes 268435456`.
- **The scene:** a floor, sixteen boxes dropped as a stack, 600 steps. It prints each box's position at the end, natively and in a page run in Node. The two are equal to the bit, as they were in the trial. It also reads one contact event.
- **A plain `index.html`** draws the boxes with `nish/gfx` when the build is given `--page`, for a person to look at. No check needs it.
- **It is a test and an example,** and the guide links to it. It is not a supported library.

**If `nish c-import` still leaves out a function the scene needs once #2796 is merged:** open an issue for that function and give the example one C file with the missing call. The criterion on this stage is then reported as not met.

## WP115 S8 — a page that runs Jolt

**Owns:** `examples/jolt-page/**` (new), `tests/page-jolt/**` (new), `docs/wp10-ci.md` (the `test` row's package list)

**Pre-approved:** `scripts/ci-scope.mjs` — one row for `examples/jolt-page/*`, naming the section `pageJolt`; `.github/workflows/ci.yml` — `libc++-18-dev-wasm32` and `libc++abi-18-dev-wasm32` added to the `packages:` list of the `test` job. Any other change to either is asked about.

Starts after S2. It does not need #2796: joltc passes structs by pointer, and one function of about 940 was left out for a struct by value.

- **Pinned:** Jolt v5.7.0 (`cf16769bb0ede9c45d57d06068ff0689e9702f5c`) and joltc `add2fadd57f06468c1a5f70d0833ad6cf669a95d`, both MIT, fetched with a sha256 check and not copied in.
- **C++ is the example's own step.** `build.mjs` compiles the 155 files with clang++ into one wasm library and names it, `libc++.a` and `libc++abi.a` in `staticLibraries`. A listed library must be a real file inside the package, so `build.mjs` copies the two in from `/usr/lib/wasm32-wasi/`: an absolute path or a link out is refused. What worked on 2026-12-26: `--target=wasm32-wasi -std=c++17 -O2 -DNDEBUG -fno-exceptions -fno-rtti -ffp-contract=off -mbulk-memory -D__EMSCRIPTEN__ -DJPH_OBJECT_LAYER_BITS=32`, and one-thread `mutex`, `shared_mutex`, `condition_variable` and `thread` headers, which the example holds. Its SIMD path needs Emscripten's headers, so this is the plain build.
- **Order of calls:** `JPH_RegisterDefaultAllocator`, `JPH_CreateFactory`, `JPH_RegisterTypes`, then a job system with no threads, the layer tables and the world.
- **The scene:** a floor, a ball and sixteen boxes, 600 steps, run twice in Node with equal output.
- **Time.** The library takes one to four minutes to build on four cores, so the section runs only when the example, `build.sh` or `page-libc` changes, and builds with every core.
- **The README** is the guide to adding any C++ library to a page: write or find a C interface, build it to a wasm library, name it. The guide page from S2 links to it.

## Decisions

**Approved:** by the owner, 2026-12-26, against main @ 5bad0593e3ed4e4c705e239987573deeb02ece37

- **It is the next plan to build.** Asked 2026-12-26: next, or at the end of the queue.
- **A game uses an engine directly, with no Nish library around it.** Asked 2026-12-26. The owner: "drop this into the game and generate the types for it". An own physics library was offered first and turned down once calls into C were measured to cost nothing extra.
- **Which engine.** Asked 2026-12-26: Box3D was recommended, for plain C with no C++ library behind it and the smaller page. The owner then asked for a Jolt example as well, so S8.
- **Any C library may be linked into a page.** Asked 2026-12-26: any C library, or only a list of approved ones. The owner picked any.
- **Box3D waits for structs by value.** Asked 2026-12-26: wait for #2796, or write a C helper file now. The owner picked waiting.
- **The game lives in its own repository.** Asked 2026-12-26.
- **All three phone groups are in:** screen and layout, exact swing timing, and install, share and vibrate. Asked 2026-12-26.
- **Assumed:** "mobile" means a web page that installs to the home screen, and not an app store build.
- **Assumed:** the C heap is 16 MiB unless the build says otherwise. Both engines ran their test scenes in that.
- **Assumed:** the names `--link-file`, `--emit-link`, `--c-heap`, `nish/host/device`, `keepAwake`, `landscape`, `safeLeft`, `at`, `downAt` and `changedAt`. A clash found while building is settled by the builder and noted in the PR.
- **Assumed:** text a C library prints in a page is dropped, as `console.log` is.
- **If #2796 is not merged when the other seven stages are done:** the run closes with S7 open.
- **If the CI image has no `libc++-18-dev-wasm32`:** the example fetches the wasi-sdk release that holds it, with a sha256 check, and `ci.yml` is not changed.
- **If S8's build takes the `test` shard past its limit:** the section moves to a shard of its own in `tests/shard-costs.json`, and the scene stays as it is.

**Run:** merges on its own · report as a file · deadline 14h

**Refined at the start of the run,** 2026-12-27, against main @ 577fd16facdbd38c5a272c1833efb05b25e5177d. No goal, scope, criterion or decision changed. Only `Owns` lines grew, by files that pin what a stage changes:

- S1: `tests/suite/release.js`, which lists the runtime files a package ships, and `docs/security/runtime.md`.
- S2: `scripts/build.sh` and `runtime/page-libc*`, which S1 has merged by then, and `tests/nish/cli.ts`, which checks the command line.
- S3: `tests/gfx/bounds.ts`, whose window events are ten words, `tests/gfx/input-native.ts` and `tests/gfx/input-files.mjs`.
- S5: `runtime/page-game.d.ts`, which names the page files.

**Refined at the start of the second run,** 2026-12-28, against main @ 97bff50ae6fa29abea68d6d48a13e240cf46b565. The owner asked for that run on #4214: S4 is finished on its open PR (#4279), then S6 and S8 are built, and S7 still waits for #2796. S1, S2, S3 and S5 are merged. No goal, scope, criterion or decision changed. What changed:

- S4: `tests/cases/ui_app_events/**`, whose `expected.ll` holds the event numbers of `std/gfx.ts`.
- S6: `NEEDS.browser` in `scripts/ci-scope.mjs` has no `words` any more, so its approved change is the `sections` entry alone.
- S8: `docs/wp10-ci.md`, whose table lists the packages of the `test` job.

**Refined at the start of the third run,** 2026-12-29, against main @ b7bcd35612765f0caa0015d84636b776d8e19491. #2796 is closed (merged as #4404), so S7, the last stage, starts. The other seven are merged. No goal, scope, criterion or decision changed. What changed:

- S7: `knip.json` lists `tests/page-jolt/*.ts`, so a `.ts` file under `tests/page-box3d/` adds one entry beside it.
- S7 merges after #4360 (WP99 S16), which changes `scripts/ci-scope.mjs`. It is built meanwhile.
- S7 is built without `--allow-panics` from the start, because the examples-strict plan is about to refuse a new one under `examples/`.

**Before the run:**

- Nothing is needed to start. To see S4, S5 and S6 on real phones, the owner opens the starter on an Android phone and an iPhone after the run. No criterion waits for that.

## Acceptance

1. A Nish page module that declares a C function and names its source in `nish.link` builds with the two documented commands and gives the right answer in Node, under the `wasm` and `wasm-host` profiles.
2. A page whose C opens a file fails to build with exit status 2 and a message that names the call, and a page whose C only prints builds.
3. A page that links no C, built before and after this plan, has the same bytes, or a difference explained by S3 or S4 in its PR.
4. A dependency's C is linked into a page only when the root's `package.json` grants it.
5. A tap that lands and lifts between two steps is reported once, with a landing time within 1 ms of the event's own, in a page and natively.
6. With `keepAwake` on, the page holds a wake lock, takes it again after being hidden and shown, and gives it back on close. The safe edges read the insets the page was given.
7. `deviceVibrate` and `deviceShare` reach the browser from a page, answer false natively, and never share an address the game chose.
8. The starter, built once, is reported installable by Chromium and plays with its server stopped.
9. Box3D runs in a page through generated bindings with no C written for it, and ends with the same positions as the native build.
10. Jolt runs in a page through generated bindings, twice with the same positions.

## Out of scope

- The game: its rules, art, ball flight, camera, particles and leaderboard.
- A physics library or a wrapper package in Nish.
- App store builds, native iOS and Android.
- C globals and `cErrno` in a page. C++ sources in `nish.link`. C in a page with threads. `nish.link` in a `--profile wasi` link.
- Sharing a picture. Vibration on an iPhone, which has none for web pages.
- Touch times in `nish/host/game`, and times for keys, the mouse and pads.

## Verification

Each stage's `verification` line lists its commands. S1, S2, S7 and S8 need the WASI sysroot, and `WASI_SYSROOT=/usr` where apt put it (`apt-get install wasi-libc libclang-rt-18-dev-wasm32`, and `libc++-18-dev-wasm32 libc++abi-18-dev-wasm32` for S8). The `gfx` checks need a GPU adapter: in a cloud session `apt-get install mesa-vulkan-drivers libvulkan1` gives the software one CI uses, and `scripts/fetch-gfx.sh` the libraries. A skip is not a pass, so each run's skip count is read. S3 and S4 also run:

```bash
node bench/realtime/run.mjs
```
