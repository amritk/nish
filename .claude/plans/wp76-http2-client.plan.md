---
name: WP76 — an HTTP/2 client, sans-IO first, then under both fetch clients
overview: std/net speaks HTTP/2 only as a server; nish/net/fetch is HTTP/1.1, so a Nish client cannot multiplex requests on one connection, reach an h2-only endpoint, or carry a gRPC call (WP72 D3). Build a sans-IO client connection on the existing frame and HPACK code (S1), negotiate h2 by ALPN under both fetch clients by default, with an option to turn it off (S2), and multiplex the async fetch's concurrent requests over one pooled connection (S3).
priority: 140
labels: [ready]
issue: 2085
stages:
  - id: s1-connection
    title: WP76 S1 — nish/net/http2-client, a sans-IO HTTP/2 client connection, with its security record
    goal: std/net/http2-client.ts opens streams, sends requests and bodies under both flow-control windows, and answers response heads, data, trailers, resets and GOAWAY as events, driven in-process against the existing Http2Connection server and refusing every protocol error of RFC 9113 a client can see with a code.
    verification: node tests/run.js net_http2_client && node tests/run.js net_http2 && node scripts/security-scope.mjs && node scripts/gen-reference.mjs --check && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs
    issue: 2086
    todos:
      - id: s1-module
        content: Add std/net/http2-client.ts with Http2ClientConnection (feed, next, request, writeData, writeTrailers, reset, goaway, output window) and Http2ClientConfig, registered in stdModuleNames — see WP76 S1
        status: completed
      - id: s1-protocol
        content: Implement the preface and SETTINGS exchange, odd stream ids, both flow-control windows, CONTINUATION, PING and SETTINGS acks, push refused and GOAWAY's last-stream-id with unprocessed streams reported retryable — see WP76 S1
        status: completed
      - id: s1-fields
        content: Decode response heads and trailers with HpackDecoder and HttpFields.readResponse and readTrailers, and encode requests with HpackEncoder after httpFieldsCheckOutgoing — see WP76 S1
        status: completed
      - id: s1-tests
        content: Add tests/link/net_http2_client driving the client against Http2Connection in memory, plus a scripted server provoking each connection and stream error and each Http2ClientConfig bound (CONTINUATION flood, PING flood with no read, reset budget, SETTINGS timeout) — see WP76 S1
        status: completed
      - id: s1-record
        content: Write docs/security/http2-client.md with its README row and add the module to std/README.md and standard-library.md — see WP76 S1
        status: completed
  - id: s2-fetch-h2
    title: WP76 S2 — h2 negotiated by ALPN under fetchSync, FetchSyncClient and fetch, on by default
    goal: Unless HttpOptions.http2 is cleared, an https fetch offers h2 and http/1.1 by ALPN and, when the server picks h2, sends the request as one stream and answers the same HttpResponse or FetchResponse an HTTP/1.1 fetch would, with redirects, proxies, timeouts and the body limit unchanged.
    verification: node tests/run.js net_http_fetch && node tests/run.js net_fetch_async && node tests/run.js net_http2_client && node scripts/security-scope.mjs && node scripts/gen-reference.mjs --check && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs
    issue: 2087
    todos:
      - id: s2-option
        content: Add HttpOptions.http2, default true, to std/net/fetch.ts and offer ALPN h2 and http/1.1 in httpClientTlsStart unless it is cleared — see WP76 S2
        status: pending
      - id: s2-sync
        content: Run a fetch over Http2ClientConnection when ALPN picks h2, with HttpBodyReader reading DATA frames and FetchSyncClient keeping the connection for the next fetch to the same origin — see WP76 S2
        status: pending
      - id: s2-async
        content: Run the async fetch over the same connection type when ALPN picks h2, one stream per fetch — see WP76 S2
        status: pending
      - id: s2-tests
        content: Add h2 cases to tests/link/net_http_fetch_tls against Http2TlsServer and a check in tests/suite/net.js against a Node http2.createSecureServer — see WP76 S2
        status: pending
      - id: s2-record
        content: Update docs/security/fetch.md and docs/guide/using-nish/http-client.md for the h2 path — see WP76 S2
        status: pending
  - id: s3-multiplex
    title: WP76 S3 — concurrent async fetches multiplexed over one pooled h2 connection
    goal: Async fetches to one origin share one h2 connection from a FetchPool, up to the server's SETTINGS_MAX_CONCURRENT_STREAMS, so awaitAll of N fetches opens one TLS connection, and a GOAWAY or a dead connection retries only the streams the server did not process.
    verification: node tests/run.js net_http_fetch && node tests/run.js net_fetch_async && node tests/run.js net_http2_client && node scripts/security-scope.mjs && node scripts/gen-reference.mjs --check && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs
    issue: 2088
    todos:
      - id: s3-pool
        content: Let FetchPool in std/net/fetch.ts hold one h2 connection per origin and hand a stream to each fetch, parking a fetch past the concurrent-stream cap until one closes, in a bounded ring that answers HTTP_E_POOL_FULL past maxParked — see WP76 S3
        status: pending
      - id: s3-retry
        content: Retry a fetch on a fresh connection only when GOAWAY or REFUSED_STREAM says its stream was not processed, never a POST that may have been — see WP76 S3
        status: pending
      - id: s3-tests
        content: Add cases for one connection under awaitAll, the stream cap, the parked-queue cap answering HTTP_E_POOL_FULL, GOAWAY mid-flight and a refused stream, with the arena flat over many fetches — see WP76 S3
        status: pending
      - id: s3-docs
        content: Update docs/security/fetch.md and the http-client guide page for pooled h2 connections — see WP76 S3
        status: pending
