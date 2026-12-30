# One handler across HTTP/1.1, 2 and 3 (WP39 G7)

**Status: both stages built: g7-h2c (#1461) and g7-facade (#1473).** The note fixes
the API, the mapping onto the four carriers, Alt-Svc, h2c, the allocation
argument and the tests and security records for two stages: **g7-h2c**,
which added `std/net/http2-cleartext.ts`, and **g7-facade**, which adds
`std/net/http-server.ts`. Its parent is [WP39](wp39-http-server.md), and it
answers [wp43 §5 "Why HTTP/2 and HTTP/3 are a follow-up"](wp43-http-app-layer.md#5-the-handler-over-http11).

## 1. What G7 delivers, and what it touches

A program writes one handler loop. The same loop then serves any mix of
four listeners:

| Listener | Carrier it drives | Port |
| --- | --- | --- |
| HTTP/1.1 cleartext | `Http1Server` (`std/net/http1-server.ts`) | TCP |
| HTTP/1.1 over TLS | `Http1TlsServer` (`std/net/http1-server.ts`), on a port of its own (§4.2) | TCP |
| HTTP/2 cleartext (h2c) | **new** `Http2CleartextServer` (`std/net/http2-cleartext.ts`) over `Http2Connection` | TCP |
| HTTP/2 over TLS | `Http2TlsServer` (`std/net/http2-tls.ts`) | TCP |
| HTTP/3 | `Http3Server` (`std/net/http3-server.ts`) | UDP |

### 1.1 Module paths

The stages can be named, and they are:

- **g7-h2c:** `std/net/http2-cleartext.ts`. It is a new carrier over the
  unmodified `std/net/http2.ts`, in the same shape as `http2-tls.ts`, with a
  TCP socket in place of TLS.
- **g7-facade:** `std/net/http-server.ts`. It is the façade over
  `Http1Server`, `Http2TlsServer`, `Http2CleartextServer` and `Http3Server`,
  and it exports `HttpServer`, `HttpServerRequest` and `HttpServerLimits`.

### 1.2 Finding F0: no existing carrier changes

**Neither stage needs a change to an existing carrier.** Both use only API
the carriers already export:

- `Http1Server`: `accept`, `holds`, `fd`, `readable`, `writable`, `next`,
  `connection`, `flush`, `rearm`, `expire` and `close`, with
  `Http1Connection`'s `respond`, `write` and `end`.
- `Http2Connection`: `feed`, `inputTail`, `received`, `endInput`, `next`,
  `respond`, `writeData`, `reset`, `consume`, `restart` and `rest`, plus
  `Http2Pools`.
- `Http2TlsServer`: `accept`, `holds`, `fd`, `readable`, `writable`,
  `signP256`, `next`, `connection`, `flush` and `close`.

`inputTail`, `received` and `endInput` are `@internal` in `http2.ts`
("read by `http2-tls.ts`'s server loop; not for callers"). The h2c carrier
is the second server loop in `std/net` and relies on them exactly as
`http2-tls.ts` does; its own doc comment says so. Like `Http2TlsServer`, it
sets each slot's `Http2Connection.pools` (one shared `Http2Pools`) and
`Http2Connection.date` (from one `HttpDate`), and offers the same slot
surface to the façade: `holds`, `fd`, `readable`, `writable`, `next`,
`connection`, `flush` and `close`.
- `Http3Server`: `serve`, `receive`, `ready`, `connection`, `flush`,
  `timeout`, `tick` and `stop`, with `Http3Connection`'s `respond`,
  `writeData`, `reset` and `discardRequest`.

`http1-server.ts`, `handler.ts` and `serve.ts` belong to in-flight runs
(wp34-finish edits all three), and G7 edits none of them. The four places
where the obvious design *would* need a carrier change are findings F1 to F4
below. Each has a design that avoids the change, and each says what that
design gives up. None of them is an escalation. If an implementing stage
finds that it needs any edit to `http1-server.ts`, `http2.ts`,
`http2-tls.ts`, `http3*.ts`, `handler.ts` or `serve.ts`, that is an
escalation to the plan: the stage stops and reports it, and does not make
the edit.

## 2. The API

Nish has no function values, so this is the pull model of `HttpHandler`
([wp43 §5](wp43-http-app-layer.md#5-the-handler-over-http11)), widened to
four listeners. The program builds a `Router`, configures listeners, and
loops on `wait`, `ready` and `take`, switching on `r.route`.

```ts
import { Router } from "nish/net/router";
import { HttpServer, HttpServerLimits, HttpServerRequest } from "nish/net/http-server";
import { Http1Config } from "nish/net/http1-server";
import { Http2Config } from "nish/net/http2";
import { Http3Config } from "nish/net/http3";
import { TlsServerConfig } from "nish/net/tls";
import { QuicServerConfig } from "nish/net/quic";

// Declared elsewhere in the program: the four sockets (tcpFd1..3, udpFd),
// tlsConfig: TlsServerConfig and quicConfig: QuicServerConfig (built as
// tests/link/net_interop_server builds them), entropy: u8[] of
// QUIC_LISTENER_ENTROPY_SIZE random bytes, key: Secret<u8[]>, and
// lookup(w: JsonWriter, id: i64): void.
const TEXT_PLAIN: u8[] = [/* "text/plain" */];
const HELLO_BODY: u8[] = [/* "hello" */];

const router = new Router();
const HELLO = router.add("GET", "/hello");
const ECHO = router.add("POST", "/echo");
const USER = router.add("GET", "/users/:id");

const limits = new HttpServerLimits();
limits.altSvcMaxAge = 86400;

const server = new HttpServer(limits, router);
server.listenHttp1(tcpFd1, new Http1Config(), 256);
server.listenH2c(tcpFd2, new Http2Config(), 64);
server.listenHttp2Tls(tcpFd3, tlsConfig, new Http2Config(), 64);
server.listenHttp3(udpFd, quicConfig, new Http3Config(), 64, entropy);

for (;;) {
  server.waitSigned(1000, key);           // wait(ms) when every listener is cleartext
  while (server.ready()) {
    const r: HttpServerRequest | null = server.take();
    if (r === null) {
      break;
    }
    if (r.route === HELLO) {
      server.send(r, 200, TEXT_PLAIN, HELLO_BODY, 0, HELLO_BODY.length);
    } else if (r.route === ECHO) {
      server.send(r, 200, TEXT_PLAIN, r.body, 0, r.bodyLength);
    } else if (r.route === USER) {
      lookup(server.json(), r.paramDecimal(0)); // fills the shared writer
      server.sendJson(r, 200);
    } else {
      server.refuse(r);                   // 404, or 405 with Allow
    }
  }
}
```

### 2.1 Limits

```ts
export class HttpServerLimits {
  requests: i32 = 1024;          // request pool shared by all listeners
  maxBody: i32 = 1048576;        // a body held whole; 413 above, bar an h2 streamBody route
  maxHead: i32 = 32768;          // copied head (method, target, fields); 431 above
  maxFields: i32 = 100;          // fields in one request head; 431 above
  maxResponseFields: i32 = 32;   // program fields + content-length + alt-svc
  bodyTimeout: i32 = 30000;      // ms from head to whole body; not a streamed body
  idleTimeout: i32 = 60000;      // ms an h2/h2c connection may hold no stream
  prefaceTimeout: i32 = 10000;   // ms an h2c peer has to send its 24 bytes
  altSvcMaxAge: i32 = 86400;     // Alt-Svc ma, seconds
  altSvcPort: i32 = 0;           // 0: the QUIC socket's own port
  maxEvents: i32 = 256;
  jsonBytes: i32 = 65536;
}
```

The constructor checks every limit. With one out of range the server listens
on nothing, and `whyRefused()` names the limit: `requests` from 1 to 65536,
`maxBody` from 0 to 2^30, `maxHead` from 256 to 2^20, `maxFields` from 1 to
1024, `maxResponseFields` from 2 to 256, the three timeouts at least 1,
`altSvcMaxAge` from 0 to 2^31 − 1, `altSvcPort` from 0 to 65535,
`maxEvents` at least 1 and `jsonBytes` at least 256. Those ceilings keep
every product in §6 inside an `i64` and every per-entry size inside an
`i32`. This is new behaviour, not parity: `HandlerLimits` sets only
`maxBody`, and `HttpHandler`'s constructor checks four limits with one
message that names none of them.

**Carrier caps must fit the façade's.** The head copy (§3.1) goes into a
buffer of `maxHead` bytes that never grows, and each carrier caps a head in
its own terms. So each listen call checks the config it is given against
`maxHead` and `maxFields`, and gives `false`, with `whyRefused()` naming both,
when a head the carrier would accept could overrun the copy:

- **`listenHttp1`.** The parser's head holds the request line and the
  header section, and the request target has its own cap, separate from the
  header section's. `Http1Server` bounds the whole head by
  `maxTarget + maxHeaderBytes + 44` (`H1_LINE_OVERHEAD`, the method, version
  and line ends; `std/net/http1-server.ts`). The check is
  `config.maxTarget + config.maxHeaderBytes + 44 <= maxHead`, summed in
  `i64` so it cannot wrap near 2^30, and
  `config.maxHeaders <= maxFields`. At the defaults it is
  8192 + 16384 + 44 = 24620, under 32768; that sum is why `maxHead`
  defaults to 32768 and not 16384.
- **`listenH2c` and `listenHttp2Tls`.** HPACK counts each field, pseudo
  fields included, as name + value + 32 bytes against `maxHeaderListSize`
  (`HPACK_ENTRY_OVERHEAD`). The copy holds names and values only, and writes
  `:authority` as the shorter `host`, so it is at most
  `maxHeaderListSize − 32 × fields` bytes. The check is
  `config.maxHeaderListSize <= maxHead`.
- **`listenHttp3`.** QPACK counts `maxFieldSectionSize` the same way
  (`QPACK_FIELD_OVERHEAD`, RFC 9114 §4.2.2). The check is
  `config.maxFieldSectionSize <= maxHead`.

With these checks no head a carrier accepts overruns the copy: the
façade's 431 on bytes is a guard a correct carrier never reaches. Its 431
on `maxFields` is real on h2 and h3, whose carriers count bytes, not fields
(16384 bytes admit up to 512 fields). `maxBody` needs no check: the façade
answers 413 past `limits.maxBody` on every version, and an
`Http1Config.maxBody` smaller than that makes the carrier answer 413 first.

### 2.2 Listeners

```ts
export class HttpServer {
  constructor(limits: HttpServerLimits, router: Router);

  listenHttp1(fd: i32, config: Http1Config, slots: i32): boolean;
  listenHttp1Tls(fd: i32, tls: TlsServerConfig, config: Http1Config, slots: i32): boolean;
  listenH2c(fd: i32, config: Http2Config, slots: i32): boolean;
  listenHttp2Tls(fd: i32, tls: TlsServerConfig, config: Http2Config, slots: i32): boolean;
  listenHttp3(fd: i32, quic: QuicServerConfig, config: Http3Config, slots: i32,
              entropy: u8[]): boolean;
```

- Each kind of listener can be configured at most once. A second call
  gives `false`.
- `listenHttp3` gives `false` when `config.webtransportSessions > 0`.
- `listenHttp1Tls` gives `false` as `listenHttp1` does, and when the two HTTP/1.1
  listeners' `slots` together pass 1048576.
- `listenH2c` and `listenHttp2Tls` give `false` when
  `config.enableConnectProtocol` is set.
- These are configuration mistakes, found at start-up. A refused call leaves
  the server as it was, and `whyRefused()` names the mistake.

### 2.3 The loop

```ts
  wait(timeoutMs: i32): i32;                         // HANDLER_REFUSED with a TLS or QUIC listener
  waitSigned(timeoutMs: i32, key: Secret<u8[]>): i32; // TLS handshakes, QUIC packets
  watch(fd: i32, id: i32): boolean;
  fired(id: i32): boolean;                           // did the program's own fd `id` fire
  ready(): boolean;
  take(): HttpServerRequest | null;                  // null when none is ready
  hungUp(r: HttpServerRequest): boolean;
  drain(): void;                                     // graceful stop, as HttpHandler.drain
  connections(): i32;                                // falls to 0 once drained
```

These are `HttpHandler`'s loop methods with the same signatures; only
`waitSigned` is new.

- `waitSigned` exists because the TLS and QUIC handshakes sign with the
  server's key, and the key travels as a `Secret`
  ([secret.md](security/secret.md)), the same way `Http2TlsServer.signP256`
  and `Http3Server.receive` take it.
- A server with only cleartext listeners never has to hold a key.
- One `poll` covers every TCP listener, every connection and the UDP socket.
  The timeout is the smaller of `timeoutMs` and `Http3Server.timeout(now)`.
  A fired UDP socket runs `receive` until it has nothing more; then `flush`
  runs.

### 2.4 Answers

The answer methods have the same names, the same parameters and the same
return codes as `HttpHandler`, with `HttpServerRequest` in place of
`HttpRequest`. The codes are imported from `handler.ts`, not redefined:

```ts
  start(r, status: i32, names: u8[][], values: u8[][], bodyLength: i32): i32;
  write(r, buf: u8[], off: i32, len: i32): i32;
  end(r): i32;
  send(r, status: i32, contentType: u8[], body: u8[], off: i32, len: i32): i32;
  sendFields(r, status, names, values, body, off, len): i32;
  empty(r, status: i32): i32;
  json(): JsonWriter;                     // the shared writer, reset
  sendJson(r, status: i32): i32;          // sends what json() was filled with
  problem(r, status: i32, title: string, detail: string): i32;
  refuse(r): i32;
  trailers(r, names: u8[][], values: u8[][]): i32;   // sent on HTTP/2 only (WP72 S2)
```

Each returns `HANDLER_SENT` or `HANDLER_DROPPED`, as `HttpHandler` does.

- `bodyLength` follows `HttpHandler`: a length, or `HTTP1_CHUNKED` (-1) for
  a body of unknown length.
- On h2 and h3, an unknown length means the response has no
  `content-length` field, and `end` closes the stream.
- No chunked framing is written on h2 or h3.
- `trailers` ends a started answer in place of `end`. On HTTP/2 (TLS or h2c),
  after the body's last byte, `Http2Connection.writeTrailers` sends the
  section as one HEADERS frame with END_STREAM. The fields pass the same
  `httpFieldsCheckOutgoing` as a head. More than `maxResponseFields` answers
  `HANDLER_DROPPED`, on a HEAD, 204 or 304 answer too, and resets the stream
  if it is still open. A section larger than the connection's output answers
  `HANDLER_SENT`, and the stream is reset later, when `carryTrailers` comes
  to send it. Otherwise a HEAD, 204 or 304 answer sends none. The server
  keeps `names` and `values` themselves until the section is sent, which can
  be after the call returns, so a handler gives each answer arrays it does
  not change or reuse.
- On an HTTP/1.1 or HTTP/3 request `trailers` sends no trailers: the HTTP/1.1
  carrier's chunked trailers and HTTP/3's trailing HEADERS are not wired
  through the façade. The client picks the version, so this is no misuse: the
  answer ends as `end` ends it, and the call answers `HANDLER_REFUSED`
  (HTTPSRV-42 in [the record](security/http-server.md)).
- On HTTP/2 a head that declared a body length of 0 has ended the stream, so
  `trailers` answers `HANDLER_REFUSED` there too, and the client keeps the
  whole response. An echo declares 0 when the client sends no body, so this
  is no misuse either (HTTPSRV-44).

### 2.5 The request view

```ts
export class HttpServerRequest {
  route: i32;
  version: i32;         // 1, 2 or 3
  secure: bool;         // h2 over TLS, or h3
  body: u8[];
  bodyLength: i32;
  // methodIs, pathIs, param*, paramDecimal, query, hasQuery, queryIndex,
  // header, valueStart, valueEnd, headerIs: the signatures HttpRequest has.
}
```

**Finding F3: G7 ships its own request type.** The read surface and the head
layout are the same as `HttpRequest` in `handler.ts`: one `head` buffer
holding the method, the target and every field, plus four `spans` per field.
But `HttpRequest`'s fields are documented `@internal` as "filled by
HttpHandler in this module". For the façade to fill them, `handler.ts` would
need a contract change, and that file is in flight.

So G7 adds `HttpServerRequest` in `http-server.ts`. It has the same accessor
names, and §2.3 and §2.4 match `HttpHandler`'s signatures, so a route body
moves between the two by changing one type name.
Merging the two types into one is follow-up work, for after wp34-finish and
wp49 land. That follow-up is also where `serve` (the async layer) would sit
over the façade.

### 2.6 WebSocket on HTTP/1.1 (g7-websocket)

A program upgrades a request it took with `acceptWebSocket(r, protocol)`.
`Http1Connection` checks the opening handshake and queues the 101; the
request becomes a WebSocket (`socket` set) and stays the program's until
`closeWebSocket(r, code)` hands it back. It comes out of `take` again
whenever one of three things holds:

- `message`: a whole message is held. `opcode`, `messageData`,
  `messageStart` and `messageLength` name it in the connection's own input,
  so it is read with no copy; `received(r)` lets the next one in. The
  connection reads nothing more until then, so a held message is never
  overwritten.
- `writable`: `sendFrame` answered `H1_AGAIN` and the output has room
  again.
- `closed`: the WebSocket is over, `closeCode` saying why: the peer's close
  code (1005 when it carried none), 1002, 1007 or 1009 for a frame the
  decoder refuses, 1006 when the connection ended without a close frame.

`sendFrame(r, fin, opcode, buf, off, len)` writes one frame, copying the
payload once into the connection's output. Neither direction allocates per
message. Only HTTP/1.1 upgrades: `acceptWebSocket` answers `H1_INVALID` on
an HTTP/2 or HTTP/3 request, as RFC 8441's extended CONNECT is not served,
and the program answers that request as any other.

## 3. Mapping onto the carriers "without copying"

### 3.1 Request side: one copy in

Every version copies the head once into the request's own `head` buffer.
That copy is the copy `HttpHandler` already makes for HTTP/1.1, and it
cannot be avoided on HTTP/2 or HTTP/3:

- **HTTP/1.1.** At `H1_REQUEST`, the parser's head bytes and spans are
  copied, exactly as `HttpHandler` does.
- **HTTP/2 and h2c.** At `H2_REQUEST`, the request takes `HttpFields`, which
  lives in the connection's HPACK state and is overwritten by the next
  header block on any stream. The copy has a fixed order: `:method`, then
  `:path` as the target, then `:authority` as a `host` field, then each
  regular field except `host`. A request with no `:authority` keeps its
  `host` field as sent. A request whose `:authority` and `host` differ never
  reaches the façade (§9.2).
- **HTTP/3.** At `H3_REQUEST`, the request takes the same `HttpFields`
  layout. It is valid only until the next request or trailers on the
  connection, so it is copied the same way.

**A head too large to copy.** The copy never grows `head` or `spans`.
Every carrier's head caps are checked against `maxHead` and `maxFields` at
listen time (§2.1), so a head too long for the copy is refused by its
carrier first: 414 for an HTTP/1.1 target past `maxTarget`, 431 for an
HTTP/1.1 header section past `maxHeaderBytes` or `maxHeaders`, 431 for an h2
list past `maxHeaderListSize` or an h3 section past `maxFieldSectionSize`.
On HTTP/2 and HTTP/3, a head under the carrier's byte cap with more than
`maxFields` fields is answered 431 by the façade with no body, and the
stream ends. None of these reaches `take`.

**Targets the router cannot match.** Routes start with `/`, so the router
matches neither the authority form of a plain `CONNECT` (which passes
`readRequest` on h2 and h3 with no `:path`) nor the `*` of `OPTIONS *`
([router.ts](../std/net/router.ts) leaves both to the program). The façade
answers both itself, the same way on every version, and never hands them to
`take`:

- **A plain `CONNECT`** is answered 501 with no body: the façade is an
  origin server and has no tunnel to offer (RFC 9110 §9.3.6, §15.6.2). On
  h2 and h3 the stream then ends; on HTTP/1.1 the connection is closed, as
  a tunnel request's bytes after the head are not HTTP.
- **`OPTIONS *`** is answered 204 with no body and no `Allow` field: a
  request about the server as a whole, which has no single method set
  (RFC 9110 §9.3.7).

A zero-copy view of the head is therefore not possible for h2 or h3. "Without
copying" means one copy in, made once, into a buffer that is reused. No head
is parsed a second time: the spans come from the carrier's own parse
(§7.2).

The request is whole, and queued, at these points:

| Version | The request is whole at |
| --- | --- |
| HTTP/1.1 | `H1_END` |
| HTTP/2 | the `REQUEST` or `DATA` event that carries endStream |
| HTTP/3 | `H3_END` |

Body chunks (`H1_BODY`, `H2_DATA` and `H3_DATA`) are appended to `r.body` up
to `maxBody`. Past that, the request is answered 413 and the rest of the
body is not read. Each version already has the call for it:

- **HTTP/1.1.** The carrier's own `Http1Config.maxBody` is set to the
  façade's limit, as `HandlerLimits` does, so `Http1Server` answers 413
  itself and ends the connection. The façade never sees the request.
- **HTTP/2 and h2c.** After the 413 is written,
  `Http2Connection.reset(id, H2_NO_ERROR)` stops the body (RFC 9113 §8.1
  allows NO_ERROR after a complete response). On `H2_AGAIN` the reset is
  tried again on the connection's next turn; until it fits, further
  `H2_DATA` on the stream is consumed and dropped.
- **HTTP/3.** After the 413, `Http3Connection.discardRequest(id,
  H3_NO_ERROR)` sends STOP_SENDING and drops what the client still sends,
  unseen, whether or not the response is finished. That is RFC 9114 §4.1's
  "respond, then abort reading". `H3_CLOSED` (the stream is already gone)
  needs nothing more.

No carrier is changed for any of the three. Request trailers
(`H2_TRAILERS`, `H3_TRAILERS`) are read and dropped.

### 3.2 Response side: at most one copy out

The program's bytes go straight to the carrier's own call. The façade copies
only what a full window or a full output refuses:

| Call | HTTP/1.1 | HTTP/2 and h2c | HTTP/3 |
| --- | --- | --- | --- |
| head | `Http1Connection.respond(status, names, values, len)` | `Http2Connection.respond(id, status, names, values, len === 0)` | `Http3Connection.respond(id, status, names, values, len === 0)` |
| body | `write` | `writeData(id, buf, off, len, false)` | `writeData(id, buf, off, len, false)` |
| `end` | `end` | `writeData(id, buf, 0, 0, true)` | `writeData(id, buf, 0, 0, true)` |

- On h2 and h3, a known length adds a `content-length` field. The digits
  are written into a per-request scratch array.
- `writeData` returns the bytes it took. The remainder is copied once into
  `r.pending`, and is written again on `H2_WINDOW` (stream id, or 0 for the
  whole connection) or on `H3_WRITABLE`. This is the pattern
  `tests/link/net_interop_server/h2.ts` uses.
- That remainder copy is the only response copy. It is made only when flow
  control holds bytes back.

**AGAIN on a head.** If the carrier's output has no room for a head, the
request is dropped; it is never queued:

- HTTP/1.1 closes the slot, as `HttpHandler.start` does.
- HTTP/2 resets the stream with INTERNAL_ERROR. If even the reset does not
  fit, it closes the connection.
- HTTP/3 resets the stream with H3_INTERNAL_ERROR.

Every case answers `HANDLER_DROPPED`. The ready gate keeps this rare: a
request is handed to the program only when its connection's output has room
for a head, the same rule `HttpHandler` follows.

### 3.3 Streams, slots and late answers

A request remembers where it came from as (listener, slot, slot generation,
stream id). The stream id is an `i64`, because h3 ids are 62-bit; h2 ids fit
in `i32` and are widened.

- **Slot generations.** When a slot closes, its generation is bumped, so an
  answer meant for the old connection is dropped (`HANDLER_DROPPED`) and
  never reaches a new connection on the same slot.
- **Streams.** `H2_RESET`, `H3_RESET` and `H3_STOPPED` mark the stream's
  request as hung up, so `hungUp(r)` reads true and its answer drops.
- **Finding a stream's request.** Each slot has a fixed table of (stream
  id, request index) pairs. Its size is the slot's stream cap
  (`Http2Config.maxStreams`, and QUIC's bidirectional stream limit for h3).
  It is searched linearly; at 100 entries a linear search beats a hash. An
  HTTP/2 slot takes its table when its connection opens (`h2Opened`: from a
  free list of returned tables, else `perConnection` new entries) and gives
  it back when the connection closes (`h2Forget`), so an idle slot, and an
  h2c-by-preface slot still reading HTTP/1.1, holds none (HTTPSRV-33).
- **When the pool is full.** One connection holds at most
  `perConnection = max(1, min(maxStreams, requests / 4))` requests (§9.2),
  computed once at listen time; `/` is integer division, so without the
  floor of 1 a pool of 1 to 3 requests would refuse every h2 and h3
  stream. With such a small pool one connection can hold all of it; that
  is the deployment's choice. If a stream opens past that cap, or the
  request pool is empty:
  - HTTP/1.1 back-pressures: the carrier does not read the next request.
  - HTTP/2 resets the stream with REFUSED_STREAM (RFC 9113 §8.7), which
    tells the client that the request was not processed and may be retried.
  - HTTP/3 resets the stream with H3_REQUEST_REJECTED (RFC 9114 §8.1),
    which means the same thing.

### 3.4 Timeouts (finding F4)

`Http1Server` has two clocks, `headTimeout` and `idleTimeout`, run by its
`expire(now)`; it has no body deadline. `HttpHandler` adds that one itself
(`expireBodies`). `Http2Connection` has no clock at all, and neither does
the `http2-tls.ts` carrier. The façade calls `Http1Server.expire` and runs
two deadlines of its own, using its own clock and each carrier's
`close(slot)`:

- **`bodyTimeout`:** the time from a request's head to its last body byte,
  for every version, as `HttpHandler.expireBodies` does for HTTP/1.1,
  but only while the server reads a body: a body streamed to the program
  on an h2 `streamBody` route is the program's from its head, and the
  program keeps its own deadline for it. On
  HTTP/1.1 it closes the slot; on h2 it resets the stream with CANCEL; on
  h3 it calls `discardRequest` and resets the stream.
- **`idleTimeout`:** how long an h2 or h2c connection may be open with no
  open stream.
- **WebSockets (§2.6):** `bodyTimeout` does not apply to one. The
  HTTP/1.1 slot's own `idleTimeout` (`Http1Config`) closes a WebSocket
  nothing moves on, and the program sees it `closed` with 1006.

`Http3Server` keeps QUIC's own idle timeout. Doing the timing in the façade
avoids a change to `http2.ts`. Neither deadline is enforced when a program
drives `Http2TlsServer` directly, as it is not today.

### 3.5 Streaming request bodies on HTTP/2 (WP72 S6a)

By default the façade holds a request until its whole body has arrived, up
to `maxBody`, and answers 413 above that. A gRPC client stream, or an upload
of any length, needs the body in pieces instead. On the HTTP/2 listeners
(h2c and HTTP/2 over TLS), a route the program marks as streaming works
that way. The request is handed over at its HEADERS frame. The body then
arrives as DATA in pieces that the program reads and consumes. The stream's
receive window is credited only as the program consumes, so a body of any
length runs in bounded memory.

- **Opt-in, per route.** `HttpServer.streamBody(route)` marks one of the
  router's routes, by the handle `Router.addRoute` gave it, before the first
  `wait`. It gives `false` for a route the router does not have. Every other
  route keeps the whole-body behaviour, and so does every route on
  HTTP/1.1 and HTTP/3.
- **Handed over at HEADERS.** On a streaming route, an HTTP/2 request whose
  HEADERS frame does not end the stream is queued at once with
  `r.streaming` set to true. `r.bodyLength` is then 0, or it counts the
  DATA bytes that came in the same read. The `maxBody` check and its 413
  (on `content-length` or on bytes received) do not apply to that request.
  A streaming request whose HEADERS frame ends the stream is an ordinary
  request with an empty body and `r.streaming` set to false.
- **Reading a piece.** The unread body is always `r.body[0 ..
  r.bodyLength)`. When more DATA arrives, the façade appends it there and
  puts the request back in the ready queue, so `ready()` is true and
  `take()` yields the same request again. It is yielded at most once per
  turn, however many frames came. The program may take it while the
  response is not yet started, or while it is streaming (`start` called,
  `end` not yet). Taking it again does not change its state.
- **Saying it consumed.** `HttpServer.consume(r, n)` drops the first `n`
  unread bytes. The rest move to the front of `r.body`, and `n` bytes of
  window go back to the peer (one WINDOW_UPDATE per half window, as the
  carrier does for every other stream). It gives `false`, and moves nothing, on another
  server's request, on a request the program does not hold, and on `n` outside
  `[0, r.bodyLength]`. On HTTP/1.1, HTTP/3 and non-streaming routes it only
  moves the bytes down, so one program loop serves every version.
- **End of body.** `r.bodyEnded` is true once the peer has ended its side,
  by END_STREAM on a DATA frame or by a trailer section. The request is
  yielded once more when that happens, even with nothing new to read.
  Request trailers are accepted and dropped, as on every other request.
  On every non-streaming request, `r.bodyEnded` is true from the first
  `take`.
- **The per-stream buffer cap.** A streaming request can hold at most the
  window it advertised: `max(Http2Config.initialWindowSize, 65535)` bytes
  of unconsumed body until the peer acknowledges the server's SETTINGS,
  and exactly `initialWindowSize` after. Its body array grows by doubling up to that cap, and
  it never grows past it. A peer that sends more than the window allows is
  answered with RST_STREAM FLOW_CONTROL_ERROR by the carrier (RFC 9113
  §6.9.1), before any byte reaches the façade. The connection window is
  still credited on arrival, so one held stream never stalls the others.
- **RST_STREAM and connection loss while held.** When the peer resets the
  stream, or the connection closes or times out, the request is yielded
  once more with `hungUp(r)` true. The program answers it as it answers any
  hung-up request (`send` and `end` answer `HANDLER_DROPPED`, `refuse`
  releases it). The bytes it held are released with it. An h2c peer's end
  of file counts as connection loss here, though the connection lingers
  while its streams are open. A request reset before the program first
  took it is released by `ready()` unseen, as a whole-body request is.
- **Our side giving up.** When the program answers (`end`, `send`,
  `refuse`) before the body has ended, the façade resets the stream with
  NO_ERROR once the response is complete, as RFC 9113 §8.1 allows, so the
  peer stops sending. The bytes still in flight are discarded and credited
  to the connection.
- **`bodyTimeout`** does not apply to a streaming request after it is
  handed over: the program sets the pace. `idleTimeout` still closes a
  connection with no open stream.
- **The pending byte count.** `HttpServer.pending(r)` answers how many
  response bytes the façade holds for `r` that the carrier has not taken
  yet, so a program (and S6's `send` for gRPC) can stop producing while the
  peer is slow.
- **HTTP/1.1 and HTTP/3 ignore the flag.** A streaming route there is
  served as today: the whole body up to `maxBody`, 413 above it,
  `r.streaming` false, `r.bodyEnded` true. HTTP/1.1 has no per-request
  window to hold back without stalling the connection, and HTTP/3 streaming
  is left to a later stage.

## 4. h2c: prior knowledge only

`std/net/http2-cleartext.ts` exports `Http2CleartextServer`. It has
`Http2TlsServer`'s method names (`accept`, `next`, `connection`, `flush`,
`close`, `fd`), with a TCP socket in place of the TLS server, plus
`expire(now)` for the preface deadline.

- **Prior knowledge only.** The client starts with the HTTP/2 connection
  preface (RFC 9113 §3.3).
- **No `Upgrade: h2c`.** RFC 9113 §3.1 deprecates it, so the 101
  Switching Protocols path is not built. An HTTP/1.1 request with
  `Upgrade: h2c` that arrives on an h2c port fails the preface check and is
  closed. The same request arriving on the HTTP/1.1 port is served as plain
  HTTP/1.1, with no upgrade.
- **No sniffing, unless a listener opts in.** An h2c port (`listenH2c`)
  never falls back to HTTP/1.1, and a default HTTP/1.1 port reads nothing
  ahead. A deployment that wants both on one port passes `listenHttp1` an
  `Http2Config` as its fourth argument (§4.3); without it, it runs two ports.

### 4.1 Finding F1: the preface and "close with no response"

The plan says that a bad preface closes the connection with no response.
`Http2Connection` cannot do that, because:

- it checks the preface itself;
- on a mismatch it calls `fail(H2_PROTOCOL_ERROR)`, which queues SETTINGS
  and a GOAWAY;
- `H2_PREFACE` and `http2IsPreface` are module-private.

The carrier gets the plan's behaviour without editing `http2.ts`:

1. Each slot has a 24-byte preface array and a count. The carrier reads
   from the socket into that array only, and holds its own copy of the
   24-byte constant (`PRI * HTTP/2.0\r\n\r\nSM\r\n\r\n`).
2. On a mismatch, as soon as a byte differs and not after 24 bytes, it
   closes the socket. No byte is sent.
3. On a match it calls `Http2Connection.feed(preface, 0, 24)`. The
   connection then checks the preface again, finds it good, and runs exactly
   as it does under TLS. From then on, input goes through `inputTail()` and
   `received(n)`, as `http2-tls.ts` does.
4. Until the preface is whole, the slot borrows no `Http2Pools` buffer.
   A slow or silent peer holds 24 bytes and a slot. `prefaceTimeout` closes
   it from `expire(now)`.

`Http2Connection.inputEnded` is `@internal` ("read by http2-tls.ts only").
The h2c carrier therefore keeps its own `ended` flag for the EOF it passed
to `endInput()`; it does not read the field.

### 4.2 Finding F2: one TLS port for HTTP/1.1 and HTTP/2

A single TLS port where ALPN chooses between `http/1.1` and `h2` would need
a carrier change. `Http2TlsServer` closes any slot whose ALPN is not `h2`
with close_notify, and it has no way to hand that slot to an HTTP/1.1
server. G7 therefore offers:

- HTTP/1.1 over cleartext `Http1Server`, and HTTP/1.1 over TLS
  `Http1TlsServer` (`listenHttp1Tls`) on a port of its own. The TLS
  listener takes ALPN `http/1.1` or none; a client whose handshake chose
  another protocol is shut down, never handed to the HTTP/2 listener. Its
  requests say `secure` true, and its responses carry Alt-Svc as HTTP/2
  over TLS ones do. The two HTTP/1.1 listeners share one slot table, so
  their `slots` together are at most 1048576.
- HTTP/2 over TLS on its own port.

The façade checks the chosen protocol itself before it asks the carrier for
a request (`h1Next`). The carrier's own refusal reads its TLS state, which
its shutdown moves past open, so on its own it would hand on a request a
client sent right after its Finished on a connection whose ALPN was `h2`.

ALPN fallback on one port is deferred until wp34-finish lands, and it is a
change to `http2-tls.ts` that its owner makes. Behind a TLS-terminating
proxy, which is the common deployment, this costs nothing: the proxy speaks
TLS and talks to h2c or HTTP/1.1 upstream.

### 4.3 One cleartext port for HTTP/1.1 and h2c (issue #2012)

The owner's decision of 2026-11-20: opt in per listener, off by default.
`listenHttp1(fd, config, slots, h2c)` with an `Http2Config` makes the h2c
carrier with `slots` slots of its own on the same socket, beside the
HTTP/1.1 ones, and registers no second listener: `Http1Server` accepts every
connection, and the façade decides each one before HTTP/1.1 reads a byte.

1. A new slot reads into its own 24-byte array, as the h2c carrier does
   (§4.1 step 1), and compares each byte as it arrives with the preface.
2. At the first byte that differs, or the peer's end, the slot is
   HTTP/1.1's: the bytes read so far are fed to its `Http1Connection` with
   `feed`, as `readable` feeds what it reads, and the rest of the socket is
   read by `Http1Server` as on any other port. A request whose method is
   `PRI` matches the preface for 11 bytes (`PRI * HTTP/`), differs at its
   twelfth (`PRI * HTTP/1.1` against `PRI * HTTP/2.0`), and is answered
   exactly as a default port answers it.
3. When all 24 match, the socket leaves the loop and `Http1Server`, unclosed
   (`Http1Server.release`), and the h2c carrier takes it with the 24 bytes
   (`Http2CleartextServer.adopt`), which feeds them to `Http2Connection` as
   §4.1 step 3 does. The slot is served at once, so the server's SETTINGS go
   out in the same turn. Only here does the h2c slot take its HTTP/2 stream
   table (§3.3, "Finding a stream's request"): until all 24 bytes match it
   holds its HTTP/1.1 state and the 24 bytes, no stream table, and the table
   goes back to a free list when the connection closes (HTTPSRV-33). The 24
   bytes are made by the slot's first accept and kept, so a slot never
   accepted into holds neither, and a port of held HTTP/1.1 connections
   idles at about what it costs with no h2c carrier.
4. A peer that sends part of the preface and then nothing holds its slot and
   24 bytes until `prefaceTimeout` after accept, when `expireAll` closes it;
   one that sends nothing at all holds it until `idleTimeout`, as on a
   default port.

The two carriers gain one method each, `release` and `adopt`, both recorded
([http1-codec.md](security/http1-codec.md),
[http2-cleartext.md](security/http2-cleartext.md)); neither codec changes.
There is still no `Upgrade: h2c`, and a TLS port still serves one protocol
(F2). The façade's record is [http-server.md](security/http-server.md)
(HTTPSRV-24).

## 5. Alt-Svc

When an HTTP/3 listener is configured, final responses on HTTP/1.1 and
HTTP/2 over TLS carry this field:

```
alt-svc: h3=":<port>"; ma=<altSvcMaxAge>
```

- **`ma` defaults to 86400 seconds.** That is RFC 7838's own default of 24
  hours, written out so that the value is visible. A deployment that moves
  its QUIC port lowers it.
- **`altSvcMaxAge = 0` sends `alt-svc: clear`.** RFC 7838 §3 defines
  `clear` as "invalidate every alternative cached for this origin", which
  is what an operator turning HTTP/3 off needs: sending nothing would leave
  an h3 alternative a client cached live for up to the old `ma` (24 h at
  the default). It is sent on HTTP/1.1 and h2 over TLS whether or not an
  HTTP/3 listener is configured, so a server that drops its QUIC socket
  keeps `altSvcMaxAge = 0` for at least the old `ma` and then may stop.
  `ma=0` is not used for this, because it makes only the advertised
  alternative stale, and a client may hold an earlier one.
- **The port** is the QUIC socket's own (`netLocalPort(fd)`), unless
  `altSvcPort` is nonzero. That covers a NAT or a load balancer in front of
  the server.
- **The bytes are made once**: the `clear` value at the constructor, the
  `h3` value in `listenHttp3`. No request builds them.
- **Which responses carry it:**
  - Only final responses (status 200 or more) carry it.
  - It is never sent on h3, since the client is already there.
  - It is never sent on h2c. An h2c response reaches clients through a
    proxy, and the field would advertise the backend's port as the origin's.
  - It is sent on cleartext HTTP/1.1. Browsers act on it only for `https`
    origins and ignore it otherwise, and a TLS-terminating proxy in front
    passes it on, which is the case it is there for.
- **The program wins.** If the program's own fields already hold
  `alt-svc`, the façade adds nothing.
- **A header field, not a frame.** HTTP/2 also has an ALTSVC frame (RFC
  7838 §4), but only `http2.ts` could write it. The header field is
  equivalent for clients, so G7 does not use the frame.

**Fields are appended without mutating the program's arrays.** Adding
`content-length` and `alt-svc` must not grow or mutate the `names` and
`values` arrays the program passed in. The façade keeps one names/values
pair of arrays for each length from 0 to `maxResponseFields`. Each pair is
made on its first use and then reused; the façade copies references, not
bytes, into the pair for the length it needs. A response with more than
`maxResponseFields` fields in total is refused with `HANDLER_DROPPED`, and
the façade checks this before it writes any byte.

## 6. A warmed request allocates nothing

`HttpHandler`'s invariant, "nothing is allocated per request once warm",
holds across all four versions. Every buffer is made at construction, at
listen time, or on first use and then kept:

| What | Made | Per warmed request |
| --- | --- | --- |
| request pool (`HttpServerRequest` × `requests`) | constructor | none |
| each request's `head` (`maxHead` bytes), `spans` (4 × `maxFields` `i32`s), `params` (2 × the router's `maxParams` + 2 `i32`s, as `HttpHandler` makes it) | constructor, at their caps; never grown | none |
| each request's `body` | grown in two tiers, below | none once at its tier |
| each request's `pending` | grown to the largest remainder held, below | none once at that size |
| HTTP/1.1 connections | `Http1Server`, reused per slot | none |
| HTTP/2 connections and `Http2Pools` | first accept on a slot, then `restart` | none |
| HPACK decoding | `Http2Connection` | none ([#473](https://github.com/amritk/nish/issues/473)) |
| h2c preface arrays | `listenH2c` | none |
| HTTP/3 slots and `BufferPool`s | `listenHttp3`, slots reused | none |
| stream-to-request tables | listen time | none |
| response field arrays, one pair per length | first use of each length | none |
| Alt-Svc bytes | `clear` at the constructor, `h3` in `listenHttp3` | none |
| content-length digits, 20 bytes | constructor, per request | none |
| TLS server random and ephemeral key, 32 bytes each | `listenHttp2Tls`, refilled with `crypto.getRandomValues` before each `accept` | none |
| JSON writer, `jsonBytes` | constructor | none |

**What the constructor makes.** The pool is made at its caps, so it is
resident before the first request. At the defaults: heads
1024 × 32 KiB = 32 MiB; spans 1024 × 400 × 4 bytes ≈ 1.56 MiB; params
1024 × 34 × 4 bytes = 136 KiB; content-length digits 1024 × 20 bytes =
20 KiB; the JSON writer 64 KiB. That is under 34 MiB, plus the request
objects themselves. `HttpHandler` instead grows `head` and `spans` to the
largest request seen (`handler.ts`, `begin`), so it starts small and
reaches its ceiling only under load. The façade pays the memory up front so
that no request grows a head and the listen-time checks are the whole
story; a program that needs a smaller start lowers `requests` or `maxHead`
(with its carriers' caps).

**What the arena can hold.** Memory is a bump arena: `Arena` has no
`release` and no `reset` (`runtime/nish.d.ts`). A grown array is a new
array, and the one it replaces stays in the arena for good. So a bound
counts every array an entry ever made, not only its last. Fixed-size arrays
(the rows above made at their caps) count once. Two arrays grow:

**`body`, in two tiers.** Let `T = min(65536, maxBody)`.

1. *Small tier.* A body that fits in `T` grows the entry's array to
   `min(T, max(needed, 2 × current))`, starting from 64 bytes; a declared
   length (`content-length`) is used as `needed` at once, so it takes one
   step, not many. Every step at least doubles except the one capped at
   `T`, so the arrays before the last sum to less than twice the last
   one before the cap, under `2 × T`, and with the capped one the tier
   holds less than `3 × T`.
2. *Large tier.* The first time an entry needs more than `T`, its body is
   replaced once by an array of exactly `maxBody`, and it never grows
   again. No rounding past `maxBody`.

One entry therefore holds less than `maxBody + 3 × T` in body arrays, live
and abandoned together. Over the pool, body memory is below
`requests × (maxBody + 3 × T)`: at the defaults
1024 × (1 MiB + 192 KiB) = 1.1875 GiB, reached only when every entry has
held a body over 64 KiB; it sits on top of what the constructor made
(under 34 MiB at the defaults) and the connections' own buffers. An entry that never holds more than 64 KiB stays
under 192 KiB. Small bodies, the common case, never pay `maxBody`.
`maxBody ≤ 2^30` and `requests ≤ 65536` keep the product in an `i64`; it is
computed as one for the guide page, which states it beside both limits.

**`pending`, owned by the program.** It holds the part of a response that
flow control held back (§3.2), so its size is set by what the program
writes, not by the client. It grows the same way, to
`min(2^30, max(needed, 2 × current))`, computed in `i64` so the doubling
cannot overflow `i32` past 2^30. A remainder that would need more than
2^30 bytes, the longest array the runtime grows to, is refused: `write`
returns `HANDLER_DROPPED` and writes nothing. Below that, an entry holds
less than 4 × the largest remainder it has held, abandoned arrays included. The façade puts no cap
on it: a program that writes a 100 MiB body in one `write` to a client
that opens no window can make `pending` hold it. A program that serves
large responses writes them in pieces and waits for `hungUp` or the next
turn; the guide page says so.

**The warmed pin is exact about it:** `Arena.used()` is flat over a run
whose bodies and remainders are no larger than ones the same entries have
already held. A tighter bound, such as a few `maxBody` buffers shared by
the pool with a 503 or REFUSED_STREAM when all are taken, is possible
later without an API change; G7 does not need it.

**TLS bytes.** `Http2TlsServer.accept(serverRandom, ephemeralPrivate)` needs
32 fresh random bytes for each argument on every accept, and wipes
`ephemeralPrivate` once copied. The façade fills its two listen-time buffers
with `crypto.getRandomValues` just before each `accept`, as
`tests/link/net_interop_server/h2.ts` does; no bytes are reused across
handshakes.

The rules that keep it true:

- No `subarray`.
- No string building.
- No per-request array literal. The examples' constant bodies and content
  types are module-level arrays.

The tests pin this per version: `Arena.used()` is the same before and after
a warmed run. For HTTP/3 that pin is new. Today `net_http3_server` pins only
`receive`, and nothing pins a whole warmed h3 request.

## 7. What each version still refuses

| Version | Not offered by G7 |
| --- | --- |
| HTTP/1.1 | `Upgrade` other than WebSocket (WebSocket is served by `acceptWebSocket`, §2.6); `Upgrade: h2c` (served as plain HTTP/1.1) |
| HTTP/2 over TLS | HTTP/1.1 fallback on the port (F2); server push; extended CONNECT; the ALTSVC frame; RFC 9218 priorities |
| h2c | `Upgrade: h2c` and 101; HTTP/1.1 on an h2c port (`listenHttp1` with `h2c` serves both, §4.3); any response to a bad preface; confidentiality of any kind |
| HTTP/3 | WebTransport, datagrams and extended CONNECT; any ALPN but `h3` |
| all | response trailers on HTTP/1.1 and HTTP/3 (`trailers` ends the answer without them there; HTTP/2 has them since WP72 S2); 1xx and 103 Early Hints; streaming request bodies on HTTP/1.1 and HTTP/3 (held whole up to `maxBody`, 413 above; HTTP/2 has them per route since WP72 S6a, §3.5); async `serve` over the façade (follow-up, §2.5) |

### 7.1 Cross-version equivalence

The same route answers with the same status, the same fields (except for
`alt-svc`, and the `content-length` that HTTP/1.1 frames on its own) and
the same body on every version. The router is shared, and the head is
copied into one layout.

### 7.2 Nothing is parsed twice

Each carrier has already parsed and validated its head:

- `Http1Parser` checks request-line and field syntax.
- HPACK and QPACK decode into `HttpFields`, and the h2 and h3 layers
  refuse connection-specific fields.

The façade copies the bytes together with their spans and never splits a
field again. A byte sequence therefore means the same thing on every
version.

## 8. Test matrix

### 8.1 `tests/link/net_http2_cleartext` (g7-h2c)

| Case | Expect |
| --- | --- |
| a client built from raw frames (as `tests/link/net_http2` builds them) sends the preface, SETTINGS and a GET | 200 with the exact body; SETTINGS ACK |
| an HTTP/1.1 request line instead of the preface | closed at the first differing byte, 0 bytes written |
| an HTTP/1.1 request with `Upgrade: h2c` | closed, 0 bytes written |
| 10 bytes of preface, then hangup | slot freed; no `Http2Pools` buffer borrowed |
| 10 bytes of preface, then silence | closed by `prefaceTimeout` |
| `curl --http2-prior-knowledge` | 200, when `curl` has HTTP/2; otherwise a skip line naming why |
| `h2load -n 1000 -c 4` smoke run | 1000 succeeded, 0 failed, when `h2load` exists; otherwise a skip line |
| `Arena.used()` over a warmed run of 100 requests | flat |
| negative: `slots` of 0 | the listen call gives `false` |

### 8.2 `tests/link/net_http_server` (g7-facade)

| Case | Expect |
| --- | --- |
| the same GET `/hello`, POST `/echo` and GET `/users/:id` over HTTP/1.1, h2c, h2 over TLS and HTTP/3 | identical status, body and fields on all four |
| Alt-Svc with an HTTP/3 listener | the exact bytes on HTTP/1.1 and h2 over TLS; absent on h2c and h3 |
| Alt-Svc without an HTTP/3 listener, `altSvcMaxAge` > 0 | absent everywhere |
| a program that sets its own `alt-svc` | the program's value, once |
| `Arena.used()` over a warmed run, per version | flat on all four |
| a deferred answer (taken in one turn, answered in the next) | delivered |
| the client resets the stream, or hangs up, before the answer | `hungUp` true, answer `HANDLER_DROPPED`, no bytes on a reused slot |
| request pool full | h2: RST_STREAM REFUSED_STREAM; h3: H3_REQUEST_REJECTED; h1: back-pressure, then served |
| body over `maxBody` | 413 on every version; h1: connection ended by the carrier; h2: RST_STREAM NO_ERROR after the 413; h3: STOP_SENDING H3_NO_ERROR after the 413, the rest dropped |
| with `requests` 8 (cap 2, under the carrier's `maxStreams` of 100): one h2 connection opens 3 streams, a second opens 1 | the third stream gets RST_STREAM REFUSED_STREAM; the second connection's stream is served |
| with `requests` 8: four h2 connections, 2 streams each | all 8 served; a fifth connection's stream is refused (pool full): the cap bounds a connection, not a peer (§9.2) |
| `requests` of 1, 2 and 3, one GET on each of h2 and h3 | served (the per-connection cap is 1, not 0) |
| `requests` of 0 | the server is refused, naming `requests` |
| a body that stalls past `bodyTimeout` (not one the program streams) | h1: slot closed; h2: RST_STREAM CANCEL; h3: STOP_SENDING and reset; the request never reaches `take` |
| an h2 connection with no open stream past `idleTimeout` | closed; a connection with an open stream is not |
| an h2c connection that sends the preface, then nothing | closed by `idleTimeout`, not `prefaceTimeout` |
| `altSvcMaxAge = 0`, with and without an HTTP/3 listener | `alt-svc: clear` on HTTP/1.1 and h2 over TLS; absent on h2c and h3 |
| `altSvcPort` set | that port in the field, not the QUIC socket's own |
| with `requests` 8, four h2 connections holding 2 requests each: a 1 MiB body on every pool entry, then 1 MiB bodies again | measured from after a warm-up pass of one small request on each connection (which makes the connections, pools and field arrays): `Arena.used()` grows by less than 8 × (1 MiB + 192 KiB) in the first pass and is flat in the second (§6) |
| the same, with 1 KiB bodies | from the same warm-up: grows by less than 8 × 192 KiB; no entry makes a `maxBody` array |
| HTTP/1.1 at the default caps: an 8000-byte target and 16000 bytes of fields | served; the head is copied whole into 32768 bytes |
| HTTP/1.1: the same target and 16400 bytes of fields; a 9000-byte target | 431 and 414 from the carrier; nothing grows |
| h2 and h3: a list just under the carrier's byte cap; one with 101 small fields | served; 431 from the façade, nothing grows |
| `listenHttp1` with `maxTarget + maxHeaderBytes + 44 > maxHead`, or `maxHeaders > maxFields`; `listenH2c`, `listenHttp2Tls` or `listenHttp3` with a byte cap over `maxHead` | `false`, naming both caps |
| a plain `CONNECT`, and `OPTIONS *`, on each version | 501, and 204 with no `Allow`; neither reaches `take` |
| response over `maxResponseFields` | `HANDLER_DROPPED`, nothing written |
| a window of 1 byte on h2 and h3 | the whole body arrives in order via `pending` |
| negative: `wait` with a TLS or QUIC listener | `HANDLER_REFUSED` |
| negative: `webtransportSessions > 0`; `enableConnectProtocol`; a second listener of one kind | `false` |

The h2 over TLS and h3 runs reuse the loopback client and certificate
fixtures in `tests/link/net_interop_server`. When `curl` with HTTP/3
exists, one GET goes over it as a smoke check; otherwise a skip line is
printed. The guide page, `docs/guide/using-nish/http-server.md` (with its
route in `scalar.config.json`), lands with g7-facade.

### 8.3 `tests/link/net_http_server_h1_tls` (g7-h1-tls)

| Case | Expect |
| --- | --- |
| GET `/hello`, GET `/users/42`, POST `/echo` and an unrouted path over TLS with ALPN `http/1.1` | served, `secure` true, Alt-Svc on `/hello`; a plain GET on the cleartext listener says `secure` false |
| a TLS client that offers no ALPN | served |
| `Arena.used()` over 32 warmed requests | flat |
| a client offering only `h2`, against a listener that offers only `http/1.1` | alert 120 (no_application_protocol), closed, nothing taken |
| a client offering only `h2`, against a listener that offers `http/1.1` and `h2`, with a GET sent after its Finished | close_notify, closed, nothing taken |
| `idleTimeout` and a body stalled past `bodyTimeout` | closed; the stalled request never reaches `take` |
| `drain` | open connections closed |
| negative: a second `listenHttp1Tls`; `wait` with the listener; `slots` past 1048576 with `listenHttp1`'s | `false`, or `HANDLER_REFUSED` from `wait` (`net_http_server_h1_tls_twice`, `_wait`, `_slots`) |

### 8.4 `tests/link/net_http_server_ws` (g7-websocket)

| Case | Expect |
| --- | --- |
| an opening handshake on the HTTP/1.1 listener | 101 with RFC 6455's accept value; a text message and a 300000-byte binary message in three fragments echo back whole |
| a ping | a pong from the connection; the program never sees it |
| a close with 1000 from the client | the close answered, the connection closed, the program sees `closed` with 1000 |
| a client that stops reading while 64 KiB messages echo | the echo stalls on `H1_AGAIN`, goes on when `writable` comes, every message whole |
| `closeWebSocket` from the program | a close with 1000, the connection closed; nothing comes back `closed` |
| an unmasked client frame | close 1002, the connection closed; the program sees 1002 |
| the client drops the connection | the program sees 1006; every request is handed back |
| a pool of one request; 200 warmed round trips | three WebSockets served one after another; `Arena.used()` flat |
| an upgrade on h2c; a GET with no `Upgrade` | `acceptWebSocket` answers `H1_INVALID`, the program answers 400 |
| a WebSocket quiet past `bodyTimeout` | still open, still echoes |
| a WebSocket quiet past `idleTimeout` | closed; the program sees 1006 and hands it back |

The Autobahn fuzzing client runs against `autobahn.ts` in the `autobahn`
job of `.github/workflows/interop.yml`.

## 9. Security

Both modules read the network, so each lands with its record and index row
in the same PR (`node scripts/security-scope.mjs`).

### 9.1 `docs/security/http2-cleartext.md` (g7-h2c)

- **Scope:** `std/net/http2-cleartext.ts`. Everything after the preface is
  [http2.md](security/http2.md)'s scope and findings, unchanged.
- **No confidentiality, no integrity.** Anyone on the path reads and edits
  the traffic. The intended use is upstream of a TLS-terminating proxy, on
  loopback or a private network. The guide page says so before it shows the
  listen call.
- **Bad preface:** the connection is closed at the first differing byte,
  with no response. That gives a port scanner or a confused HTTP/1.1 client
  nothing back, and it is pinned by a test.
- **A slowloris on the preface** is bounded to 24 bytes and one slot per
  connection, for at most `prefaceTimeout`. No input buffer is borrowed.
- **Slot exhaustion:** `accept` refuses past `slots`, as `Http2TlsServer`
  does.

### 9.2 `docs/security/http-server.md` (g7-facade)

- **Scope:** `std/net/http-server.ts`.
- **Request smuggling across versions:** the façade carries spans and never
  re-parses (§7.2), so a downgrade-style smuggle has no second parser to
  disagree with.
- **`:authority` and `host`:** the façade does no check of its own. Both
  carriers read the head through `HttpFields.readRequest`, which returns
  `HTTP_FIELDS_AUTHORITY_MISMATCH` when the two differ, and turn that into
  a stream error (PROTOCOL_ERROR on h2, H3_MESSAGE_ERROR on h3) before any
  request event. RFC 9113 §8.3.1 and RFC 9114 §4.3.1 require them to
  agree. When they agree, only `:authority` is copied into the view, as its
  `host` field. The record cites the carriers' tests rather than adding a
  façade path that cannot be reached.
- **Cross-version starvation:** the request pool is shared, so one h2
  connection could hold up to `maxStreams` requests. A per-connection cap,
  `max(1, min(maxStreams, requests / 4))` (§3.3), keeps one *connection*
  from taking the pool. It does not bound a peer: one with 4 or more h2 or
  h3 connections can hold every request, bounded only by the listeners'
  `slots`. The façade cannot tell peers apart (behind a NAT or a proxy,
  many clients share an address), so a per-address bound is the
  deployment's, in front of the listeners; the record states this as open.
  An HTTP/1.1 connection holds one request at a time, so h1 slots bound
  h1 the same way. The record pins the per-connection cap with a test.
- **Late answers:** slot generations and stream marks (§3.3). An answer
  never reaches a different connection or stream.
- **Alt-Svc comes only from configuration.** No request field changes it,
  so a client cannot steer other clients to a host.
- **Timeouts:** `bodyTimeout` and `idleTimeout` (§3.4) bound what a silent
  h2 or h2c peer can hold.
- **WebSockets (§2.6):** HTTPSRV-26 to HTTPSRV-29 in
  [http-server.md](security/http-server.md): upgrade only on HTTP/1.1, the
  request handed back on every end, `idleTimeout` and not `bodyTimeout`,
  and the pool WebSockets can hold, bounded by `slots`, recorded open.

[handler.md](security/handler.md), [router.md](security/router.md),
[http3.md](security/http3.md), [quic.md](security/quic.md) and
[tls.md](security/tls.md) keep their scopes. The façade adds no parsing to
them.
