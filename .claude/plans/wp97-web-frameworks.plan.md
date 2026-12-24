---
name: WP97 — Nish in Vite apps and every Vite-based framework
overview: A Nish module can already reach a Vite page as wasm, but no Vite app can call Nish from server code, and no component can react to a Nish module's state. Target Vite itself rather than named frameworks. Add a socket-free request entry (HTTP/1.1 bytes in and out over the existing codec and serve.ts handler), a Web Fetch adapter over a Node addon, SSR entries in nish/vite, and a framework-neutral store with thin React, Vue and Solid bindings. Any Vite meta-framework (Nuxt, TanStack Start, SolidStart, SvelteKit, Astro, React Router) then uses Nish through the seams they all share, while component rendering stays with the framework.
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
        status: pending
      - id: s1-recipes
        content: Record, for Nuxt, TanStack Start, SolidStart, SvelteKit, Astro and React Router, the server-route form that takes a Web Request and the client import, each run by hand at a recorded version — see WP97 S1
        status: pending
      - id: s1-abi
        content: Fix the request ABI (one exported function, a u8[] holding an HTTP/1.1 request in and one holding the response out) and the nishRoute signature in the note — see WP97 S1
        status: pending
      - id: s1-store
        content: Fix the store contract the nish/vite loader adds (subscribe as Svelte's store contract states it, plus a version) and when it fires, in the note — see WP97 S1
        status: pending
      - id: s1-spike
        content: Build the spike (a plain Vite SSR route answered by a Nish addon, and a React component reading a wasm module through useSyncExternalStore), commit its route bench so it reruns from main with --rounds 5 or more by default, and record 5+ interleaved rounds per side with medians, spread, the A-vs-A band, the CPU model and a reachable commit, and the byte copies per request each way — see WP97 S1
        status: pending
      - id: s1-nongoals
        content: Record the non-goals in the note and in docs/FAQ.md (no component rendering, SSR or hydration in Nish, no JSX or SFCs) with the reason — see Out of scope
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
        content: Run the async handler to completion inside dispatch on the existing executor, with no socket loop — see WP97 S2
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
        status: pending
      - id: s3-tests
        content: Extend tests/link/range_export_napi_async with byte, string and empty arguments and results, and a check that a failed copy rejects the promise — see WP97 S3
        status: pending
      - id: s3-close
        content: Record the stage in docs/wp24-async.md and the N-API security record, mark WP24 S4 as moved here in wp24-async.plan.md, and close its issue when this lands — see WP97 S3
        status: pending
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
        content: Refuse a server entry loaded for the client with a message naming the importer, keep a client entry loaded server-side as the wasm module, and refuse an entry that names no file, naming the root — see WP97 S5
        status: pending
      - id: s5-tests
        content: Extend the nish/vite hook checks in tests/run.js to load server and client entries on each side, through the ssr flag and through a named environment, and assert each answer — see WP97 S5
        status: pending
  - id: s6-store
    title: WP97 S6 — the Nish store, with React, Vue and Solid bindings
    goal: A wasm entry nish/vite loads is a store that Svelte reads directly and that nish/react, nish/vue and nish/solid read in a few lines each, so a component re-renders when a Nish call changes the state it shows.
    verification: node tests/run.js web_store && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs
    issue: 2722
    todos:
      - id: s6-contract
        content: Add the store contract to the module the nish/vite plugin generates for a wasm entry that opts in through the plugin's store option (subscribe and version, firing after each export call that may write), leaving an entry that does not opt in byte-identical, with no wrapper on its exports — see WP97 S6
        status: pending
      - id: s6-bindings
        content: Add nish/react (useNish over useSyncExternalStore), nish/vue (useNish over shallowRef and triggerRef) and nish/solid (createNish over createSignal), each framework a peer dependency of its subpath only — see WP97 S6
        status: pending
      - id: s6-tests
        content: Add the web_store check, running the contract and each binding against a small built wasm module, with stubs standing in for each framework, and pinning that an entry outside the store option generates the same module as before — see WP97 S6
        status: pending
      - id: s6-guide
        content: Write docs/guide/using-nish/store.md (the store option and the React, Vue, Solid and Svelte uses) with its scalar.config.json route, linked from docs/guide/index.md and interop.md — see WP97 S6
        status: pending
  - id: s7-example-guide
    title: WP97 S7 — a plain Vite example in CI, and the guide page with a recipe per framework
    goal: examples/web/vite-ssr is a plain Vite app with a bound component and a Nish server route that CI builds and drives, and the guide's new web-frameworks page teaches it, with a short recipe per Vite meta-framework from S1.
    verification: node tests/run.js web_vite_ssr && node docs/check-links.mjs && npm run lint
    issue: 2723
    todos:
      - id: s7-example
        content: Add examples/web/vite-ssr, a plain Vite SSR app (Vite's middleware mode under node, no framework) with a counter that calls subscribe itself and a route answered by the S5 server entry — see WP97 S7
        status: pending
      - id: s7-check
        content: Add the web_vite_ssr check, building the example with the Vite its own package.json and lock file pin and requesting its page and route — see WP97 S7
        status: pending
      - id: s7-guide
        content: Write docs/guide/using-nish/web-frameworks.md (what runs where, a link to the store's page, server routes, a recipe per framework with the version it was run at, deploying the addon, the non-goals) with its scalar.config.json route, linked from interop.md and browser-games.md — see WP97 S7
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
- **Client: a store, framework-neutral.** The module `nish/vite` generates for a wasm entry gains `subscribe(fn)`, which follows Svelte's store contract (call at once, return an unsubscribe), and `version()`. So Svelte needs no binding. React, Vue and Solid each get one of a few lines over their own external-store primitive. This needs nothing from the compiler. A finer store over WP92's `std/signals` can come later.
- **Server: one ABI, HTTP/1.1 bytes in and out.** The host writes the request as an HTTP/1.1 message, and Nish parses it with [`http1-codec.ts`](../../std/net/http1-codec.ts), which is already audited, then routes it with the same `Router`. One serialisation a request is the cost, and S1's spike measures it.
- **One handler, three hosts.** `serve`, `dispatch` and `nishRoute` all run the same `handle`, and S2's and S4's tests compare their answers byte for byte.
- **The addon build is a JS helper, not a CLI flag.** `buildAddon` wraps the two documented commands and caches the result, so no `--help` text, exit code or contract surface changes.
- **WP24 S4 moves here as S3** (owner, 2026-12-03). It closes #1959 when it lands.
- **CI checks plain Vite; the frameworks are checked by hand.** One framework-free Vite SSR example runs in CI. Each framework recipe is run by hand at a version recorded in the guide, as WP90 runs its upstream suite.

**Shared (append-only):** `tests/run.js`, `tests/nish-cmp.js`, `tests/shard-costs.json`, `tests/runner-costs.json`, `tests/perf-baseline.json`, `docs/security/README.md`, `docs/README.md`, `docs/MASTER_PLAN.md`, `docs/LANGUAGE.md`, `runtime/nish.d.ts`, `docs/guide/using-nish/interop.md`, `knip.json`. Beyond appending, a stage may correct the lines there that its own change makes false, and move a pin, count or budget its own change moved. `tests/run.js`'s `vite` hook checks are S5's to rewrite; S6 adds its checks beside them.

**Generated.** `tests/self/goldens/checked/**`, `tests/differential/goldens/**`, `docs/reference/**` and its routes in `scalar.config.json`, `docs/IR_COOKBOOK.md`, `examples/break-web/help.ts`, `docs/site/break/**` and `demos/manifest.json` belong to no stage. The stage whose change moves one regenerates it with the command in `CLAUDE.md`.

**Shared numbering.** Finding ids in `docs/security/` and diagnostic codes are taken at merge time; a stage that collides takes the next number.

**Merge order.** S1, then S2 and S6 side by side, S3 on its own track, S4 after S2, S3 and S6 (S4 and S6 both edit `package.json`), S5 after S4 (S5 and S6 both edit `runtime/vite.mjs`), S7 last. S3 and S4 edit `src/interop/napi.ts`, which WP57 S3c and WP99 S2 also change, so S3 starts once those have merged. S4 and S6 add subpaths to `package.json`, S7 may edit `.github/workflows/ci.yml` and S3 edits a plan file; `.github/CODEOWNERS` gives all of these to the owner, so the owner approves those merges.

**Checked against the tree, 2026-12-23.** Vite, React, Vue and Solid are not dev dependencies of this repository, and `package.json` maps `./*` to `./std/*.ts`, so each new runtime subpath needs an `exports` entry. The Node-API shim has no security record of its own: `src/interop/napi.ts` is named only by a finding in `docs/security/bytes.md`.

## WP97 S1 — the design note, the Vite seams and a measured spike

**Owns:** `docs/wp97-web-frameworks.md`, `docs/FAQ.md`, `bench/vite-route/**`

**Verified by:** `node bench/vite-route/run.mjs && node docs/check-links.mjs && npm run lint && npm run lint:dead`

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

   The bench installs Vite and React at exact versions from its own `bench/vite-route/package.json` and lock file, so the repository's root gains no dependency. The note also decides whether CI can install the same pinned Vite for S7's `web_vite_ssr` check, or whether that check is a by-hand step.

   The figures live in the note and the bench's instructions in `bench/vite-route/README.md`. `docs/BENCHMARKS.md` is left alone, because open pull requests hold it; `bench/README.md` gets at most the one line that lists the new bench.

   If serialisation dominates the route's cost, the ABI is reopened before S2.
7. **The non-goals,** also added to [`docs/FAQ.md`](../../docs/FAQ.md).

## WP97 S2 — nish/net/dispatch, one request answered with no socket

**Owns:** `std/net/dispatch.ts`, `std/net/serve.ts`, `src/checker/std-modules.ts`, `std/README.md`, `docs/security/serve.md`, `docs/guide/using-nish/async-server.md`, `docs/guide/using-nish/standard-library.md`, `tests/link/net_dispatch*/**`

```ts
// std/net/dispatch.ts
/** Answers one HTTP/1.1 request held in `input[0 .. length)`; the result holds a whole HTTP/1.1 response. */
export const dispatch = (
  router: Router, limits: ServeLimits,
  handle: (req: Request) => Promise<Response>,
  input: u8[], length: i32
): u8[]
```

- **One limits class.** `dispatch` takes `ServeLimits`, not a `DispatchLimits` of its own (checked at review, 2026-12-21): `ServeLimits` already names the head cap `headerBytes` and the body cap `bodyBytes`, and a second class spelling them `maxHead` and `maxBody` would be a second spelling of the same caps. `dispatch` reads `headerBytes`, `bodyBytes`, `responseBytes` and `deadline`; the connection and timeout fields have no meaning without a socket and are ignored, as its doc comment says.
- It parses with the codec `serve` uses, so `dispatch` refuses a request with the same status and body as `serve`: 400, 413 past `bodyBytes`, 431 past `headerBytes`, 500 for a response past `responseBytes`, 414 past the parser's default `maxTarget`, 431 past its default `maxHeaders`, or the router's 404 or 405. A handler past `deadline` has its task cancelled and its own answer is sent, as `serve` does (S1's note, §4; the plan said 500 before). `serve`'s 503 (past `inFlight`) has no `dispatch` counterpart; the host bounds its own concurrency.
- It runs `handle` on the `nish:async` executor until its task ends, with no listener. A handler awaiting I/O (`nish:net`, Postgres) still works, because the executor polls on the calling thread. Under S4 that is a libuv pool thread.
- **`input` holds exactly one message.** Bytes after the first message, and input that ends before the message does (an empty `input` included), are each answered 400 before the handler runs. `serve` has no counterpart for either, so each is tested against its 400 alone.
- **One copy of the request body, never two.** Feed the parser the head alone, and copy a body with a `Content-Length` from `input` straight into the request record. `HttpRequest.body` has no offset, so that one copy stays; feeding all of `input` to the parser and then filling the record would add a second (S1's note, §4).
- **`ServeLimits.server` is ignored**, like the connection fields.
- It writes the status line, `Content-Type`, `Content-Length` and the body, and never `Connection`.
- **The test**, `tests/link/net_dispatch`, sends one case list both ways from a Node driver and compares the answers byte for byte except `Date`. The three exceptions to that rule are stated in the test and in `dispatch`'s doc comment: the `server` field when the program sets one, and the two 400 cases above. The cases cover each refusal, an empty body, a 1 MiB body and every byte value in a body.
- **The record:** [`docs/security/serve.md`](../../docs/security/serve.md), which holds `ServeLimits` and the answer rules `dispatch` shares, gains `std/net/dispatch.ts` in its scope table. Its findings are a second message after the first in `input` (refused, with the case that fails if it is accepted) and cap exhaustion.
- **`serve.ts` changes only to share.** A helper both need is moved or exported, never copied, and `serve`'s behaviour and instruction counts stay as they are.

## WP97 S3 — byte arrays and strings through name-Async addon exports

**Owns:** `src/interop/napi.ts`, `docs/security/napi.md`, `docs/wp24-async.md`, `docs/wp8-interop.md`, `.claude/plans/wp24-async.plan.md`, `tests/link/range_export_napi_async/**`, `tests/link/napi_async_bytes*/**`, `examples/node-addon-async.mjs`

This is the spec of WP24 S4 ([design note §5](../../docs/wp24-async.md)), moved here by the owner's decision.

- Arguments are copied into `malloc`ed buffers before the work is queued.
- Results are copied out in the completion callback.
- Every buffer is freed on the resolve path, the reject path and the torn-down-environment path.
- A `Result` with a byte or string payload is answered by its arm, in the shape `wp24-async.plan.md` records under "Decision needed — the Result's error arm": unless the owner picks the other option there, the promise resolves with the same `{ ok, value }` or `{ ok, error }` object the synchronous wrapper returns, and rejects only for a bad argument.
- The shim gets its own record, `docs/security/napi.md`, with its index row: which thread owns each buffer, and what frees it on each path.

`wp24-async.plan.md` notes that the stage moved, and #1959 closes when this lands.

## WP97 S4 — nish/node, a Web Fetch adapter and an addon build helper

**Owns:** `runtime/node-route.mjs`, `runtime/node-route.d.ts`, `src/interop/napi.ts`, `src/interop/dts.ts`, `src/compile.ts`, `src/driver/compilation.ts`, `src/driver/options.ts`, `src/driver/cli-style.ts`, `docs/guide/using-nish/cli.md`, `docs/security/napi.md`, `package.json`, `tests/link/node_route*/**`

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

**Owns:** `runtime/vite.mjs`, `runtime/vite.d.ts`, `runtime/store-react.mjs`, `runtime/store-react.d.ts`, `runtime/store-vue.mjs`, `runtime/store-vue.d.ts`, `runtime/store-solid.mjs`, `runtime/store-solid.d.ts`, `package.json`, `package-lock.json`, `biome.json`, `docs/guide/using-nish/store.md`, `docs/guide/index.md`, `scalar.config.json`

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

- **The contract is S1's, [the design note](../../docs/wp97-web-frameworks.md) §6.** Follow it whole. In short: the option is `store: { "src/counter.ts": { readOnly: ["count"] } }` with `readOnly` required; the version moves after every export call not marked read-only, in a `finally`; an unmarked export called while subscribers are being told throws, naming the export and `readOnly`; a binding compares `version()` before and after `read` and throws when it moved; the module's **default export is the store**, and the raw wasm exports are not exported; an entry that already exports `subscribe` or `version`, and a `readOnly` name the entry does not export, each fail the build.
- **Opt-in, so existing entries pay nothing.** Every entry with no `store` key generates the same module as today, byte for byte. `web_store` pins that.
- **Dev is this stage's to settle.** Under `vite serve` an entry is the TypeScript itself today, with no wrapper, so it has no default export and no `subscribe`: a component importing the store works in a build and fails in dev. S1's note does not say what a store entry does there. A store entry must give the same store contract under `vite serve` as in a build, with the same refusals. Pick the mechanism, test it in `web_store`, and say which in the PR body. An entry with no `store` key keeps today's dev behaviour.
- **No Svelte binding.** Svelte reads the contract itself, and the guide shows `derived`, with no promise about a direct `{$store.read()}`.
- React's binding caches its snapshot per version, `mod` and `read` together, so `useSyncExternalStore` sees a stable value and a `read` closing over a new prop runs again. It passes the same snapshot for the server render.
- Each framework is a peer dependency of its subpath only, so `nish` itself installs no framework: `react`, `vue` and `solid-js` are optional peers in `package.json`, and `npm ci` still passes against the lock file.
- **The store has a guide page of its own,** `docs/guide/using-nish/store.md` (the owner's decision on #2722): the `store` option, what `readOnly` means and what each refusal says, and its use from React, Vue, Solid and Svelte. It has a route in `scalar.config.json` and is linked from `docs/guide/index.md` and `docs/guide/using-nish/interop.md`. The store section this stage added to `interop.md` moves to the page, leaving a short paragraph and the link beside `nish/vite`, so each fact lives in one place. The page follows `docs/README.md` → "Writing a guide page". The framework recipes page is S7's.
- **Tests:** `web_store` builds a small wasm counter and checks the contract: called at once, notified after a write, silent after an unsubscribe, and each refusal above. It then runs each binding with a Node loader hook mapping `react`, `vue` and `solid-js` to stubs that record subscriptions and reads.

## WP97 S7 — a plain Vite example in CI, and the guide page with a recipe per framework

**Owns:** `examples/web/**`, `docs/guide/using-nish/web-frameworks.md`, `docs/guide/using-nish/browser-games.md`, `docs/guide/index.md`, `scalar.config.json`, `.github/workflows/ci.yml`, `docs/wp97-web-frameworks.md`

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

Deferred on [WP54](../../docs/wp54-async-wasm.md): `async` is refused on wasm32 (NL2652), and `dispatch` runs an async handler. Once WP54 lands, `dispatch` builds for wasm32 behind a wasm `nishRoute`, for the edge presets Vite meta-frameworks deploy to.

## Acceptance criteria

1. `node tests/run.js net_dispatch` passes on `main`: `dispatch` and `serve` give byte-identical answers, `Date` and a `server` field the program sets apart, for every case, the refusals and a 1 MiB body included; trailing bytes and truncated input are each answered 400.
2. An addon export taking and returning a `u8[]` and one taking and returning a `string` answer correctly through `<name>Async` from Node, and `node tests/run.js napi` passes.
3. A Node script that imports only `nish/node` builds a Nish handler with `buildAddon` and answers a Web `Request` with a `Response` through `nishRoute`; with clang off PATH, the error names clang and `docs/INSTALL.md`.
4. In a plain Vite app, `nish({ entries, server })` answers a server route from Nish in `vite build` output and under `vite serve`, and an edit to the Nish source changes the next answer under `vite serve`.
5. A client import of a server entry fails with a message naming the importer, and a server import of a client entry still gives the wasm module.
6. A React, a Vue and a Solid component reading a Nish wasm counter each update after a call that changes it, and a Svelte component does so through `$store` with no binding.
7. For an entry not listed under `store`, the module `nish/vite` generates is byte-identical to the one it generated before this work package.
8. `examples/web/vite-ssr` starts by its README's commands. At 1280 px and at 390 px wide, a screenshot shows the heading, the counter with its button and the data the server route returned, all legible and styled, with nothing clipped or overlapping; pressing the button changes the number shown.
9. The published guide page `docs/guide/using-nish/web-frameworks.md` has a route in `scalar.config.json` and a recipe with a recorded version for each of Nuxt, TanStack Start, SolidStart, SvelteKit, Astro and React Router, and following one recipe chosen at random gives a working route.
10. `node bench/vite-route/run.mjs` runs from `main` and prints requests per second and CPU per request for both sides, for an empty and a 1 MiB body, with an A-vs-A band.

## Out of scope

- **Next.js, in any form,** and other bundlers (webpack, Turbopack, Rspack) (owner, 2026-12-03).
- **Framework-specific modules or plugins** (a Nuxt module, a SvelteKit adapter). Recipes cover them until a stage is asked for.
- **Rendering components in Nish:** SSR, hydration, RSC, or compiling Vue, React, Solid or Svelte components. Rendering runs each framework's own JS runtime. Nish does not compile JSX (a parse error, and NL3049 in host modules) or SFCs, and this WP adds neither.
- **An HTML-escaping module in `std/`.** The frameworks render HTML, and server routes here answer data.
- **Streaming bodies through the adapter, a CLI flag for building addons, and bundling LLVM in the npm package.**

## Tests

| Case | Stage | Mirrors |
| --- | --- | --- |
| `tests/link/net_dispatch` | S2 | WP90's `tests/link/web_frameworks_entry`, a Node driver over TCP |
| `tests/link/range_export_napi_async` (extended) | S3 | itself |
| `tests/link/node_route` | S4 | `tests/link/range_export_napi_async` |
| the `nish/vite` hook checks (extended) | S5 | themselves |
| `web_store` and `web_vite_ssr` in `tests/run.js` | S6, S7 | the `nish/vite` hook checks |

## Verification

```bash
node tests/run.js net_dispatch
node tests/run.js napi
node tests/run.js node_route
node tests/run.js vite
node tests/run.js web_store
node tests/run.js web_vite_ssr
node scripts/security-scope.mjs
node scripts/gen-reference.mjs --check
npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs
```

S2 changes `std/`, so it also regenerates `tests/self/goldens/checked/` and `docs/reference/`. S3 changes `src/`, so it also runs `node tests/run.js wasi` and `node tests/run.js performance` and regenerates the goldens.
