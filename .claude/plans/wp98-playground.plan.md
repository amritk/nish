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
    verification: node tests/run.js playground && node tests/run.js ci-scope && node tests/run.js workflow-permissions && npm run lint && node docs/check-links.mjs (the release deploy and the live page are checked after the owner's setup)
    status: pending
    issue: 2786
    todos:
      - id: s4-headers
        content: Add playground/_headers with COOP, COEP and cache lifetimes, copied into dist by build.mjs — see WP98 S4
        status: pending
      - id: s4-asset-size
        content: Ship every file of dist under Cloudflare Pages' 25 MiB asset limit, with a check that fails over it — see WP98 S4
        status: pending
      - id: s4-stale-check
        content: Add the check that build.mjs --check fails on a stale piece of dist (#3482) — see WP98 S4
        status: pending
      - id: s4-workflow
        content: Add the playground workflow that builds on PRs touching its inputs, and that release.yml calls to deploy with wrangler pages deploy — see WP98 S4
        status: pending
      - id: s4-owner-setup
        content: Owner creates the Pages project, the playground.nishlang.com domain and the deploy token secret — see WP98 S4
        status: pending
  - id: s5-docs
    title: WP98 S5 — the playground in the docs, the guide and the notices
    goal: The docs header links to the playground, a guide page says what it runs and what it refuses, and THIRD_PARTY_NOTICES.md lists what the page ships.
    verification: node docs/check-links.mjs && npm run lint && npm run lint:dead
    status: pending
    issue: 2787
    todos:
      - id: s5-header-link
        content: Add the Playground link to the docs header in scalar.config.json — see WP98 S5
        status: pending
      - id: s5-guide-page
        content: Add docs/guide/using-nish/playground.md and its route — see WP98 S5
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

**Owns:** `docs/wp98-playground.md` (new). YoWASP is installed in a scratch directory outside the repo; nothing of it is committed. **Model:** lead. **Depends on:** nothing. Its tables are a WP note's measurements: 5 or more interleaved rounds, each side's median and spread, and the CPU model string, under each table.

- In Node, with `@yowasp/clang` pinned to one version: for three corpus programs (one with `nish/json`, one with `Map`, one with f64 maths), write the wasm32 IR with `build/nish <prog> --target wasm32-wasi --allow-panics -o main.ll` (IR is the default output; check the `--profile wasi` IR is the same), run the two commands from Approach inside YoWASP, run the module under `web/wasi.mjs`, and compare stdout and exit with `build/nish --profile wasi`'s build.
- Record: the download (raw and gzipped, per file), the cold first build (module compile included) and a warm build, peak memory, and any IR LLVM 22 refuses. The IR still prints typed pointers (`double*`); LLVM 22's parser must still read them, and if it does not, that is a `src/` change of its own.
- The record goes in a new design note, `docs/wp98-playground.md`, which later stages extend. Every figure in it names the commit and the YoWASP version it was measured with.

### Decided

The owner chose, on planning: **YoWASP's prebuilt package ships v1** (22.5 MB gzipped, nothing to build or maintain), and **our own build with only the WebAssembly target is developed alongside it** in S6 (estimated 5–8 MB gzipped, unmeasured), replacing YoWASP once it passes the same checks. S1 confirms YoWASP takes our IR; if it does not, S1 records why and S6 becomes the route for v1.

Running YoWASP's npm code needs the session's permission to execute a downloaded package; the earlier spike was refused it. **The owner granted it for this run (2026-12-19):** workers may `npm install` `@yowasp/clang`, and CodeMirror and xterm.js for the page, under `playground/` with its own `package.json` and lockfile (S1 in a scratch directory), and run them in Node and Chromium. Recorded on #2783.

## WP98 S2 — the playground's build in Node

Size M. Everything the page does, minus the page, runnable and checked in Node.

**Owns:** `playground/build.mjs` `playground/pipeline.mjs` `playground/examples/**` `playground/package.json` `playground/package-lock.json` `playground/.gitignore` `playground/README.md` `web/**` `knip.json` `biome.json` `tests/shard-costs.json` (only if it deals the new section) `.github/workflows/ci.yml` (installs `playground/`'s pinned dependencies in the `test` job, so the section runs there rather than skipping). **Model:** lead. **Depends on:** S1 (merge order: S1's record names the toolchain version S2 pins). **Sensitive:** lint config and a workflow, so its PR waits for a human merge. **Done means** a CI `test` shard's summary shows the `playground` rows ran, not skipped; a section that only skips is not done.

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

**Owns:** `playground/index.html` `playground/*.css` `playground/page/**` `playground/worker/**` `playground/build.mjs` `playground/pipeline.mjs` `playground/examples/**` `playground/package.json` `playground/package-lock.json` `playground/README.md` `web/**` `knip.json` `biome.json` `.github/workflows/ci.yml` (a Chromium for the page checks in the shard that runs them) `docs/security/playground.md` (new: share-link input, no run on load, COOP/COEP, the worker boundary) and its row in `docs/security/README.md`. **Model:** lead. **Depends on:** S2 (development: it drives `pipeline.mjs`). **Sensitive:** lint config and a workflow, so its PR waits for a human merge. **Done means** a CI shard's summary shows the Chromium rows ran, not skipped.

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
- **Checks:** headless Chromium (pre-installed) loads the page from a local server sending COOP and COEP, runs hello and reads the terminal, provokes one diagnostic and finds its mark, feeds a line to a stdin program, stops `while (true) {}` within a second and then runs hello again, opens a share link in a fresh page and finds the source restored with nothing run, and at 1280×800 and 390×844 finds the toolbar, editor and terminal boxes in view with none overlapping (the terminal below the editor on the narrow one). These join the `playground` section in `tests/run.js`.

## WP98 S4 — playground.nishlang.com

Size M.

**Owns:** `playground/_headers` (new) `.github/workflows/playground.yml` (new) `.github/workflows/release.yml` (one job, below) `playground/deploy/**` (new: the pinned `wrangler`) `playground/build.mjs` `playground/worker/build.mjs` `playground/README.md` `scripts/ci-scope.mjs` `tests/ci-scope/**` `docs/security/playground.md` `docs/security/supply-chain.md` `docs/security/README.md` `docs/wp10-ci.md` `docs/wp12-release.md`. Never the root `wrangler.jsonc` (the demos Worker). **Model:** lead. **Depends on:** S3, landed (#3467). **Sensitive:** two workflows and CI config, so its PR waits for a human merge.

- **Headers.** `playground/_headers`: `Cross-Origin-Opener-Policy: same-origin` and `Cross-Origin-Embedder-Policy: require-corp` on every path, modelled on `examples/gfx/demos/web/_headers`. `build.mjs`'s `page(out)` copies a fixed list of files, so it copies this one too. `--serve` sends the same headers, and a `playground` row reads `dist/_headers` with `examples/gfx/demos/headers.mjs` and fails when a path lacks either header.
- **Cache lifetimes.** The files of `dist` have fixed names (`nish.wasm`, `yowasp/*`, `build-worker.js`), not hashed ones, so `immutable` on them would hand an old file to a new page. Revalidate them, or put the large ones under a path that carries `assetVersion()` and make only those immutable. No path matches two `Cache-Control` rules.
- **The 25 MiB limit.** Cloudflare Pages refuses any single file over 25 MiB, and `@yowasp/clang` 22.0.0-git20695-13 ships two: `llvm.core.wasm` (74,467,624 bytes) and `llvm-resources.tar` (29,634,560 bytes). `gzip -9` takes them to 22,500,583 and 4,246,570 bytes. Ship them compressed and inflate them with `DecompressionStream` in `cachedFetch` (`playground/worker/build.mjs`), or in parts under the limit joined there; the compiled module still streams (`Content-Type: application/wasm`) and the download progress still counts. A `playground` row fails when any file of `dist` is over 25 MiB.
- **The stale-`dist` check** (#3482, the owner's decision of 2026-12-19): a `playground` row that builds `dist`, changes one byte of one piece and expects `build.mjs --check` to exit 1. It fails when the comparison in `build.mjs` is dropped.
- **Build on pull requests.** `.github/workflows/playground.yml`: on pull requests whose paths include `playground/`, `web/`, `src/`, `std/` or `runtime/`, run `playground/build.mjs`. Check `scripts/ci-scope.mjs` covers the new workflow's inputs ("A CI lane reads what its commands read"), and hold the workflow's `paths` to them with a test, as `interop.yml`'s are.
- **Deploy on a release.** `release.yml` creates the release with `GITHUB_TOKEN`, and an event raised by that token starts no workflow, so `on: release: published` would never run. `release.yml` calls `playground.yml` (`workflow_call`) in a job after `release`, as its `interop` job calls `interop.yml`, beside `npm` and never in front of it. That job builds and deploys `playground/dist` with `wrangler pages deploy`. A `workflow_dispatch` input lets the owner deploy once by hand after the setup. Deploying per release keeps the page on the version npm ships.
- **The deploy token.** `wrangler` is pinned by a lockfile in `playground/deploy/` and installed with `--ignore-scripts`. Only the deploy step sees the two secrets, which are passed by name, never with `secrets: inherit`; no pull request run reaches that step. `docs/security/supply-chain.md` records it.
- **Owner setup, once:** create the Cloudflare Pages project, point `playground.nishlang.com` at it, and add the `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` repository secrets. An agent cannot do these; the stage's PR says so and the workflow's deploy step fails clearly without them.

## WP98 S5 — docs, guide and notices

Size S.

**Owns:** `scalar.config.json` `docs/guide/using-nish/playground.md` (new) `docs/guide/index.md` `THIRD_PARTY_NOTICES.md`. **Model:** sonnet. **Depends on:** S3, landed (#3467): the notices list what the page ships. Runs beside S4.

- A **Playground** link in the docs header (`scalar.config.json` → `navigation.header`), pointing to `https://playground.nishlang.com`.
- `docs/guide/using-nish/playground.md` and its route in `scalar.config.json`: what the playground runs (the wasm32 build of `nish run`, `--allow-panics` on), what it refuses, why a maths result can differ from a native build in the last digit, and how to share a program.
- `THIRD_PARTY_NOTICES.md` rows for what the page ships: LLVM (Apache-2.0 WITH LLVM-exception), the YoWASP wrapper (and `playground/llvm/build.sh`, adapted from it under `playground/llvm/LICENSE-yowasp-clang.txt`), wasi-libc and the musl code in it, CodeMirror and xterm.js (MIT). `scripts/sbom.mjs` parses this file, so new rows keep its format.

## WP98 S6 — our own LLVM for wasm

Size L. Developed in parallel with S2–S5, by the owner's decision: it needs nothing from them until the swap.

**State:** the script and the workflow landed in #3447. The size record and the swap wait for the owner to run the `playground-llvm` workflow once from `main`; it has no runs yet, so this stage is not in the next run and #2788 stays open. **Owns:** `playground/llvm/**` `.github/workflows/playground-llvm.yml`, and for the swap `playground/build.mjs` and `docs/wp98-playground.md`. **Model:** lead. **Sensitive:** a workflow, so its PR waits for a human merge.

- A script (`playground/llvm/build.sh`) that builds clang (the `-cc1` code generator is all the page uses) and `wasm-ld` for wasm32-wasi from one pinned LLVM release, with `LLVM_TARGETS_TO_BUILD=WebAssembly`, `-Oz`, no tools the page does not run, and the wasi-sdk the build needs pinned beside it. YoWASP's own build scripts are the starting point; anything copied keeps its notice (`.claude/licensing.md`).
- A `workflow_dispatch` workflow that runs it and uploads the two `.wasm` files as an artifact. Building LLVM takes hours; no session and no PR build runs it.
- Record in `docs/wp98-playground.md`: the LLVM version and commit, each file's size raw and gzipped against YoWASP's, the build time, and S1's three programs built with it.
- Once S2 and S3 have landed: `playground/build.mjs` takes the artifact in place of YoWASP, and `node tests/run.js playground` and the Chromium checks pass unchanged. The record gets the first-Run download before and after.

## Fan-out

S0 to S3 have landed, and so has S6's script. What is left to build:

| stage | depends on | runs with | sensitive |
| --- | --- | --- | --- |
| S4 deploy | S3, landed | S5 | yes: `.github/workflows/`, `scripts/ci-scope.mjs` |
| S5 docs | S3, landed | S4 | no |
| S6 the swap | S4 merged, and the owner's run of `playground-llvm` | — | yes when it touches the workflow |

**Shared (append-only):** `tests/run.js` (the `playground` and `ci-scope` sections) · `docs/wp98-playground.md`.

## Acceptance criteria

1. In Node, the playground's build turns a Nish source into a running wasm32 program, and for a corpus sample and every playground example its stdout and exit code equal `nish --profile wasi`'s.
2. The toolchain measurements (download raw and gzipped, cold and warm build time, peak memory, IR acceptance) are recorded in `docs/wp98-playground.md`, each naming its commit and YoWASP version.
3. The playground's generated `dist` is reproducible: its `--check` passes on a clean tree and fails when a piece is stale.
4. In Chromium, the page runs a hello-world program and shows its output and exit status in the terminal.
5. A program with a type error shows the compiler's diagnostic as a mark at its line in the editor, and as a terminal line that moves the cursor there.
6. A program that reads stdin gets a line typed into the terminal.
7. Stop ends `while (true) {}` within a second, and the next Run works.
8. A share link restores the source in a new tab and does not run it until Run is pressed.
9. Every program in the examples menu compiles and runs under the page's flags.
10. The deploy configuration sends COOP `same-origin` and COEP `require-corp` on every path, and a workflow deploys `playground/dist` on a published release and builds it on PRs touching its inputs.
11. The docs header links to the playground; a guide page (`docs/guide/using-nish/playground.md`) says what it runs, what it refuses and why maths can differ from a native build; `THIRD_PARTY_NOTICES.md` lists LLVM, YoWASP, wasi-libc/musl, CodeMirror and xterm.js.
12. A script builds LLVM's wasm code generator and wasm-ld with only the WebAssembly target from one pinned release, and a manually run workflow uploads them as an artifact; a check fails if the script drops the pin or the target restriction.
13. Screenshot bar: at 1280×800 and at 390×844 the page shows editor, toolbar and terminal with no overlap or clipped controls, the terminal stacks below the editor on the narrow width, and text meets WCAG AA contrast.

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
