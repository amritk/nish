---
name: Response block pool
overview: The HTTP servers keep unsent response bytes in small blocks that every request shares, so the memory a server keeps after sending large files is about the most that waited at once, not every request's largest file. Closes STATIC-17 and issue 4232.
stages:
  - id: response-blocks
    title: Unsent response bytes wait in shared blocks
    goal: HttpServer and HttpHandler hold unsent response bytes in a per-server pool of 16 KiB blocks, each given back once it is sent, and STATIC-17 is recorded fixed.
    verification: npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs && node scripts/security-scope.mjs && node tests/run.js net_static && node tests/run.js net_http_server && node tests/run.js net_handler && node tests/run.js std-panics && node tests/run.js layout && node tests/run.js explain_layout && node tests/run.js docs && node tests/run.js performance && node tests/run.js instructions && node tests/self/goldens.js
    todos:
      - id: failing-test
        content: Add tests/link/net_static_memory_rounds and see its memory checks fail on the unchanged std/net files — see Tests
        status: pending
      - id: block-class
        content: Add the block, the pool and the waiting-bytes list to std/net/handler.ts — see The blocks
        status: pending
      - id: handler-port
        content: Move HttpHandler onto the list and remove HttpRequest.pending, pendingStart and pendingEnd — see The two servers
        status: pending
      - id: server-port
        content: Move HttpServer onto the list for HTTP/1.1, HTTP/2 and HTTP/3 and remove HttpServerUnsent.pending, pendingStart, pendingEnd and httpServerPendingSize — see The two servers
        status: pending
      - id: boundary-tests
        content: Cover bodies that end on, one short of and one past a block edge on every carrier, with END_STREAM and trailers — see Tests
        status: pending
      - id: records
        content: Mark STATIC-17 fixed in docs/security/static.md with its before and after test, and update the README counts and the http-server and handler records — see Records and guide
        status: pending
      - id: guide
        content: Replace the memory paragraph in docs/guide/using-nish/static-files.md with the new bound, tried against a program first — see Records and guide
        status: pending
      - id: pins
        content: Regenerate the goldens and pages, move the line pins and declare the IR differences in tests/nish-cmp/response-blocks.js — see Pins and generated files
        status: pending
---

## Context

Memory in a Nish program is arena-based: an array lives until the program ends, so a buffer that is replaced or left idle is never returned. Each pooled request owns the buffer its unsent response bytes wait in (`HttpServerRequest.unsent.pending` in [`std/net/http-server.ts`](../../std/net/http-server.ts), `HttpRequest.pending` in [`std/net/handler.ts`](../../std/net/handler.ts)). The buffer grows to the largest response that request has carried and stays that size.

`StaticLimits.maxWaitingBytes` (STATIC-16) bounds what waits at one time. It does not bound what stays afterwards. That is STATIC-17 (Medium, open) in [`docs/security/static.md`](../../docs/security/static.md): with a limit of 64,000,000 bytes and files of 60,000,000, the process held 61 MiB after seven clients at once and 465 MiB after seven rounds that each used another request. The worst case is the request pool times the largest file, or twice that where a buffer had to grow.

## Approach

The waiting bytes move out of the requests into fixed-size blocks that all requests of one server share. A block goes back to the server's free list as soon as its last byte is taken, or when the response is dropped. A block is allocated only when the free list is empty, so the blocks a server ever makes are the most that were in use at once.

| Choice | Why |
| --- | --- |
| Blocks of 16,384 bytes | The largest HTTP/2 frame a peer must accept and the largest TLS record. A waiting response wastes under two blocks, so at the default 1,024 requests the waste is at most 32 MiB; 64 KiB blocks would waste four times that. |
| A linked list of block objects, with the free list through the same link | A per-request array of blocks would itself grow to the largest response and stay. |
| The code lives in [`std/net/handler.ts`](../../std/net/handler.ts), exported `@internal` | `http-server.ts` already imports it. A new `std/net` module needs a row in `src/checker/std-modules.ts` and moves every program that imports either server; `http1-server.ts` moves every HTTP/1.1 program. |
| No limit in the pool itself | The limits stay where they are: `maxWaitingBytes` for files, and 2^30 for one response's unsent bytes. A pool limit would add a new way for a valid response to be cut. |