---

# WP76 — an HTTP/2 client

## Context

HTTP/2 in `std/net` is a server: [`Http2Connection`](../../std/net/http2.ts) (sans-IO), [`Http2TlsServer`](../../std/net/http2-tls.ts) and h2c ([`http2-cleartext.ts`](../../std/net/http2-cleartext.ts)). Nothing implements the client role. [`nish/net/fetch`](../../std/net/fetch.ts) offers only `http/1.1` by ALPN (`httpClientTlsStart`, fetch.ts:1949).

The pieces a client needs are already direction-neutral:

| Piece | Where |
| --- | --- |
| Frame parse and write (`http2ParseFrame`, `http2WriteHeaders`, `http2WriteData`, `http2WriteSettings`, …) and the `H2_*` constants | [`std/net/http2-frame.ts`](../../std/net/http2-frame.ts) |
| `HpackEncoder`, `HpackDecoder` | [`std/net/hpack.ts`](../../std/net/hpack.ts) |
| `HttpFields.readResponse`, `readTrailers`, `httpFieldsCheckOutgoing` | [`std/net/http-fields.ts`](../../std/net/http-fields.ts) |
| The client connection preface | `H2C_PREFACE`, `http2-cleartext.ts`:105–106 |
| A scripted client that drives the server in memory | `tests/link/net_http2/peer.ts` |

