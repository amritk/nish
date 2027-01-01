# WP97: Nish in Vite web frameworks

**Status: S1 (this note and the spike in
[`bench/vite-route/`](../bench/vite-route/README.md)) and S10 (a page passes a
string to a wasm export, [WP50](wp50-wasm-host.md) §7) are built; no other
stage is.**
The stages are on the plan's parent issue,
[#3913](https://github.com/amritk/nish/issues/3913).
[LANGUAGE.md](LANGUAGE.md) stays normative.

Every claim about today's code is anchored at commit
`dacb16ff6d2bce18e87c962afd193016c4abaef0`, on `main`. The recipes in §3 and
the seams in §2 were run by hand on x86-64 Linux with Node 22.24.0, and their
apps are not committed. The spike in §7 is, and reruns with one command.

Read [WP50](wp50-wasm-host.md) (a page driving a wasm module, and `nish/vite`)
and [WP24](wp24-async.md) (async addon exports) first. This package builds on
them.

## 1. The problem

A page can already import a Nish module through `nish/vite`. The two other
places a web app would use Nish have no supported path:

- **A server route.** `nish/net/serve` answers HTTP from a native binary, and
  a Node-API addon answers a function call. Nothing lets the route handlers of
  a Vite meta-framework, which take a Web `Request`, reach a Nish handler.
- **A component's state.** A component that reads a value out of a wasm module
  has no way to learn that the value changed.

The answer to both is one mechanism for every framework, not a plugin each:
an adapter with the Web Fetch shape, `(req: Request) => Promise<Response>`,
and a store with Svelte's `subscribe`. The framework keeps the rendering (§8).

### What this note changes in the plan

The plan was written before anything was run. Five of its lines do not hold,
and the stage that owns each should follow this note:

| Stage | The plan says | This note decides | Why |
| --- | --- | --- | --- |
| S2 | A handler past `deadline` is answered 500 | Its task is cancelled and its own answer is sent | That is what `serve` does, and `dispatch` has to answer as `serve` does (§4) |
| S5 | A client entry loaded server-side is refused | It keeps giving the wasm module, as today; only a server entry loaded for the client is refused | Server rendering loads the component, and so the entry. Refusing it breaks the first render in five of the six frameworks (§3) |
| S5 | A load is server-side by `options.ssr` or `this.environment` | A third case: the plugin's `configResolved` never ran | Nuxt's `server/` is bundled by Nitro, not Vite, and neither signal exists there (§2) |
| S7 | `web_vite_ssr` builds with "the Vite the repo already depends on" | The example pins Vite in a `package.json` and lock file of its own | The repository depends on no Vite (§7) |
| S7 | The vanilla example has a `useNish` counter | Its counter calls the store's `subscribe` itself | `useNish` is a React or Vue binding, and a vanilla page has neither (§7) |

The second row also changes `s5-refuse` and the half of the package's
acceptance criteria that asks for that refusal.

## 2. The seams

### Telling a server load from a client load

What a plugin's `load` hook sees, logged from a probe plugin in a client
build, a `--ssr` build, and a dev server's client and `ssrLoadModule` requests:

| Vite | Client build | Server build | Dev, client | Dev, server |
| --- | --- | --- | --- | --- |
| 5.4.21 | `options.ssr` **undefined**, no environment | `true`, no environment | `false`, no environment | `true`, no environment |
| 6.4.6, 7.3.8, 8.4.5 | `false`, consumer `client` | `true`, consumer `server` | `false`, consumer `client` | `true`, consumer `server` |

**The supported range is Vite 5 to 8**, at the versions above. The spike's app
(§7) was also built with `nish/vite` under each of the four, client and
server, and its route and its counter worked in all of them. Vite 5 to 7 need
`esbuild: { jsx: "automatic" }` for its JSX. The recipes in §3 ran on 8.4.5
only.

`options.ssr` is `undefined` in Vite 5's client build, so the test is
`=== true` and never `=== false`.

**Nitro is not Vite.** Nuxt bundles `server/` with Nitro's own Rollup, in both
`nuxt build` and `nuxt dev`. There `options.ssr` and `this.environment` are
both undefined, and `configResolved`, a Vite hook, is never called.
`this.meta.viteVersion` cannot be the signal, because Vite 5 and 6 do not set
it either. So a load is server-side when any of these holds:

1. `options?.ssr === true`;
2. `this.environment?.config?.consumer === "server"`;
3. this plugin instance's `configResolved` has not run.

The third has consequences S5 must handle:

- Nuxt needs a **separate** `nish(...)` call in `nitro.rollupConfig.plugins`.
  An instance shared with `vite.plugins` has had its `configResolved` run, so
  the third test would answer wrongly for it.
- `runtime/vite.mjs` learns its root and whether this is a build from
  `configResolved`. Without it the root stays `process.cwd()` and `building`
  stays false, so S5 treats this case as a build.
- A rebuild on change under `nuxt dev` has no Vite watcher to use. Rollup's
  `this.addWatchFile` is the one to try; it has not been.
- The checks in `tests/run.js` that drive the hooks with no Vite must call
  `configResolved` before a client case. They do today.

### Entries are paths from Vite's root

`nish({ entries })` resolves each path from `config.root`, and Nuxt sets that
to `app/`, not to the project. With `app/nish/counter.ts` as the entry, the
plugin matched nothing and said nothing. The page worked, because Vite
compiled the TypeScript instead. The recipe in §3 passes `nish/counter.ts`.

**S5 refuses an entry that names no file**, for `entries` and `server` both,
and names the root it looked in.

### Where the addon is found at run time

The spike and the recipes import the `.node` file by its absolute path, which
works only on the machine that built it. S5 has to put the file beside the
server bundle, and S7's guide has to say how it is deployed. Neither was tried
here.

### The Web Fetch handler

All six frameworks give a server route a Web `Request`, or have a function
that makes one, and take a Web `Response` back. That is the whole surface the
adapter needs (§3).

## 3. The recipes

Each app was generated by hand, built, started and checked, as a production
build and again under its dev server, all with Vite 8.4.5. The check asked for
a small `GET`, a 1 MiB `POST` with a short answer, a 1 MiB echo compared byte
for byte, and an unknown path (404). It then opened the page in Chromium and
clicked a button three times, from "count is 0" to "count is 3". All six
passed both ways.

`route` below came from a scratch plugin standing in for S5's `server` option,
over the addon of §7. The client half was today's `nish/vite`. Each production
client was also searched for `WebAssembly`, because a page whose entry fell
back to TypeScript looks the same. Under `vite serve` an entry is always the
TypeScript.

| Framework | Run at | Server route |
| --- | --- | --- |
| Nuxt | nuxt 4.7.1, nitropack 2.14.0, h3 1.15.11, vue 3.5.48 | `server/api/[...path].ts`: `export default defineEventHandler((e) => route(toWebRequest(e)))` |
| TanStack Start | @tanstack/react-start 1.170.3, react 19.3.1, srvx 1.0.11 | `src/routes/api/$.js`: `createFileRoute("/api/$")({ server: { handlers: { ANY: ({ request }) => route(request) } } })` |
| SolidStart | @solidjs/start 2.2.5, solid-js 1.9.21, nitro 3.0.26122300 | `src/routes/api/[...path].js`: `export const GET = ({ request }) => route(request)`, and one per method |
| SvelteKit | @sveltejs/kit 3.7.0, adapter-node 6.0.8, svelte 5.63.0 | `src/routes/api/[...path]/+server.js`: `export const fallback = ({ request }) => route(request)` |
| Astro | astro 7.5.3, @astrojs/node 11.2.2 | `src/pages/api/[...path].js`: `export const prerender = false; export const ALL = ({ request }) => route(request)` |
| React Router | react-router and @react-router/{dev,node,serve} 8.5.5, react 19.3.1 | a route module at `api/*`: `export const loader = ({ request }) => route(request)`, and the same as `action` |

What each needed besides:

- **Nuxt**: the client plugin under `vite.plugins` and the server one under
  `nitro.rollupConfig.plugins` (§2). Without the second, the build exits 0
  with a warning that the import "could not be resolved – treating it as an
  external dependency", and the server cannot load the route.
- **SvelteKit**: version 3 refuses `svelte.config.js`; the adapter goes in
  `vite.config.js` as `sveltekit({ adapter: adapter() })`. `adapter-node`
  refuses a 1 MiB body until `BODY_SIZE_LIMIT` is raised.
- **SolidStart**: `solidStart()` and `nitro()` from `nitro/vite`. The route is
  bundled by Vite here, so the ordinary seams hold.
- **Astro**: `output: "server"` and plugins under `vite.plugins`.

**The client half** is one import of the entry's TypeScript path, which the
plugin answers. In the runs a store module written by hand as §6 describes made
that import (`import * as wasm from "./nish/counter.ts"`), and the component
imported the store. S5's and S6's generated module takes that module's place:

| Framework | The entry, from Vite's root | The page that read it |
| --- | --- | --- |
| Nuxt | `nish/counter.ts` (the file is `app/nish/counter.ts`, §2) | `app/app.vue`, in `<script setup>` |
| TanStack Start | `src/nish/counter.ts` | a component used by `src/routes/index.jsx` |
| SolidStart | `src/nish/counter.ts` | `src/routes/index.jsx` |
| SvelteKit | `src/nish/counter.ts` | `src/routes/+page.svelte`, in `<script>` |
| Astro | `src/nish/counter.ts` | `src/pages/index.astro`, in a `<script>` and not the frontmatter |
| React Router | `app/nish/counter.ts` | a component used by `app/home.jsx` |

**No framework of the six is out of reach.** Next.js does not build with Vite
and is out of scope (§8).

### Server rendering loads the client entry

In Nuxt, TanStack Start, SolidStart, SvelteKit and React Router, the
production **server** bundle contained the counter's wasm module too, and the
server's HTML said "count is 0". The framework renders the component once on
the server, which imports the entry. The bytes are inlined and instantiated
synchronously, so this works today with no change. Astro's script never runs
on the server.

That is why §1 keeps it. It has one hazard, which the guide must state: the
module on the server is **one instance for the whole process**, shared by
every request. Server code may read its initial state, and must never write
one user's data into it.

## 4. The request ABI

### The export

A server entry exports one function named `dispatch`:

```ts
export const dispatch = async (input: u8[]): Promise<u8[]> => …
```

`input` is one whole HTTP/1.1 request, and the result is one whole HTTP/1.1
response. A program writes it as a call of `nish/net/dispatch` (S2), passing
its router, its `ServeLimits` and its handler. `--emit-napi-async` gives it
the twin `dispatchAsync` (S3), which is the form the adapter calls.

It is `async` because a handler may wait, on a database or on another server.
An exported `async` function runs to its end in an addon (S15): the addon's
entry for it runs the executor on the calling thread until the task and all it
spawned have ended, and returns the plain bytes. `dispatchAsync` does that on a
pool thread, each with its own executor, so a handler that waits holds one pool
thread. `dispatch` itself would hold the event loop for as long.

Bytes were chosen over an object of fields because the format is specified
elsewhere, the Nish side already has a parser for it, and the same handler is
then tested against `serve` byte for byte, less the `Date` field, and the
`server` field when the program sets one (below). The cost is on the JavaScript side,
which has none: the adapter's reader of the response head is new code, and S4
has to write and test it.

**`input` holds exactly one message.** Both of these are answered 400, before
the handler runs:

- **Bytes after the first message.** `serve` reads them as the connection's
  next request. `dispatch` has one answer to give, and dropping the rest
  silently would hide a request that some other parser saw.
- **Input that ends before the message does**, in the head or in the body, an
  empty `input` included. `serve` waits for the rest; `dispatch` has nothing to
  wait for.

So neither can be compared with `serve`, and S2 tests each against its 400
alone. The spike answers the second this way, and ignores the bytes of the
first.

### What the adapter writes

- The request line in origin form: the method, then the URL's path and query.
- `Host`, from the request's URL, first.
- Every header in `Headers` iteration order, less those that describe the
  connection or the framing: `connection`, `content-length`, `expect`,
  `host`, `keep-alive`, `proxy-connection`, `te`, `trailer`,
  `transfer-encoding`, `upgrade`.
- `Content-Length` when the request has a body, an empty one included. The
  body is never chunked.
- The body, whole.

The head is latin-1, one byte a character, as a header value is in the Fetch
standard.

### What the adapter reads back

The status, the headers, appended one by one so that two `Set-Cookie` fields
stay two, and the bytes after the head as the body. A `HEAD` request's answer
and a 204, 205 or 304 get a null body, because `new Response` throws on some
of those with any other.

### The limits

`dispatch` takes `ServeLimits` itself (`std/net/serve.ts`), not a class of its
own. It reads four fields:

| Field | Default | Past it |
| --- | ---: | --- |
| `headerBytes` | 16384 | 431 |
| `bodyBytes` | 1048576 | 413 |
| `responseBytes` | 65536 | 500 |
| `deadline` | 30000 ms | the task is cancelled: its awaits answer false, it runs to its end, and its own answer is sent |

`connections`, `inFlight`, `headTimeout`, `idleTimeout` and `maxRequests`
describe sockets and a loop that `dispatch` does not have. They are ignored.

Two more caps come from the parser's `Http1Config` and not from `ServeLimits`.
`serve` leaves both at their defaults, and `dispatch` must too:

| `Http1Config` field | Default | Past it |
| --- | ---: | --- |
| `maxTarget`, the path and query | 8192 | 414 |
| `maxHeaders`, the number of fields | 100 | 431 |

- **`server` is undecided by the plan.** It is neither a connection field nor
  one of the four. `dispatch` ignores it too: the framework's server owns that
  header. An answer therefore differs from `serve`'s by that field when the
  program sets one.
- **A 1 MiB answer is refused by default**, because `responseBytes` is 64 KiB.
- **The caps bound the handler, not Node's memory.** The adapter has read the
  whole body before `dispatch` can refuse it. The framework's own body limit
  is the one that protects the process.
- **A slow handler holds a libuv pool thread.** Node has four by default, and
  shares them with `fs` and DNS. Four handlers waiting on a database for
  `deadline` stall all of that, and a handler that loops without awaiting
  cannot be cancelled at all. The guide states it, with `UV_THREADPOOL_SIZE`.

### No state between calls

A module compiled with a Node-API shim can keep no object graph in module
storage (NL2769). A `Router` is one, so `dispatch` builds its table on every
call. For three routes that took 0.8 µs to 0.9 µs (§7).

### Every copy of the bytes

A body's path in the spike, whose `dispatch` is synchronous:

| # | Request body | Where |
| ---: | --- | --- |
| 1 | The stream's chunks into one `ArrayBuffer` | `await req.arrayBuffer()` |
| 2 | Into the message, behind the head | the adapter |
| – | Into the addon: **none**, the typed array is borrowed | `src/interop/napi.ts` |
| 3 | Into the parser's own buffer | `Http1Parser.feed`, `std/net/http1-codec.ts` |

| # | Response body | Where |
| ---: | --- | --- |
| 1 | Into the message, behind the head | the program |
| 2 | Out of the arena into a new `ArrayBuffer` | `src/interop/napi.ts` |
| 3 | Into the `Response` | `new Response(bytes)` |

Three each way. S3's `dispatchAsync` adds one each way, because a pool thread
can neither borrow a JavaScript buffer nor make one: four each way.

These are counted from the code. The stage table in §7 times steps, and a step
holds more than one copy, so no figure here says what one copy costs.

**S2 keeps the third request copy, and must not add a fourth.** A handler reads
its body from `HttpRequest.body`, which starts at index 0 and has no offset
(`std/net/handler.ts`), and Nish has no view into part of an array. So the body
is copied out of `input` once whatever `dispatch` does. Removing that copy
would mean giving `HttpRequest` an offset, in a file S2 does not own, for every
reader of the class.

The spike has no more than that one only because it is not a `serve` handler:
it reads the parser's buffer at `bodyOff`. Feeding all of `input` to the parser
and then filling `HttpRequest.body` from it would copy the body twice. S2
avoids that by feeding the parser the head alone and copying a body with a
`Content-Length`, which is all the adapter sends, from `input` straight into
the record.

## 5. The adapter API

From `nish/node` (S4):

```ts
export function buildAddon(opts: { entry: string; outDir?: string }): Promise<string>
export function nishRoute(
  addon: { dispatchAsync(req: Uint8Array): Promise<Uint8Array> }
): (req: Request) => Promise<Response>
```

- `buildAddon` compiles and links the entry and resolves to the `.node`
  file's path. The compiler needs `-o <dir>/` there, since a server entry
  imports `std/` and so is more than one module.
- **A refusal is a response.** Whatever `dispatch` answers, a 400 or a 500
  included, becomes a `Response` with that status.
- **An addon that does not load throws at import**, from `require`, so a
  server with a missing or foreign `.node` fails when it starts and not on its
  first request.
- An answer that is not an HTTP/1.1 message is a bug in the program, and
  rejects the promise.

**The addon's `.d.ts` needs no new flag.** Today `--emit-napi a_napi.c` and
`--emit-napi-async a_napi.c` write only the shim. S4 makes both write
`a_napi.d.ts` beside it.
`--emit-dts` cannot be reused: passed together with `--emit-napi` today it
compiles, and describes the *wasm* loader (`Exports`, `load(bytes)`), not the
addon.

In `nish/vite` (S5), the server entries are `nish({ entries, server:
["server/notes.ts"] })`, and the generated module exports the addon's
functions and `route`.

## 6. The store contract

A wasm entry named in the plugin's `store` option gains two exports:

```ts
export function subscribe(run: (m: Exports) => void): () => void
export function version(): number
```

`subscribe` is Svelte's store contract: it calls `run` at once, calls it again
after each change, and returns the unsubscribe function. Each call makes its
own subscription, so one function subscribed twice is called twice.

**The module's default export is the store**: the wrapped exports with these
two among them. It is the object `run` is given and the one a binding takes.
The raw wasm exports are not exported, since a call through them would move no
version. An entry named in `store` that already exports a `subscribe` or a
`version` fails the build, with a message that names the export and says to
rename it.

**The version moves after every export call not marked read-only.** An
unmarked export counts as a write. Moving on *every* call cannot work: a
subscriber reads through the same exports, so its own `m.count()` would notify
it again without end. A read with its mark forgotten does exactly that, so a
missing mark has to be refused where it happens:

- **An unmarked export called while subscribers are being told throws**, before
  it runs, and the message names the export and `readOnly`. Without this the
  calls recurse until the stack overflows. It also means a subscriber cannot
  write to the store it is being told about. It sees only a call made *inside*
  `run`, which a Svelte template's is not (below).
- **A binding compares `version()` before and after `read`** and throws when it
  moved. A component that reads through an unmarked export would otherwise
  render without end.
- **`readOnly` is a required key** of a store entry, and may be empty, so the
  question is asked when the entry is added.

That is why the marks go on the reads. A forgotten mark on a read is loud,
except in a Svelte template that reads the store directly, where it can go
unnoticed and cost only extra calls. Marking the writes instead would make a
forgotten mark a page that silently shows an old value, in every framework.

The rest of the rule:

- The version moves and the subscribers run in a `finally`, because an export
  that throws may have written first.
- A write the module makes with no export call, or the page makes through a
  view of its memory, is not seen.

**The option is an object**, so that the marks have a place:

```ts
nish({
  entries: ["src/counter.ts"],
  store: { "src/counter.ts": { readOnly: ["count"] } },
})
```

`readOnly` names exports, and a name the entry does not export is refused. An
entry with no `store` key generates the same bytes as today.

The bindings (S6) are each a few lines over those two functions:

```ts
// nish/react, over useSyncExternalStore
export function useNish<M, T>(mod: NishStore<M>, read: (m: M) => T): T
// nish/vue
export function useNish<M, T>(mod: NishStore<M>, read: (m: M) => T): Readonly<ShallowRef<T>>
// nish/solid
export function createNish<M, T>(mod: NishStore<M>, read: (m: M) => T): Accessor<T>
```

Svelte needs none: `$store` reads the contract itself. **But neither check
above covers `{$counter.count()}`.** Svelte's own `run` only keeps the module
it is given, and the template calls `count` after `run` has returned. With
`count` left unmarked, in Svelte 5.63.0 and Chromium:

| The component | What a forgotten mark does |
| --- | --- |
| No runes, one component reading it | The right value, and no error |
| No runes, two components reading it | The right value after 2000 calls a change, and `effect_update_depth_exceeded` |
| Runes | `state_unsafe_mutation` when it mounts |

Those errors are Svelte's, and name neither the export nor `readOnly`. Reading
inside `derived` puts the first check back, because its callback runs while
subscribers are being told:

```svelte
<script>
  import { derived } from "svelte/store";
  import counter from "./counter.ts";
  const count = derived(counter, (m) => m.count());
</script>
<p>{$count}</p>
```

With the mark missing, this throws the store's own message when it mounts, with
runes and without. So S6 ships no Svelte binding, its guide page shows
`derived`, and it promises no check for a direct read. These were run by hand
with a store that wraps plain JavaScript in place of the wasm module.

React's keeps the answer of `read` per version, because `useSyncExternalStore`
needs a snapshot that is the same value until something changes, and a `read`
that returns an array makes a new one each time. The kept answer also belongs to
one `mod` and one `read`: a `read` that closes over a prop is a new function
when the prop changes, and must run again though the version did not move. It
passes the same snapshot for the server render (§3).

The spike's store and component have both checks and this cache. Vue's and
Solid's bindings were not written; the Nuxt and SolidStart runs subscribed by
hand.

## 7. The spike

[`bench/vite-route/`](../bench/vite-route/README.md) is a plain Vite app with
server rendering. Its API route is answered by a Nish addon, written by hand
as §4 describes, or by the same three routes in JavaScript. Both sit behind
the same `node:http` server. Its page is a React component reading a wasm
counter through `useSyncExternalStore`, and
`node bench/vite-route/run.mjs --validate --page` checks it in Chromium.

The spike is not S2's `dispatch`:

- It is synchronous, because an async export carries no arrays until S3.
- Its handler does no work, so the table prices the boundary and nothing else.
- It takes no `ServeLimits`. It has no `deadline` and no `responseBytes`, whose
  default would answer the 1 MiB echo with 500, and it allows a 16384-byte
  target and 128 fields where §4 says 8192 and 100.

### Results

`node bench/vite-route/run.mjs`: 6 interleaved rounds a side, 1 s a case, 16
connections, on 4 CPUs of an Intel(R) Xeon(R) Processor @ 2.80GHz. Node
22.24.0, Vite 8.4.5, React 19.3.1, the compiler and `std/` at
`dacb16ff6d2bce18e87c962afd193016c4abaef0`. Medians, with the least and the
most. "Nish again" is the same build run as a third side.

| Case | Side | Requests/s | Server CPU, µs a request |
| --- | --- | ---: | ---: |
| `GET`, no body | Nish | 10442 (10320 to 10640) | 96.9 (95.5 to 105.0) |
| | Nish again | 10628 (10255 to 10843) | 95.5 (93.0 to 102.8) |
| | JavaScript | 13741 (13382 to 13847) | 73.8 (72.5 to 78.3) |
| 1 MiB in, short answer | Nish | 592 (558 to 607) | 2553.7 (2459.1 to 2666.8) |
| | Nish again | 608 (590 to 648) | 2513.6 (2300.5 to 2574.5) |
| | JavaScript | 885 (809 to 915) | 1675.9 (1604.4 to 1851.3) |
| 1 MiB in and out | Nish | 342 (311 to 361) | 3897.5 (3675.2 to 4442.3) |
| | Nish again | 315 (255 to 330) | 4207.3 (3988.5 to 5101.0) |
| | JavaScript | 460 (445 to 487) | 2877.7 (2685.4 to 3014.2) |

| Case | A-vs-A band, requests/s and CPU | Nish against JavaScript, requests/s and CPU |
| --- | --- | --- |
| `GET`, no body | 1.8%, 1.5% | 0.76x, 1.31x |
| 1 MiB in, short answer | 2.8%, 1.6% | 0.67x, 1.52x |
| 1 MiB in and out | 7.9%, 7.9% | 0.74x, 1.35x |

**The Nish route is slower in every case, past its band**, and in none do the
two sides' ranges overlap. This is a route with nothing to compute, where a Nish
handler can only add cost.

### Where the time goes

The same run, on the same Intel(R) Xeon(R) Processor @ 2.80GHz, times each step
alone, in one process with no server. The figures are µs a call, medians of 6
rounds with the least and the most. "Again" is the same route timed as a step
of its own, and the band is the distance between the two medians:

| Step | `GET`, no body | 1 MiB in | 1 MiB in and out |
| --- | ---: | ---: | ---: |
| Read the body | 0.1 (0.0 to 0.4) | 415.7 (406.3 to 481.3) | 413.0 (380.9 to 449.6) |
| Write the request's bytes | 1.9 (1.8 to 4.3) | 175.9 (167.3 to 192.6) | 168.4 (147.5 to 234.2) |
| `dispatch`, the addon call | 3.4 (3.2 to 3.4) | 159.1 (156.8 to 173.2) | 440.3 (434.4 to 553.3) |
| of which the route table | 0.8 (0.8 to 0.9) | 0.9 (0.9 to 1.0) | 0.9 (0.9 to 2.4) |
| Read the `Response` back | 7.2 (6.3 to 7.5) | 6.8 (6.1 to 41.4) | 259.0 (215.5 to 336.8) |
| The whole Nish route | 15.5 (13.5 to 17.2) | 979.9 (907.5 to 1068.1) | 1494.2 (1380.3 to 1602.7) |
| The whole Nish route again | 15.9 (14.3 to 17.5) | 962.8 (945.0 to 1000.7) | 1525.5 (1406.4 to 1636.2) |
| The whole JavaScript route | 5.4 (4.9 to 6.0) | 480.4 (444.5 to 514.4) | 670.7 (607.6 to 738.2) |
| A-vs-A band of the whole Nish route | 2.3% | 1.7% | 2.1% |

**For the upload, the gap is the crossing.** A CPU profile of each server
(`node bench/vite-route/profile.mjs nish upload`, one run each, so without a
band) puts the 1 MiB upload's extra time in the addon call (352 µs a request),
writing the request's bytes (157 µs) and garbage collection (298 µs against
237 µs). The call and the writing are 509 µs there and 335 µs in the stage
table: the same work costs more in a busy server, so the stage table is not a
budget for one.