The nearest existing code is `Http1OutputPool` in [`std/net/http1-server.ts`](../../std/net/http1-server.ts): it takes the last one given back, makes one when none is free, and grows to the most in use at once.

The bound to record: blocks kept × 16,384 is at most the peak of bytes waiting at once, plus under two blocks for each response waiting at that peak. A prototype of the pool and list, built with the 0.75.0 seed, made 3,600 blocks for 50 rounds of 58,982,400 bytes, exactly one round's worth.

## Unsent response bytes wait in shared blocks

**Owns:** `std/net/handler.ts`, `std/net/http-server.ts`, `std/net/static.ts`, `tests/link/net_static_memory_rounds/**`, `tests/link/net_static_slow_reader/**`, `tests/link/net_static/**`, `tests/link/net_http_server*/**`, `tests/link/net_handler*/**`, `tests/nish-cmp.js`, `tests/nish-cmp/response-blocks.js`, `tests/run.js`, `tests/suite/net.js`, `tests/suite/release.js`, `tests/suite/cli.js`, `tests/std-panics.json`, `tests/section-reads.json`, `tests/runner-costs.json`, `tests/self/goldens/checked/**`, `scripts/old-idioms.txt`, `scripts/rfc-unspecified.txt`, `bench/instructions.json`, `docs/security/static.md`, `docs/security/http-server.md`, `docs/security/handler.md`, `docs/security/README.md`, `docs/guide/using-nish/static-files.md`, `docs/guide/using-nish/http-server.md`, `docs/reference/**`, `scalar.config.json`, `docs/LANGUAGE.md`, `docs/BENCHMARKS.md`, `docs/wp48-layout-survey.txt`, `docs/site/break/**`, `demos/manifest.json`

**Pre-approved:** `std/net/http-server.ts`, `std/net/handler.ts`, `std/net/static.ts` — how unsent response bytes are stored and reused, and nothing else.

### The blocks

