---
name: WP119 — frames the GPU drives
priority: -10
overview: Gives Nish what a high-end game engine needs from the GPU. A program declares its buffers, textures, shaders and steps once at load, and nish/gfx/graph replays them every frame in a browser, on the desktop and in a phone app, with the GPU deciding what to draw. Adds what a phone needs, CPU noise that matches the shaders, and one game that shares nearly all its code between a desktop recipe and a phone recipe.
issue: 4434
stages:
  - id: graph-s1-core
    title: WP119 S1 — steps declared once, run by the GPU
    goal: A program declares buffers, shaders and compute steps in App.setup and plays chosen lists of them each frame, with sizes the GPU may decide, natively and in a browser.
    verification: node tests/run.js gfx && node tests/run.js guide && node tests/run.js instruction-coverage && node tests/run.js realtime-bench && node tests/run.js selfhost && WASI_SYSROOT=/usr node tests/run.js wasi && node tests/run.js c-symbols && node tests/run.js page-sizes && node tests/run.js ci-scope && NISH=build/nish bash docs/cookbook/regen.sh --check && node scripts/security-scope.mjs && node scripts/gen-reference.mjs --check && node examples/gfx/demos/build.mjs --check && node examples/break-web/build.mjs --check && node docs/check-links.mjs && npm run check && npm run lint && npm run lint:dead
    issue: 4435
    todos:
      - id: graph-s1-calls
        content: Add the six nishPageGfxGraph calls to PAGE_GFX_TEXT in src/features/module-storage/page.ts and to docs/LANGUAGE.md; done when a wasm32 build importing nish/gfx/graph imports all six and a native build with no shim answers 0 — see WP119 S1
        status: pending
      - id: graph-s1-module
        content: Write std/gfx/graph.ts with its registry entries and its line in bench/instructions-exempt.txt; done when tests/gfx/graph-refuse.ts prints an accept and a refusal for every rule in the table and builds under --deny-panics for the desktop and wasm32 — see WP119 S1
        status: pending
      - id: graph-s1-device
        content: Ask for the listed features and limits in runtime/page-gfx.mjs and runtime/gfx/nish-gfx.c; done when graphLimit and graphFeature answer what the adapter has on both halves and a device without a feature still opens — see WP119 S1
        status: pending
      - id: graph-s1-halves
        content: Write runtime/gfx/nish-gfx-graph.c and runtime/page-gfx-graph.mjs, run setup on a page for a game with no pass hooks, and play a frame's lists from both runners; done when tests/gfx/graph-compute.ts reads the same numbers back natively and in Chromium, one step's size having come from the GPU — see WP119 S1
        status: pending
      - id: graph-s1-record
        content: Add the graph to docs/security/gfx.md with a check that fails for each guard removed, and start docs/guide/using-nish/gfx-graph.md with its route; done when security-scope passes and the guide's program runs — see WP119 S1
        status: pending
  - id: graph-s2-textures
    title: WP119 S2 — every kind of texture
    goal: A graph has float, integer and 3D textures with mip levels that compute steps read and write, and a full picture made by compute reaches the window at its own resolution.
    verification: node tests/run.js gfx && node tests/run.js guide && node tests/run.js instruction-coverage && node tests/run.js realtime-bench && node tests/run.js selfhost && WASI_SYSROOT=/usr node tests/run.js wasi && node tests/run.js c-symbols && node tests/run.js page-sizes && node scripts/security-scope.mjs && node scripts/gen-reference.mjs --check && node examples/gfx/demos/build.mjs --check && node examples/break-web/build.mjs --check && node docs/check-links.mjs && npm run check && npm run lint && npm run lint:dead
    issue: 4436
    todos:
      - id: graph-s2-kinds
        content: Add graphTexture, graphView and graphSampler to std/gfx/graph.ts and both halves; done when tests/gfx/graph-textures.ts writes and reads back one texel of every format in the table, a chosen mip level and a 3D slice, alike on both halves — see WP119 S2
        status: pending
      - id: graph-s2-sizes
        content: Size textures and dispatches from the window and rebuild them on a resize; done when a check resizes twice, matches the grid at each size, and counts no texture made on any other frame — see WP119 S2
        status: pending
      - id: graph-s2-window
        content: Add graphShow, which copies a texture to the window without scaling it; done when a compute-made picture matches one grid natively and in Chromium and each window pixel equals its texel — see WP119 S2
        status: pending
      - id: graph-s2-record
        content: Extend the guide page and docs/security/gfx.md; done when the guide's program runs and security-scope passes — see WP119 S2
        status: pending
  - id: graph-s3-draws
    title: WP119 S3 — drawing what the GPU chose
    goal: A graph draws indexed triangles into several targets and depth, with every instance count written by a compute step, and the page replays those draws as a recorded bundle.
    verification: node tests/run.js gfx && node tests/run.js guide && node tests/run.js instruction-coverage && node tests/run.js realtime-bench && node tests/run.js selfhost && WASI_SYSROOT=/usr node tests/run.js wasi && node tests/run.js c-symbols && node tests/run.js page-sizes && node scripts/security-scope.mjs && node scripts/gen-reference.mjs --check && node examples/gfx/demos/build.mjs --check && node examples/break-web/build.mjs --check && node docs/check-links.mjs && npm run check && npm run lint && npm run lint:dead
    issue: 4437
    todos:
      - id: graph-s3-pipelines
        content: Add graphDrawing pipelines with vertex layouts, packed formats, cull, depth, blend and up to four targets; done when tests/gfx/graph-refuse.ts covers each refusal in the table — see WP119 S3
        status: pending
      - id: graph-s3-passes
        content: Add graphPass, graphDraw, graphDrawIndexed and their indirect twins to both halves; done when tests/gfx/graph-culled.ts, whose counts come from a compute step, matches one grid on both halves and its shadow pass has no colour — see WP119 S3
        status: pending
      - id: graph-s3-bundles
        content: Record a pass's draws once as a render bundle in runtime/page-gfx-graph.mjs; done when a check over a fake device counts one executeBundles and no draw call on the second frame — see WP119 S3
        status: pending
      - id: graph-s3-record
        content: Extend the guide page and docs/security/gfx.md; done when the guide's culling program runs and security-scope passes — see WP119 S3
        status: pending
  - id: graph-s4-reports
    title: WP119 S4 — loading without a freeze, clear errors and timers
    goal: Shaders compile while a loading picture moves, a level can be swapped, and a program can ask what each list costs, what memory holds and where a shader is wrong.
    verification: node tests/run.js gfx && node tests/run.js guide && node tests/run.js instruction-coverage && node tests/run.js realtime-bench && node tests/run.js selfhost && WASI_SYSROOT=/usr node tests/run.js wasi && node tests/run.js c-symbols && node tests/run.js page-sizes && node scripts/security-scope.mjs && node scripts/gen-reference.mjs --check && node examples/gfx/demos/build.mjs --check && node examples/break-web/build.mjs --check && node docs/check-links.mjs && npm run check && npm run lint && npm run lint:dead
    issue: 4438
    todos:
      - id: graph-s4-ready
        content: Build pipelines off the frame on both halves and answer graphReady; done when a check with 30 shaders draws at least 10 sprite frames before graphReady is 1, natively and in Chromium — see WP119 S4
        status: pending
      - id: graph-s4-clear
        content: Add graphClear, which releases everything and reopens the graph; done when 20 rounds of declare, play and clear leave the count of live GPU objects where it began on both halves — see WP119 S4
        status: pending
      - id: graph-s4-errors
        content: Report each shader error with its shader's name, line, column and source line; done when three broken shaders give the same name and line on both halves — see WP119 S4
        status: pending
      - id: graph-s4-timers
        content: Time each list with GPU timestamps and answer graphListMs; done when it reads above 0 for a played list on both software GPUs and -1 where the feature is missing — see WP119 S4
        status: pending
      - id: graph-s4-questions
        content: Add graphMemory, graphMade, graphName and the four questions a report asks; done when tests/gfx/graph-questions.ts prints hand-worked answers for a small graph on both halves — see WP119 S4
        status: pending
  - id: graph-s5-speed
    title: WP119 S5 — faster frames and less memory
    goal: An engine-sized frame costs no more to replay than the same frame written by hand in JavaScript, adds no garbage, and shares memory between textures that are never needed at once.
    verification: node tests/run.js gfx && node tests/run.js guide && node tests/run.js instruction-coverage && node tests/run.js realtime-bench && node bench/realtime/run.mjs --only graph && node tests/run.js selfhost && WASI_SYSROOT=/usr node tests/run.js wasi && node tests/run.js c-symbols && node tests/run.js page-sizes && node scripts/security-scope.mjs && node scripts/gen-reference.mjs --check && node examples/gfx/demos/build.mjs --check && node examples/break-web/build.mjs --check && node docs/check-links.mjs && npm run check && npm run lint && npm run lint:dead
    issue: 4439
    todos:
      - id: graph-s5-rows
        content: Write bench/realtime/graph.ts to the counts in the table and its rows; done when the README holds five rounds of readings taken before any other change — see WP119 S5
        status: pending
      - id: graph-s5-scratch
        content: Share memory between scratch textures whose lists do not overlap; done when the bench scene's graphMemory falls by at least 15 percent with its grid unchanged — see WP119 S5
        status: pending
      - id: graph-s5-phone
        content: Add memoryless attachments and the f16, subgroup and packed-colour features; done when tests/gfx/graph-phone.ts matches one grid with each feature on and off — see WP119 S5
        status: pending
      - id: graph-s5-races
        content: Race the listed candidates and keep the winners; done when each has both sides' readings in the README and no graph row is over its budget without a written cause — see WP119 S5
        status: pending
  - id: graph-s6-noise
    title: WP119 S6 — noise a program and its shaders agree on
    goal: nish/gfx/noise gives a Nish program the same pattern WGSL_NOISE draws, so ground, rocks and grass can be placed on what the shader shows.
    verification: node tests/run.js gfx_noise && node tests/run.js gfx && node tests/run.js guide && node tests/run.js selfhost && WASI_SYSROOT=/usr node tests/run.js wasi && node tests/run.js instruction-coverage && node bench/run.mjs --instructions --check && node scripts/security-scope.mjs && node scripts/gen-reference.mjs --check && node examples/break-web/build.mjs --check && node docs/check-links.mjs && npm run check && npm run lint && npm run lint:dead
    issue: 4440
    todos:
      - id: graph-s6-module
        content: Write std/gfx/noise.ts with noiseHash2, noiseHash3, noise2, noise3 and noiseFbm2; done when tests/link/gfx_noise prints hand-worked values and builds under --deny-panics for the desktop and wasm32 — see WP119 S6
        status: pending
      - id: graph-s6-agree
        content: Compare it with WGSL_NOISE at 4,096 points; done when tests/gfx/checks/noise.js finds every hash equal and every smooth value within 1/4096 — see WP119 S6
        status: pending
      - id: graph-s6-record
        content: Add an instruction-count row and a section to docs/guide/using-nish/gfx-math.md that also points at Rng; done when the row is pinned and the guide's program runs — see WP119 S6
        status: pending
  - id: graph-s7-two-builds
    title: WP119 S7 — one game, a desktop recipe and a phone recipe
    goal: One small game shares its rules, level, controls, shapes and materials between a desktop and a phone build, runs in a browser, on the desktop and as a phone app, and a page downloads only the right build.
    verification: node tests/run.js gfx && node tests/run.js guide && node tests/run.js page-sizes && node tests/run.js selfhost && node examples/gfx/two-builds/build.mjs && node scripts/security-scope.mjs && node examples/gfx/demos/build.mjs --check && node examples/break-web/build.mjs --check && node docs/check-links.mjs && npm run check && npm run lint && npm run lint:dead
    issue: 4441
    todos:
      - id: graph-s7-pick
        content: Add gfxBuildFor to runtime/page-gfx.mjs and its .d.ts; done when the table of devices in the section picks the right build in a check and the other build is never fetched — see WP119 S7
        status: pending
      - id: graph-s7-game
        content: Write the game in examples/gfx/two-builds with one set of rules, scene and materials and two recipes; done when one recorded run of inputs ends in the same score in every build and each matches its own grid — see WP119 S7
        status: pending
      - id: graph-s7-detail
        content: Give the desktop build a high and a handheld detail, chosen by timing at load, and full play by gamepad; done when a check with planted timings picks each one, and the whole run plays from gamepad records at 1280 by 800 — see WP119 S7
        status: pending
      - id: graph-s7-native
        content: Link the desktop entry for Linux, Windows and macOS and the phone entry as an Android and an iPhone app; done when CI's gfx rows and both phone rows draw each one's grid — see WP119 S7
        status: pending
      - id: graph-s7-timing
        content: Build one self-contained timing file for each build; done when each runs in Chromium with the network off, the phone's at a phone's size, and both are attached to the run's report — see WP119 S7
        status: pending
      - id: graph-s7-guide
        content: Write docs/guide/using-nish/gfx-two-builds.md with its route; done when its program compiles and the guide checks pass — see WP119 S7
        status: pending
  - id: graph-s8-report
    title: WP119 S8 — a report that says what to fix first
    goal: One call prints where a graph's time and memory go, with a line of advice for each waste it finds, so a person or a model can make a game faster without guessing.
    verification: node tests/run.js gfx && node tests/run.js guide && node tests/run.js instruction-coverage && node tests/run.js selfhost && WASI_SYSROOT=/usr node tests/run.js wasi && node scripts/security-scope.mjs && node scripts/gen-reference.mjs --check && node examples/break-web/build.mjs --check && node docs/check-links.mjs && npm run check && npm run lint && npm run lint:dead
    issue: 4442
    todos:
      - id: graph-s8-text
        content: Write std/gfx/graph-report.ts with graphReport and its line in bench/instructions-exempt.txt; done when its text for a planted wasteful graph matches a golden, each line of advice disappears when its waste is fixed, and it builds under --deny-panics — see WP119 S8
        status: pending
      - id: graph-s8-guide
        content: Show a real report and what to do with it in docs/guide/using-nish/gfx-graph.md; done when the guide's program compiles and the guide checks pass — see WP119 S8
        status: pending
