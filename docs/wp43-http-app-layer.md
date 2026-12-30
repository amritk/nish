# WP43: The HTTP application layer — the router first

**Status: in progress.** Stage 1, the router (`std/net/router.ts`), and
stage 2's HTTP/1.1 half, the handler (`std/net/handler.ts`) with the example
server `examples/http-app`, are built. Stage 4's response half is built
too, as `nish/net/http-compress` rather than `nish/net/compress`: `gzip` by
`Accept-Encoding` for any of the three servers, opt-in, and
`respondEncoded` on HTTP/1.1, with `deflate` as a response coding beside
`gzip`; and its request half, the handler decoding a `gzip` or `deflate`
request body under a decompression-bomb limit ([Stage 4](#stage-4-request-bodies-under-a-decompression-bomb-limit)).
The handler over HTTP/2 and HTTP/3 and static files are planned and unbuilt
(*2026-11-08*).

Issue #485 asks for the pieces every HTTP server on `nish/net` would otherwise
rebuild: one handler interface across HTTP/1.1, 2 and 3, routing, static
files, compression, logging and configuration, and graceful shutdown. This
note says what goes into `std/net`, what stays an example, and the order.
[LANGUAGE.md](LANGUAGE.md) stays normative; nothing here changes the language.

## 1. The split

`std/net` gets the parts a server cannot get wrong cheaply and that do not
depend on how a program is laid out:

1. **The router** (`nish/net/router`), now. Method and path to a route index,
   with parameters as byte ranges.
2. **The handler interface**, now, over HTTP/1.1 only (§5). One request view
   (method, path, query, fields, a body reader) and one response writer over
   `http1-server`; `http2-tls` and `http3-server`, with Alt-Svc advertising
   h3, come after it.
3. **Static files**, later. MIME types, `ETag` and `Last-Modified`, `Range`,
   and a path normalisation that refuses traversal, on WP36's `fs.read` policy.
4. **Compression**, built. gzip and deflate for responses, and a
   decompression-bomb limit for request bodies.

A full application server, with logging, configuration and graceful shutdown,
stays an example under `examples/`. Those three are policy, and they depend on
work filed elsewhere: request deadlines (G2 in
[wp39-http-server.md](wp39-http-server.md)) and signal handling (N12 in
[wp34-network-stack.md](wp34-network-stack.md)). A program copies the example and
changes it. A library would have to guess.

## 2. The router

### API

```ts
const router = new Router(new RouterLimits())
const answer: i32 = router.add("GET", "/users/:id")      // the index, or a ROUTER_* code
const route: i32 = router.match(method, mStart, mEnd, target, tStart, tEnd, params)
const length: i32 = routerDecode(target, params[0], params[1], out)
```

Nish has no function values, so a route is an index. `add` answers 0 for the
first route and one more for each after it. A program names each index as a
module constant, checks that `add` answered it, and dispatches with `switch`,
whose labels must be constants (NL2284). `router.paramCount(route)`,
`routes()`, `nodeCount()` and `lastVisited()` answer what the table holds and
what the last match cost.

### Matching rules

- The path is the target up to its first `?`. It must start with `/`, so
  `OPTIONS *` and `CONNECT`'s authority form answer `ROUTER_NOT_FOUND`, and the
  program answers them before it routes. The query is not parsed.
- A path splits on `/` into segments, and `/a/` has two, the second empty. A
  trailing slash is significant. Matching is on raw bytes, so `%2F` never
  splits a segment. The router decodes nothing: `routerDecode` decodes one
  parameter, after the split.
- A pattern segment is a literal, a parameter `:name` (one non-empty segment;
  the name is `[A-Za-z0-9_]+`), or `*` as the last segment (the rest of the
  path, possibly empty, as one more pair).
- Precedence is literal, then parameter, then `*`, segment by segment from the
  left, with backtracking when a branch fails further down. The table is a
  tree whose edges are segments, with one parameter child and one `*` child
  per node. Every edge consumes a segment, so a lookup enters each node at most
  once: the lookup bound is `nodeCount()`, whatever the target.
- A path that reaches routes only of other methods answers
  `ROUTER_METHOD_NOT_ALLOWED` (405); otherwise `ROUTER_NOT_FOUND` (404).
  Methods compare exactly (RFC 9110 §9.1).
- Parameters are `[start, end)` offsets into the target, in the pattern's
  order, two `i32` slots each, in `params`, which the caller owns. If `params`
  is too short the answer is `ROUTER_TOO_MANY_PARAMS`, and nothing is written.

### Limits and refusal codes

`RouterLimits`: `maxPatternBytes` 1024 (1–65536), `maxSegments` 32 (1–256),
`maxParams` 16 (0–256, a final `*` counted), `maxRoutes` 4096 (1–1048576),
and `maxMethods` 16 (1–64). A value outside its range makes a table
that takes no route, and `whyRefused` names it. `match` splits the path no further than one segment past the
deepest route, into scratch the constructor sized, so a long or deeply nested
target costs one scan and no allocation.

| Code | From | Meaning |
| --- | --- | --- |
| `ROUTER_BAD_PATTERN` -1 | `add` | empty, not `/`-rooted, a bad or repeated `:` name, `*` beside other bytes, `%`, `?`, or a byte outside `!`–`~` |
| `ROUTER_BAD_METHOD` -2 | `add` | not a token of 1–32 bytes |
| `ROUTER_TOO_LONG` -3 | `add` | over `maxPatternBytes`, `maxSegments` or `maxParams` |
| `ROUTER_AMBIGUOUS` -4 | `add` | `*` that is not the last segment |
| `ROUTER_DUPLICATE` -5 | `add` | the same shape and method, whatever the parameter names |
| `ROUTER_FULL` -6 | `add` | `maxRoutes` or `maxMethods` reached |
| `ROUTER_NOT_FOUND` -7 | `match` | no route's pattern matches, or the target is not `/`-rooted |
| `ROUTER_METHOD_NOT_ALLOWED` -8 | `match` | only routes of other methods match |
| `ROUTER_TOO_MANY_PARAMS` -9 | `match` | `params` is shorter than the route's pairs |
| `ROUTER_BAD_ESCAPE` -10 | `routerDecode` | `%` without two hex digits |
| `ROUTER_NO_ROOM` -11 | `routerDecode` | the decoded bytes do not fit `out` |

A refused `add` adds nothing. Whether a pattern is refused never depends on
the order the routes were added in: a duplicate is the same tree path and
method, and an ambiguity is a property of the one pattern.

### Carrier independence

`match` takes the method and the target as windows into arrays the caller
already holds: `Http1Parser.head` with its `methodStart`/`targetStart` spans
on HTTP/1.1, and `HttpFields.method` and `.path` on HTTP/2 and HTTP/3. It
imports nothing from `nish/net`, reads no socket and allocates nothing per
match. One table and one `switch` therefore serve every version, and a test
drives it with plain arrays.

### At compile time

The issue asks for routing "decided at compile time where possible". Today
nothing can be. Module constants fold only scalars and strings, and an array
constant is refused (`tests/cases/reject_const_array`). There is no comptime
evaluation. The only precedent for a checker reading a literal table is
`static readonly json` in `src/features/json/typed.ts`. So the table is built at
start-up, and every refusal is a code a program checks before it serves.

A later stage could add a `static readonly routes = [...]` literal that the
checker validates with these same rules, turning a duplicate or an ambiguity
into a compile error. It is not built, and it would be a language change with
its own LANGUAGE.md rule.

## 3. Measured

`bench/router.ts` builds a table of 112 routes (77 nodes, the root among
them, as `nodes` in its output counts): statics, 14 REST resources of six
routes each, and nested routes up to nine segments deep.
It looks up four deep targets 200,000 times per round, for 15 rounds, against
a linear scan over the same patterns. A byte-identical copy of the scan gives
the noise band. Each lookup's route and all four parameter pairs are folded
into a printed checksum, and the target rotates every iteration.

On this head, each a median over the 15 rounds on one x86-64 core:

| Run | Router | Linear scan | Linear copy | Noise band | Linear / router |
| --- | ---: | ---: | ---: | ---: | ---: |
| `nish run` | 458.8 ns | 3,495.0 ns | 3,316.0 ns | 51‰ | 7.6x |
| `nish run --profile speed` | 154.5 ns | 1,028.3 ns | 1,076.4 ns | 46‰ | 6.7x |

The router's lead is far outside the band: it reads each segment once and
visits at most the table's 77 nodes, where the scan compares every one of 112
patterns that shares a method. The checksum, 971760048750000, is the same in
both runs.

## 4. Later stages of #485

- **Stage 2, the handler interface:** `nish/net/handler`. Its HTTP/1.1 half
  is built (§5); the same `HttpRequest` and answers over `http2-tls` and
  `http3-server`, with Alt-Svc advertising h3, are the follow-up §5 explains.
- **Stage 3, static files:** `nish/net/static`. [WP71](wp71-httparena.md)'s
  `static-h2` and `static-h3` profiles add what a benchmark entry needs of it:
  a cache that is the module's own and follows the disk (a changed file is
  served changed), a file's `.br` or `.gz` sibling sent when the request's
  `Accept-Encoding` offers it, `Content-Type` for `.css`, `.js`, `.html`,
  `.woff2`, `.svg`, `.webp` and `.json`, and every version the
  `nish/net/http-server` façade serves.
- **Stage 4, compression:** `nish/net/compress`. Built for responses as
  `nish/net/http-compress` (`HttpCompressor`, `httpAcceptEncoding`, on
  `nish/compress/deflate`), pinned by `tests/link/std_http_compress`;
  `deflate` as a response coding is too ([below](#deflate-as-a-response-coding));
  request bodies are decoded under a decompression-bomb limit by
  `nish/net/handler` ([below](#stage-4-request-bodies-under-a-decompression-bomb-limit)). `br` as a coding waits on an encoder, [WP73](wp73-brotli.md).
- **Stage 5, middleware:** steps a program registers to run before and
  after its route bodies (a request id, a check on a header, a field added to
  every answer). Built on `nish/net/router`, `nish/net/handler` and
  `nish/net/http-server`; what a step may change and what a route bound to no
  step pays are decided and measured in
  [Stage 5](#stage-5-steps-before-and-after-a-route-body). HttpArena
  scores a framework entry's completeness on routing, middleware, request and
  response, and takes 2.5% off a family's score for each the entry declares
  missing
  ([composite score](https://www.http-arena.com/docs/scoring/composite-score/)).
- **The example server:** `examples/http-app`, with logging, configuration and
  graceful shutdown, is built (§5).

## 5. The handler over HTTP/1.1

`nish/net/handler` turns `Http1Server`'s events into whole requests and takes
their answers back. A program builds a `Router`, hands it and a listener to
`HttpHandler`, and loops on `wait`, `ready` and `take`, switching on
`req.route`. The user guide is
[An API server](guide/using-nish/api-server.md); the security record is
[handler.md](security/handler.md).

### Decisions

- **The program pulls.** Nish has no function values, so there is no handler
  callback per route. `wait` runs one turn of the readiness loop and queues
  the requests it made whole; the program takes them and dispatches on the
  route index the router answered, exactly as stage 1 describes.
- **A request is whole before it is handed over.** The handler gathers the
  body, up to `http.maxBody`, which `HandlerLimits` lowers to one MiB from the
  carrier's default because it holds a body whole. A program that streams
  large uploads drives `Http1Server` itself. Streaming *responses* are
  provided (`start`, `write`, `end`).
- **An answer may come later, and a late one is dropped.** A taken request
  is the program's until it answers, in that turn or a later one. Each slot
  carries a generation bumped on close, so an answer whose connection has gone
  answers `HANDLER_DROPPED` and never reaches a new connection on the same
  slot.
- **Order and back-pressure are the carrier's.** It reads a connection's
  next request only once the one before is answered, and the handler parks a
  whole request while more than half an output of the answer before it is
  unsent, so pipelined answers go out in order and a peer that never reads
  holds one answer in flight.
- **Nothing is allocated per request once warm.** The head is copied into
  the request's own buffer at `H1_REQUEST`, bodies and the free list grow to
  the largest seen, and JSON goes into one scratch writer.
- **Refusals are problems.** `refuse` answers 404, or 405 with an `Allow`
  built once per set of methods, as RFC 9457 `application/problem+json`; a
  `HEAD` that only a `GET` route matches takes that route.
- **A graceful stop is a drain, not a policy.** `watch` adds the program's
  own descriptors to the loop (`signalFd()` among them), and `drain` stops
  accepting, closes idle connections and closes busy ones once answered.
  Deadlines, logging and configuration stay in `examples/http-app`, as §1
  says.

### Why HTTP/2 and HTTP/3 are a follow-up

The request view and the answers are written against nothing HTTP/1-specific
except where the bytes come from, but the two other carriers differ in what
the handler would own. `http2-tls` multiplexes streams over one TLS
connection, so a request's lifetime is a stream's, flow control decides when
a body may be read and written, and its decoded fields live in the
connection's HPACK state only until the next header block
([HTTP routing](guide/using-nish/http-router.md#from-http11-http2-and-http3)).
`http3-server` runs over QUIC on UDP, with its own readiness loop and timers.
Each needs its own copy-out point, its own back-pressure rule and its own
late-answer test, and each is a security-relevant change to its own record.
Landing HTTP/1.1 first gives the API a real user (`examples/http-app`) before
it is fixed across three carriers.

### Measured

`bench/http1-server.ts` answers the bench contract — plaintext, JSON, echo,
query, a JSON body, deep parameters and the same 342-route table, which it
shares with the carrier bench through `bench/http-app-routes.ts` — through
`HttpHandler`. `bench/http-app-carrier.ts` answers the same contract by
driving `Http1Server` by hand; `bench/http.mjs`, given both builds, reads
what the request and response layer costs on top. A byte-identical copy of
the carrier gives the noise band.

`node bench/http.mjs --rounds 5 --duration 3 carrier=… copy=… handler=…`,
server on one CPU, `wrk -t3` on three more, in a 4-core cloud session. Each
cell is the median of five rounds and its change against the carrier; user
time and sys (kernel) time are CPU microseconds a request; RSS is peak
resident megabytes.

| Scenario | carrier req/s | copy (noise) | handler | user µs (carrier / handler) | sys µs (carrier / handler) | RSS MB (carrier / handler) |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| ping, c=500 | 99,909 | −23.1% | −1.3% | 1.62 / 1.55 | 8.04 / 8.35 | 4 / 3 |
| query, c=500 | 108,989 | −2.3% | −2.5% | 1.92 / 1.75 | 7.02 / 7.42 | 4 / 3 |
| body, c=500 | 87,446 | +9.2% | +23.8% | 2.24 / 2.25 | 8.92 / 6.71 | 6 / 3 |
| plaintext, c=256 | 161,645 | −5.8% | +0.1% | 1.21 / 1.50 | 4.78 / 4.59 | 3 / 3 |
| json, c=256 | 158,452 | −13.5% | −5.9% | 1.40 / 1.49 | 4.84 / 5.14 | 3 / 3 |
| post-json, c=256 | 60,799 | −1.1% | +11.7% | 7.91 / 6.36 | 8.68 / 8.12 | 4 / 3 |
| post-json-doc, c=256 | 44,432 | +13.7% | +20.0% | 10.12 / 9.32 | 11.50 / 8.75 | 7 / 6 |
| deep-route, c=256 | 139,875 | −1.3% | +3.1% | 1.83 / 1.80 | 5.07 / 4.85 | 3 / 3 |
| plaintext, c=4096 | 86,311 | −7.3% | +17.1% | 2.19 / 2.49 | 8.93 / 7.08 | 12 / 11 |
| plaintext close, c=64 | 49,753 | +7.4% | +8.3% | 2.68 / 3.02 | 16.32 / 14.90 | 3 / 2 |
| close, c=64 + 8000 idle | 53,594 | −8.3% | −1.3% | 2.47 / 2.58 | 15.37 / 15.10 | 10 / 10 |

The copy, the same bytes as the carrier, moves −23% to +14%, so no loss
here is outside the noise band; the two gains past it (`body`, +24%, and
c=4096, +17%) are not claimed as wins of the handler, since its user time
there is the carrier's or above it. What the handler does cost shows in user
time on the small requests: up to 0.35 µs a request more than the carrier
driven by hand (the head copy, the routing before the body and the queue),
against 4.6 to 16.3 µs of kernel time. On a JSON body it spends 0.8 to 1.6 µs
less; the cause is not measured.
Its peak RSS matches the carrier's or is below it in every scenario. From
spawn to first answer, over 20 starts each:

| Build | ms (median) | spread | RSS MB then |
| --- | ---: | ---: | ---: |
| carrier | 6.0 | 5.0–21.6 | 2.7 |
| handler | 5.4 | 4.4–7.2 | 2.2 |

The handler's median sits inside the carrier's spread, so it starts no
slower; it is not claimed as faster.

## 6. Static files

`nish/net/static` serves the files under one directory. A program routes a
`*` path to it and passes the span the star matched; `serve` answers through
`nish/net/http-server` (HTTP/1.1, HTTP/2 over TLS, h2c and HTTP/3) and
`serveHandler` through `nish/net/handler`. The user guide is
[Static files](guide/using-nish/static-files.md); the security record is
[static.md](security/static.md).

### Decisions

- **A path is refused, not cleaned.** The span is percent-decoded once,
  strictly, and refused whole when a segment is empty, starts with a dot, or
  holds a backslash or a control byte; then the joined path's real path must
  lie under the root's own. Nothing is rewritten into a different path.
- **Not found sends nothing.** `serve` answers `STATIC_NOT_FOUND` for a
  refused path and a missing file alike and leaves the answer to the program,
  which already answers every other path it has nothing for.
- **The cache follows the disk.** Each request stats the file; a changed size
  or modification time reads it again under a new ETag, so a deploy that
  replaces files under a running server is served at once. Files above
  `maxCachedBytes` (at most 2^30) are read from disk on each request.
- **Precompressed, never compressed.** A `.br` or `.gz` sibling is chosen by
  the request's q-values, `br` first on a tie; it carries its own ETag and
  `Content-Encoding`, and a range counts its bytes. With precompression on,
  every answer says `Vary: Accept-Encoding`. Compressing on the fly is
  `nish/net/http-compress`'s job (stage 4).
- **One range.** A multi-range request is answered 200 with the whole file
  rather than with `multipart/byteranges`.

## Deflate as a response coding

Stage 4's `deflate` is built: `HttpCompressor.compress`, `compressAnyway` and
`Http1Connection.respondEncoded` send `HTTP_CODING_DEFLATE` as the zlib format
(RFC 1950, RFC 9110 §8.4.1.2), and `HttpHandler` decodes a zlib `deflate`
request body under its limit, so `deflate` is built for response and request
bodies alike. The compressor runs its two gzip encoders
and reframes the member in place (a 2-byte header for the 10, an Adler-32 for
the CRC-32 and length), so it holds no second set of tables, at the cost of a
CRC-32 computed and dropped per deflate body; the result is 12 bytes shorter
than the gzip member and, from the level encoder, byte for byte what
`ZlibCompressor` writes (`deflate level N: ZlibCompressor's stream, FLEVEL and
all` in `tests/link/std_http_compress`). `Http1Connection.acceptEncoding`
still offers gzip alone, and `respondEncoded`'s identity-refused rule
(`compressAnyway` below every threshold) is still gzip's only; a program
offering deflate reads the field and calls `httpAcceptEncoding` itself.

## Stage 5: steps before and after a route body

Stage 5 of §4 is built, on `nish/net/router`, `nish/net/handler` and
`nish/net/http-server`, so one program's steps run the same over HTTP/1.1,
HTTP/2 and HTTP/3. The guide sections are "Steps before and after a route"
in [An API server](guide/using-nish/api-server.md),
[One server for HTTP/1.1, 2 and 3](guide/using-nish/http-server.md) and
[Routing requests](guide/using-nish/http-router.md); the security rows are
ROUTE-14, HANDLER-14 and HANDLER-15, and HTTPSRV-14 and HTTPSRV-15.

### Decisions

- **A step is an id the router hands out, bound per route.**
  `Router.step()` answers the next id, up to `ROUTER_MAX_STEPS` (31);
  `use(route, step)` binds it to a route, or to `ROUTER_NOT_FOUND` or
  `ROUTER_METHOD_NOT_ALLOWED` for the misses. A route's steps are one `i32`
  bitmask, so "which steps does this route run" is one array load.
- **Steps are pulled, as requests are.** The program's loop calls
  `before(r)` and switches on the id it answers, lowest first, until it
  answers `HANDLER_NEXT`; then the route body; then `after(r)` hands back the
  steps that ran, highest first. No closure or interface is called, so a
  step's code is the program's own `case`, inlined where it is written. On
  a route with no step, `before` compares the request's state, marks it
  stepped, reads the route's mask through `Router.steps` (a bounds compare
  and a load) and answers `HANDLER_NEXT` on 0; `after` compares the state,
  reads `stepped` and the ran mask, and answers `HANDLER_NEXT`. A program
  that never calls them pays neither.
- **What a step may change:** it reads the request; it may answer it in the
  body's place (`before` and `after` then answer `HANDLER_ANSWERED`, and the
  body never runs), and it may add up to `HANDLER_MAX_ADDED` (16) answer
  fields with `field`, which go out with whatever answer the request gets,
  a refusal included, through the carrier's own outgoing checks. Nothing
  more is offered: a step that writes the request's public fields (`route`,
  `state`) breaks the handler's contract, and no check stops it, so "a step
  does not rewrite the request or the route" holds by convention only.
- **The server's own answers run no step.** What the carrier or the pool
  answers itself, to a malformed or oversized request, a timeout or a full
  pool, never reaches `take`, so no step is asked to read a request that was
  never read whole.

### Measured

[Steps on a route bound to none](BENCHMARKS.md#steps-on-a-route-bound-to-none-wp43-s5)
counts `bench/http1-server.ts`, which binds no step and whose loop calls
neither `before` nor `after`, under cachegrind, built against `main`'s `std/`
at 071ed014 and this stage's, each beside a byte-identical copy, in 3
interleaved rounds over one keep-alive connection. This stage costs 3,767
instructions more at 2,000 requests and 3,781 more at 4,000 (3,795 and 3,781
between the copies), the same on `GET /plaintext` and `GET /id/42?name=x`: a
start-up cost (the step tables and `HttpServerRequest`, 176 → 200 bytes), and
under 0.01 instructions a request, inside the 1,625 to 1,993 instructions one
binary's count moves between rounds. A request costs main 6,209 instructions
on `/plaintext` and 7,569 on `/id`.

A second run adds a side, a copy of the bench at 082ebba1 the driver patched
and kept out of the tree, whose loop calls `HttpHandler.before` and `after`
on every request, on routes bound to no step. That pair costs 25.0 to 26.8
instructions a request over the unpatched bench, about 0.4% of a
`/plaintext` request and 0.3% of an `/id` one. `HttpServer`'s pair runs the same
algorithm, with an `own` check in front; its cost was not measured.

## Stage 4: request bodies under a decompression-bomb limit

Stage 4 of §4's request-body half is built: `nish/net/handler` decodes a
body sent with `Content-Encoding: gzip`, `x-gzip` or `deflate` before the
program takes it, under `HandlerLimits.maxDecoded` (one MiB by default), and
`nish/net/http-compress` gains the two pieces it uses, `httpContentEncoding`
and `HttpBodyDecoder`. The guide section is "Compressed request bodies" in
[Compression](guide/using-nish/compression.md); the security rows are
COMP-18, HANDLER-16 and HANDLER-17.

### Decisions

- **The cap is on what a body decodes to, apart from `http.maxBody`.** The
  carrier's cap bounds the bytes on the wire; a few KB of gzip can inflate
  to gigabytes under it, so the decoded size has its own limit. Past it the
  request is answered 413 Content Too Large; a stream that is not the coding
  it names (a bad CRC or Adler-32, cut short, bytes after it) is answered 400.
  Both are problem answers on a connection that stays open, and the program
  never takes the request.
- **The decoder grows its output by doubling and inflates again.** The
  decompressors take one output window and answer
  `DEFLATE_ERR_OUTPUT_LIMIT` when it fills, so `HttpBodyDecoder` starts at
  four times the body (4 KB at least, the limit at most) and doubles on each
  such answer until the window is the limit. The window before the last is
  under the limit and each one before it half the next, so a bomb costs
  fewer than three times the limit in bytes inflated, and an ordinary body
  one pass. Inflating from the start again rather than resuming keeps the
  decompressors' one-shot interface; resuming would save the passes before
  the last, under twice the limit.
- **The decoded body takes the decoder's array.** The request's buffer and
  the decoder's output change hands, so no body is copied: the request
  takes the decoded array and the decoder keeps the encoded one to write the
  next body into. Growing holds the old window while the new one is made, so
  a decode holds under twice the limit in windows at its peak.
- **Only one coding is decoded.** One `gzip`, `x-gzip` or `deflate`, in one
  `Content-Encoding` field, with `identity` and empty elements ignored. Any
  other coding, two codings, or two fields pass the body through as it
  arrived, with `decodedFrom` left `HTTP_CODING_IDENTITY` and the
  `Content-Encoding` field still set; a program that will not take such a
  body answers 415 when `decodedFrom` is identity and `httpContentEncoding`
  on a `Content-Encoding` field gives anything but `HTTP_CODING_IDENTITY`
  (HANDLER-17); a field of only `identity` is a plain body. `deflate` is the zlib-wrapped stream only; raw deflate is
  answered 400.
- **`HttpServer` and `serve()` do not decode yet.** `nish/net/serve`
  (HTTP/1.1) and the façade (every version) hand a body over as sent; giving it the same decoder is later work.

### Measured

Not measured. A request with no body pays two compares in `decode`, and
every request pays two stores in `begin` and one compare in `ready`; a body
with no `Content-Encoding` field adds one name compare per field.
`tests/link/net_handler_bomb` pins the behaviour, and its forty rounds of
bodies and bombs on one warm connection leave `Arena.used()` unchanged.