**The empty request's gap is only partly explained.** It is 23 µs under load
and 10 µs in the stage table. In the profile the addon call is 11 µs, and
rebuilding headers and the `Response` is most of what else was found; the rest
is not accounted for. The echo was not profiled.

### What it decides

**The ABI stands.** The JavaScript side crosses no boundary, so its whole
distance from the Nish side is the most that a different ABI could save, and
less than that in practice, since any ABI crosses somehow. That is 23 µs of the
97 µs an empty request costs the server (24%), 878 µs of 2554 µs for an upload
(34%) and 1020 µs of 3898 µs for an echo (26%). About two thirds of a request
or more is spent where no ABI reaches, so serialisation does not dominate, and
S2 can start.

**It says when Nish is worth it.** A handler has to save about 25 µs of CPU on
a small request, or 0.9 to 1.0 ms on a 1 MiB one, before the route breaks even.
Parsing, search, image or numeric work can; a route that forwards a database
row cannot. S7's guide says so. S3's extra copy each way raises the bar for
large bodies, and buys an event loop that is not blocked.

**CI can install the pinned Vite.** `ci.yml` already runs `npm ci
--ignore-scripts` for the root and with `--prefix playground`, and
`run.mjs` installs this bench the same way. So `web_vite_ssr` runs in CI
against a lock file in `examples/web/vite-ssr/`, and is not a by-hand step.
**That example is vanilla**, with no React: the root has no React to share,
and the guide's recipes cover the frameworks. So its counter has no `useNish`:
`src/counter.ts` calls the store's `subscribe` and writes the text itself,
which also tests the contract without a binding in the way.

## 8. Non-goals

- **Nish does not render components.** No server rendering, hydration or
  server components, and no compiling a component to native code. A component
  is a program for its framework's runtime, which is JavaScript: the
  reactivity, the hooks and the hydration format are that runtime. To render
  one, Nish would have to run it, and Nish embeds no JavaScript engine. The
  framework renders, and Nish answers data.
- **No JSX and no single-file components.** JSX in a Nish module is a syntax
  error, in a `.ts` or a `.tsx`. JSX in a module the program imports with
  `--host` is refused by NL3049 when an exported file cannot be read past it.
  Keep the component in its own file and import the Nish module from it.
- **No HTML-escaping module in `std/`.** The frameworks write the HTML; a
  Nish route answers data.
- **No Next.js, in any form, and no webpack, Turbopack or Rspack.**
- **No plugin or module per framework.** §3 is configuration.
- **No streaming bodies** through the adapter: a request and its response are
  each one array.
- **No CLI flag that builds an addon, and no LLVM in the npm package.**
  `buildAddon` runs the toolchain the user installed.

A wasm module that waits for a promise the page gave it is S8, which waits on
[WP54](wp54-async-wasm.md).
