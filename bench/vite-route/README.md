# A Vite route answered by Nish

The spike behind [docs/wp97-web-frameworks.md](../../docs/wp97-web-frameworks.md):
a plain Vite app with server rendering whose API route is answered by a Nish
Node-API addon, and whose React component reads a wasm counter compiled by
`nish/vite`. The figures are in that note; this page is how to run them again.

```bash
npm run build
node bench/vite-route/run.mjs                    # checks that both sides answer alike, then times 6 rounds a side, about 90 seconds
node bench/vite-route/run.mjs --rounds 12        # more rounds; 5 is the least it takes
node bench/vite-route/run.mjs --validate         # times nothing: both sides answer alike
node bench/vite-route/run.mjs --validate --page  # and the page follows the counter, in Chromium
node bench/vite-route/profile.mjs nish upload    # where one server's time goes, function by function
```

The first run installs the exact Vite and React of `package-lock.json` into
this directory with `npm ci --ignore-scripts`. The repository's own
`package.json` gains nothing. `--page` needs `playwright` where Node can
resolve it from here: `NODE_PATH=$(npm root -g)` names a global install.

| File | What it is |
| --- | --- |
| `nish/route.ts` | The Nish side: `dispatch`, a whole HTTP/1.1 request in and a whole response out. It is written out by hand over `nish/net/http1-codec` and `nish/net/router`, because `nish/net/dispatch` does not exist yet |
| `nish/counter.ts` | The counter the page reads, compiled to wasm |
| `src/nish-route.mjs` | The adapter between the Web `Request` and `Response` and `dispatch`'s bytes |
| `src/route-ts.mjs` | The JavaScript side: the same three routes over the Web `Request` |
| `src/counter-store.mjs`, `src/counter.jsx` | The store contract by hand, and the component that reads it with `useSyncExternalStore` |
| `vite.config.mjs` | `nish/vite` for the counter, and a small plugin that gives the addon to the server build and refuses it in the page's |
| `server.mjs` | `node:http` in front of either side; its adapter to the Web `Request` is the bench's own, and both sides go through it |
| `child.mjs` | How `run.mjs` and `profile.mjs` start the server and the load generator and talk to them |
| `load.mjs` | The load generator, a process of its own |
| `profile.mjs` | V8's CPU profile of one side under one case, over what `run.mjs` built |
| `run.mjs` | Builds, checks or times all of it; its header lists the options |

The cases are `empty` (`GET`, 19 bytes back), `upload` (1 MiB in, a short
answer) and `echo` (1 MiB in and the same 1 MiB back).
