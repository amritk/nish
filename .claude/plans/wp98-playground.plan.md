---
name: WP98 — a browser playground at playground.nishlang.com
overview: A page where a visitor edits a Nish program and presses Run, and the real compiler, LLVM and the linker, all as wasm, build it to a wasm32 program that runs in a worker. It is the wasm32 build of `nish run`, served from Cloudflare Pages out of `playground/` in this repo.
priority: 80
labels: [ready]
issue: 2782
stages:
  - id: s0-web-stdlib
    title: WP98 S0 — the browser compiler reads the standard library
    goal: nish.wasm in a page compiles a program that imports std/ modules, with its IR byte-identical to the native compiler's.
    verification: node tests/run.js web && npm run lint
    status: completed
    issue: 2817
    todos:
      - id: s0-land
        content: Land web/modules.mjs and its web checks (landed with #3398) — see WP98 S0
        status: completed
  - id: s1-toolchain-spike
    title: WP98 S1 — LLVM in the browser, measured (YoWASP clang and wasm-ld on Nish's wasm32 IR)
    goal: The playground's two build commands run under YoWASP in Node on Nish's wasm32 IR, with download size, time per build and the IR's acceptance recorded, confirming YoWASP for v1 (decided) or naming what blocks it.
    verification: The measurements and the choice are recorded in the WP98 section of docs/wp98-playground.md, and npm run lint and node docs/check-links.mjs pass
    status: completed
    issue: 2783
    todos:
      - id: s1-yowasp-run
        content: Run clang -c and wasm-ld from the YoWASP clang package in Node on three corpus programs' wasm32 IR, and compare each linked module's output with build/nish --profile wasi — see WP98 S1
        status: completed
      - id: s1-record
        content: Record the download size, cold and warm time per build and any IR the newer LLVM refuses in docs/wp98-playground.md, and settle the toolchain — see WP98 S1
        status: completed
  - id: s2-pipeline
    title: WP98 S2 — the playground's build in Node, from source to a running wasm32 program, held to nish --profile wasi
    goal: playground/ builds its assets and runs source to IR to object to linked module to output in Node, and a tests/run.js section holds that output to build/nish --profile wasi on a corpus sample.
    verification: node tests/run.js playground && node tests/run.js wasi && npm run check && npm run lint && npm run lint:dead
    status: completed
    issue: 2784
    todos:
      - id: s2-assets
        content: Add playground/build.mjs that writes playground/dist with nish.wasm, std/, the wasm32 runtime objects and the wasi-libc pieces the link needs — see WP98 S2
        status: completed
      - id: s2-pipeline-mjs
        content: Add playground/pipeline.mjs that runs check, IR, clang -c, wasm-ld and the program under web/wasi.mjs with the driver's own flags — see WP98 S2
        status: completed
      - id: s2-parity-check
        content: Add the playground section to tests/run.js that compares pipeline.mjs with build/nish --profile wasi on a corpus sample and on every playground example — see WP98 S2
        status: completed
  - id: s3-page
    title: WP98 S3 — the playground page (editor, terminal, Run and Stop, diagnostics, examples, share)
    goal: playground/index.html edits, builds and runs a program in a worker, with diagnostics in the editor, stdin, a Stop that ends an endless loop, examples and share links, held by a Chromium check.
    verification: node tests/run.js playground (its Chromium checks included) && npm run lint && npm run lint:dead
    status: completed
    issue: 2785
    todos:
      - id: s3-shell
        content: Build the page shell with CodeMirror 6 and xterm.js and a lazy toolchain load with progress — see WP98 S3
        status: completed
      - id: s3-run-worker
        content: Run each build in a worker with Run, Stop, stdin over SharedArrayBuffer and the exit status in the terminal — see WP98 S3
        status: completed
      - id: s3-diagnostics
        content: Show the compiler's diagnostics as editor marks and clickable terminal lines — see WP98 S3
        status: completed
      - id: s3-examples-share
        content: Add the examples menu from playground/examples and share links in the URL hash that never run on load — see WP98 S3
        status: completed
      - id: s3-chromium-check
        content: Add the Chromium checks to the playground section of tests/run.js for hello, a diagnostic, stdin and Stop — see WP98 S3
        status: completed
  - id: s4-deploy
    title: WP98 S4 — playground.nishlang.com on Cloudflare Pages, deployed from each release
    goal: Each release deploys playground/dist to Cloudflare Pages at playground.nishlang.com with COOP and COEP headers, and every PR that touches its inputs builds it.
    verification: The deploy workflow's run on a release is green, the live page runs hello, and its response headers carry COOP and COEP
    status: pending
    issue: 2786
    todos:
      - id: s4-headers
        content: Add playground/_headers with COOP, COEP and cache lifetimes for dist — see WP98 S4
        status: pending
      - id: s4-workflow
        content: Add the playground workflow that builds on PRs touching its inputs and deploys with wrangler pages deploy on release — see WP98 S4
        status: pending
      - id: s4-owner-setup
        content: Owner creates the Pages project, the playground.nishlang.com domain and the deploy token secret — see WP98 S4
        status: pending
  - id: s5-docs
    title: WP98 S5 — the playground in the docs, the guide and the notices
    goal: The docs header links to the playground, a guide page says what it runs and what it refuses, and THIRD_PARTY_NOTICES.md lists what the page ships.
    verification: node docs/check-links.mjs && npm run lint && the docs site build passes
    status: pending
    issue: 2787
    todos:
      - id: s5-header-link
        content: Add the Playground link to the docs header in scalar.config.json — see WP98 S5
        status: pending
      - id: s5-guide-page
        content: Add docs/guide/playground.md and its route — see WP98 S5
        status: pending
      - id: s5-notices
        content: List LLVM, YoWASP, wasi-libc, CodeMirror and xterm.js in THIRD_PARTY_NOTICES.md — see WP98 S5
        status: pending
  - id: s6-own-llvm
    title: WP98 S6 — our own LLVM for wasm, with only the WebAssembly target, to cut the download
    goal: A wasm build of clang's code generator and wasm-ld with only the WebAssembly target replaces YoWASP's, smaller by a measured amount, with the S2 and S3 checks unchanged.
    verification: node tests/run.js playground && the page's first-Run download, measured before and after, is recorded in docs/wp98-playground.md
    status: pending
    issue: 2788
    todos:
      - id: s6-build-script
        content: Add a reproducible script that builds clang's code generator and wasm-ld for wasm32-wasip1 with only the WebAssembly target, pinned to one LLVM release, and record its sizes — the script landed in #3447 (playground/llvm/build.sh, llvmorg-22.1.0); the sizes wait for the owner's first run of the playground-llvm workflow, and playground/llvm/README.md says "Unmeasured" until then — see WP98 S6
        status: pending
      - id: s6-ci-artifact
        content: Build it in a manually run workflow that uploads the result as an artifact, so no session builds LLVM (.github/workflows/playground-llvm.yml, #3447) — see WP98 S6
        status: completed
      - id: s6-swap
        content: Swap it into playground/build.mjs once S2 and S3 have landed and it passes their checks — see WP98 S6
        status: pending
---

# WP98 — a browser playground

## Context

The playground is a page where someone types a Nish program, presses Run and sees what `nish run` prints, with nothing to install. It runs the **native wasm32 route**: the real compiler emits LLVM IR, LLVM and `wasm-ld` (themselves wasm) build a wasm32 program, and a worker runs it. It does not use `--emit-ts`.

What exists:

| Piece | State |
| --- | --- |
| The compiler as wasm (`web/nish.wasm`, 2.9 MB, 870 KB gzipped) | Built by `build/nish src/compile.ts --link web/nish.wasm --profile wasi --allow-panics`; IR byte-identical to native, pinned in `tests/run.js` |
| Library loading before the compile ([`web/modules.mjs`](../../web/modules.mjs)) | WP98 S0, landed with #3398: walks imports (and the modules in its `IMPLICIT` list, read for every program, plus `nish/temporal` for a file that names its global) through a `fetch`; the `web:` checks in `tests/run.js` pin the walk and the byte-identical IR |
| An in-memory WASI host ([`web/wasi.mjs`](../../web/wasi.mjs)) | Runs the compiler in a worker; reusable for the user's program |
| The wasm32 target | Supported (`--profile wasi`, WP50 page host) |

**Spike: does wasm32 match native?** Every program built native and with `--profile wasi`, stdout and exit compared, the wasm32 one under Node's WASI:

| Set | Same | Differs | Refused for wasm32 |
| --- | --- | --- | --- |
| Differential corpus (72 programs) | 71 | 1 | 0 |
| Every 15th `tests/cases` program (62) | 53 | 3 | 6 |

- Differs: `sin(2.5)` prints `…565` native (glibc) and `…564` on wasm32 (wasi-libc, from musl); `ffi_pointer` traps; `io_spawn` returns -1 at run time instead of being refused; `io_create_exclusive` fails, possibly Node's WASI host.
- Refused cleanly at compile time: spawning processes, UDP, `crypto.getRandomValues`, and `async` (NL2652; 101 test programs use it).
- Programs link to 16–21 KB, 50 KB at most.
- Without `--allow-panics`, the repo's package settings refused 47 of the 72 corpus programs.

**Spike: LLVM in the browser (half done).** YoWASP's `@yowasp/clang` (LLVM 22) has `clang` and `wasm-ld` but no `llc`; `clang -c main.ll` does that job. Its wasm is 74 MB, 22.5 MB gzipped. The 18 runtime C files precompile to wasm32 objects of 27 KB gzipped together; wasi-libc's archive is 1 MB gzipped. Timing and whether LLVM 22 takes our IR were not measured: running the npm package's code was not permitted in that session.

## Approach

- **The wasm32 build, stated plainly.** The page says "wasm32 build" beside the output. Maths comes from wasi-libc's libm inside the module, so every browser prints the same bits, and they match `nish --profile wasi`. A native Linux build can differ in the last digit (`sin(2.5)`). When correctly rounded maths lands in `std/math.ts` ([#2730](https://github.com/amritk/nish/issues/2730)), the wasm32 build picks it up with no playground change.
- **Parity is with `nish --profile wasi`, not with bytes.** The page's LLVM (22 under YoWASP) is not the CI's clang, so the linked module's bytes can differ; stdout and exit code may not.
- **Two commands build a program,** taken from what `nish --profile wasi` runs: `clang --target=wasm32-wasi -Oz -DNDEBUG -ffp-contract=off -ffunction-sections -fdata-sections -c main.ll`, then `wasm-ld` with `--gc-sections --strip-all` over `main.o`, the precompiled runtime objects, wasi-libc and compiler-rt's builtins. The runtime is compiled ahead of time; the page never compiles C.
- **`--allow-panics` is on by default** in the page, with a toggle for the strict rule. A playground that refuses most beginner programs teaches the wrong lesson first.
- **One file in v1.** The engine already reads multi-module programs; tabs are a UI addition for later.
- **Its own host.** `playground.nishlang.com` on Cloudflare Pages, so the page sets COOP and COEP (for `SharedArrayBuffer` stdin) and long cache lifetimes for the toolchain, apart from the docs build.
- **Code in `playground/`,** built from this repo's `src/`, `std/` and `runtime/`, so CI catches a change that breaks it. The page's JS dependencies (CodeMirror 6, xterm.js) are pinned dev dependencies bundled at build time under `.claude/node.md`'s rules.

## WP98 S0 — the browser compiler reads the standard library

Size S, written. `nish.wasm` in a page could compile only a program with no library imports. `web/modules.mjs` walks a program's imports before the compile, through a read that may be a `fetch`. It gathers the program's relative modules, the `nish/x` modules it imports and their wasm twins, and the modules the checker binds with no import (naming `Map` loads `nish/collections`). `web/wasi.mjs` preopens `/` beside `.`, so the compiler finds `nish/x` at `/std/x.ts`. The four `web:` checks in `tests/run.js` pin the IR against the native compiler's. It lands as its own `feat(cli)` PR, so the changelog keeps its line.

## WP98 S1 — LLVM in the browser, measured

Size S. Finish the toolchain spike before anything is built on it.

- In Node, with `@yowasp/clang` pinned to one version: for three corpus programs (one with `nish/json`, one with `Map`, one with f64 maths), write the wasm32 IR with `build/nish <prog> --target wasm32-wasi --allow-panics -o main.ll` (IR is the default output; check the `--profile wasi` IR is the same), run the two commands from Approach inside YoWASP, run the module under `web/wasi.mjs`, and compare stdout and exit with `build/nish --profile wasi`'s build.
- Record: the download (raw and gzipped, per file), the cold first build (module compile included) and a warm build, peak memory, and any IR LLVM 22 refuses. The IR still prints typed pointers (`double*`); LLVM 22's parser must still read them, and if it does not, that is a `src/` change of its own.
- The record goes in a new design note, `docs/wp98-playground.md`, which later stages extend. Every figure in it names the commit and the YoWASP version it was measured with.

### Decided

The owner chose, on planning: **YoWASP's prebuilt package ships v1** (22.5 MB gzipped, nothing to build or maintain), and **our own build with only the WebAssembly target is developed alongside it** in S6 (estimated 5–8 MB gzipped, unmeasured), replacing YoWASP once it passes the same checks. S1 confirms YoWASP takes our IR; if it does not, S1 records why and S6 becomes the route for v1.

Running YoWASP's npm code needs the session's permission to execute a downloaded package; the earlier spike was refused it. The session picking this stage up asks the owner before starting.

## WP98 S2 — the playground's build in Node

Size M. Everything the page does, minus the page, runnable and checked in Node.

| File | Role |
| --- | --- |
| `playground/build.mjs` | Writes `playground/dist/`: `nish.wasm` (from `src/compile.ts`, as `web/README.md` builds it), `std/` (the files `web/modules.mjs` can fetch), the runtime objects compiled with `--target=wasm32-wasi -Oz` from `runtime/*.c`, and the pieces of the WASI sysroot and compiler-rt that the link reads (`crt1.o`, `libc.a`, the builtins archive). `--check` rebuilds into a temporary directory and fails on any difference, as `examples/break-web/build.mjs --check` does. |
| `playground/pipeline.mjs` | One function, source to output: `web/modules.mjs` collects the imports, `nish.wasm` checks and writes IR (diagnostics returned as data), `clang -c` and `wasm-ld` run under the toolchain S1 chose, and the module runs under `web/wasi.mjs` with stdout, stderr and the exit code captured. The browser and Node use the same function. |
| `playground/examples/*.ts` | The page's example programs, each a short, idiomatic program that compiles under the page's flags. |

- The compile flags come from one place that `src/` also uses, or are pinned by a check that fails when the driver's wasi flags change and the playground's do not.
- **The `playground` section in `tests/run.js`** runs `pipeline.mjs` on a fixed sample of the differential corpus and on every `playground/examples/*.ts`, and compares stdout and exit with `build/nish --profile wasi` under Node's WASI. It skips, with a counted skip line, when the toolchain is not installed, and runs in a `test` shard in CI where it is. A playground example that stops compiling fails it.
- `web/` stays the compiler-in-a-worker; `playground/` imports from it rather than copying it.

## WP98 S3 — the page

Size M.

```
┌──────────────────────────────────────────────────────────────┐
│ nish  Playground   [Examples ▾]  [▶ Run ⌘↵]  [■ Stop]  [Share] │
├───────────────────────────────┬──────────────────────────────┤
│ main.ts                       │ $ nish run main.ts  (wasm32) │
│ 1  console.log("hello")       │ compile 0.3s · link 0.2s     │
│                               │ hello                        │
│                               │ exit 0                       │
├───────────────────────────────┴──────────────────────────────┤
│ main.ts:3:1 error NL…   (click to jump)                      │
└──────────────────────────────────────────────────────────────┘
```

- **Editor:** CodeMirror 6 with TypeScript highlighting. Monaco (about 5 MB) is too heavy here.
- **Terminal:** xterm.js. It shows the command, compile and link times, the program's output, a stdin prompt and the exit status. On a narrow screen it stacks below the editor.
- **Loading:** the page itself loads at once; the compiler and LLVM download on the first Run with a progress bar, then come from the browser cache.
- **Worker:** each Run builds and runs in a worker. **Stop** terminates it, so an endless loop never hangs the tab. Stdin reads block in the worker on `Atomics.wait` over a `SharedArrayBuffer` the page fills from the terminal.
- **Diagnostics:** the compiler's `file:line:col` diagnostics become marks in the editor and clickable lines.
- **Examples:** a menu over `playground/examples/`.
- **Share:** the source, compressed with `CompressionStream("deflate-raw")` and base64url-encoded, in the URL hash. No server is needed. **A shared link never runs on load**: the visitor presses Run, so a link cannot execute code in someone's tab unasked.
- **What it refuses, up front:** a short note under Run for `async`, sockets, processes and secure randomness, the wasm32 refusals the spike found, each with the compiler's own diagnostic when hit.
- **Checks:** headless Chromium (pre-installed) loads the page from a local server sending COOP and COEP, runs hello and reads the terminal, provokes one diagnostic and finds its mark, feeds a line to a stdin program, and stops `while (true) {}` within a second. These join the `playground` section in `tests/run.js`.

## WP98 S4 — playground.nishlang.com

Size S.

- `playground/_headers`: `Cross-Origin-Opener-Policy: same-origin` and `Cross-Origin-Embedder-Policy: require-corp` on every path, and immutable cache lifetimes for the hashed toolchain files.
- `.github/workflows/playground.yml`: on pull requests whose paths include `playground/`, `web/`, `src/`, `std/` or `runtime/`, run `playground/build.mjs`; on `release: published`, build the same and deploy `playground/dist` with `wrangler pages deploy`. Deploying per release keeps the page on the version npm ships. Check `scripts/ci-scope.mjs` covers the new workflow's inputs ("A CI lane reads what its commands read").
- **Owner setup, once:** create the Cloudflare Pages project, point `playground.nishlang.com` at it, and add the `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` repository secrets. An agent cannot do these; the stage's PR says so and the workflow's deploy step fails clearly without them.

## WP98 S5 — docs, guide and notices

Size S.

- A **Playground** link in the docs header (`scalar.config.json` → `navigation.header`), pointing to `https://playground.nishlang.com`.
- `docs/guide/playground.md` and its route: what the playground runs (the wasm32 build of `nish run`, `--allow-panics` on), what it refuses, why a maths result can differ from a native build in the last digit, and how to share a program.
- `THIRD_PARTY_NOTICES.md` rows for what the page ships: LLVM (Apache-2.0 WITH LLVM-exception), the YoWASP wrapper, wasi-libc and the musl code in it, CodeMirror and xterm.js (MIT).

## WP98 S6 — our own LLVM for wasm

Size L. Developed in parallel with S2–S5, by the owner's decision: it needs nothing from them until the swap.

- A script (`playground/llvm/build.sh`) that builds clang (the `-cc1` code generator is all the page uses) and `wasm-ld` for wasm32-wasi from one pinned LLVM release, with `LLVM_TARGETS_TO_BUILD=WebAssembly`, `-Oz`, no tools the page does not run, and the wasi-sdk the build needs pinned beside it. YoWASP's own build scripts are the starting point; anything copied keeps its notice (`.claude/licensing.md`).
- A `workflow_dispatch` workflow that runs it and uploads the two `.wasm` files as an artifact. Building LLVM takes hours; no session and no PR build runs it.
- Record in `docs/wp98-playground.md`: the LLVM version and commit, each file's size raw and gzipped against YoWASP's, the build time, and S1's three programs built with it.
- Once S2 and S3 have landed: `playground/build.mjs` takes the artifact in place of YoWASP, and `node tests/run.js playground` and the Chromium checks pass unchanged. The record gets the first-Run download before and after.

## Out of scope

- `async` on wasm32. It needs an event loop in the runtime: [WP54](wp54-async-wasm.plan.md) ([#1956](https://github.com/amritk/nish/issues/1956)). The playground is a second reason for its Q1; the page refuses `async` with NL2652 until then.
- Sockets, processes, threads and anything a wasm32 build refuses.
- Several files or tabs, saved programs, accounts, any server.
- Making native and wasm32 maths agree ([#2730](https://github.com/amritk/nish/issues/2730)).
- The `--emit-ts` route.
- The docs site's `break` terminal, which stays as it is.

## Tests

- `tests/run.js` section `playground`: the S2 parity rows (corpus sample and every example) and the S3 Chromium rows. Mirror the `web:` checks already in `tests/run.js` and `breakWeb`'s `--check`.
- `playground/build.mjs --check` in the same section, so committed or generated pieces cannot go stale.

## Verification

```bash
node tests/run.js playground
node tests/run.js wasi
npm run check
npm run lint
npm run lint:dead
node docs/check-links.mjs
```
