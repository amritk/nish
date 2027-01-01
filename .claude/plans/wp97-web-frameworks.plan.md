---
name: WP97 — Nish in Vite apps and every Vite-based framework
overview: A Nish module can already reach a Vite page as wasm, but no Vite app can call Nish from server code, and no component can react to a Nish module's state. Target Vite itself rather than named frameworks. Add a socket-free request entry (HTTP/1.1 bytes in and out over the existing codec and serve.ts handler), a Web Fetch adapter over a Node addon, SSR entries in nish/vite, and a framework-neutral store with thin React, Vue and Solid bindings. Then replace that store with one built on nish/signals (S9 to S14), where one Nish class holds the state for a nish/ui app and for a web page. Any Vite meta-framework (Nuxt, TanStack Start, SolidStart, SvelteKit, Astro, React Router) then uses Nish through the seams they all share, while component rendering stays with the framework.
priority: 310
labels: [ready]
issue: 2716
stages:
  - id: s1-design
    title: WP97 S1 — the design note, the Vite seams and a measured spike
    goal: docs/wp97-web-frameworks.md fixes the request ABI, the server adapter, the store contract and how nish/vite tells client from server loads, and records how each Vite meta-framework reaches those seams, backed by a hand-built spike.
    verification: the note exists with every section the stage lists, each framework recipe is run by hand at a recorded version, its spike figures name their commit and command, and node docs/check-links.mjs passes
    issue: 2717
    todos:
      - id: s1-seams
        content: Write the Vite seams in docs/wp97-web-frameworks.md (the ssr load flag and Vite's environments, the Web Fetch handler) and the supported Vite range — see WP97 S1
        status: completed
      - id: s1-recipes
        content: Record, for Nuxt, TanStack Start, SolidStart, SvelteKit, Astro and React Router, the server-route form that takes a Web Request and the client import, each run by hand at a recorded version — see WP97 S1
        status: completed
      - id: s1-abi
        content: Fix the request ABI (one exported function, a u8[] holding an HTTP/1.1 request in and one holding the response out) and the nishRoute signature in the note — see WP97 S1
        status: completed
      - id: s1-store
        content: Fix the store contract the nish/vite loader adds (subscribe as Svelte's store contract states it, plus a version) and when it fires, in the note — see WP97 S1
        status: completed
      - id: s1-spike
        content: Build the spike (a plain Vite SSR route answered by a Nish addon, and a React component reading a wasm module through useSyncExternalStore), commit its route bench so it reruns from main with --rounds 5 or more by default, and record 5+ interleaved rounds per side with medians, spread, the A-vs-A band, the CPU model and a reachable commit, and the byte copies per request each way — see WP97 S1
        status: completed
      - id: s1-nongoals
        content: Record the non-goals in the note and in docs/FAQ.md (no component rendering, SSR or hydration in Nish, no JSX or SFCs) with the reason — see Out of scope
        status: completed
  - id: s15-async-exports
    title: WP97 S15 — an async export runs to its end in a Node addon
    goal: An exported async function that really waits links and answers correctly through --emit-napi-async, both as name(x) and as nameAsync(x), with each thread that runs one holding its own executor state.
    verification: node tests/run.js napi && node tests/run.js async && node tests/run.js budget && node tests/run.js c-symbols && node tests/run.js selfhost && WASI_SYSROOT=/usr node tests/run.js wasi && node scripts/security-scope.mjs && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs
    issue: 4609
    todos:
      - id: s15-repro
        content: Reproduce the fault on main first (an exported async function that awaits sleep, built and linked as an addon) and keep it as a tests/link case that fails without this change — see WP97 S15
        status: pending
      - id: s15-thread-state
        content: Give each thread its own executor state in runtime/runtime-async.c under NISH_THREADS, leaving a build without threads as it is, with a test of several calls waiting at once — see WP97 S15
        status: pending
      - id: s15-entry
        content: Emit an entry for each exported async function in an addon build that runs its task to the end, drains what it spawned, and returns the plain result for the shim to copy — see WP97 S15
        status: pending
      - id: s15-record
        content: Extend docs/security/async.md and docs/security/napi.md, the design note's dispatch signature and the two guide pages that describe async and addon exports — see WP97 S15
        status: pending
  - id: s2-dispatch
    title: WP97 S2 — nish/net/dispatch, one request answered with no socket
    goal: std/net/dispatch.ts parses a whole HTTP/1.1 request from bytes with the existing codec, routes it, runs the program's serve.ts handler to completion and writes the response as bytes, so any host can drive the same handler a native server runs.
    verification: node tests/run.js net_dispatch && node scripts/security-scope.mjs && node scripts/gen-reference.mjs --check && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs
    issue: 2718
    todos:
      - id: s2-module
        content: Add dispatch to std/net/dispatch.ts over http1-codec, Router and serve.ts Request and Response, taking serve's own ServeLimits (no second limits class) and refusing a malformed or over-cap request with the status serve answers (400, 413, 431, 500) — see WP97 S2
        status: pending
      - id: s2-run
        content: Make dispatch an async function that awaits the handler, with no socket loop, and drive it through an addon as well as from Nish — see WP97 S2
        status: pending
      - id: s2-tests
        content: Add tests/link/net_dispatch, driving the same handler through serve over TCP and through dispatch from bytes and comparing every answer byte for byte — see WP97 S2
        status: pending
      - id: s2-record
        content: Extend the HTTP server security record's scope to std/net/dispatch.ts with its findings and bounds, each citing the case that fails without it — see WP97 S2
        status: pending
  - id: s3-addon-bytes
    title: WP97 S3 — byte arrays and strings through name-Async addon exports
    goal: An --emit-napi-async export taking and returning a u8[] or a string works through its name-Async wrapper by a malloc-ed copy, so dispatch runs off Node's event loop. This takes over the deferred WP24 S4 and closes it.
    verification: node tests/run.js napi && node scripts/security-scope.mjs && npm run check && npm run lint
    related: [1959]
    issue: 2719
    todos:
      - id: s3-copy
        content: Copy u8[] and string arguments and results across the name-Async shim in src/interop/napi.ts by a malloc-ed copy, freed on every path — see WP97 S3
        status: completed
      - id: s3-tests
        content: Extend tests/link/range_export_napi_async with byte, string and empty arguments and results, and a check that a failed copy rejects the promise — see WP97 S3
        status: completed
      - id: s3-close
        content: Record the stage in docs/wp24-async.md and the N-API security record, mark WP24 S4 as moved here in wp24-async.plan.md, and close its issue when this lands — see WP97 S3
        status: completed
  - id: s4-node-adapter
    title: WP97 S4 — nish/node, a Web Fetch adapter and an addon build helper
    goal: A JS project calls buildAddon to compile a Nish entry to a .node addon with its .d.ts, and nishRoute(addon) gives a (req Request) => Promise of Response function that any Fetch-style server route mounts.
    verification: node tests/run.js node_route && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs
    issue: 2720
    todos:
      - id: s4-dts
        content: Write a .d.ts beside the --emit-napi shim, naming each export and its Async form with the JS types the shim takes and gives — see WP97 S4
        status: pending
      - id: s4-build
        content: Add buildAddon to runtime/node-route.mjs, running nish with --emit-napi-async and scripts/build.sh with --profile napi into a cache keyed like nish run's, and export it as nish/node — see WP97 S4
        status: pending
      - id: s4-adapter
        content: Add nishRoute to runtime/node-route.mjs, writing a Web Request as HTTP/1.1 bytes, calling the dispatch export's Async form and reading the bytes back into a Web Response — see WP97 S4
        status: pending
      - id: s4-tests
        content: Add tests/link/node_route, driving nishRoute with Node's own Request over the S2 handler and comparing with a native serve of the same program — see WP97 S4
        status: pending
  - id: s5-vite-server
    title: WP97 S5 — nish/vite server entries, for any Vite SSR build
    goal: The nish/vite plugin takes server entries and answers a server-side load of one with the S4 addon, in vite build and vite serve, so any Vite meta-framework's server code imports Nish while client entries stay wasm.
    verification: node tests/run.js vite && npm run lint && node docs/check-links.mjs
    issue: 2721
    todos:
      - id: s5-plugin
        content: Add the server option to runtime/vite.mjs, answering a server-side load of a server entry with a module that loads the built addon and re-exports its functions and a route made by nishRoute — see WP97 S5
        status: pending
      - id: s5-dev
        content: Answer a server entry under vite serve by building the addon on first load and rebuilding when Vite's watcher sees a source change — see WP97 S5
        status: pending
      - id: s5-refuse
        content: Refuse a server entry loaded for the client, naming the importer, and keep giving the wasm module for a client entry loaded for the server — see WP97 S5
        status: pending
      - id: s5-tests
        content: Extend the nish/vite hook checks in tests/suite/ to load server and client entries on each side, through the ssr flag and through a named environment, and assert each answer — see WP97 S5
        status: pending
  - id: s6-store
    title: WP97 S6 — the Nish store, with React, Vue and Solid bindings
    goal: A wasm entry nish/vite loads is a store that Svelte reads directly and that nish/react, nish/vue and nish/solid read in a few lines each, so a component re-renders when a Nish call changes the state it shows.
    verification: node tests/run.js web_store && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs
    issue: 2722
    todos:
      - id: s6-contract
        content: Add the store contract to the module the nish/vite plugin generates for a wasm entry that opts in through the plugin's store option (subscribe and version, firing after each export call that may write), leaving an entry that does not opt in byte-identical, with no wrapper on its exports — see WP97 S6
        status: completed
      - id: s6-bindings
        content: Add nish/react (useNish over useSyncExternalStore), nish/vue (useNish over shallowRef and triggerRef) and nish/solid (createNish over createSignal), each framework a peer dependency of its subpath only — see WP97 S6
        status: completed
      - id: s6-tests
        content: Add the web_store check, running the contract and each binding against a small built wasm module, with stubs standing in for each framework, and pinning that an entry outside the store option generates the same module as before — see WP97 S6
        status: completed
  - id: s7-example-guide
    title: WP97 S7 — a plain Vite example in CI, and the guide page with a recipe per framework
    goal: examples/web/vite-ssr is a plain Vite app with a bound component and a Nish server route that CI builds and drives, and the guide's new web-frameworks page teaches it, with a short recipe per Vite meta-framework from S1.
    verification: node tests/run.js web_vite_ssr && node docs/check-links.mjs && npm run lint
    issue: 2723
    todos:
      - id: s7-example
        content: Add examples/web/vite-ssr, a plain Vite SSR app (Vite's middleware mode under node, no framework) with a vanilla counter over the store and a route answered by the S5 server entry — see WP97 S7
        status: pending
      - id: s7-check
        content: Add the web_vite_ssr check, building the example with the Vite its own lock file pins and requesting its page and route — see WP97 S7
        status: pending
      - id: s7-guide
        content: Write docs/guide/using-nish/web-frameworks.md (what runs where, the store, server routes, a recipe per framework with the version it was run at, deploying the addon, the non-goals) with its scalar.config.json route, linked from interop.md and browser-games.md — see WP97 S7
        status: pending
  - id: s8-edge
    title: WP97 S8 — dispatch on wasm for edge deploy targets
    goal: The S2 dispatch entry builds for wasm32 and answers a Web Request where a Vite meta-framework deploys to an edge runtime, once WP54 lets async run on wasm.
    verification: a stage plan written when WP54 lands, its own verification set there
    labels: [deferred]
    issue: 2724
    todos:
      - id: s8-plan
        content: Write this stage's plan once WP54 ships async on wasm — see WP97 S8
        status: pending
  - id: s9-multi-file
    title: WP97 S9 — nish/vite builds an entry that imports other modules
    goal: An entry that imports nish/signals, another std module or the app's own Nish files builds and serves through nish/vite, and an edit to any file it reads reloads the page.
    verification: node tests/run.js vite && node tests/run.js web_store && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs
    issue: 4050
    todos:
      - id: s9-compile
        content: Compile each entry into a fresh directory with -o dir/, link every .ll the compiler wrote, and decide whether the runtime is needed over all of them — see WP97 S9
        status: completed
      - id: s9-watch
        content: Watch every source file the build read, taken from the source_filename line of each .ll, and rebuild and reload when one changes — see WP97 S9
        status: completed
      - id: s9-serve
        content: Under vite serve, run an entry that reads a nish/ package module as wasm, and keep an entry of only the app's files as TypeScript — see WP97 S9
        status: completed
      - id: s9-tests
        content: Extend the vite checks with an entry over nish/signals run by a dev server, one over a second local file, a removed import that must not link the old .ll, and an edit to the second file — see WP97 S9
        status: completed
      - id: s9-docs
        content: Drop the one-file limit from interop.md and store.md — see WP97 S9
        status: completed
  - id: s10-strings-in
    title: WP97 S10 — a page passes a string to a wasm export
    goal: An exported wasm function with a string parameter is called from JavaScript with an ordinary string, with no buffer in the page's code.
    verification: node tests/run.js wasm && node tests/run.js host-import && node tests/run.js runtime-budget && node tests/run.js c-symbols && node examples/gfx/demos/build.mjs --check && node examples/break-web/build.mjs --check && node tests/run.js selfhost && WASI_SYSROOT=/usr node tests/run.js wasi && node scripts/security-scope.mjs && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs
    issue: 4051
    todos:
      - id: s10-cross
        content: Let a string parameter cross in wasmType, wasmCrosses, wasmSkipReason and the emitted .d.ts, for every export form that already carries a string result — see WP97 S10
        status: completed
      - id: s10-loader
        content: Add a runtime helper that builds a Nish string from bytes the page wrote, mark it as a crossing in the emitter and export it in build.sh, and have the loader encode with encodeInto and pass the one pointer it answers, leaving the loader of a module with no string parameter byte-identical — see WP97 S10
        status: completed
      - id: s10-tests
        content: Add the round trip (empty, ASCII, astral, a lone surrogate, 1 MiB), a call that panics after its argument crossed, a growth of memory during the encode, and one-memory and two-memory runs of each — see WP97 S10
        status: completed
      - id: s10-docs
        content: Update the wasm-host security record, LANGUAGE.md, the interop guide and every place that says a string crosses only as a result — see WP97 S10
        status: completed
  - id: s11-list-signal
    title: WP97 S11 — ListSignal, a list in nish/signals that knows which items changed
    goal: nish/signals has a list signal whose readers rerun when it changes and whose items each carry a stamp, so a reader can tell which items are new without comparing them.
    verification: node tests/run.js signals && node tests/run.js std-panics && node scripts/gen-reference.mjs --check && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs
    issue: 4052
    todos:
      - id: s11-list
        content: Add ListSignal with push, set, insert, remove, retain, clear, at and length, a count Ref and a version Ref, each write giving the written item a new stamp that moves with it — see WP97 S11
        status: completed
      - id: s11-tests
        content: Add tests/cases/signals_list with every operation at the first, middle, last and out-of-range index, stamps after each, a computed and an effect over the list, and stamp renumbering — see WP97 S11
        status: completed
      - id: s11-bench
        content: Add bench/std-signals-list.ts and record its instruction count, with a retain over 10,000 items that stays linear — see WP97 S11
        status: completed
      - id: s11-docs
        content: Document it in signals.md and show it feeding a virtualList count in ui.md — see WP97 S11
        status: completed
  - id: s12-store-class
    title: WP97 S12 — an exported store class reaches the page
    goal: nish --target wasm32 --emit-dts accepts an entry that exports a store class and writes a loader and a .d.ts through which JavaScript creates instances, calls their public methods and watches their public signals.
    verification: node tests/run.js store_class && node tests/run.js wasm && node tests/run.js host-import && node tests/run.js wasm-size && node tests/run.js selfhost && WASI_SYSROOT=/usr node tests/run.js wasi && node scripts/gen-diagnostic-codes.mjs --check && NISH=build/nish bash docs/cookbook/regen.sh --check && node scripts/security-scope.mjs && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs
    issue: 4053
    todos:
      - id: s12-recognise
        content: Recognise a store class in a wasm32 entry by its constructor and treat its methods as reached only through the generated bridge in hostVisible and refuseHostReferences — see WP97 S12
        status: pending
      - id: s12-bridge
        content: Generate the bridge as a Nish module added after parsing and before checking, holding instances in a root table and exporting create, dispose, each public method, each signal read, watch, unwatch and the dirty list — see WP97 S12
        status: pending
      - id: s12-items
        content: Carry a ListSignal of a class whose public fields are readonly scalars and strings, with an export that gives its stamps and one that gives one item's fields — see WP97 S12
        status: pending
      - id: s12-loader
        content: Write the loader's class descriptor and the .d.ts, with only the public members of the class — see WP97 S12
        status: pending
      - id: s12-refusals
        content: Refuse each unsupported public member, constructor parameter, item field and field a root cannot hold, private ones included, with a diagnostic that names the rewrite — see WP97 S12
        status: pending
      - id: s12-tests
        content: Add the store_class check, the size row for the todo store, the golden IR, the negative tests and the security record rows — see WP97 S12
        status: pending
  - id: s13-create-store
    title: WP97 S13 — nish/store, createStore and the signal hooks
    goal: A page imports a Nish class, makes a shared store or as many separate ones as it wants with createStore, and a component re-renders only when the signal it uses changes, with types and no list of read-only exports.
    verification: node tests/run.js web_signals_store && node tests/run.js vite && node tests/run.js web_store && node tests/run.js wasm-size && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs
    related: [4017]
    issue: 4054
    todos:
      - id: s13-core
        content: Add nish/store with createStore, the page signal object, reuse of unchanged list items and dispose, with one wasm instance per entry shared by all its stores — see WP97 S13
        status: pending
      - id: s13-hooks
        content: Let useNish in nish/react and nish/vue and createNish in nish/solid take a page signal alone, beside the form that takes a store and a reader — see WP97 S13
        status: pending
      - id: s13-vite
        content: Have nish/vite serve a store-class entry as wasm in vite serve, vite build and a server-side load — see WP97 S13
        status: pending
      - id: s13-types
        content: Ship a generated nish/signals declaration file and type-check a page, every store .d.ts and vite.d.ts under strict flags — see WP97 S13
        status: pending
      - id: s13-mounts
        content: Mount one real component each in React, Vue, Solid and Svelte against a built store and count renders — see WP97 S13
        status: pending
      - id: s13-bench
        content: Add the 10,000-item list bench, and the counter built with the old store and the new one for size and for the time of one action, with their rows in BENCHMARKS.md — see WP97 S13
        status: pending
      - id: s13-guide
        content: Teach the class store first in store.md, above the option it will replace — see WP97 S13
        status: pending
  - id: s14-replace
    title: WP97 S14 — the signals store replaces the store option
    goal: There is one way to share Nish state with a page. The store option, readOnly and the reader form of the hooks are gone, and the guide says how to move.
    verification: node tests/run.js web_store && node tests/run.js web_signals_store && node tests/run.js vite && node tests/run.js gfx && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs
    issue: 4055
    todos:
      - id: s14-remove
        content: Remove the store option, readOnly, NishStore and the reader form of useNish and createNish, and refuse the option by name with a message pointing at the guide — see WP97 S14
        status: pending
      - id: s14-example
        content: Add examples/ui/shared, where one Todos class drives a nish/ui window and a web page — see WP97 S14
        status: pending
      - id: s14-guide
        content: Rewrite store.md around the class store with a section on moving over, rewrite section 6 of the design note, and describe ListSignal in docs/wp92-signals.md — see WP97 S14
        status: pending
      - id: s14-callers
        content: Move the route bench, the web_store check and every other caller to createStore — see WP97 S14
        status: pending
---

# WP97 — Nish in Vite apps and every Vite-based framework

## Context

Vite is where most front-end frameworks meet. Vue, React, Solid and Svelte apps build on it, and so do the full-stack frameworks over them: Nuxt, TanStack Start, SolidStart, SvelteKit, Astro and React Router. `nish/vite` already plugs into it for the browser.

| Surface | What exists | Where |
| --- | --- | --- |
| Browser | `--target wasm32 --emit-dts` writes a `.d.ts` and an `.mjs` loader. `nish/vite` compiles named entries to inlined wasm in `vite build` and serves the TypeScript in `vite serve`. It drives only `configResolved`, `resolveId` and `load`, so `tests/run.js` calls the hooks directly. | [`runtime/vite.mjs`](../../runtime/vite.mjs), [`docs/wp50-wasm-host.md`](../../docs/wp50-wasm-host.md) |
| Native server | `serve(port, router, limits, handle)`, where `handle` is `(req: Request) => Promise<Response>` | [`std/net/serve.ts`](../../std/net/serve.ts), [`std/net/router.ts`](../../std/net/router.ts) |
| Node addon | `--emit-napi` writes a C shim, and `build.sh --profile napi` builds the `.node`. `--emit-napi-async` adds a promise-returning `nameAsync`, for scalars only (WP24 S4, #1959, deferred). It writes no `.d.ts`. | [`src/interop/napi.ts`](../../src/interop/napi.ts), [`interop.md`](../../docs/guide/using-nish/interop.md) |
| Distribution | npm `nish`, with compiler binaries in per-platform packages. Linking needs clang and lld on PATH. | [`docs/INSTALL.md`](../../docs/INSTALL.md) |

What is missing:

- A handler a host calls per request without a socket.
- A Fetch adapter over a Nish export.
- Server-side entries in `nish/vite`.
- Any way for a component to learn that a Nish call changed the state it shows.

## Approach

- **Target Vite's seams, not frameworks** (owner, 2026-12-03). Every Vite meta-framework reaches the same two places:
  - **Server code:** Vite's server-side module loading. The `ssr` flag on `load`, and the environment name from Vite 6's Environment API.
  - **Server routes:** a function taking a Web `Request` and answering a `Response`.

  Nish supports those once, and each framework gets a recipe in the guide rather than code of its own. A framework that needs more than a recipe gets its own stage later, if someone asks.
- **The framework renders; Nish holds logic and state and answers server routes.** See Out of scope.
- **Client: a store, framework-neutral.** The module `nish/vite` generates for a wasm entry gains `subscribe(fn)`, which follows Svelte's store contract (call at once, return an unsubscribe), and `version()`. So Svelte needs no binding. React, Vue and Solid each get one of a few lines over their own external-store primitive. This needs nothing from the compiler.
- **Then one store over `nish/signals`** (owner, 2026-12-25). S9 to S14 replace that first store. State lives in one Nish class whose public fields are signals. A `nish/ui` app uses the class directly, and a page gets a typed wrapper over the same signals, so a component re-renders for the signal it uses and nobody lists read-only exports. It sits here and not in [WP92](wp92-ui.plan.md) because the work is in the page's code, the Vite plugin and the bindings this plan owns; only S11's list signal touches WP92's module.
- **Server: one ABI, HTTP/1.1 bytes in and out.** The host writes the request as an HTTP/1.1 message, and Nish parses it with [`http1-codec.ts`](../../std/net/http1-codec.ts), which is already audited, then routes it with the same `Router`. One serialisation a request is the cost, and S1's spike measures it.
- **One handler, three hosts.** `serve`, `dispatch` and `nishRoute` all run the same `handle`, and S2's and S4's tests compare their answers byte for byte.
- **The addon build is a JS helper, not a CLI flag.** `buildAddon` wraps the two documented commands and caches the result, so no `--help` text, exit code or contract surface changes.
- **WP24 S4 moves here as S3** (owner, 2026-12-03). It closes #1959 when it lands.
- **CI checks plain Vite; the frameworks are checked by hand.** One framework-free Vite SSR example runs in CI. Each framework recipe is run by hand at a version recorded in the guide, as WP90 runs its upstream suite.

## WP97 S1 — the design note, the Vite seams and a measured spike

`docs/wp97-web-frameworks.md`:

1. **The seams.**
   - How `nish/vite` tells a server load from a client load: the `ssr` option on `load` (Vite 5), and `this.environment` (Vite 6 and later).
   - The supported Vite range.
   - The Web Fetch handler shape.
2. **The recipes.** For each of Nuxt, TanStack Start, SolidStart, SvelteKit, Astro and React Router:
   - its server route that takes a Web `Request` (for example Nuxt's `defineEventHandler` with h3's `toWebRequest`, or SvelteKit's `+server.ts`);
   - its client import of a wasm entry;
   - the version it was run at.

   A framework that cannot be reached through the seams is named here, with what it would need.
3. **The request ABI.**
   - The dispatch export's signature.
   - The bytes the adapter writes: origin-form target, `Host`, headers in `Headers` iteration order, and the body with Content-Length, never chunked.
   - The limits: `ServeLimits` itself, and which of its fields `dispatch` reads (`headerBytes`, `bodyBytes`, `responseBytes`, `deadline`); the connection fields do not apply.
   - Every copy of the request and response bytes between the JS `Request` and the handler and back, counted each way. The spike measures them.
4. **The adapter API.** `buildAddon({ entry, outDir }) => Promise<string>` and `nishRoute(addon) => (req: Request) => Promise<Response>`. A dispatch refusal is a response; an addon load failure throws at import.
5. **The store contract.**
   - `subscribe` and `version`.
   - When the version moves: after every export call, or only after calls not marked read-only, decided here.
   - Each binding's signature.
6. **The spike.**
   - A plain Vite SSR route answered by a Nish addon, measured against the same route in TS, with an empty body and with a 1 MiB body so the copies show. Its bench is committed (for example `bench/vite-route/run.mjs`, `--rounds` 5 or more by default, sides interleaved) so the figures rerun from `main`. The note's table gives requests per second and CPU per request for 5 or more rounds per side, each side's median and spread, an A-vs-A band, the CPU model string, the framework and Vite versions, and a commit `main` can reach (CLAUDE.md, "A measurement table states its own evidence").
   - A React component reading a wasm counter.

   If serialisation dominates the route's cost, the ABI is reopened before S2.
7. **The non-goals,** also added to [`docs/FAQ.md`](../../docs/FAQ.md).

## WP97 S15 — an async export runs to its end in a Node addon

**Owns:** `src/features/async/**`, `src/codegen/emit.ts`, `src/interop/napi.ts`, `src/driver/compilation.ts`, `src/capabilities/c-symbols.ts`, `runtime/runtime-async.c`, `runtime/nish.h`, `docs/security/async.md`, `docs/security/napi.md`, `docs/wp49-async-server.md`, `docs/wp97-web-frameworks.md`, `docs/wp7-runtime.md`, `docs/guide/using-nish/interop.md`, `docs/guide/language/async.md`, `tests/link/napi_async_export*/**`, `tests/cases/async_export*`
**Depends on:** nothing open. It lands before S2, whose `dispatch` is an `async` export.

An exported `async` function is accepted under `--emit-napi-async` today and the build answers 0, but the shim calls `name(x)` while the module defines only the task's resume function. Only `main` has code that runs a task to its end. This was read from the output of nish 0.78.0 and not linked, so **the first job is to reproduce it** on `main`. If it does not fail, the stage stops and says so.

```ts
import { sleep } from "nish:async"
export const later = async (input: u8[]): Promise<u8[]> => {
  await sleep(1)
  return input
}
// From Node: addon.later(bytes) blocks and returns bytes; addon.laterAsync(bytes) returns a promise of them.
```

- **No new language surface.** `export const f = async` is accepted already; this makes it work. Anything that needs new syntax, a new builtin or a new flag goes back to the owner.
- **The entry.** In an addon build each exported `async` function gets one function with its plain C signature. It makes the frame, polls the task, runs the executor until the task ends, and returns the result, as `emitAsyncMain` does for `main`. The driver text is written once however many exports need it. An `async` export that never waits takes the same path or a plain call, whichever is smaller.
- **Both forms work.** `name(x)` runs the task on the calling thread and blocks until it ends, like every synchronous export. `nameAsync(x)` runs the same entry on a pool thread. No export loses its synchronous form.
- **Spawned tasks are drained before the entry returns**, as `main` drains them. The shim releases the call's arena memory straight after, so a task left behind would read freed memory. The guide says that a task which never ends keeps its export from returning.
- **One executor per thread.** Under `NISH_THREADS`, every mutable static in `runtime-async.c` is `NISH_TLS`, the Windows branch's function-local ones included; what must stay per process (the Winsock start) says why. Tasks still never move between threads (WP49's D2). Nothing is left in those tables that points into an arena the call has released, so a second call on the same pool thread is a test of its own.
- **A thread that ends.** A pool thread lives as long as the process, but a `worker_threads` worker that called `name(x)` does not. Its poller descriptor and tables are released when it ends, or the leak is measured and recorded as an open finding with its size.
- **Results.** The cases cover `void`, a number, a `string`, a `u8[]` and a `Result`, each after a real wait, plus an export that never waits and one that spawns a task.
- **The concurrency test** starts at least eight `nameAsync` calls at once, with waits of different lengths, and checks that each gets its own answer; it fails when the statics are process-wide again. A loopback socket wait on a pool thread is tried too, since S2's handlers wait on sockets.
- **Programs without an `async` export keep their IR**, and a build without `--threads` keeps its `runtime-async.c` text byte for byte or the change is measured in its `docs/wp7-runtime.md` row.
- **Other hosts.** The stage tries the same export under `--emit-napi`, `--emit-header`, `--emit-dts` and `--emit-rust` and lists in its PR what each does. Fixing those is not in this stage, except that `--emit-napi` shares the shim's synchronous wrapper and so must not get worse.
- **The record.** [`docs/security/async.md`](../../docs/security/async.md) says the executor runs on the thread that runs `main`; that sentence and the scope row change. [`docs/security/napi.md`](../../docs/security/napi.md) gains the entry and who frees what.
- **The design note** §4 changes its example to `async (input: u8[]): Promise<u8[]>`, and says `dispatchAsync` is the form the adapter calls.

## WP97 S2 — nish/net/dispatch, one request answered with no socket

**Owns:** `std/net/dispatch.ts`, `std/net/serve.ts`, `docs/security/serve.md`, `docs/guide/using-nish/async-server.md`, `tests/link/net_dispatch*/**`
**Depends on:** S15 (S1 has landed).

```ts
// std/net/dispatch.ts
/** Answers one HTTP/1.1 request held in `input[0 .. length)`; the result holds a whole HTTP/1.1 response. */
export const dispatch = async (
  router: Router, limits: ServeLimits,
  handle: (req: Request) => Promise<Response>,
  input: u8[], length: i32
): Promise<u8[]>
```

- **One limits class.** `dispatch` takes `ServeLimits`, not a `DispatchLimits` of its own (checked at review, 2026-12-21): `ServeLimits` already names the head cap `headerBytes` and the body cap `bodyBytes`, and a second class spelling them `maxHead` and `maxBody` would be a second spelling of the same caps. `dispatch` reads `headerBytes`, `bodyBytes`, `responseBytes` and `deadline`; the connection and timeout fields have no meaning without a socket and are ignored, as its doc comment says.
- It parses with the codec `serve` uses, so `dispatch` refuses a request with the same status and body as `serve`: 400, 413 past `bodyBytes`, 431 past `headerBytes`, 500 for a response past `responseBytes`, 414 past the parser's default `maxTarget`, 431 past its default `maxHeaders`, or the router's 404 or 405. A handler past `deadline` has its task cancelled and its own answer is sent, as `serve` does (S1's note, §4; the plan said 500 before). `serve`'s 503 (past `inFlight`) has no `dispatch` counterpart; the host bounds its own concurrency.
- It is an `async` function (the owner, 2027-01-01) and awaits `handle`, with no listener. The program's own `async` export calls it, and S15's entry runs that export to its end: on the calling thread for `name(x)`, on a libuv pool thread for `nameAsync(x)`. So a handler awaiting I/O (`nish:net`, Postgres) works, and the test drives one that waits.
- **`input` holds exactly one message.** Bytes after the first message, and input that ends before the message does (an empty `input` included), are each answered 400 before the handler runs. `serve` has no counterpart for either, so each is tested against its 400 alone.
- **One copy of the request body, never two.** Feed the parser the head alone, and copy a body with a `Content-Length` from `input` straight into the request record. `HttpRequest.body` has no offset, so that one copy stays; feeding all of `input` to the parser and then filling the record would add a second (S1's note, §4).
- **`ServeLimits.server` is ignored**, like the connection fields.
- It writes the status line, `Content-Type`, `Content-Length` and the body, and never `Connection`.
- **The test**, `tests/link/net_dispatch`, sends one case list both ways from a Node driver and compares the answers byte for byte except `Date`. The three exceptions to that rule are stated in the test and in `dispatch`'s doc comment: the `server` field when the program sets one, and the two 400 cases above. The cases cover each refusal, an empty body, a 1 MiB body and every byte value in a body.
- **The record:** [`docs/security/serve.md`](../../docs/security/serve.md), which holds `ServeLimits` and the answer rules `dispatch` shares, gains `std/net/dispatch.ts` in its scope table. Its findings are a second message after the first in `input` (refused, with the case that fails if it is accepted) and cap exhaustion.
- **`serve.ts` changes only to share.** A helper both need is moved or exported, never copied, and `serve`'s behaviour and instruction counts stay as they are.

## WP97 S3 — byte arrays and strings through name-Async addon exports

**Owns:** `src/interop/napi.ts`, `docs/security/napi.md`, `docs/wp24-async.md`, `docs/wp8-interop.md`, `.claude/plans/wp24-async.plan.md`, `tests/link/range_export_napi_async/**`, `tests/link/napi_async_bytes*/**`, `examples/node-addon-async.mjs`
**Depends on:** nothing in this plan.

This is the spec of WP24 S4 ([design note §5](../../docs/wp24-async.md)), moved here by the owner's decision.

- Arguments are copied into `malloc`ed buffers before the work is queued.
- Results are copied out in the completion callback.
- Every buffer is freed on the resolve path, the reject path and the torn-down-environment path.
- A `Result` with a byte or string payload is answered by its arm, in the shape `wp24-async.plan.md` records under "Decision needed — the Result's error arm": unless the owner picks the other option there, the promise resolves with the same `{ ok, value }` or `{ ok, error }` object the synchronous wrapper returns, and rejects only for a bad argument.
- The shim gets its own record, `docs/security/napi.md`, with its index row: which thread owns each buffer, and what frees it on each path.

`wp24-async.plan.md` notes that the stage moved, and #1959 closes when this lands.

## WP97 S4 — nish/node, a Web Fetch adapter and an addon build helper

**Owns:** `runtime/node-route.mjs`, `runtime/node-route.d.ts`, `src/interop/napi.ts`, `src/interop/dts.ts`, `src/compile.ts`, `src/driver/compilation.ts`, `src/driver/options.ts`, `src/driver/cli-style.ts`, `docs/guide/using-nish/cli.md`, `docs/security/napi.md`, `package.json`, `tests/link/node_route*/**`
**Depends on:** S2 (S3 and S6 have landed). S12 also edits `src/interop/dts.ts`, `src/compile.ts` and `src/driver/`: the two never run at once.

```ts
// nish/node (runtime/node-route.mjs, with runtime/node-route.d.ts)
export function buildAddon(opts: { entry: string; outDir?: string }): Promise<string> // the .node path
export function nishRoute(addon: { dispatchAsync(req: Uint8Array): Promise<Uint8Array> }): (req: Request) => Promise<Response>
```

- **The `.d.ts`.** `--emit-napi a_napi.c` and `--emit-napi-async a_napi.c` each write `a_napi.d.ts` beside the shim, from the same table, with no new flag (S1's note, §5). `--emit-dts` cannot be reused: it describes the wasm loader.
- **`buildAddon`.** It runs `nish <entry> --emit-napi-async <shim.c> --threads`, then `scripts/build.sh … --profile napi --threads`. The cache key is the one [`src/driver/run-cache.ts`](../../src/driver/run-cache.ts) uses. A missing clang or lld throws an error naming them and [`docs/INSTALL.md`](../../docs/INSTALL.md).
- **`nishRoute`.** It writes the head and the whole body (`await req.arrayBuffer()`), calls `dispatchAsync`, and builds a `new Response(...)` from the answer. Streaming is out of scope. [the design note](../../docs/wp97-web-frameworks.md) §4 and §5 list the request headers it leaves out, how `Set-Cookie` and a null-body status are read back, and what each failure gives; they are this stage's spec.
- **The test.** `tests/link/node_route` builds the S2 program as an addon and drives `nishRoute` with Node's `Request`. Its answers must equal `serve`'s for the S2 case list.

## WP97 S5 — nish/vite server entries, for any Vite SSR build

**Owns:** `runtime/vite.mjs`, `runtime/vite.d.ts`, `docs/wp50-wasm-host.md`
**Depends on:** S4 (S9 has landed). S13 and S14 also edit `runtime/vite.*`, and S12 edits `docs/wp50-wasm-host.md`: S5 never runs at the same time as any of them.

`nish({ entries, server: ["server/notes.ts"] })`. A load is server-side when `options.ssr` is true or `this.environment.config.consumer` is `"server"`, whichever the running Vite provides, or when this plugin instance's `configResolved` never ran, which is how Nitro runs it under Nuxt. The test is `=== true`, because `options.ssr` is `undefined` in Vite 5's client build. The supported range is Vite 5 to 8. [the design note](../../docs/wp97-web-frameworks.md) §2 lists what the third case means for the root, for `building` and for a rebuild under `nuxt dev`, where Rollup's `this.addWatchFile` is untried.

| Load | Answer |
| --- | --- |
| A server entry, server-side, in a build | `buildAddon`, then a module that `createRequire`s the `.node` and re-exports its functions and `route`, a `nishRoute` over its dispatch |
| A server entry, server-side, under `vite serve` | the same, built on first load and rebuilt when Vite's watcher sees a source change |
| A server entry loaded for the client | refused, naming the importer |
| A client entry loaded server-side | the wasm module, as today: server rendering loads the component, and so the entry (S1's note, §3) |
| An entry, in `entries` or `server`, that names no file | refused, naming the root it was looked for in |

The addon is found beside the server bundle, never by an absolute path: S5 puts it there and records how in its PR (S1's note, §2, tried neither).

The compile and link steps that client entries already use move into a shared helper in `runtime/vite.mjs`, used by both paths.

## WP97 S6 — the Nish store, with React, Vue and Solid bindings

```ts
// the module nish/vite generates for a wasm entry gains:
export function subscribe(run: (m: Exports) => void): () => void  // Svelte's store contract
export function version(): number
// nish/react
export function useNish<M, T>(mod: NishStore<M>, read: (m: M) => T): T
// nish/vue
export function useNish<M, T>(mod: NishStore<M>, read: (m: M) => T): Readonly<ShallowRef<T>>
// nish/solid
export function createNish<M, T>(mod: NishStore<M>, read: (m: M) => T): Accessor<T>
```

- **Opt-in, so existing entries pay nothing.** `nish({ entries, store: ["src/counter.ts"] })` (S1 fixes the spelling) marks the entries that are stores. Only those get the wrapper: each export call may move the version, by S1's rule, and notifies subscribers once per call. Every other entry's generated module is unchanged, byte for byte, so a hot export call through `nish/vite` gains no closure, counter or subscriber loop for apps that never subscribe. `web_store` pins that.
- React's binding caches its snapshot per version, so `useSyncExternalStore` sees a stable value.
- Each framework is a peer dependency of its subpath only, so `nish` itself installs no framework.
- **Tests:** `web_store` builds a small wasm counter and checks the contract: called at once, notified after a write, silent after an unsubscribe. It then runs each binding with a Node loader hook mapping `react`, `vue` and `solid-js` to stubs that record subscriptions and reads.

## WP97 S7 — a plain Vite example in CI, and the guide page with a recipe per framework

**Owns:** `examples/web/**`, `docs/guide/using-nish/web-frameworks.md`, `docs/guide/using-nish/browser-games.md`, `docs/guide/index.md`, `scalar.config.json`, `.github/workflows/ci.yml`, `docs/wp97-web-frameworks.md`
**Depends on:** S5. If S14 lands first, the example uses `createStore`.

`examples/web/vite-ssr/`:

- `index.html` and `src/counter.ts`, with a vanilla counter that calls the store's `subscribe` itself: `useNish` is a React or Vue binding, and a vanilla page has neither;
- `server/notes.ts`, the Nish handler;
- `server.mjs`, Vite in middleware mode under `node:http`, sending `/api/*` to the server entry's `route`.

The `web_vite_ssr` check builds it and requests the page and a route. The example pins Vite in a `package.json` and lock file of its own, because the repository depends on none.

`docs/guide/using-nish/web-frameworks.md` covers:

- what runs where, with a diagram (the framework renders, Nish holds state and answers routes);
- the store in one sentence per framework, linking S6's page `docs/guide/using-nish/store.md` rather than repeating it;
- server routes;
- S1's recipes, one short section per framework with the version it was run at;
- the hazards S1's note states: a module on the server is one instance for the whole process and must never hold one user's data (§3), a slow handler holds a libuv pool thread (§4), a forgotten `readOnly` mark in a Svelte template (§6), and when a Nish route breaks even (§7);
- deploying: the `.node` ships with the server output, and the host needs no toolchain;
- the non-goals.

## WP97 S8 — dispatch on wasm for edge deploy targets

Deferred on [WP54](../../docs/wp54-async-wasm.md): `async` is refused on wasm32 (NL2652), and `dispatch` runs an async handler. Once WP54 lands, `dispatch` builds for wasm32 behind a wasm `nishRoute`, for the edge presets Vite meta-frameworks deploy to. A client entry loaded server-side then gets this form instead of a refusal.

## The signals store — what S9 to S14 build

One class holds the state. This file is the whole Nish side:

```ts
// src/todos.ts
import { ListSignal, Ref, Rt, Signal, Store, signal } from "nish/signals";

export class Todo {
  readonly id: i32;
  readonly text: string;
  readonly done: boolean;
  constructor(id: i32, text: string, done: boolean) { /* … */ }
}

export class Todos {
  readonly items: ListSignal<Todo>;
  readonly left: Ref<i32>; // a computed over items
  constructor(rt: Rt, lists: Store<ListSignal<Todo>>) { /* … */ }
  add(text: string): void { /* … */ }
  toggle(id: i32): void { /* … */ }
  rename(id: i32, text: string): void { /* … */ }
}
```

A page uses it like this:

```tsx
import { createStore } from "nish/store";
import { useNish } from "nish/react";
import { Todos } from "./todos.ts";

export const todos = createStore(Todos);      // made once at module level: shared by the page

function List() {
  const items = useNish(todos.items);         // re-renders only when items changes
  return <ul>{items.map((t) => <li key={t.id}>{t.text}</li>)}</ul>;
}
todos.add("Buy milk");
```

A component that wants its own store calls `createStore(Todos)` for itself and `dispose()`s it. A `nish/ui` app constructs the same class with its own `Rt` and `Store`, as [`examples/ui/todos.ts`](../../examples/ui/todos.ts) does today.

The names in it are a sketch. What is settled is in **Decisions**.

**What was tried first** (2026-12-25, nish 0.75.0, hand-written programs, one run each unless said):

| Question | Answer |
| --- | --- |
| Does an exported class over signals build as a wasm entry today? | No. It is refused with "Field `updaters` of `Rt` holds a function reference that code outside this program can reach", in the entry or in a module it imports. So accepting it changes no program that builds now. |
| Does the same program work with the class private and the bridge by hand? | Yes, in one file. It links to 27,961 bytes, 8,278 gzipped (`wasm-host`, no `wasm-opt`), and runs in Node 22. |
| Can two stores share one graph? | Yes. Two `Todos` on one `Rt` count separately, and disposing one's `Scope` leaves the other working. |
| Can each store have its own wasm instance? | Not safely. Chromium here ran out after 125 instances with one memory and 62 with two. |
| Can TypeScript type the page from the class itself? | Yes, with one mapped type, and private members drop out. Importing the class also type-checks `std/signals.ts` under the app's flags, which fails under `noUncheckedIndexedAccess` and `erasableSyntaxOnly`. A declaration file for `nish/signals` clears those errors. |
| Is wasm quick enough to rebuild on each edit in `vite serve`? | Compile 0.08 s and link 0.75 s for the todo store. |

**Shared (append-only, except where a stage says it edits an existing check):** `tests/run.js`, `tests/suite/**`, `tests/nish-cmp.js`, `tests/perf-baseline.json`, `tests/runtime-budgets.js`, `tests/runner-costs.json`, `tests/shard-costs.json`, `tests/section-reads.json`, `scripts/old-idioms.txt`, `scripts/ci-scope.mjs`, `bench/run.mjs`, `bench/instructions.json`, `docs/BENCHMARKS.md`, `docs/README.md`, `docs/MASTER_PLAN.md`, `docs/LANGUAGE.md`, `docs/security/README.md`, `docs/wp48-layout-survey.txt`, `std/README.md`, `src/checker/std-modules.ts` (one entry for a new module), `docs/guide/using-nish/standard-library.md` (one row for a new module), `runtime/nish.d.ts`, `knip.json`, and new files under `tests/nish-cmp/`. A stage may also correct a line its own change makes false, and move a pin, count or budget its own change moved.

**Generated.** `tests/self/goldens/checked/**`, `tests/differential/goldens/**`, `docs/reference/**` and its routes in `scalar.config.json`, `docs/IR_COOKBOOK.md`, `examples/break-web/help.ts`, `docs/site/break/**` and `demos/manifest.json` belong to no stage, whatever an `Owns` line below says. The stage whose change moves one regenerates it with the command in `CLAUDE.md`.

**Shared numbering.** Finding ids in `docs/security/` and diagnostic codes are taken at merge time; a stage that collides takes the next number.

**Order** (open stages, 2027-01-01). S1, S3, S6, S9, S10 and S11 have landed. S15 and S12 depend on nothing open here. S2 needs S15; S4 needs S2; S5 needs S4; S7 needs S5. S13 needs S12; S14 needs S7 and S13. These never run at once, because they edit the same files: S4 and S12, S4 and S13, S5 and S12, and S5, S13 and S14. S15 and S12 both edit `src/driver/compilation.ts` in different places and share `interop.md` and the design note: they may run together, and whichever lands second takes `main` in first. Whichever is ready first goes first, and the other starts from the `main` it left. Only S12 adds diagnostic codes; it renumbers if `main` takes one first.

**Held on other work** (2027-01-01). A stage may be built while the work it names is open, and its pull request merges after that work and takes `main` in first. Work that has no session, branch or pull request yet holds nothing. The lead reads the live runs' ledgers and open pull requests again before each start and each merge, so a row can be added or dropped.

| Stage | Merges after | Files |
| --- | --- | --- |
| S15 | [#4607](https://github.com/amritk/nish/pull/4607), if that is ready first: whichever lands second adapts | `src/codegen/emit.ts`, `src/driver/compilation.ts` |
| S2 | [#4587](https://github.com/amritk/nish/pull/4587), WP68 S8 | `std/net/serve.ts`, `docs/security/serve.md` |
| S4 | [#4447](https://github.com/amritk/nish/issues/4447), named files only, and any [WP99](https://github.com/amritk/nish/issues/3621) stage that is running | `src/interop/dts.ts`, `src/driver/`, `cli.md` |
| S5 | #4447 and [#4592](https://github.com/amritk/nish/pull/4592) | `runtime/vite.d.ts`, `docs/wp50-wasm-host.md` |
| S7 | #4592, and [WP94 S3](https://github.com/amritk/nish/issues/4577) if both edit it | `browser-games.md`, `.github/workflows/ci.yml` |
| S12 | [#4588](https://github.com/amritk/nish/pull/4588), the JSON views writer ([#4457](https://github.com/amritk/nish/issues/4457), `s3-flat-writer`), and #4447 if it has started by then. [#4592](https://github.com/amritk/nish/pull/4592) shares two pages with it: whichever lands second adapts | `src/diagnostics/codes.ts`, `src/interop/abi.ts`, `docs/LANGUAGE.md`, `interop.md`, `docs/wp50-wasm-host.md` |
| S13 | #4447 and #4592 | `interop.md`, `runtime/vite.d.ts` |
| S14 | the WP92 run ([#4337](https://github.com/amritk/nish/issues/4337)) | `examples/ui/shared/**`, `tests/gfx/checks/ui.js`, `docs/wp92-signals.md` |

**Merges that wait for the owner** (`.github/CODEOWNERS`): S4 and S13 (`package.json`), and S7 if it edits `.github/workflows/ci.yml`. None is approved in advance, and the question on [#4054](https://github.com/amritk/nish/issues/4054) about S13's `exports` change is open.

## WP97 S9 — nish/vite builds an entry that imports other modules

**Owns:** `runtime/vite.mjs`, `runtime/vite.d.ts`, `docs/guide/using-nish/interop.md`, `docs/guide/using-nish/store.md`
**Depends on:** nothing. S5 ([#2721](https://github.com/amritk/nish/issues/2721)) also moves the compile and link steps in `runtime/vite.mjs`: whichever lands second adapts.

Today the plugin passes `-o x.ll`, and an entry that imports anything exits 1 with "2 modules would be written (sig.ts, std/signals.ts); pass `-o <dir>/`".

- **Compile into a fresh directory** for each build. `-o dir/` writes one `.ll` for each module. A directory kept from the last build would link a module the entry no longer imports.
- **Link all of them.** `needsRuntime` is asked of every `.ll`, not only the entry's.
- **Watch what was read.** Each `.ll` has a `source_filename` line (`"todos.ts"`, `"std/signals.ts"`). The plugin watches the ones that are the app's files, and an edit to any of them rebuilds the entries that read it.
- **An entry with one file** still generates the module it does today, byte for byte. The existing check pins that.
- **`vite serve` runs the wasm when the entry reads a `nish/` package module,** directly or through another file. Today it serves the TypeScript, and `std/signals.ts` calls builtins such as `toI32` that a browser does not have. An entry that reads only the app's own files stays TypeScript, as the guide says now.
- **The host-import route is unchanged**, and an error in an imported file reports that file's name and line.

**Tests**, in the `vite` section: an entry over `nish/signals`, built and also called through a dev server; one over a second local file; an import removed between two builds; an edit to the second file, which must rebuild; a type error in the second file. Each fails with today's plugin.

## WP97 S10 — a page passes a string to a wasm export

**Owns:** `src/interop/wasm.ts`, `src/interop/dts.ts`, `src/interop/abi.ts`, `src/codegen/emit.ts`, `runtime/runtime-wasm.c`, `scripts/build.sh`, `docs/wp7-runtime.md`, `examples/break-web/help.ts`, `docs/site/break/**`, `examples/gfx/demos/manifest.json`, `std/host/text.ts`, `tests/link/wasm_string_param/**`, `tests/host-import/text/**`, `tests/nish-cmp.js`, `tests/perf-baseline.json`, `docs/security/wasm-host.md`, `docs/wp50-wasm-host.md`, `docs/LANGUAGE.md`, `docs/IR_COOKBOOK.md`, `docs/guide/using-nish/interop.md`, `docs/reference/host/text.md`, `docs/reference/language/**`, `tests/self/goldens/checked/src/**`, `tests/self/goldens/checked/std/host/**`
**Depends on:** S9 (merge order only). [JSON views S4](https://github.com/amritk/nish/issues/3696) edits `wasmType` and `wasmSkipReason` too: whichever lands second merges `main` first.

`export const add = (text: string): void` is skipped today: a string crosses "only as a result", and the page must `encodeInto` module storage and pass a byte count.

- **What the export takes.** One pointer to a Nish string, which is a `u64` byte count followed by the bytes. That is the same signature the export has natively, so the emitted function does not change.
- **The loader does the encoding.** It asks for room for `3 × length` bytes, encodes with `encodeInto`, and hands the bytes to a new runtime helper (`nish_string_from` here), which builds the string and answers its pointer. With two memories the page writes to the exchange area in memory 1 and the helper copies into memory 0. It is the reverse of `nish_string_out`.
- **The helper is linked only where it is used.** The emitter marks it with a `; nish.crossing` line and `scripts/build.sh` exports it from that mark; the script refuses a name it does not list. Its bytes go in the `docs/wp7-runtime.md` row, and the two-memory growth ceiling the owner accepted in [#1953](https://github.com/amritk/nish/issues/1953) still holds.
- **Valid UTF-8, always.** `encodeInto` always writes valid UTF-8, and turns a lone surrogate into U+FFFD; the guide says so.
- **Memory may grow** while making room, so the loader takes its view after the allocation, never before.
- **The bytes live as long as the call.** They are released where the loader releases a string result now. A callee that keeps the string in module storage is covered by the root copy ([WP55](../../docs/wp55-persistent-root.md)); a test keeps one and reads it after the next call.
- **Cost, stated in the guide:** one allocation and one copy for each string argument on each call. `nish/host/text` stays for a page that sends text every frame.
- **No cost for others.** A module with no string parameter gets the loader it gets now, byte for byte.
- **Still refused:** `string | null`, `string[]` and a `string` inside a class, each with today's reason.
- **The security record** for the wasm host gains the row: length arithmetic, growth during the encode, and a page passing something that is not a string (`TypeError` before any memory is touched).

**Tests:** `tests/link/wasm_string_param` runs the cases in the todo with one memory and with two. The old skip message for a string parameter goes. This stage edits the existing checks in `tests/run.js` that pin it (the `host-import-text` one among them) into positive ones.

## WP97 S11 — ListSignal, a list in nish/signals that knows which items changed

**Owns:** `std/signals.ts`, `bench/std-signals-list.ts`, `tests/cases/signals_list/**`, `tests/std-panics.json`, `docs/guide/using-nish/signals.md`, `docs/guide/using-nish/ui.md`, `docs/reference/signals.md`, `tests/differential/**`, `tests/self/goldens/checked/std/signals*`, `tests/self/goldens/checked/tests/**`, `tests/self/goldens/checked/bench/**`
**Depends on:** nothing. [#3873](https://github.com/amritk/nish/issues/3873) lists small fixes in the same files; this stage does not take them. `docs/wp92-signals.md` belongs to the WP92 run while it is open, so S14 adds the list there. `ListSignal` is new code, so `THIRD_PARTY_NOTICES.md` does not change.

A `Signal<T[]>` cannot tell its readers what changed: writing an element is not a write to the signal. `ListSignal<T>` owns its array.

```ts
export type Keep<C, T> = (context: C, item: T) => boolean;

export class ListSignal<T> {
  constructor(rt: Rt);
  readonly count: Ref<i32>;            // moves only when the length does: a virtualList binds this
  readonly version: Ref<i32>;          // moves on every write
  length(): i32;
  at(i: i32): T | null;                // null out of range
  stamp(i: i32): i32;                  // 0 out of range
  epoch(): i32;                        // moves only when the stamps start again
  push(item: T): void;
  set(i: i32, item: T): boolean;       // false out of range, and nothing changes
  insert(i: i32, item: T): boolean;
  remove(i: i32): boolean;
  retain<C>(context: C, keep: Keep<C, T>): i32;  // how many were dropped
  clear(): void;
}
```

- **A stamp is a number no other item in the list has had.** A write gives the written item the next one, and it moves with the item. So "same stamp" means "same item, unchanged". A second `i32` array holds them, four bytes an item.
- **When the stamps run out** at 2^31 − 1 writes, the list renumbers from 1 and raises `epoch()`, which a reader compares, so an old stamp is never mistaken for a new one. The test starts a list near the end through an `@internal` constructor argument.
- **What a read tracks.** `length`, `at`, `stamp` and `epoch` read through `version`, so a computed or an effect that calls any of them reruns on every write. A reader that needs only the length reads `count`.
- **`Keep` is a named type** because the compiler stops with "index out of range" when a generic method in a generic class takes the function type written in place (nish 0.75.0). That is a compiler bug of its own, and this stage does not wait for it.
- **`T` is a class or a string.** `at` answers `T | null`, which Nish has only for pointer types. The checker refuses a list of numbers with its general message about `i32 | null`, which does not mention lists, so the doc comment and the guide carry the rewrite: wrap the number in a class.
- **`insert` and `remove` move the items after them,** so removing many is `retain`, which is one pass. The doc comments say this, and the bench runs `retain` over 10,000 items.
- **No panic sites.** Every index is checked and answered, and `tests/std-panics.json` stays as it is for this module.
- **Writes batch** as `Signal.set` does: many in one handler rerun a reader once.
- **Nothing is paid by programs without a list.** Existing signals programs keep their instruction counts, which `bench/instructions.json` pins.

**Tests:** `tests/cases/signals_list` checks every operation at the first, middle, last and out-of-range index. It fails if a stamp is reused, stays the same after `set`, or stays behind when an item moves.

## WP97 S12 — an exported store class reaches the page

**Owns:** `src/interop/**`, `src/driver/**`, `src/features/fnrefs/fnrefs.ts`, `src/checker/visibility.ts`, `src/compile.ts`, `src/diagnostics/codes.ts`, `tests/link/store_class/**`, `tests/cases/store_class_*`, `tests/wordings/**`, `tests/differential/**`, `tests/self/goldens/checked/tests/**`, `tests/nish-cmp.js`, `tests/perf-baseline.json`, `docs/LANGUAGE.md`, `docs/IR_COOKBOOK.md`, `docs/ARCHITECTURE.md`, `docs/wp50-wasm-host.md`, `docs/wp51-function-references.md`, `docs/wp55-persistent-root.md`, `docs/security/wasm-host.md`, `docs/guide/using-nish/interop.md`, `docs/reference/**`, `tests/self/goldens/checked/src/**`
**Depends on:** nothing open (S10 and S11 have landed).

**What a store class is.** A class exported from a `--target wasm32` entry whose constructor's first parameter is `Rt` from `nish/signals`. Any further parameters are `Store<X>`. No marker, no new syntax. Such an export is refused today, so no program that builds now changes. On any other target the class is an ordinary class.

**The bridge is Nish.** After parsing and before checking, the compiler adds a generated module to the program. This is new: [`src/checker/script.ts`](../../src/checker/script.ts) rewrites a script's own statements at the same point, but nothing adds a whole module today. [`src/driver/compilation.ts`](../../src/driver/compilation.ts) does it, and three things about it are fixed here:

- its name cannot be written in an import, so no program can reach it or clash with it;
- it is written as one more `.ll` in the output directory, so `-o x.ll` refuses a store entry as it refuses any program of two modules;
- a diagnostic never points into it. What the bridge cannot do is found on the class first and reported there, and a test asserts that no message names the generated file.

The checker, the panic prover and the root-storage rules apply to it as to any module, and nothing is emitted by hand. It holds:

- one `Rt` for the entry, one `Store<X>` for each `X` used, and an array of instances, each with its own `Scope`. They sit in fields of one application object held by a fixed root slot, because a constant table cannot hold classes and a root slot cannot grow;
- `create` and `dispose`, which take and free a table slot. A slot number carries a generation, so a call on a disposed store is refused and never reaches the store that took its slot;
- one function for each public method, run as one batch, and one for each public signal's value;
- `watch` and `unwatch` for one signal of one instance. A watch is an effect that writes the signal's number into a dirty list. A computed nobody watches is not computed;
- for a `ListSignal<Item>`, its epoch, all its stamps as one `i32[]` copied in a single call, and one item's fields by index.

The loader reads the dirty list after each action and calls the listeners for those signals only. It never holds a pointer between calls, because a root collection moves objects.

**Function references.** The refusal at [`fnrefs.ts`](../../src/features/fnrefs/fnrefs.ts) protects a function reference that code outside the program can reach. A store class is reached only through the bridge, whose functions carry none, so `hostVisible` answers no for its methods. An export of any other class or function that reaches `Rt` stays refused, and a test holds each.

**What crosses:**

| Public member | On the page |
| --- | --- |
| `Signal<T>` or `Ref<T>` of a number, boolean or string | a page signal of that value (`bigint` for `i64` and `u64`) |
| `ListSignal<string>` | a page signal of a read-only array of strings |
| `ListSignal<Item>`, `Item` having only `readonly` scalar and string fields | a page signal of a read-only array of plain objects |
| a method over scalars and strings | a method |
| `private` and `protected` members | absent |
| a public member of any other type a root can hold, such as a class or an array | refused at the member, with the rewrite: make it `private`, or give a signal of a type that crosses |
| a `Map`, a `Set`, an interface a class implements, a `Region`, a `Secret`, a `CPtr` or a handle, in any field, **`private` ones too** | refused at the field, with the rewrite: keep an array of a class |
| a list item with a field that is not `readonly` | refused: mark it `readonly` and replace the item with `set(i, new Item(…))` |
| a constructor parameter that is not a `Store<X>` | refused: take it in a method called after `createStore` |

**The `Map` limit is the one a store's author will meet.** An instance lives between calls, so it is root storage, and the root rules refuse those types today anywhere a root reaches ([WP55](../../docs/wp55-persistent-root.md)). A store looks an item up by scanning its list, or keeps a sorted array. Lifting the limit is WP55's work and not in this plan.

A mutable item field is refused because writing it would move no stamp, and the page would show the old value with no error.

**Size.** `WASM_HOST_SIZE_BUDGETS` gains the todo store. The hand-written bridge measured 27,961 bytes and 8,278 gzipped. The generated one may add at most 10 % to that; past it, the stage says what grew before it raises the row.

**Tests:** `store_class` builds the todo store and drives its loader in Node, with one memory and with two: two instances side by side, a disposed slot reused, a call on a disposed store, a listener that calls an action, a panic in one store (every store of the entry then throws, as every export does today), 3,000 creates and disposes with flat memory, and a root collection between two reads. Each table row has a negative or a positive case. The golden IR and the cookbook entry are the todo store's.

## WP97 S13 — nish/store, createStore and the signal hooks

**Owns:** `runtime/store.mjs`, `runtime/store.d.ts`, `runtime/signals.d.ts`, `scripts/gen-signals-dts.mjs`, `runtime/store-*.mjs`, `runtime/store-*.d.ts`, `runtime/vite.mjs`, `runtime/vite.d.ts`, `package.json`, `package-lock.json`, `knip.json`, `tests/web-store/**`, `bench/web-store-list/**`, `docs/guide/using-nish/store.md`, `docs/guide/using-nish/interop.md`, `docs/INSTALL.md`
**Depends on:** S12 (S9 has landed). S5 ([#2721](https://github.com/amritk/nish/issues/2721)) decides what a client entry does on the server: whichever lands second adapts.

```ts
// nish/store
export interface PageSignal<T> { readonly value: T; subscribe(run: (value: T) => void): () => void }
export function createStore<C>(cls: new (rt: Rt, ...stores: Store<any>[]) => C): PageStore<C>
// nish/react and nish/vue; nish/solid has createNish
export function useNish<T>(signal: PageSignal<T>): T            // React; Vue answers a read-only ref
```

- **Two forms of each hook until S14.** `useNish(signal)` takes a page signal; `useNish(store, read)` is the old form. The second argument tells them apart, so no old call changes.
- **Shared or separate.** `createStore` at module level is a singleton. Called again, it makes an independent store. All stores of one entry share one wasm instance.
- **`dispose()`** frees a store's slot and ends its subscriptions. A store the page drops without calling it is freed by a `FinalizationRegistry`, which is a backstop and not a promise; the guide says to call `dispose`.
- **`subscribe` calls `run` at once** and returns the unsubscribe, which is Svelte's store contract, so `$items` works with no binding.
- **A list is an ordinary array.** On a read after a change, `nish/store` reads the stamps, keeps the object it already has for a stamp it knows, copies only the new items, and returns a new array. `value` returns the same array until the list changes, so React sees a stable snapshot. Each such read copies every stamp, four bytes an item, in one call. A model of this in plain JavaScript, with no wasm, took a median 0.6 ms after a change to one of 10,000 items, and copied one item.
- **Types come from the class.** `PageStore<C>` maps each public field and method, so nothing is cast. `./signals` in `package.json` gets a `types` entry for a declaration file that `scripts/gen-signals-dts.mjs` writes from `std/signals.ts`, so an app's own compiler flags never reach that source. Its `--check` in `npm run lint` fails when the file is stale. Nish itself still resolves `nish/signals` to the source.
- **`vite serve` runs the wasm too,** which follows from S9's rule, since a store class reads `nish/signals`. Serving the TypeScript would need a second implementation of the bridge that could disagree with the first. The build took under a second.
- **Server-side loads.** A store entry loaded by the server runs the same wasm under Node, so a component renders there. S5 refuses other client entries on the server, and this is its one exception. A test loads the todo store through Vite's server-side loader and renders its items. The guide warns that a module-level store on a server is shared by every request, and shows creating one per request.
- **Safari** needs the one-memory build (`NISH_WASM_MEMORIES=1`) until it runs two; the guide says so where it shows the config.
- **The old `store` option keeps working,** unchanged, until S14.

**Tests.** `web_signals_store` installs pinned React, Vue, Solid and Svelte from a lock file in `tests/web-store/`, as `bench/vite-route` does, and mounts one component in each. It counts renders: changing `left` must not render the list, changing one item must copy one item, and an unmount must leave no watch behind. It type-checks a page under `strict`, `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes` and `erasableSyntaxOnly`, with a wrong argument, a private member and a write to `value` as expected errors. This closes [#4017](https://github.com/amritk/nish/issues/4017)'s gaps in mounts and type checks; the rest of that issue goes when S14 removes the code it is about.

**Speed.** `bench/web-store-list/run.mjs` changes one item of 10,000 and reads the list, in Node, over 5 or more interleaved rounds. The target is a median under 2 ms through wasm; the 0.6 ms above is not a wasm figure. The copy count is the gate in CI, because it does not vary; the time is recorded.

**Against the old store.** Nothing measured yet says how the two compare. The same counter is built both ways, and `docs/BENCHMARKS.md` records for each its wasm, loader and page module in bytes and gzipped, and the time from an action to its listener, interleaved. CI gates two things: `nish/store`'s own size, at a ceiling this stage sets 10 % above what it measures, and the calls, where one action that changes one signal calls that signal's listeners once and no others.

## WP97 S14 — the signals store replaces the store option

**Owns:** `runtime/vite.mjs`, `runtime/vite.d.ts`, `runtime/store*.mjs`, `runtime/store*.d.ts`, `bench/vite-route/**`, `examples/ui/shared/**`, `tests/gfx/checks/ui.js`, `docs/wp97-web-frameworks.md`, `docs/wp92-signals.md`, `docs/guide/index.md`, `docs/guide/using-nish/store.md`, `docs/guide/using-nish/interop.md`, `docs/guide/using-nish/signals.md`, `docs/guide/using-nish/ui.md`, `docs/FAQ.md`
**Depends on:** S7 and S13, and 0.76.0 released ([#3993](https://github.com/amritk/nish/pull/3993)), so that release ships the option as it is. If S7 ([#2723](https://github.com/amritk/nish/issues/2723)) has landed, this stage also moves `examples/web/vite-ssr` and its guide page.

- **Goes:** the `store` option, `readOnly`, `NishStore`, `version()`, and `useNish(store, read)` and `createNish(store, read)`. It is one breaking change, `feat!`, in one 0.x release.
- **An app still using it is told.** `nish({ store: … })` throws at config time, naming `createStore` and the guide section.
- **An entry of plain functions keeps working** as an ordinary wasm module. Only the subscribing half is gone.
- **The guide** has "Moving from the `store` option": the counter from the old page, before and after, in each framework.
- **The example** is one `todos.ts` imported by a `nish/ui` window and by a web page. The `gfx` section builds and drives the window beside the other `examples/ui` programs, in `tests/gfx/checks/ui.js`, and `web_signals_store` builds the page and drives its store in Node.
- **The design note's** section 6 describes the class store. The old contract stays as one paragraph saying what it was and why it went: a forgotten `readOnly` mark went unnoticed in Svelte, or failed with an error about Svelte's internals.

**Tests:** `web_store` keeps its cases for plain entries and gains the refusal. This stage edits that section in place: its store cases go, and each has a named replacement in `web_signals_store`.

## Decisions

From the owner, 2026-12-25:

- **What happens to the `store` option and hooks that ship in 0.76.0?** Replace them later. 0.76.0 ships as it is. The signals store then removes them in one breaking release, with a guide section on moving. Changing them before 0.76.0 would have held that release for six stages; changing them after costs its early users one move.
- **How does a list reach the page?** As an ordinary array of plain objects. Only items that changed are copied again, and the rest stay the same JavaScript objects. It needs a list signal in `nish/signals`, which `nish/ui` can use too.
- **What does the Nish side look like?** An exported class with signals as public fields and actions as methods. Public parts reach the page and private parts do not, and the same class can drive a `nish/ui` app.
- **One shared store, or many?** Either. "We should be able to do either a Singleton or not."

Defaults this plan sets. None is waiting for an answer: a stage builds what is written here unless the owner changes it first. Where a default refuses something, allowing it later breaks nobody.

- **Assumed:** a store class is known by its constructor taking `Rt`, with no marker of its own.
- **Assumed:** a store class holds no `Map` or `Set`, private or not, because the root-storage rules refuse them today.
- **Assumed:** the function is `createStore` from `nish/store`, and the hooks keep their names. `Store` in `nish/signals` keeps its meaning, a pool of contexts; nothing on the page is called that. This is the one default that is costly to change after S13 ships, because apps will import the name.
- **Assumed:** a page signal has `value` and `subscribe` and cannot be written. Every change goes through a method, so the Nish class keeps its own rules.
- **Assumed:** list items have only `readonly` fields, which are numbers, booleans and strings.
- **Assumed:** a constructor takes no arguments from the page.
- **Assumed:** `vite serve` runs the wasm for any entry that reads a `nish/` package module, and the TypeScript for the rest.
- **Assumed:** [JSON views](json-typed-flat-views.plan.md) stay separate. They read a large network document in place; a store holds state an app changes. They share the shape of `subscribe` only.
- **Assumed:** a panic ends every store of its entry, as it ends every export today.

The owner approved building S9 to S14 on 2026-12-25.

If the generated bridge cannot be made to pass the root-storage rules, S12 stops and reports; it does not fall back to a hand-emitted bridge. If S13's 2 ms is missed, the stage records the figure and says where the time goes, and still lands if the copy count holds.

From the owner, 2027-01-01, on [#2718](https://github.com/amritk/nish/issues/2718): **an `async` handler cannot be run to its end from a plain function, so how does `dispatch` run one?** Add one compiler stage ahead of S2 that makes an exported `async` function work through `--emit-napi-async`, with separate executor state for each thread. `dispatch` becomes `async` and answers `Promise<u8[]>`. That approves building S15 and the new signature; it approves no merge in advance and no other change of scope.

The third run covers S15, S2, S4, S5, S7 and S12 to S14; the first two landed the rest. S8 stays deferred. S13 changes the `exports` map in `package.json`, which is what npm users can import, so its merge waits for the owner's yes (see Order).

**Run:** merges on its own · report as a file · deadline 15h

## Acceptance

Each is checked on merged `main`. 1 to 5 cover S9 to S13, 6 and 7 cover S14, 8 to 14 cover S2 to S5 and S7, and 15 covers S15.

1. `node tests/run.js web_signals_store` passes: in React, Vue, Solid and Svelte, a component showing `todos.items` renders again after `todos.add("Buy milk")`, and one showing only `todos.left` does not render after `todos.rename(1, "Buy bread")`.
2. In that run, two `createStore(Todos)` calls hold separate lists, and disposing one leaves the other working.
3. In that run, changing one item of 10,000 copies one item.
4. `node tests/run.js wasm-size` passes, with the todo store's row in `WASM_HOST_SIZE_BUDGETS` at no more than 30,757 bytes and 9,105 gzipped, or the PR that raised it says why.
5. The type check reports an error for `todos.add(1)`, for a private member and for a write to `todos.items.value`, and no other error.
6. `examples/ui/shared` builds as a window and as a page from one `todos.ts`.
7. `nish({ store: … })` throws and names `createStore`, and `git grep -n readOnly -- 'runtime/vite*' 'runtime/store*'` finds nothing.
8. `node tests/run.js net_dispatch` passes on `main`: `dispatch` and `serve` give byte-identical answers, `Date` and a `server` field the program sets apart, for every case, the refusals and a 1 MiB body included; trailing bytes and truncated input are each answered 400.
9. An addon export taking and returning a `u8[]` and one taking and returning a `string` answer correctly through `<name>Async` from Node, and `node tests/run.js napi` passes.
10. A Node script that imports only `nish/node` builds a Nish handler with `buildAddon` and answers a Web `Request` with a `Response` through `nishRoute`; with clang off PATH, the error names clang and `docs/INSTALL.md`.
11. In a plain Vite app, `nish({ entries, server })` answers a server route from Nish in `vite build` output and under `vite serve`, and an edit to the Nish source changes the next answer under `vite serve`.
12. A client import of a server entry fails with a message naming the importer, and a server import of a client entry still gives the wasm module.
13. `examples/web/vite-ssr` starts by its README's commands. At 1280 px and at 390 px wide, a screenshot shows the heading, the counter with its button and the data the server route returned, all legible and styled, with nothing clipped or overlapping; pressing the button changes the number shown.
14. The published guide page `docs/guide/using-nish/web-frameworks.md` has a route in `scalar.config.json` and a recipe with a recorded version for each of Nuxt, TanStack Start, SolidStart, SvelteKit, Astro and React Router, and following one recipe chosen at random gives a working route.

15. An exported `async` function that waits answers correctly from Node as `name(x)` and as `nameAsync(x)`, and eight `nameAsync` calls waiting at once each get their own answer: `node tests/run.js napi` passes with those cases.

The first run judged the criteria of S1 and S6 (the store bindings, the unchanged plain entry and the route bench) as met.

## Out of scope

- **In the signals store (S9 to S14):** constructor arguments beyond the graph and its stores, nested classes or arrays inside a list item, a page writing a signal directly, sharing one store between two entries or two threads, and saving a store's state across a page reload.
- **Next.js, in any form,** and other bundlers (webpack, Turbopack, Rspack) (owner, 2026-12-03).
- **Framework-specific modules or plugins** (a Nuxt module, a SvelteKit adapter). Recipes cover them until a stage is asked for.
- **Rendering components in Nish:** SSR, hydration, RSC, or compiling Vue, React, Solid or Svelte components. Rendering runs each framework's own JS runtime. Nish does not compile JSX (a parse error, and NL3049 in host modules) or SFCs, and this WP adds neither.
- **An HTML-escaping module in `std/`.** The frameworks render HTML, and server routes here answer data.
- **Streaming bodies through the adapter, a CLI flag for building addons, and bundling LLVM in the npm package.**

## Tests

| Case | Stage | Mirrors |
| --- | --- | --- |
| `tests/link/napi_async_export` | S15 | `tests/link/napi_async_bytes` |
| `tests/link/net_dispatch` | S2 | WP90's `tests/link/web_frameworks_entry`, a Node driver over TCP |
| `tests/link/range_export_napi_async` (extended) | S3 | itself |
| `tests/link/node_route` | S4 | `tests/link/range_export_napi_async` |
| the `nish/vite` hook checks (extended) | S5 | themselves |
| `web_store` and `web_vite_ssr` in `tests/run.js` | S6, S7 | the `nish/vite` hook checks |
| the `nish/vite` hook checks, with multi-file entries | S9 | themselves |
| `tests/link/wasm_string_param` | S10 | the string-result cases of the `wasm` section |
| `tests/cases/signals_list` | S11 | `tests/cases/signals_api` |
| `store_class` in `tests/run.js`, `tests/link/store_class` | S12 | `tests/host-import/text` |
| `web_signals_store` in `tests/run.js` | S13 | `web_store`, and `bench/vite-route` for the pinned frameworks |

## Verification

```bash
node tests/run.js net_dispatch
node tests/run.js napi
node tests/run.js async
node tests/run.js budget
node tests/run.js c-symbols
node tests/run.js node_route
node tests/run.js vite
node tests/run.js web_store
node tests/run.js web_vite_ssr
node tests/run.js signals
node tests/run.js store_class
node tests/run.js web_signals_store
node tests/run.js wasm-size
node scripts/security-scope.mjs
node scripts/gen-reference.mjs --check
npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs
```

S2 changes `std/`, so it also regenerates `tests/self/goldens/checked/` and `docs/reference/`. S3 changes `src/`, so it also runs `node tests/run.js wasi` and `node tests/run.js performance` and regenerates the goldens. S10, S12 and S15 change `src/`, so they run `node tests/run.js selfhost` and `WASI_SYSROOT=/usr node tests/run.js wasi` and regenerate the goldens. S11 changes `std/`, so it regenerates what S2 does.