---

# WP119 — frames the GPU drives

## Context

A modern 3D engine makes everything at load, lets the GPU choose what to draw, and creates no GPU object during play. Nish can't hold one yet:

| Such an engine uses | Nish today |
| --- | --- |
| Dozens of shader files, often more than 64 KiB in all | `nish/gfx/pass` holds 64 KiB of shader text in all, 32 shaders and 8 compute shaders |
| Compute steps that read and write textures | `nish/gfx/pass` and `nish/gpu` give compute shaders buffers only |
| Hundreds of draws a view, each with a count the GPU writes | No indirect draw or dispatch in either half |
| Two colour targets and depth in one pass, one of them integer | One colour target |
| 3D textures, a mip chain written level by level, `r32uint` and `r32float` | None for targets |
| 8 storage buffers in a step | One in a draw; a compute shader sees all 8 declared |
| GPU timers and shader errors with line numbers | The first 256 bytes of an error, no timers outside `bench/realtime` |

`nish/gpu` could be extended instead, but its objects are handles closed by `using`, and a page's program is a set of exports called once a frame. [WP111](wp111-realtime-3d-pages.plan.md) decided for that reason that 3D goes on `nish/gfx`, and this plan keeps to it.

**Seeded random numbers already exist** as `Rng` in [std/random.ts](../../std/random.ts), and shader noise as `WGSL_NOISE` in [std/gfx/wgsl.ts](../../std/gfx/wgsl.ts). Only noise on the CPU is missing (S6).