In [`std/net/handler.ts`](../../std/net/handler.ts), three small `@internal` classes (names are the builder's):

```ts
class PendingBlock { bytes: u8[]; next: PendingBlock | null } // bytes is 16,384 long
class PendingPool { free: PendingBlock | null; take(): PendingBlock; give(b: PendingBlock): void }
class PendingBytes { // one per request
  first: PendingBlock | null; last: PendingBlock | null
  start: i32  // first unsent byte in `first`
  end: i32    // one past the last byte in `last`
  length: i32 // unsent bytes in all
}
```

`PendingBytes` appends a window of a `u8[]`, answers the window its first block holds, takes `n` bytes off the front, and clears. Taking gives a block back the moment its last byte goes; clearing gives back all of them. A block's bytes are not zeroed when it goes back, as today's reused buffers are not: every read is bounded by `start`, `end` and `length`, and no public call answers the bytes. The record says so.

No new panic site: `tests/std-panics.json` counts may fall and may not rise. Arithmetic is proven or in `i64`, as the code it replaces does it.

### The two servers

Each `HttpServer` and each `HttpHandler` owns one pool. Every place that reads `pendingStart` or `pendingEnd` reads the list's `length` instead (`grep -n "pendingStart\|pendingEnd\|\.pending\b" std/net/handler.ts std/net/http-server.ts`).

- **Keep** (`keep` in both files) appends to the list. The up-front growth to `held` goes away; `held` stays, because `maxWaitingBytes` counts with it.
- **Push** (`pushPending`; `pushH1`, `push`) offers the carrier one block's window after another until it takes less than it was offered or nothing is left.
- **HTTP/2 and HTTP/3 END_STREAM**: `push` passes `last` only with the final block's window, and sets `r.ended` only when that window was taken whole.
- **`carryEnd`** passes an empty window of `r.unsent.pending` today. It passes an empty array the server already holds, and allocates nothing.
- **Give back on every way out**: `release` and the state resets in both files, `drop` in `HttpServer`, and `forget` in `HttpHandler`, which has no `drop`. `drop` and `forget` clear at once, because a request the program still holds is released later or never. Today `forget` leaves a STREAMING request untouched; it now clears that request's waiting bytes and changes nothing else about it. No answer changes: `unended` reads the slot's current request, which `forget` has already unset, and the program's next `write` or `end` finds no connection and answers `HANDLER_DROPPED` before it looks at waiting bytes. `idleTimeout` reaches the same line through `sweep`.
- `taken` keeps restarting `since`, so `stalled` and `idleTimeout` answer as before. `moves` compares lengths.
- `writeBody`'s 2^30 check, `put`'s count against `conn.responseLeft`, and what `pending(r)`, `writable` and `heldBytes` answer stay as they are.

A response can now go out in more HTTP/1.1 chunks or HTTP/2 DATA frames than before, split at block edges. A test that counts frames is updated only when the bytes and their order are the same, and the PR lists each one.

[`std/net/static.ts`](../../std/net/static.ts) changes in its doc comments only: what `maxWaitingBytes` says about memory after the files are sent.

### Records and guide

- [`docs/security/static.md`](../../docs/security/static.md): STATIC-17 fixed, with the before and after figures and the test that shows them, the bound above, and the summary and Findings paragraphs that call it open. The row, notes and total in [`docs/security/README.md`](../../docs/security/README.md) follow. `http-server.md` and `handler.md` describe the shared blocks where they describe the pending buffer. No new finding id is expected.
- [`docs/guide/using-nish/static-files.md`](../../docs/guide/using-nish/static-files.md), "Files waiting for their clients": the last paragraph says a request keeps its largest buffer. It becomes: the server keeps about the most that ever waited at once and reuses it, and does not return it to the operating system. A body the program writes itself counts too, and `maxWaitingBytes` does not limit those. [`http-server.md`](../../docs/guide/using-nish/http-server.md) says the same in its paragraph on answers waiting in memory. Both say that an array the program builds a body in is the program's own and is kept on top. The PR body names the program each sentence was tried against.

### Pins and generated files

Run in this order after the code is final: `npm run build`, `node tests/self/goldens.js --update`, `node scripts/gen-reference.mjs`, `node tests/run.js std-panics --update-std-panics`, `node scripts/layout-survey.mjs`. Then `--check` of `docs/cookbook/regen.sh` (with `NISH=build/nish`), `examples/break-web/build.mjs`, `examples/gfx/demos/build.mjs` and `scripts/gen-reference.mjs`, regenerating the two demo builds only when their check fails. `node tests/nish-cmp.js` lists the programs whose IR moved; each gets a `DECLARED` entry in `tests/nish-cmp/response-blocks.js`, and the squash subject carries the entry's `changelog` words. Line pins of the two server files are in `tests/nish-cmp.js`, `tests/suite/release.js`, `tests/suite/cli.js` and `docs/LANGUAGE.md`.

## Decisions

**Approved:** by the owner, 2026-12-27, against main @ e2e06339ea9c8d98e04d4c51ecbbd6fb628198ea

- **Waiting bytes sit in small fixed-size blocks that all requests share, and each goes back for reuse once sent.** The process keeps about the most that ever waited at once and does not return it to the operating system. Large answers a program writes itself are covered, and programs need no change. Asked 2026-12-27: how the server should give a request's buffer back.
- **The pull request merges on its own once it passes, including its changes to the three `std/net` files.** Only for how unsent response bytes are stored and reused; anything else sensitive in it waits for the owner. Asked 2026-12-27.
- **This is a planned fix, not a small patch.** Decided on issue 4232.
- **Assumed:** a block is 16,384 bytes and is not a setting.
- **Assumed:** a few percent more instructions on a response that waits is acceptable; a response the carrier takes at once must cost no more than now.
- **If more frames slow a large download by more than the run's own noise:** try 32 KiB, then 64 KiB blocks, keep the smallest that does not, and record the waste that size gives.
- **If HTTP/3 cannot send across a block edge without a change to `std/net/http3-server.ts`:** copy the edge into one block-sized scratch array the server owns, and leave that file alone.

**Run:** merges on its own · report as a file · deadline 8h

## Acceptance

1. A program with `maxWaitingBytes` of 64,000,000 that sends a 60,000,000-byte file to a slow client in each of seven rounds, each round on another pooled request, ends under 100 MiB of resident memory. The same program built before the change ends above 300 MiB. It holds for `HttpServer` over HTTP/1.1 and over HTTP/2, and for `HttpHandler`.
2. The same seven rounds with a 60,000,000-byte body the program writes itself, piece by piece from one 65,536-byte array it reuses, end under 100 MiB too.
3. Every body arrives whole and in order to slow readers over HTTP/1.1, HTTP/1.1 with TLS, HTTP/2 and HTTP/3, for lengths on, one below and one above a multiple of 16,384.
4. A client that disconnects part-way, and a response reset by `idleTimeout`, leave the memory for the next response: repeating either 20 times does not grow the process by more than one response. For `HttpHandler` this holds while the program still holds the request and has not called `write` or `end` again.
5. `docs/security/static.md` records STATIC-17 as fixed and names a test that fails without the change; the counts in `docs/security/README.md` match, and `node scripts/security-scope.mjs` exits 0.
6. The static files guide no longer says each request keeps its largest buffer, and states what a server does keep.
7. A program that compiled against `nish/net/static`, `nish/net/http-server` or `nish/net/handler` before still compiles unchanged, and the `std-net-static` instruction count stays within its tolerance.

## Out of scope

- Returning memory to the operating system.
- Reading a file only as fast as its client takes it, and `sendfile` or kernel TLS (WP39, WP44).
- The other buffers a pooled request keeps: its head, its body and its field spans.
- The carriers' own output buffers, and `std/net/serve.ts`, which has its own pending buffer.
- HTTPSRV-38: an HTTP/3 response that waits has no deadline.

## Tests

- `tests/link/net_static_memory_rounds`: criteria 1, 2 and 4 with a 16,000,000-byte body and a limit of 17,000,000, for `HttpServer` over HTTP/1.1 and h2c and for `HttpHandler`. Each case passes when resident memory after the seventh round is less than 16,000,000 bytes above what it was after the first; the old code grows by about six bodies. Measured with `rssKib()` from `tests/link/net_http_server_h2c_lazy_mixed/peers.ts`, as [`tests/link/net_static_slow_reader`](../../tests/link/net_static_slow_reader/main.ts) does. Clients that hold earlier requests open make each round take another one. The same program takes its size from one constant: set to 60,000,000 with a limit of 64,000,000, it gives the before and after figures of criteria 1 and 2 for all three servers, which go in the PR body and the STATIC-17 row. Its memory checks are run once against the old `std/net` files and must fail there; the PR shows that output.
- Block edges: lengths 16,383, 16,384, 16,385 and 65,537 on HTTP/1.1 (counted and chunked), HTTP/2 and HTTP/3, with and without trailers, against a client that reads a few bytes at a time. Put them in the existing `net_http_server*` and `net_handler*` programs where one already has the client.
- One reverted run for each way out that gives blocks back (`release`, `drop`, `forget`, a full take): with that line removed, a check fails.
- Speed: `bench/std-net-static.ts` serves with no connection, so it never makes a byte wait and cannot show a slowdown here. The PR carries a loopback table like the one in #3888: 300 × 4 KiB, 20 × 1 MB and 1 × 200 MB over HTTP/1.1 and h2c, built before and after, runs alternated, median with minimum and maximum, as [`.claude/evidence.md`](../evidence.md#measurements) asks.
- `net_static_slow_reader` and `net_http_server_h2_stall` pass with their expectations unchanged.

## Verification

```bash
npm run check && npm run lint && npm run lint:dead
node docs/check-links.mjs && node scripts/security-scope.mjs
node tests/run.js net_static && node tests/run.js net_http_server && node tests/run.js net_handler
node tests/run.js std-panics && node tests/run.js layout && node tests/run.js performance && node tests/run.js instructions
node tests/run.js docs && node tests/run.js explain_layout   # these two hold line pins of the server files
node tests/self/goldens.js && node tests/nish-cmp.js
npm run ci:local
```