WP72 ([#2008](https://github.com/amritk/nish/issues/2008)) left a gRPC client out (D3) because "a client needs an HTTP/2 client first". This plan is that client. A gRPC client itself stays out of scope.

S2 needs S1. S3 needs S2.

## Approach

- **Sans-IO, like the server.** `Http2ClientConnection` takes bytes and answers events, so S1 is tested against the real `Http2Connection` in memory, with no sockets, and S2 and S3 wire it to the two fetch clients' transports.
- **The fetch API does not change shape.** An h2 fetch answers the same `HttpResponse` or `FetchResponse`, so callers need no change, and one that must stay on HTTP/1.1 clears one option.
- **No h2c and no prior knowledge.** h2 is negotiated by ALPN on https only. Plain-text h2 is out of scope.

## WP76 S1 — nish/net/http2-client, a sans-IO HTTP/2 client connection, with its security record

**Owns:** `std/net/http2-client.ts`, `tests/link/net_http2_client*/**`, `docs/security/http2-client.md`

Registers the module in: `src/checker/std-modules.ts` (`stdModuleNames`), `std/README.md`, `docs/security/README.md`, `scalar.config.json` (the `/http2-client` security route beside `/http2-cleartext`; the reference route is generated), `scripts/rfc-unspecified.txt` and `scripts/old-idioms.txt` only if their checks ask for a row, and `tests/shard-costs.json` / `tests/runner-costs.json` if a check asks for the new cases. `tests/std-panics.json` gets no row: the module holds no unproven panic site. `std/net/http2.ts`, `http2-frame.ts`, `hpack.ts`, `http-fields.ts` and `http2-cleartext.ts` are read only here; the preface constant is private to `http2-cleartext.ts`, so the new module declares its own under a new name. `H2C_` means cleartext HTTP/2 in that module, so the client's events are `H2_CLIENT_*`.

RFC 9113 and the spec-first rule (`.claude/architecture.md` → "A `std/` module that implements an RFC"): the surface is a stateful class, which vector does not call, so the module takes a `cites:` line in `scripts/rfc-unspecified.txt` that says so and names the tests that hold it, as `std/net/http-fields.ts` has for RFC 7578. Any exported plain function that implements a rule of the RFC needs its contract first; export none unless one is needed.

```ts
export class Http2ClientConfig {
  maxConcurrentStreams; initialWindow; connectionWindowSize; maxFrameSize; maxHeaderListSize; headerTableSize
  maxHeaderBlock; outputSize; resetBudget; settingsTimeout; idleTimeout   // the server's Http2Config bounds, same defaults
}
export class Http2ClientConnection {
  constructor(config: Http2ClientConfig)
  start(): void                          // preface + SETTINGS into output
  feed(buf: readonly u8[], off: i32, len: i32): void
  next(): i32                            // H2_CLIENT_RESPONSE, H2_CLIENT_DATA, H2_CLIENT_TRAILERS, H2_CLIENT_RESET, H2_CLIENT_WINDOW, H2_CLIENT_GOAWAY, H2_CLIENT_NEED_MORE or the final H2_CLIENT_ERROR
  stream: i32; status: i32; dataStart: i32; dataLength: i32; lastStreamId: i32; errorCode: i32   // the last event's fields, as on Http2Connection
  fields: HttpFields                     // the last head's or trailers' fields, reused across events
  request(names: u8[][], values: u8[][], endStream: boolean): i32   // the new stream id, or a negative code
  writeData(stream: i32, buf: readonly u8[], off: i32, len: i32, endStream: boolean): i32  // bytes taken under both windows
  writeTrailers(stream: i32, names: u8[][], values: u8[][]): i32   // 0, or a negative code
  reset(stream: i32, code: i32): void
  goaway(code: i32): void
  output: u8[]; outputStart: i32; outputEnd: i32; consume(n: i32): void
}
```

- **Protocol (RFC 9113).** Odd stream ids, increasing. `SETTINGS_ENABLE_PUSH = 0` is sent, and a PUSH_PROMISE is a connection `PROTOCOL_ERROR`. Connection and stream windows are honoured both ways, with WINDOW_UPDATE sent as DATA is consumed. Header blocks across CONTINUATION are decoded by `HpackDecoder`. PING and SETTINGS are acknowledged. A GOAWAY reports its last stream id, and every stream above it is answered `H2_CLIENT_RESET` with a "not processed" flag S3 uses for retries.
- **Bounds (review, 2026-12-21).** The client reads an untrusted server, so it has every bound the server's `Http2Config` (`std/net/http2.ts`:269–308) has, with the same defaults: `maxHeaderBlock` 16384 compressed bytes across HEADERS and CONTINUATION (a CONTINUATION flood is `ENHANCE_YOUR_CALM`, never an unbounded buffer), `maxHeaderListSize` 16384 decoded, `outputSize` 65536 (the client stops reading while its output is full, so a PING or SETTINGS flood it never drains cannot grow it), `resetBudget` 100 server resets per connection, `settingsTimeout` 10000 ms for the SETTINGS ack and `idleTimeout` 60000 ms. The record's bounds table names the `tests/link/net_http2_client` case that fails without each one.
- **Events carry no allocation.** As on `Http2Connection`, `next()` sets fields on the connection: `stream`, `status`, `dataStart`/`dataLength` (a window onto the input buffer, valid until the next `feed` or `next`), `lastStreamId`, `errorCode`, and `fields` (one `HttpFields` reused for every head and trailer block). No event allocates an object, and request names and values are `u8[][]` as `Http2Connection.respond` takes them, never `string[]`: one spelling for both roles, and no string-to-bytes copy per request.
- **Refusals** are codes, never panics: every connection and stream error a client can observe (§5.4), a header list past `maxHeaderListSize`, a response on a stream the client never opened, DATA past the window, and a malformed pseudo-header (through `HttpFields.readResponse`).
- **Tests.** `tests/link/net_http2_client`: the client against `Http2Connection` in memory (GET, POST with a body larger than the initial window, trailers, 100 concurrent streams, a reset stream, GOAWAY), and a scripted server (built from `peer.ts`'s pieces) for each error class.
- **Record.** `docs/security/http2-client.md` (scope `std/net/http2-client.ts`, findings with before/after tests) and its row in [`docs/security/README.md`](../../docs/security/README.md). `std/net/**` files need a record from the first commit (`node scripts/security-scope.mjs`).

## WP76 S2 — h2 negotiated by ALPN under fetchSync, FetchSyncClient and fetch, on by default

**Owns:** `std/net/fetch.ts`, `std/net/http2-client.ts`, `tests/link/net_http_fetch*/**`, `tests/link/net_fetch_async*/**`, `tests/link/net_http2_client*/**`, `docs/security/fetch.md`, `docs/security/http2-client.md`, `docs/security/outbound.md`, `docs/guide/using-nish/http-client.md`, `docs/AI.md` (fetch passages), `std/README.md` (fetch passages), `std/net/hpack.ts`, `std/net/http2-frame.ts`, `tests/link/net_hpack*/**`, `tests/link/net_http2_frame*/**`, `docs/security/http2.md` (passages on those two modules), `tests/std-panics.json` (the rows of those four `std/net` modules, only down), `scripts/old-idioms.txt` (the same four files' rows, only down), `scripts/rfc-unspecified.txt` (the same four files' rows)

S1 merged in #3947, and no open pull request edits `std/net/fetch.ts` (checked 2026-12-25). #4010 (a streaming inflate reader) will also change that file; whichever stage merges second takes `main` and keeps both.

Moves with the file: the `std/net/fetch.ts` rows of `tests/std-panics.json` (counts only go down), `scripts/old-idioms.txt` and `scripts/rfc-unspecified.txt` (a `cites:` line for RFC 9113 if the file names it), the slice-site pins for `FetchPool.take`, `httpClientReadRawAsync` and `httpClientWriteRawAsync` in `tests/suite/selfhost.js`, and the fetch passages of `docs/AI.md` and `std/README.md` that say HTTP/1.1 or "https is never pooled".

WP75 S1 (client certificates) and S5 (opt-in TLS 1.2) also add `HttpOptions` fields; neither is started. Whichever lands second keeps both. HTTP/2 is offered on TLS 1.3 connections, the only version the client speaks today.

- `HttpOptions.http2: boolean`, default `true`. Unless it is cleared, `httpClientTlsStart` offers `["h2", "http/1.1"]`, and when ALPN picks `h2` the fetch runs over an `Http2ClientConnection` on the TLS record client.
- **Blocking clients.** One stream per fetch. `HttpBodyReader.read` reads DATA as it arrives, so event streams (WP74 S3) still work. `FetchSyncClient` keeps the h2 connection for the next fetch to the same origin, where it keeps an HTTP/1.1 connection today.
- **Async client.** One stream per fetch on its own connection. Pooling is S3.
- **Content coding.** `HttpOptions.decodeContent` landed after this plan was written. The h2 path decodes `gzip` and `deflate` through the same code as HTTP/1.1 and counts decoded bytes against `maxBodyBytes`.
- **Unchanged.** Redirects, proxies (CONNECT through an HTTP/1.1 proxy, then h2 inside the tunnel), timeouts, `maxBodyBytes` and `OutboundPolicy` behave as on HTTP/1.1.

### Decided: on by default

`HttpOptions.http2` defaults to **true** (owner's decision), as in curl and browsers. Every https fetch to a server that picks h2 takes the new path as soon as S2 ships, so:

- S2 lands only after S1's full error-class suite and the Node interop check pass;
- the PR's commit is a `feat` whose body says that https fetches now negotiate HTTP/2 and how to clear `http2` to stay on HTTP/1.1;
- [`docs/security/fetch.md`](../../docs/security/fetch.md) records the h2 path as the default one, and [`docs/guide/using-nish/http-client.md`](../../docs/guide/using-nish/http-client.md) says how to opt out.

Tests: h2 cases in `tests/link/net_http_fetch_tls` against `Http2TlsServer`, and a check in `tests/suite/net.js` against Node's `http2.createSecureServer` (GET, POST, a streamed body, trailers ignored, a 3xx followed).

## WP76 S3 — concurrent async fetches multiplexed over one pooled h2 connection

**Owns:** `std/net/fetch.ts`, `std/net/http2-client.ts`, `tests/link/net_http_fetch*/**`, `tests/link/net_fetch_async*/**`, `tests/link/net_http2_client*/**`, `docs/security/fetch.md`, `docs/security/http2-client.md`, `docs/security/outbound.md`, `docs/guide/using-nish/http-client.md`, `docs/AI.md` (fetch passages), `std/README.md` (fetch passages), `tests/std-panics.json` (`std/net/fetch.ts` and `std/net/http2-client.ts` rows, only down), `scripts/old-idioms.txt` (the same files' rows, only down), `scripts/rfc-unspecified.txt` (the same files' rows)

Waits for S2 to merge.

Moves with the file: the `std/net/fetch.ts` rows of `tests/std-panics.json` (counts only go down), `scripts/old-idioms.txt` and `scripts/rfc-unspecified.txt` (a `cites:` line for RFC 9113 if the file names it), the slice-site pins for `FetchPool.take`, `httpClientReadRawAsync` and `httpClientWriteRawAsync` in `tests/suite/selfhost.js`, and the fetch passages of `docs/AI.md` and `std/README.md` that say HTTP/1.1 or "https is never pooled".

**Decide first, in the PR body:** how a task waiting for its frames is woken when another task read them off the shared socket. `nish:async` has `spawn`, `awaitAll`, `sleep`, `readable`, `writable`, their bounded forms and `cancel`, and no notify. Prove the choice with a small program before building on it: no busy polling, no lost wake, and a cancelled or timed-out reader never strands the others. If it needs runtime or compiler work, stop and open the PR as `Blocked:`.

**What may share a connection.** An h2 connection is reused only by a fetch whose origin, trust roots, distrusted keys, proxy and `OutboundPolicy` all match the ones it was opened under; anything else opens its own. A case per item fails without the check. The rule for HTTP/1.1 over TLS is unchanged.

- `FetchPool` keeps one h2 connection per origin. Each fetch takes a stream. A fetch past the server's `SETTINGS_MAX_CONCURRENT_STREAMS` (or the client's own `maxConcurrentStreams`, whichever is lower) parks on `nish:async` until a stream closes. The parked queue is bounded: at most `FetchPool.maxParked` fetches (default 1024) wait per origin, in a fixed ring sized at the first park, and a fetch past it is answered at once with a new `HTTP_E_POOL_FULL` code, with a `tests/link` case that provokes it.
- **Retries.** A stream reported "not processed" (above GOAWAY's last id, or `REFUSED_STREAM`) is retried once on a fresh connection, whatever its method, because RFC 9113 §8.7 guarantees the server did nothing with it. Outside that not-processed case no request is resent, a POST included: any other failure is answered as an error.
- Tests: 50 concurrent fetches (nested `awaitAll`s or spawned tasks, since one `awaitAll` takes at most 8) open one connection (counted by the test server), the cap parks and resumes, GOAWAY mid-flight retries only the unprocessed streams, and `Arena.used()` stays flat over thousands of fetches.

## Out of scope

- h2c and prior-knowledge HTTP/2 over plain TCP.
- HTTP/3 as a client.
- A gRPC client (WP72 D3 can now be revisited).
- Server push (refused by setting).
- Stream priorities (RFC 9218 headers are sent as ordinary fields if the caller sets them).

## Tests

| Stage | Cases | Mirror |
| --- | --- | --- |
| S1 | in-memory against `Http2Connection`; every error class from a scripted server | `tests/link/net_http2`, `tests/link/net_http2_errors` |
| S2 | h2 through all three clients against `Http2TlsServer` and Node's http2 server | `tests/link/net_http_fetch_tls` |
| S3 | one connection under `awaitAll`, the stream cap, GOAWAY retry, arena flat | the pool cases in `tests/link/net_http_fetch` |

## Verification

Per stage, its `verification:` line, plus CLAUDE.md's definition of done: `npm run check`, `npm run lint`, `npm run lint:dead`, `node docs/check-links.mjs`, `node scripts/gen-reference.mjs --check`, `node scripts/security-scope.mjs`, the goldens regenerated with `node tests/self/goldens.js --update` for any `std/` change, `node tests/nish-cmp.js` with `DECLARED` entries if a corpus program's IR moves, and every CI test shard green on the PR head.

**Shared (append-only):** `tests/run.js`, `tests/suite/net.js`, `tests/suite/link.js`, `tests/suite/selfhost.js` (the slice-site pins), `scripts/split-suite.mjs` (if a new block needs an entry), `tests/nish-cmp.js` (`DECLARED` entries), `docs/security/README.md` (own rows), `docs/guide/using-nish/standard-library.md` (own entries), `bench/instructions.json`, `bench/instructions-exempt.txt`, line pins in `docs/wp48-layout-survey.txt` and `docs/wp68-shared-libraries.md`

**Generated:** `tests/self/goldens/checked/**`, `tests/differential/goldens/**`, `docs/reference/**` with its routes in `scalar.config.json`, `docs/IR_COOKBOOK.md`, `examples/break-web/help.ts`, `docs/site/break/**`, `demos/manifest.json`, `tests/link/*/expected.panics`, `tests/link/*/expected.caps.json`

## Acceptance criteria

Derived from the stage goals, and checked on merged `main`.

1. A program importing `nish/net/http2-client` completes a GET, a POST larger than the initial window, trailers and 100 concurrent streams against `Http2Connection` in memory.
2. Each connection and stream error a client can see, and each `Http2ClientConfig` bound, is answered with a code by a named case in `tests/link/net_http2_client`, and none panics.
3. With default options, `fetchSync`, `FetchSyncClient` and `fetch` to an https server that picks `h2` send the request over HTTP/2 and answer the same status, headers and body as over HTTP/1.1; Node's `http2.createSecureServer` confirms the protocol.
4. With `HttpOptions.http2 = false`, or a server that picks `http/1.1`, the same fetches run over HTTP/1.1.
5. Redirects, CONNECT proxies, timeouts, `maxBodyBytes` and `OutboundPolicy` hold on the h2 path as on HTTP/1.1.
6. 50 concurrent async fetches to one origin through a `FetchPool` open one TLS connection, and a fetch past the stream cap waits and then completes.
7. A fetch past `maxParked` is answered `HTTP_E_POOL_FULL`.
8. After a GOAWAY or REFUSED_STREAM, only streams the server did not process are retried, once; no other request, a POST included, is sent twice.
9. A fetch with different trust roots, distrusted keys, proxy or `OutboundPolicy` never reuses a pooled h2 connection opened under others.
10. `Arena.used()` stays flat over thousands of pooled fetches.
11. `docs/security/http2-client.md` and `docs/security/fetch.md` describe the shipped code, `node scripts/security-scope.mjs` exits 0, and the http-client guide page says h2 is the default and how to turn it off.