## Approach

```mermaid
flowchart LR
  W[WP120 phone apps] --> S1[S1 steps] --> S2[S2 textures] --> S3[S3 draws] --> S4[S4 loading, errors, timers] --> S5[S5 speed and memory]
  S5 --> S7[S7 one game, two builds]
  S5 --> S8[S8 report]
  S6[S6 noise]
```

S6 can start at once. S1 waits for WP120 (#4429), which adds phone apps, and through it for WP114 (#4146): both edit the same runner. S1 to S5 run one after another, because each edits the same four files. WP116 S5 (#4292) also edits `runtime/page-gfx.mjs`; whichever lands second merges `main` and keeps both, as that plan says too.

1. **Declare once, replay.** A new module, `nish/gfx/graph`, takes the whole frame at load: resources, pipelines, and named **lists** of steps in the order they run. A frame only says which lists play. The page and the C shim keep the real objects and replay them, so a frame allocates nothing and Nish makes a handful of calls.
2. **Beside `nish/gfx/pass`, not instead of it.** `pass` records a different set of draws each frame through one fixed set of bindings, which suits a small game. `graph` is a fixed frame whose shaders have any bindings. The guide says which to use in one sentence. `graph` reuses `pass`'s `GFX_FORMAT_*`, `GFX_COMPARE_*`, `GFX_BLEND_*` and `GFX_CULL_*` constants, so no idea is spelled twice, and `pass`'s limits don't move.
3. **Ids, not handles.** Everything is an `i32` id, or -1 for a refusal, as in the rest of `nish/gfx`.
4. **Bindings come from the shader.** A pipeline's layout is read from its WGSL (`layout: "auto"` on the page, no layout given to wgpu-native). A program lists what goes in each binding of group 0 and describes nothing twice.
5. **Always full resolution.** A list that draws the screen draws it at the window's real pixels. This plan adds no scaling.
6. **Both halves or neither.** Every feature gives the same picture natively and in a browser, held to one grid. A phone app is the native half with nothing swapped out: the same C, the same wgpu-native and the same shaders.
7. **One set of code, two recipes.** A game keeps one set of scenes, materials and shaders. A **recipe** is the lists a frame plays and the numbers they use. A desktop and a phone get a recipe each, and anything not in a recipe is shared.

### Where games run

| Target | How | Drawn through | Build | Goal, at the screen's own resolution |
| --- | --- | --- | --- | --- |
| Windows | native, cross-linked from Linux, or a browser | Direct3D 12 | desktop | 120 fps, up to 240, on a gaming computer |
| Linux | native or a browser | Vulkan | desktop | the same |
| macOS | native, linked on a Mac, or a browser | Metal | desktop | 120 fps on a recent Mac |
| Steam Deck and other handhelds | the native Linux or Windows program | Vulkan or Direct3D 12 | desktop, at handheld detail | the screen's own rate: 60 or 90 on a Steam Deck, 120 on some others |
| Phones | an app (WP120), or a browser | Vulkan on Android, Metal on iPhone, or what the browser uses | phone | 120 in an app on a phone whose screen has it, and in Chrome on Android; 60 in Safari on an iPhone |

A handheld gets the desktop build because it has the same controls as a gamepad and the same graphics features, and only about a million pixels to fill on a Steam Deck. What changes is the amount of detail and the size of the text. S7 shows how a build picks its detail.

CI draws on Linux in software, on Windows with Microsoft's software GPU, and in an Android emulator on every one of these pull requests. macOS runs only for the Release PR or under the `ci:full` label, so **S1 to S5 and S7 carry `ci:full`** before they merge, and the `gfx (macos-latest, Metal)` and iPhone simulator rows must be green. WP120's two phone jobs play every program listed in `tests/gfx/phone-programs.json`; S1 to S5 and S7 each add theirs, with its grid, and touch no CI file for it.

### Rules for every stage

- Nothing in `nish/gfx/graph` allocates or creates a GPU object after `graphReady()` answers 1, but for a window resize. Nothing panics: each `std/` module builds under `--deny-panics`.
- A bad argument answers -1 or `false`. The page and the C shim check again everything they are given.
- A program that doesn't import `nish/gfx/graph` downloads nothing new but the few lines in `runtime/page-gfx.mjs`, and uses no more module memory.
- The `encoding`, `garbage`, `draw-data`, `first-paint` and `first-frame` rows of [bench/realtime](../../bench/realtime/README.md) may not get worse outside their noise band. Each stage gives both sides in its PR.
- A page file's ceiling in [scripts/page-sizes.mjs](../../scripts/page-sizes.mjs) is raised to its new size plus 3 percent, with both sizes in the PR.
- New storage names get a row in [section 4 of the WP111 note](../../docs/wp111-realtime-3d-pages.md#4-the-storage-keys), and the new page file one in section 6.
- wgpu-native v29.0.1.1 has no async pipeline creation, no `GetCompilationInfo` and no `WaitAny` (its `src/unimplemented.rs`; calling them aborts). No stage calls them.
- Methods are written from published ideas in our own structure.

**Shared (append-only):** `tests/gfx/phone-programs.json`, `src/checker/std-modules.ts`, `std/README.md`, `scalar.config.json`, `docs/security/README.md`, `docs/wp48-layout-survey.txt`, `scripts/page-sizes.mjs`, `docs/wp111-realtime-3d-pages.md` (sections 4 and 6), `tests/nish-cmp/**` (one new file a change), `tests/section-reads.json`, `tests/runner-costs.json`, `tests/shard-costs.json`, `bench/instructions-exempt.txt`, `bench/instructions.json`, `tests/suite/bench.js` (`EXEMPT_LINES`), `docs/guide/using-nish/standard-library.md`, `docs/guide/index.md`, `scripts/old-idioms.txt`, `tests/std-panics.json`. A count that follows a list is worked out again after a conflict.

**Generated, rebuilt by any stage and never edited by hand:** `tests/self/goldens/checked/**`, `docs/reference/**`, `docs/site/break/**`, `examples/break-web/help.ts`, `demos/**`, `std/gpu/sys.ts`.

## WP119 S1 — steps declared once, run by the GPU

**Owns:** `std/gfx/graph.ts` (new), `std/gfx.ts`, `std/gfx.wasm32.ts`, `src/features/module-storage/page.ts`, `runtime/gfx/**`, `runtime/page-gfx.mjs`, `runtime/page-gfx.d.ts`, `runtime/page-gfx-graph.mjs` (new), `runtime/page-gfx-graph.d.ts` (new), `examples/gfx/demos/build.mjs`, `scripts/ci-scope.mjs`, `docs/LANGUAGE.md`, `docs/security/gfx.md`, `docs/guide/using-nish/gfx-graph.md` (new), `docs/guide/using-nish/gfx-games.md`, `tests/gfx/checks/{graph,page-files}.js`, `tests/gfx/graph*` (new), `tests/gfx/start-files.mjs`, `tests/gfx/fake-page.mjs`, `tests/suite/{ci,gfx}.js`, `tests/ci-scope/related.js`, `tests/gfx.js`, `src/capabilities/c-symbols.ts`, `tests/gfx/checks/{harness,input,meshes,passes,screen,shadow,stream,write}.js`, `tests/gfx/*.c`

**Pre-approved:** `scripts/ci-scope.mjs` — add the one line `"runtime/page-gfx-graph.mjs",` beside `"runtime/page-gfx-mesh.mjs",`.

**Starts after** WP120 (#4429) has closed.

```ts
app.setup = (): void => {
  frame = graphBuffer(256, GRAPH_UNIFORM)
  parts = graphBuffer(PARTS * 32, GRAPH_STORAGE)
  counts = graphBuffer(16, GRAPH_STORAGE | GRAPH_INDIRECT)
  const code: i32 = graphShader("cull", CULL_WGSL)
  const count: i32 = graphCompute(code, "count")
  const move: i32 = graphCompute(code, "move")
  cull = graphList("cull")
  graphDispatch(count, graphBind(count, [frame, parts, counts]), 64, 1, 1)
  graphDispatchFrom(move, graphBind(move, [frame, parts]), counts, 0)
  graphClose()
}
app.draw = (alpha: f64): void => {
  graphWrite(frame, 0, FRAME, 0, 64)
  graphPlay(cull)
}
```

A page's entry also exports `start`, `setup` and `draw`, as `examples/gfx/demos/web/nave.ts` does, because on a page `runApp` only stores the settings and `startGfx` calls the exports.

| Call | What it does |
| --- | --- |
| `graphBuffer(bytes, use)` | Makes a zeroed buffer. `use` joins `GRAPH_UNIFORM`, `_STORAGE`, `_INDIRECT`, `_VERTEX`, `_INDEX` |
| `graphWrite`, `graphWriteInts`, `graphWriteBytes` `(buffer, to, data, at, n)` | Writes `f32[]`, `i32[]` or `u8[]` elements, at load or in a frame, before the frame's lists run |
| `graphShader(name, wgsl)` | Declares a WGSL module; the name is what errors use |
| `graphCompute(shader, entry)` | A compute pipeline |
| `graphBind(pipeline, slots)` | What each binding of group 0 holds, by position. -1 is a binding the shader doesn't have. Buffers, textures, views and samplers share one run of ids, so a slot is never ambiguous |
| `graphList(name)` | Opens a list. Lists run in the order they were declared, whatever order they are played in |
| `graphDispatch(pipeline, bind, x, y, z)` | A compute step in the open list; its answer is the step's id |
| `graphDispatchFrom(pipeline, bind, buffer, offset)` | The same, with x, y and z read from a buffer |
| `graphSize(step, x, y, z)` | Changes one step's size for this frame and later ones |
| `graphClose()` | Ends the declaration and starts the pipelines building |
| `graphReady()` | How much is built, 0 to 1. -1 when something failed |
| `graphPlay(list)` | Plays a list in this frame, once. `false` before `graphReady()` is 1 |
| `graphRead(buffer, offset, words)`, `graphReadInt(read, i)`, `graphReadFloat(read, i)` | Declares a read-back and answers its newest values, a few frames old |
| `graphError()` | The first error, or "" |
| `graphLimit(which)`, `graphFeature(which)` | What this GPU allows |

- **The six calls** beside `nishPageGfxMeshNew` in `PAGE_GFX_TEXT`. Each answers an id plus 1, or 1 for done, so the weak 0 is a refusal:

```ts
nishPageGfxGraphNew(kind: i32, spec: i32[], at: u32, n: u32): i32        // a resource, pipeline, bind, list or step, by kind
nishPageGfxGraphText(bytes: u8[], at: u32, n: u32, last: i32): i32       // shader text in windows: the name, a line break, the WGSL
nishPageGfxGraphFloats(buffer: i32, to: u32, data: f32[], at: u32, n: u32): i32
nishPageGfxGraphInts(buffer: i32, to: u32, data: i32[], at: u32, n: u32): i32
nishPageGfxGraphBytes(buffer: i32, to: u32, data: u8[], at: u32, n: u32): i32
nishPageGfxGraphAsk(what: i32, id: i32): i32                             // limits, features, progress in 1/1000, live objects
```

  An entry point's name goes in `spec` as bytes. Later stages add kinds and questions, never a call.
- **Lent, in windows.** Arrays are sent 65,536 elements at a time, as `gfxMesh` does, so a pinned `--memory` and the 1 MiB exchange area are enough.
- **Module storage,** linked only with the module: `GRAPH_PLAY` (one int a list), `GRAPH_SIZES` (four ints for each step `graphSize` names, 64 at most), `GRAPH_READS` (4,096 ints of read-back values) and `GRAPH_NOTE` (4,096 bytes of text from the runner). The page finds the module by `GRAPH_PLAY` in its layout.
- **Setup on a page.** Today `startGfx` runs a game's `setup` only inside `createGfxPasses`, which it calls only for a game that links `nish/gfx/pass` and exports `scene` or `post`. A game on the graph alone would never declare anything. The image, mesh and picture files are loaded in there too, so its `gfxImage` would answer a refusal as well. So the loading of all the optional GPU files and the one call of `setup` move out of `createGfxPasses` into a step of their own, which `startGfx` runs for a game with pass hooks or `GRAPH_PLAY` and hands to `createGfxPasses`. That function is exported, so it still does both itself when a caller doesn't pass the step's answer. Checks cover a game with the graph alone, the graph and an image made in `setup`, both kinds of hooks, and neither.
- **Where it runs.** The runner plays the graph in one command encoder before the frame's own passes and sprites. Nothing drawn after it may clear what it put in the window: S2 and S3 add the steps that draw there, and a frame that plays one loads the window from then on.
- **The device.** Both halves ask for `indirect-first-instance`, `timestamp-query`, `shader-f16`, `subgroups`, `rg11b10ufloat-renderable` and `float32-filterable` where the adapter has them, and for the adapter's own `maxBufferSize`, `maxStorageBufferBindingSize`, `maxStorageBuffersPerShaderStage` and `maxStorageTexturesPerShaderStage`. They always ask, because `startGfx` requests the device before the module has loaded and `gfxRun` opens it before `setup`. If that request is refused, both ask again with nothing. `requestGpu` in `runtime/page-gfx.mjs` and `nishgfx_device_request` in `runtime/gfx/nish-gfx.c` are the two places. The report in S8 says when a program uses more than WebGPU's default limits, so that a developer with a large GPU finds out before a player does.
- **Natively** the graph lives in a second C unit, `runtime/gfx/nish-gfx-graph.c`; `scripts/build.sh` links every `*.c` there. What it needs of the device struct moves to a private `runtime/gfx/nish-gfx-private.h`. `std/gfx.ts` lends it the device as `GfxMeshLend` does and calls one function a frame, `nishgfx_graph_play`. `nish-gfx.c` calls nothing in the new unit, because `tests/gfx.js` and several checks compile it alone. The check in `tests/gfx.js` that every C symbol of the shim is one `src/capabilities/c-symbols.ts` reserves reads both units from now on, and so covers what S3 to S5 add. The PR gives the size of a small gfx program before and after.

| Refused | Limit |
| --- | --- |
| Buffers, shaders, pipelines, binds | 256, 64, 128, 512 |
| Lists, and steps in all lists together | 64, 4,096 |
| Shader text in all | 2 MiB; the parts of it that repeat are the program's to join |
| A buffer | 0 bytes, not a multiple of 4, or over `graphLimit(GRAPH_LIMIT_BUFFER)` |
| A write | off a multiple of 4 bytes or past the buffer's end |
| A size from a buffer | a buffer without `GRAPH_INDIRECT`, or an offset off a multiple of 4 or past its end |
| Any declaration after `graphClose` | always |
| Read-backs | 4,096 words in all, from a buffer with `GRAPH_STORAGE` |

- **Checks,** in `tests/gfx/checks/graph.js`: the program above, whose second step's size is written by the first, reads the same numbers back on both halves; a list played twice runs once; lists played in the wrong order run in the declared one; a step of a list that wasn't played doesn't run; one mutant for each guard. `tests/gfx/start-files.mjs` shows that a game without the module never asks for the file.

## WP119 S2 — every kind of texture

**Owns:** `std/gfx/graph.ts`, `std/gfx.ts`, `std/gfx.wasm32.ts`, `runtime/gfx/**`, `runtime/page-gfx.mjs`, `runtime/page-gfx.d.ts`, `runtime/page-gfx-graph.*`, `docs/security/gfx.md`, `docs/guide/using-nish/gfx-graph.md`, `tests/gfx/checks/graph*.js`, `tests/gfx/graph*`, `tests/gfx/fake-page.mjs`, `tests/gfx/grids/graph-*.txt` (new)

**Starts after** S1.

```ts
const far = new GraphTextureDesc(GFX_FORMAT_R32F, GRAPH_SAMPLED | GRAPH_WRITTEN)
far.divide = 2            // half the window's width and height
far.levels = GRAPH_ALL_LEVELS
const chain: i32 = graphTexture(far)
const second: i32 = graphView(chain, 1)   // level 1 alone
```

- **`GraphTextureDesc`** has `format`, `use`, `width`, `height`, `depth`, `levels`, `samples` and `divide`. With `divide` above 0 the size is the window's divided by it, rounded down, at least 1; with 0 it is `width` by `height`. `depth` above 1 makes a 3D texture.
- **Uses:** `GRAPH_SAMPLED`, `GRAPH_WRITTEN` (a storage texture) and `GRAPH_TARGET`.
- **`graphView(texture, level)`** is one mip level as a slot for `graphBind`. A texture's own id is all its levels.
- **`graphSampler(filter, wrap, compare)`:** nearest or linear, clamp or repeat, and a comparison or none, 32 at most.
- **`graphDispatchOver(pipeline, bind, texture, level, groupX, groupY)`** runs one group for each `groupX` by `groupY` texels, rounded up, and follows the window. A full-screen step is written once and is right at every size.
- **Levels that come and go.** A window's mip chain has more levels at a larger size, and steps are declared once. So a program declares `graphView(chain, level)` and its step for as many levels as the largest window needs, 15 at most. A step whose bind holds a level the texture doesn't have at this size is skipped, and it runs again when a resize brings the level back. Reading the whole chain is always allowed.
- **A resize** remakes the textures with a `divide`, their views, binds and bundles, and nothing else. `graphResized()` answers whether this is the first frame at a new size, so a program can drop what it had gathered over time.
- **`graphShow(texture)`** is a step that fills the window, pixel for pixel, from a texture of the window's own size. A frame that plays one is a window frame in the sense of `GFX_TARGET_WINDOW`: no scene pass and no upscale. Sprites, and so a HUD, still draw on top. It refuses a texture whose `divide` isn't 1.

| Format | Sampled | Written | Target |
| --- | --- | --- | --- |
| `GFX_FORMAT_RGBA8` | yes | yes | yes |
| `GFX_FORMAT_RGBA8_SRGB` | yes | no | yes |
| `GFX_FORMAT_RGBA16F` | yes | yes | yes |
| `GFX_FORMAT_R32F` (new) | yes, unfiltered unless the GPU has `float32-filterable` | yes | yes |
| `GFX_FORMAT_R32U` (new) | yes, as integers | yes | yes |
| `GFX_FORMAT_RG11B10F` (new) | yes | no | with the feature |
| `GFX_FORMAT_DEPTH32F` | yes | no | as depth, in S3 |

The new constants live in `std/gfx/graph.ts` with WebGPU's own values, as `pass`'s do. Any pair the table says no to is refused, and so are 3D targets, 256 textures and views in all, a side over the GPU's limit, and one level bound both to read and to write in one bind.

- **Checks.** One texel of each allowed pair is written and read back through a buffer. A mip chain is built level by level, and rebuilt with one level fewer and one more after resizes. A 3D texture is filled and sampled between slices. A picture made by compute is resized from 320 by 180 to 200 by 300 and back.

## WP119 S3 — drawing what the GPU chose

**Owns:** as S2, and `tests/gfx/windows.js`, `tests/gfx/windows-readback.mjs`, `.github/workflows/ci.yml`

**Pre-approved:** `.github/workflows/ci.yml` — add the one line `build/test/gfx-windows/graph-culled.exe` to the paths `gfx-windows-link` uploads.

**Starts after** S2.

```ts
const look = new GraphDrawingDesc(code, "vs", "fs")
graphVertex(look, 0, GRAPH_F32X3, 0)      // location, format, byte offset
look.stride = 16
look.targets = [GFX_FORMAT_R32U, GFX_FORMAT_RGBA16F]
look.depth = GFX_FORMAT_DEPTH32F
look.compare = GFX_COMPARE_GREATER
const solid: i32 = graphDrawing(look)

graphList("solid")
graphPass([ids, normals], depth, GFX_LOAD_CLEAR)
graphDrawIndexedFrom(solid, bind, vertices, indices, args, 0)
```

- **`GraphDrawingDesc`** has the shader and entries, `stride`, `targets` (up to 4), `depth`, `compare`, `write`, `bias`, `slope`, `cull`, `blend` and `samples` (1 or 4). No targets and no fragment entry is a depth-only pipeline.
- **Vertex formats:** `f32` by 1 to 4, `f16` by 2 and 4, `unorm8` by 4, `snorm8` by 4, `snorm16` by 2 and 4, `u32`. A normal in 4 bytes and a UV in 4 bring a usual 32-byte vertex to 20, which is worth most on a phone. A shader that reads no vertex buffer has `stride` 0.
- **Indices** are 16 or 32 bits, by `look.wide`.
- **`graphPass(targets, depth, load)`** opens a render pass in the open list. Targets are textures or views. `graphPassClear(r, g, b, a, depth)` sets what it clears to. `graphPassInto(target)` resolves a pass of 4 samples. `graphPassKeeps(colour, depth)` says what must survive the pass, both by default. `GRAPH_WINDOW` as the only target is the window itself.
- **Draws:** `graphDraw(pipeline, bind, vertices, count, instances)`, `graphDrawIndexed(pipeline, bind, vertices, indices, first, count, instances, firstInstance)`, and `graphDrawFrom` and `graphDrawIndexedFrom`, which take a buffer and an offset for all of the numbers.
- **Bundles, always.** Every pass is fixed once the graph closes, so the page records each one's draws into a render bundle at load and plays that. Natively the pass is replayed in C.
- **`firstInstance` from a buffer** other than 0 needs `indirect-first-instance`. `graphFeature(GRAPH_FEATURE_FIRST_INSTANCE)` says whether it is there. Without it WebGPU draws nothing for such a draw, and the guide says so.

| Refused | |
| --- | --- |
| A pass | targets of different sizes or sample counts, over 4 targets, a target without `GRAPH_TARGET`, `GRAPH_WINDOW` beside another target |
| A draw | outside a pass, formats or samples unlike its pass's, a buffer without the use it needs, a range past a buffer's end |
| A dispatch | after `graphPass` in the same list; a list holds dispatches, or passes, or dispatches and then passes |

- **The window keeps it.** Every branch of `createGfxRenderer`'s frame starts by clearing the window today, except the one for `GFX_TARGET_WINDOW`. A frame that plays a list with a `GRAPH_WINDOW` pass or a `graphShow` takes that branch's way in both runners: no scene pass, no upscale, and sprites drawn over with `load`. Checks cover each with and without sprites, and a frame that plays neither.
- **Checks.** `tests/gfx/graph-culled.ts` has 2,000 boxes. A compute step tests each against the view and writes the counts, a depth-only pass draws the shadow map, and a pass with an integer and a float target draws the rest. The grid is taken from the shown picture, and the counts are read back and equal those of a loop in Nish. The same program is linked for Windows by the `gfx windows` section and its counts and picture are checked by `tests/gfx/windows-readback.mjs`, so indirect draws are proven on Direct3D 12. That file runs with no checkout, so the values it compares are written in it.

## WP119 S4 — loading without a freeze, clear errors and timers

**Owns:** `std/gfx/graph.ts`, `std/gfx.ts`, `std/gfx.wasm32.ts`, `runtime/gfx/**`, `runtime/page-gfx-graph.*`, `runtime/page-gfx.mjs`, `src/capabilities/c-symbols.ts`, `docs/security/gfx.md`, `docs/guide/using-nish/gfx-graph.md`, `tests/gfx/checks/graph*.js`, `tests/gfx/graph*`, `tests/gfx/fake-page.mjs`

**Starts after** S3.

- **Compiling.** The page starts every pipeline at once with the `Async` calls. Natively one worker thread (`SDL_CreateThread`) calls wgpu-native's plain calls, because it has no async ones, and hands the results over before a frame. Sprites draw all the while, so a loading picture can move. If a backend proves unsafe with a second thread, that backend builds one pipeline a frame, and the security record says which.
- **`graphClear()`** releases everything the graph holds once the GPU has finished with it, and opens it again. This is how a game loads its next level. The old level's memory is freed before the new one asks for any.
- **Errors.** `graphErrors()` is how many there are, up to 16, and `graphErrorText(i)` answers one:

```text
shader "rocks", line 41, column 9: unresolved value 'colr'
    let tint = colr * 0.5;
```

  The page reads `getCompilationInfo`. Natively the place comes from the message of wgpu-native's WGSL parser, which names a line and column; a message without one keeps its text and has line 0. The error ring in `runtime/gfx/nish-gfx.c` keeps 255 bytes a report, so the graph keeps its own copy of up to 2 KiB. Wording differs between the two halves. The shader's name and line don't.
- **Timers.** Each list has a start and an end stamp, resolved and read without waiting. `graphListMs(list)` is the middle of the last 15 readings, and -1 with no `timestamp-query`. Browsers round these times, so the guide says that one below 0.1 ms isn't a measurement.
- **`graphMemory()`** is the bytes of every buffer and texture the graph holds, worked out from their sizes. **`graphMade()`** is how many GPU objects were made since `graphReady()` first answered 1, which stays 0 but for a resize.
- **`graphName(id, name)`** names a buffer or texture for a report, and `graphCount(kind)`, `graphBytes(id)`, `graphUses(id)` and `graphSpan(id)` answer how many there are, what one takes, how many binds hold it, and the first and last list that touch it. S8's report is written with these alone.

## WP119 S5 — faster frames and less memory

**Owns:** as S4, and `bench/realtime/graph.ts` (new), `bench/realtime/graph.mjs` (new), `bench/realtime/rows/graph-*.mjs` (new), `bench/realtime/README.md`, `bench/realtime/{page,run}.mjs`, `tests/suite/bench.js`, `tests/gfx/grids/graph-*.txt`

**Starts after** S4.

The scene is made in code to the counts below, which are those of a demanding game, and may not be made smaller to meet a target:

| What | Count |
| --- | --- |
| Lists declared, lists played in a frame, and steps other than draws played | 22, 18 and 40 |
| Draws whose numbers come from a buffer | 1,200 over two views |
| Full-window textures | 16: 6 of 4 bytes a pixel and 10 of 8, with 2 kept from frame to frame, and three pairs of 8 that are never needed at once |
| Bytes written a frame | 1 KiB |

These are **targets to measure,** on the four-core cloud machine the other rows use:

| Row | Target | Why |
| --- | --- | --- |
| `graph-encoding`, p50 and p99 | no slower than the same frame written by hand in JavaScript, read in the same rounds | A frame at 240 Hz is 4.2 ms, and the game needs most of it |
| `graph-garbage` | 64 B a frame more than the same page with nothing to play | The page's own frame loop makes about 560 B today, over its budget (#4039), and none of it is the replay's |
| `graph-ready`, from `graphClose` to `graphReady()` 1, for 30 pipelines | recorded | Software compile times say little about a real GPU |
| `graph-memory`, at 1920 by 1080 | 15 percent below the same scene with nothing marked scratch | The 16 take 104 bytes a pixel, about 216 MB. The three pairs are 24 of the 104, so sharing can save at most 23 percent |

The rows are committed and read for five rounds before anything else changes.

- **Scratch textures.** `GRAPH_SCRATCH` marks a texture whose contents matter only within one frame. Lists always run in declared order, so the first and last list to touch each one is known when the graph closes. Two of the same size, format, levels and samples whose spans don't overlap become one texture. The two uses are joined. Sharing is only safe if what a list reads was written in the same frame, and a program may leave a list out. So the graph notes, at close, which lists write each scratch texture before a given list reads it, and `graphPlay` can't know the rest of the frame. The runner therefore checks at the end of the frame's calls, with one bit a list: a played list whose scratch input no played list wrote is skipped, and `graphError()` names the list and the texture. A pass that loads a scratch target counts as reading it. A check plays the reader without its writer and finds the step skipped, not a stray picture.
- **Memoryless attachments.** A scratch target that is only drawn into and resolved within one pass gets `TRANSIENT_ATTACHMENT` where the browser has it (Chrome 146), so a phone never gives it memory. Elsewhere it is an ordinary texture. wgpu-native v29 doesn't map that use, so natively, phone apps included, it is an ordinary texture whose contents `graphPassKeeps` lets the GPU throw away, which saves the bandwidth but not the memory.
- **Features a shader may use** when `graphFeature` says so: `f16`, subgroups, `RG11B10F` targets. The program picks its shader text in `setup`; the module adds no switch of its own.
- **Races.** Each is read against the plain way and stays only where it wins outside the band:

| Candidate | Where |
| --- | --- |
| Neighbouring draws from one buffer as `wgpuRenderPassEncoderMultiDrawIndexedIndirect` | desktop |
| Neighbouring compute lists in one compute pass, where no timer splits them | both |
| Skipping a pipeline or bind that is already set | both |
| Two or four compile threads in place of one | desktop |
| A bundle for each pass against one for each pipeline within it | page |

- **CI** checks that the group answers, not how fast, in a check of its own in `tests/suite/bench.js` whose limit is set from the slowest of five readings. The plain `--quick` run leaves the group out and says so. If WP114 S6 has added that to `bench/realtime/run.mjs` for its `big` group, this one uses it; if not, this stage adds it.

## WP119 S6 — noise a program and its shaders agree on

**Owns:** `std/gfx/noise.ts` (new), `tests/link/gfx_noise*/**` (new), `tests/gfx/checks/noise.js` (new), `tests/gfx/noise*.ts` (new), `bench/std-gfx-noise.*` (new), `docs/guide/using-nish/gfx-math.md`

**Starts** at once.

| Call | Same as in `WGSL_NOISE` |
| --- | --- |
| `noiseHash2(x, y)`, `noiseHash3(x, y, z)` | `gfxHash2`, `gfxHash3` |
| `noise2(x, y)`, `noise3(x, y, z)` | `gfxNoise2`, `gfxNoise3` |
| `noiseFbm2(x, y, octaves)` | `gfxFbm2` |

- Numbers go in and come out as `f64`. The hash is whole-number work, so it is exactly the shader's: each place is floored, turned into an `i32` and mixed as `u32`, which wraps by its type. The smooth ones are worked in `f64`, and the shader's in `f32`, so they differ in the last bits.
- A place beyond ±2^24 is outside what an `f32` holds exactly. The comment says the two sides part there.
- Nothing allocates. Bilinear corners are plain locals.
- The guide points to `Rng` for a sequence of random numbers and to this for a pattern over space.

## WP119 S7 — one game, a desktop recipe and a phone recipe

**Owns:** `examples/gfx/two-builds/**` (new), `runtime/page-gfx.mjs`, `runtime/page-gfx.d.ts`, `docs/guide/using-nish/gfx-two-builds.md` (new), `docs/guide/using-nish/gfx-games.md`, `docs/security/gfx.md`, `tests/gfx/checks/two-builds.js` (new), `tests/gfx/two-builds*` (new), `tests/gfx/grids/two-builds-*.txt` (new), `tests/gfx/windows.js`, `tests/gfx/windows-readback.mjs`, `.github/workflows/ci.yml`

**Pre-approved:** `.github/workflows/ci.yml` — add the one line `build/test/gfx-windows/two-builds.exe` to the paths `gfx-windows-link` uploads.

**Starts after** S5.

This is how a game covers both with one set of code.

| File | In |
| --- | --- |
| `rules.ts`: the ball, the coins, the score, the clock | both builds |
| `level.ts`: the platforms, as places and sizes | both |
| `controls.ts`: "left", "right", "jump" from keys, a gamepad or a touch | both |
| `scene.ts`: shapes, their simpler versions, materials, and the buffers that hold them | both |
| `shaders.ts`: materials, noise, sun and shadow lookup, culling, the final colour | both |
| `desktop.ts`: `App`, wide layout, and the desktop recipe: several targets, a 2,048 shadow map and gathered light | desktop |
| `phone.ts`: `App`, tall layout with thumb buttons, and the phone recipe: one forward pass | phone |

- **The rules draw nothing and read no device.** They import neither `nish/gfx/graph` nor either entry; a check fails if they do. A recorded run of inputs ends in the same score, coins and place in both builds.
- **An entry holds only its recipe and layout.** A material or a shape found in an entry fails a check. `build.mjs` prints how many lines each build has and what share both use, and the guide shows the figure. A small game has a lower share than a large one, because its recipes don't get longer with its content.
- **One phone build, three ways to run it.** The Android app, the iPhone app and the phone's browser all use `phone.ts`. Nothing in it asks which one it is.
- **The phone's drawing:** one pass at the screen's real pixels, 4 samples in targets that aren't kept, resolved straight to the window, 20-byte vertices, light worked out per vertex at load, one 1,024 shadow map drawn once, at most 100,000 triangles and 150 draws. A phone's GPU has least to spare in memory traffic, and full-window targets that later lists read are what costs it most.
- **Detail, in the desktop build.** `desktop.ts` has two records of numbers, `HIGH` and `HANDHELD`: shadow size, light quality, how soon a far shape gets simpler, and how much grass. They change no rule and never the resolution. Behind the loading picture the game draws 30 frames at high detail and reads `graphListMs`. If they take more than 70 percent of the screen's frame (`App.refreshHz` natively), it calls `graphClear()` and declares again at handheld detail. With no timers it starts at high, and a setting changes it either way.
- **Handhelds.** Everything, menus included, works from a gamepad. No letter is under 12 pixels tall at 1280 by 800. The native Linux program is what a Steam Deck runs; the Windows one is for the others.
- **`gfxBuildFor({ desktop, phone })`** in `nish/page/gfx` answers one of the two addresses, so the other is never fetched. It answers `phone` when the main pointer is coarse (`matchMedia("(pointer: coarse)")`), and `desktop` otherwise. The page may ask for one by name, for a link or a settings menu.

| Device | Main pointer | Build |
| --- | --- | --- |
| Android phone, iPhone, tablet | coarse | phone |
| Laptop with a touch screen | fine | desktop |
| Desktop computer | fine | desktop |
| A handheld's browser, with touch as its main pointer | coarse | phone, unless the page asks for desktop; the native program is the better one there |
| No `matchMedia` | none | desktop |

- **Targets on a real phone,** for the owner to read, because no cloud machine has one: 8.3 ms a frame of CPU and GPU together at the screen's own resolution, under 150 MB of GPU memory by `graphMemory()`, and a first download inside the `first-paint` budget of 100 kB. An Android phone with a 120 Hz screen should show 120, in the app and in Chrome, and so should the app on an iPhone whose screen has it. Safari on an iPhone holds pages to 60 unless its owner changes a setting, so there the frame's own time is the number to read, not the rate.
- **`build.mjs`** writes to `build/two-builds/` and commits nothing. It makes the real site, one page and two builds, which is what the check of "the other build is never fetched" opens. It also makes one self-contained file for each build, to time on a device: the wasm goes in as base64 and is handed to `startGfx` as a blob address, and each page file it needs goes in as a `data:` module under a bare name in an import map, with the `./page-…` specifiers rewritten to those names. A check opens each file with the network off.
- **The timing files** have a 20-second test and a **Copy numbers** button. They are not added to the demo gallery.
- **A Steam Deck reading** is taken the same way: the native Linux program prints the same numbers after its test. The target is the screen's own rate at 1280 by 800.
- **The run doesn't wait for a phone or a handheld.** A reading over a target becomes a follow-up.

## WP119 S8 — a report that says what to fix first

**Owns:** `std/gfx/graph-report.ts` (new), `tests/gfx/checks/report.js` (new), `tests/gfx/report*` (new), `docs/guide/using-nish/gfx-graph.md`

**Starts after** S5, and can run beside S7.

`graphReport()` in `nish/gfx/graph-report` answers a page of text for the person or the model writing the game. It is a module of its own, so a game that doesn't import it pays nothing. It lists each list with its time and share, each resource with its size, largest first, and one plain line of advice for each of these it finds:

| Found | It says |
| --- | --- |
| A resource no bind uses | its name, its bytes, and to delete it |
| A texture written and read within one frame, not marked scratch | what marking it would save |
| A list that takes over a quarter of the frame | its name and time, as the first place to look |
| Objects made during play | how many |
| A limit above WebGPU's default in use | which one, and that some devices will refuse it |
| No timers on this GPU | that times are missing, and why |

The times are only as good as the browser's rounding, and the text says when a list is too short to measure. It makes one string a call and is meant for a key press, not for every frame.

The golden is checked in `tests/gfx/checks/report.js`, on both halves, with the times masked: a graph exists only where there is a GPU, so a `tests/link` case would see refusals alone.

## Decisions

- **Approved:** by the owner, 2026-12-29, against main @ 334343c8d246ffda82193ec7fc2de561da2e008b
- **Always full resolution.** Said 2026-12-29. No stage may lower the resolution to meet a rate.
- **Each game sets its own device goal.** Said 2026-12-29: the demos so far are for a gaming computer, and other games should reach 120 fps on a phone with different graphics.
- **One game, one set of code, two recipes.** Asked 2026-12-29: first a build for each kind of device with shared rules, then, to share 95 percent or more of an engine's code, shared scenes, materials and shaders too, with only the frame's recipe and layout differing.
- **Browser and desktop together, in every stage.** Asked 2026-12-29: both, or the web page first.
- **Phone apps come first.** Said 2026-12-29: WP120 is finished before S1 starts.
- **120 in a phone app and in Chrome on Android, 60 in Safari on an iPhone,** with frames under 8.3 ms on all. Asked 2026-12-29.
- **After WP120, before WP117.** Asked 2026-12-29.
- **The one new line in `scripts/ci-scope.mjs`, and two file names in the Windows upload list of `.github/workflows/ci.yml`, may merge without asking.** Asked 2026-12-29. Any other change to a CI file waits.
- **Assumed:** the names `nish/gfx/graph`, `nish/gfx/graph-report`, `nish/gfx/noise` and `gfxBuildFor`, and the number WP119.
- **The targets are** Windows, Linux, macOS, the web, Steam Deck and other handhelds, and phones, native and web. Said 2026-12-29.
- **The owner can take readings** on a gaming computer, a Steam Deck or other handheld, and an Android phone at 120 Hz. There is no Mac, so an iPhone is seen only in CI's simulator. Asked 2026-12-29. No stage waits for them; the run's report says what to open on each.
- **Assumed:** handhelds run the native desktop build at a lower detail, not a third build.
- **Assumed:** a tablet gets the phone build.
- **If a second compile thread fails on a desktop backend:** that backend compiles one pipeline a frame.
- **If memory sharing changes a picture:** the pair is not shared, and the reason is a rule in the module, not a note.

**Run:** merges on its own · report as a file · deadline 24h
**Before the run:** WP120 (#4429) closed for S1. S6 needs nothing.

## Acceptance

1. One program declares 2,000 boxes, lets the GPU choose which to draw, and gives the same picture on the desktop and in headless Chromium.
2. After `graphReady()` answers 1, 600 frames make no GPU object and add at most 64 B of garbage each to what the page makes with nothing to play.
3. A shader with a mistake is reported with its own name and the right line on both halves.
4. A loading picture keeps moving while 30 shaders compile.
5. The full-window textures of the engine-sized scene take at least 15 percent less memory, with the same picture.
6. One recorded run of a game ends the same in its desktop and phone builds, and a phone never downloads the desktop build. The desktop build draws the same picture natively on Vulkan, Direct3D 12 and Metal, and plays through with only a gamepad. The phone build draws its picture in a browser, in the Android emulator and in the iPhone simulator.
7. Every picture check that exists before this package is unchanged, and the small scene's `encoding`, `garbage`, `draw-data`, `first-paint` and `first-frame` rows are no worse outside their bands.
8. Every new `std/` function builds under `--deny-panics` for the desktop and wasm32.

## Out of scope

- An engine: materials, lighting, styles or a scene format. This plan gives one what it stands on.
- Building for a phone at all, which WP120 does.
- Packaging for a store, Steam's own features (achievements, cloud saves, its controller settings) and Steam Deck certification.
- Raising the limits of `nish/gfx/pass`, or drawing a graph's textures from it.
- Bind groups other than 0, pipeline constants, stencil, texture compression, cube maps, multi-draw in the browser and ray tracing hardware.
- A WebGL fallback, declined in #3795.
- The demo gallery page. The owner asked to leave it for later.
- Shape builders, which [WP117](wp117-models-and-pictures-in-code.plan.md) adds.

## Tests

| What | Like |
| --- | --- |
| `tests/gfx/checks/graph*.js`, over programs in `tests/gfx/graph*.ts` | [tests/gfx/checks/meshes.js](../../tests/gfx/checks/meshes.js): one grid for both halves, and a mutant for each guard |
| A frame's calls over a fake device | [tests/gfx/fake-page.mjs](../../tests/gfx/fake-page.mjs) |
| Files a page asks for | [tests/gfx/checks/page-files.js](../../tests/gfx/checks/page-files.js) |
| Plain functions (S6) | `tests/link/gfx_shapes` and its `_wasm` twin |

## Verification

Each stage's `verification` line lists its commands. The `gfx` checks need a GPU adapter: in a cloud session `apt-get install mesa-vulkan-drivers libvulkan1` gives the software one CI uses, and `scripts/fetch-gfx.sh` the libraries. A skip is not a pass, so the skip counts of CI's `gfx` rows are read. A new grid is made there and looked at as a picture before it is committed. S1 to S5 and S7 also run:

```bash
node bench/realtime/run.mjs
```
