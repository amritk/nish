# Security record: one HTTP server for HTTP/1.1, 2 and 3

The record of WP39's G7 stage: `nish/net/http-server`, one request pool and
one answer API over the HTTP/1.1 carrier (cleartext, and over TLS on a port
of its own), HTTP/2 over TLS, cleartext HTTP/2
(h2c) and HTTP/3
([http-one-handler.md](https://github.com/amritk/nish/blob/main/docs/http-one-handler.md)).
It says what the façade holds per connection and per request, what it
refuses and how, what happens to an answer that outlives its connection or
stream, and the test that pins each property. It is written with the code
rather than after an audit, so that the audit of the HTTP application layer
starts from evidence.

Anchors are function names in `std/net/http-server.ts` at the commit that
makes a graceful stop linger behind the last HTTP/1.1 answer, the last to
change it on the head that merges this record.

**Result.** The façade parses nothing itself. A request's bytes are read by
its carrier: the HTTP/1.1 head and body framing by `nish/net/http1-server`
(`docs/security/http1-codec.md`), an HTTP/2 or HTTP/3 field section by
HPACK or QPACK and `HttpFields.readRequest`, which checks the pseudo-fields
and that `host` names `:authority`. The façade lays what the carrier made
out in a request, never re-reads it as HTTP/1.1, and routes it with the
router (`docs/security/router.md`). So no request reaches a route
differently from how its own carrier framed it, and there is no
cross-version smuggling to try. What the façade adds is the bookkeeping the
handler adds (`docs/security/handler.md`), shared across four carriers:
one pool of `requests` requests, a cap per connection, generations so an
answer never reaches the wrong peer, a body deadline, and the Alt-Svc field.
Every piece is bounded by `HttpServerLimits`, and each listener refuses at
configuration a carrier whose own caps would let in more.

A trailer section on an HTTP/2 answer passes the same outgoing-field check
as a head and is bounded by `maxResponseFields` and the connection's output
(HTTPSRV-13).

A route marked with `streamBody` takes its HTTP/2 body in pieces: the
request is handed over at its head, and the stream's receive window is
credited only as the program consumes, so what one streamed request holds
unconsumed is bounded by one stream window, not by `maxBody`
(HTTPSRV-17). A reset, a lost connection or an early answer hands such a
request back or ends its stream (HTTPSRV-19).

A request on an HTTP/1.1 listener can be upgraded to a WebSocket
(`acceptWebSocket`); its frames are read by the carrier's decoder
(`nish/net/websocket`), and an upgrade on HTTP/2 or HTTP/3 is refused
(HTTPSRV-26). Every way a WebSocket ends hands its request back, a held
message is not overwritten, and a full output stalls an echo rather than
dropping it (HTTPSRV-27); `idleTimeout` ends a quiet one and `bodyTimeout`
does not (HTTPSRV-28).

Four findings were fixed in review: a stream reset while its answer was still
flushing kept its request out of the pool for good (HTTPSRV-12, Medium), a
field a step added could be sent twice beside the one the server adds
(HTTPSRV-16, Medium), an h2c peer that closed its connection part way
through a streamed body left the request with the program, never handed back
(HTTPSRV-18, Medium), and such a request, once handed back, kept its stream
open, so the connection never closed (HTTPSRV-21, Medium).
Two were fixed before HTTP/1.1 over TLS was merged: a connection whose
handshake chose `h2` on the HTTP/1.1 over TLS listener had a request it sent
after its Finished handed to the program (HTTPSRV-22, Medium), and a drain
closed a TLS connection whose sealed response records were still unsent, cutting
its body short (HTTPSRV-23, Medium).
One was fixed later: an HTTP/2 response waiting for a client that opens no
window, or an HTTP/1.1 over TLS one whose client takes nothing, now ends after
`idleTimeout` (HTTPSRV-36, Medium); the same wait on HTTP/3 has no such
deadline and is left open (HTTPSRV-38, Medium).
One was fixed after a review of what a client's own bytes can reach: a
response field the carrier refuses, such as a value holding CR LF that a
program echoes, ended the server, and is now answered 500 (HTTPSRV-40, Medium).
The same reasoning found one more: `trailers` panicked on an HTTP/1.1 or HTTP/3
request, so a client ended the server by its choice of version. It now ends the
response without them (HTTPSRV-42, Medium). A second way into `trailers` was
found after that: on HTTP/2 it panicked when the head had declared a body
length of 0, which an echo does when the client sends no body (HTTPSRV-44,
Medium).
A graceful stop closed an HTTP/1.1 connection behind its last answer while the
client could still be sending, so a reset cut that answer short. It now lingers
as a refusal does (HTTPSRV-46, Medium).
Also left open: the cap that keeps one connection from taking the pool is
per connection, not per peer, so a client with many connections can still
fill it (HTTPSRV-6, Low); a WebSocket holds its request for its whole life,
so many WebSockets can too (HTTPSRV-29, Low).
Three properties are the program's and are accepted: how long it holds a
request it took (HTTPSRV-8), what it does with a decoded parameter
(HTTPSRV-9), and whether its loop runs the steps a route is bound to before
the route body (HTTPSRV-15). So is the nature of h2c, which nothing protects
on the wire (HTTPSRV-11), and the deadline of a streamed body, which
`bodyTimeout` does not keep once the program has the request (HTTPSRV-20).

## Scope

| File | Functions |
| --- | --- |
| `std/net/http-server.ts` | `HttpServerLimits`; `HttpServerRequest` (`methodIs`, `pathIs`, `paramStart`, `paramEnd`, `tryParamStart`, `tryParamEnd`, `paramIs`, `param`, `paramDecimal`, `tryParamBound`, `paramAt`, `query`, `hasQuery`, `queryIndex`, `header`, `valueStart`, `valueEnd`, `headerIs`); `HttpServer` (`streamBody`, `consume`, `listenHttp1`, `listenHttp1Tls`, `listenH2c`, `listenHttp2Tls`, `listenHttp3`, `acceptWebSocket`, `sendFrame`, `received`, `closeWebSocket`, `watch`, `fired`, `wait`, `waitSigned`, `turnWith`, `pace`, `drain`, `connections`, `ready`, `take`, `hungUp`, `before`, `after`, `field`, `start`, `write`, `end`, `send`, `sendFields`, `empty`, `json`, `sendJson`, `problem`, `refuse`, `trailers`, and the private `restListener`, `acceptHttp1`, `acceptHttp1Tls`, `http1Fault`, `http2Fault`, `misused`, `declined`, `mayStart`, `startHead`, `h1Total`, `resize`, `keepPiece`, `h1Record`, `h1Opened`, `h1Holds`, `h1Conn`, `h1ConnOf`, `h1Next`, `h1Flush`, `h1Resting`, `h1Arm`, `driveOf`, `drivePass`, `h1Serve`, `drive`, `starve`, `feedStarved`, `settle`, `roomy`, `begin`, `gather`, `whole`, `resume`, `pushH1`, `finishH1`, `releaseReading`, `h1Close`, `h1Forget`, `h1Sweep`, `h1Ready`, `h1Screen`, `declared`, `growBody`, `sweepCap`, `setAltSvc`, `h3Drained`, `h3Owned`, `spare`, `obtain`, `admit`, `route`, `append`, `enqueue`, `release`, `drop`, `taken`, `own`, `live`, `unlink`, `outFields`, `hasField`, `digits`, `abort`, `carry`, `nudge`, `listUnsent`, `flushUnsent`, `moreComing`, `holdOutput`, `h2Later`, `push`, `writeProblem`, `writeProblemObject`, `allowFor`, `h1Of`, `h2Of`, `h3Of`, `screen`, `fromFields`, `put`, `putField`, `acceptHttp2`, `h2Serve`, `h2Event`, `h2Direct`, `h2Entry`, `h2Find`, `h2Settle`, `h2PushAll`, `moves`, `h2Close`, `h2Forget`, `h3Turn`, `h3Serve`, `h3Event`, `h3Direct`, `h3Entry`, `h3Find`, `h3Clear`, `expireAll`, `late`, `h2Expire`, `h3Expire`, `carryEnd`, `carryTrailers`, `perOf`, `h2Reach`, `h2Widen`, `h2TakeTable`, `rest`, `unlisten`, `acceptH2c`, `clearHttp2`, `h1Sniff`, `h1Decided`, `h1ToH2c`, `h2Opened`, `h2Holds`, `h2Conn`, `h2Date`, `h2Next`, `h2Flush`, `h2FdOf`, `h2cOf`, `streamsBody`, `requeue`, `unqueue`, `h2Piece`, `h2Ended`, `programs`, `ownSocket`, `socketOf`, `holding`, `frame`, `shut`, `heldBytes`, `holdBody`, `h2Stalled`, `h2CutStuck`, `h2CutOff`, `waiting`), and the method `pending`; the opener `openHttpServer` and its check `httpServerLimitsFault`; the helpers `httpServerLimit`, `httpServerAllowAppend`, `sharedSlot`, `httpServerSpanIs`, `httpServerDecimal`, `httpServerFormByte`, `httpServerFormIs`, `httpServerFormDecode`, `underHalf`, `h2ConnAt` |

Out of scope, each with its own record: the carriers
(`std/net/http1-server.ts`, `std/net/http2*.ts`, `std/net/http3*.ts`,
`std/net/http-fields.ts`), TLS, QUIC and its listener, the router, and
`nish/net/handler` and `nish/net/serve`, which this module sits beside and
does not change. What a program does with a request it has taken is the
program's.

## Threat model

The attacker is the client: every byte of every request on every version is
theirs. They may open as many connections as each listener accepts, on any
of the three versions at once, over TLS or cleartext, open as many streams on each as its carrier
allows, send a body slowly or not at all, reset a stream, and leave at any
moment, including while the program holds their request.

A win is a panic, memory or time a request can make the server spend beyond
the limits the program set, one peer receiving an answer meant for another,
a request routed differently from what its own carrier read, a connection on
one version starving those on another, or an Alt-Svc field a request chose.
The program and its `HttpServerLimits` are trusted. Misuse of the answer API
(a status outside 200 to 599, more or less body than the length said, a
second `start`, an answer through another server) is one a peer cannot cause:
the call answers `HANDLER_REFUSED`, sends nothing and leaves the request as it
was, and `whyRefused` names it. A field the carrier refuses is not misuse, since
a program may echo a peer's bytes in its value: it is answered 500 (HTTPSRV-40). Nor is `trailers` on an
HTTP/1.1 or HTTP/3 request, since the client picks the version: the response
ends without them (HTTPSRV-42). Nor is `trailers` on HTTP/2 after a head that
declared a length of 0, since a program may take that length from a peer's body
(HTTPSRV-44).
The WebSocket calls answer misuse with their own code: `sendFrame` and
`closeWebSocket` answer `H1_INVALID` on a request that is not a held
WebSocket, and `sendFrame` on a window outside its buffer (`link/net_http_server_ws`
"so do sendFrame and closeWebSocket on a request not upgraded", "each WebSocket
handed back answers H1_INVALID to closeWebSocket and acceptWebSocket",
"sendFrame answers H1_INVALID to a window past its buffer, sending nothing").

## Findings

Rows HTTPSRV-1 to HTTPSRV-5, HTTPSRV-7, HTTPSRV-10, HTTPSRV-13, HTTPSRV-14,
HTTPSRV-17, HTTPSRV-19, HTTPSRV-24, HTTPSRV-26 to HTTPSRV-28, HTTPSRV-33, HTTPSRV-35, HTTPSRV-37, HTTPSRV-39, HTTPSRV-41 and HTTPSRV-43 are the shapes an
attacker's traffic can take, each checked and found to hold. HTTPSRV-6, HTTPSRV-25,
HTTPSRV-29, HTTPSRV-31, HTTPSRV-34, HTTPSRV-38 and HTTPSRV-45 are open. HTTPSRV-8, HTTPSRV-9,
HTTPSRV-11, HTTPSRV-15 and HTTPSRV-20 are accepted. HTTPSRV-12, HTTPSRV-16,
HTTPSRV-18, HTTPSRV-21, HTTPSRV-22 and HTTPSRV-23 were fixed in review, each with a test
that failed before the fix, and HTTPSRV-40, HTTPSRV-42, HTTPSRV-44 and HTTPSRV-46 later with the same. HTTPSRV-30 is fixed by the entropy-result plan (#2559), HTTPSRV-32 by the std kept-panics sweep (#2595), and HTTPSRV-36 by the
HTTP/2 write deadline, each with a test that fails without the fix.

| Id | Severity | Where | Description | Disposition |
| --- | --- | --- | --- | --- |
| HTTPSRV-1 | High if it failed | `screen`, `fromFields`, `begin`, `route` | A request carried by HTTP/2 or HTTP/3 must not reach a route its own carrier would not, by being re-read as HTTP/1.1 (cross-version smuggling), nor by a `host` that names another authority. | **Holds.** `fromFields` copies the method, the path and each field the carrier decoded into the request's head as ranges; nothing is joined into HTTP/1.1 text and parsed again, so a field value holding CR, LF or a request line stays a value. `:authority` is given as `host` in place of any `host` field, and the carrier has already refused a `host` that names another authority (`HTTP_FIELDS_AUTHORITY_MISMATCH`, a `PROTOCOL_ERROR` reset on HTTP/2 and `H3_MESSAGE_ERROR` on HTTP/3), so the route sees one authority. `link/net_http_fields` pins the check: "a host that names :authority reads", "one that names another is refused". |
| HTTPSRV-2 | High if it failed | `listenHttp1`, `listenHttp1Tls`, `listenH2c`, `listenHttp2Tls`, `listenHttp3`, `screen`, `h2Event`, `h3Event`, `gather` | A head or a body must not grow a request past `maxHead`, `maxFields` or `maxBody` on any version, except a body the program streams on a marked HTTP/2 route, which HTTPSRV-17 bounds instead. | **Holds.** Each listener refuses, at configuration, a carrier whose own caps admit more than the limits: the HTTP/1.1 target and head bytes against `maxHead` and its fields against `maxFields`; HTTP/2's `maxHeaderListSize` (over TLS or h2c, through `http2Fault`) and HTTP/3's `maxFieldSectionSize` against `maxHead`. `config.maxBody` on HTTP/1.1 is set to `limits.maxBody`. On HTTP/2 and HTTP/3, `screen` answers 431 for a head past either cap and 413 for a declared length past `maxBody` before a request is taken from the pool, and `h2Event` and `h3Event` answer 413 and release the request once DATA would pass `maxBody`, whether a length was declared or not. On HTTP/1.1, `h1Screen` answers CONNECT 501 and `OPTIONS *` 204 before a request is taken. A body grows in tiers (`growBody`): up to `T = min(65536, maxBody)` it doubles from 64 bytes, never past `T`; past `T` it is replaced once by an array of exactly `maxBody`; a declared length is allocated at once, so a head alone that declares more than 64 KiB reserves a `maxBody` array for its pool entry before a body byte comes. So the bodies a server holds stay below `requests × (maxBody + 3T)`, the headers-only case included. Each request's `pending` buffer, the answer bytes its carrier had no room for yet, grows to `min(2^30, max(needed, 2 × current))`; a `write` whose remainder would pass 2^30 answers `HANDLER_DROPPED` and keeps nothing. A drain's datagram buffer is `HTTP_SERVER_UDP_SIZE`, 64 KiB. `link/net_http_server` pins the tiers with a `maxBody` of 1048575, not a power of two: "eight chunked bodies of maxBody 1048575 are held in arrays of exactly maxBody", "below 8 × (maxBody + 192 KiB)", which read the held arrays' own lengths, and "eight held bodies of 1000 bytes are each in an array of at most 64 KiB, not maxBody", which reads each array too: `Arena.used` counts only the newest chunk, and an array past 64 KiB takes a chunk of its own, so an arena total would not see a `maxBody` array. `link/net_http_server_lifecycle` pins the same on h2c, "and each holds its body in at most 64 KiB, not maxBody's 1 MiB", which failed with a `growBody` that always allocated `maxBody`; and the head caps: "16400 bytes of fields are answered 431", "a 9000-byte target is answered 414", "a chunked body past the cap is answered 413". `link/net_http_server_matrix` pins the h2c and HTTP/3 screen with a `maxBody` of 1000: "a declared body past maxBody 1000 is answered 413", "an undeclared one is answered 413 when it passes it", "100 fields past the pseudo-headers are answered 431", on each. |
| HTTPSRV-3 | High if it failed | `live`, `own`, `h1Close`, `h2Close`, `h3Clear`, `drop` | An answer for a request whose connection closed or whose stream was reset must not reach whoever holds the slot or stream now, and an answer through another server must not reach that server's peers. | **Holds.** Each slot of each carrier carries a generation, bumped when its connection closes, and a request remembers the one it was read under; a reset stream marks its request `hung`. `live` checks both, and an answer for a stale one answers `HANDLER_DROPPED`, sends nothing and hands the request back; a reset hands back a request in any state the program no longer holds (HTTPSRV-12). `hungUp` reads true for each of those, and on HTTP/1.1 and HTTP/2 also once the peer's byte stream ends, a half-close included, whose answer may still be delivered. `link/net_http_server_lifecycle` pins it under a pool of one, for an h2c RST_STREAM, an h2c socket closed, an HTTP/3 RESET_STREAM with STOP_SENDING and an HTTP/3 CONNECTION_CLOSE: "the held request reads hungUp", "and send answers HANDLER_DROPPED" (for the closed socket, "and send ends it, SENT or DROPPED", since whether the kernel still takes the write is timing), "then the next request is served on the returned entry" ("h2c socket closed: the held request reads hungUp" failed before `hungUp` read the HTTP/2 byte stream's end). `own` checks that a request belongs to this server's pool before any answer reads its slot, and the call answers `HANDLER_REFUSED` if not, with nothing sent (`link/net_http_server_foreign`), so a program with two servers cannot send one server's request out over the other's connection with a matching slot and generation. |
| HTTPSRV-4 | Medium if it failed | `listenHttp2Tls`, `listenHttp3`, `obtain`, `h2Entry`, `h3Entry` | One connection must not take every request in the pool, so that HTTP/1.1, HTTP/2 and HTTP/3 clients share it. | **Holds** per connection. An HTTP/2 or HTTP/3 connection holds at most `max(1, min(maxStreams, requests / 4))` requests (`maxStreamsBidi` on HTTP/3); a stream past that, or past a full pool, is refused with `REFUSED_STREAM` or `H3_REQUEST_REJECTED`, which a client may retry. An HTTP/1.1 connection holds one request, and with the pool full it stops being read until one is free (`starve`, `feedStarved`). See HTTPSRV-6 for many connections. `link/net_http_server_caps` pins it with clients that hold streams open on `/slow`: at `requests` 8, "requests 8, h2c: two streams held on one connection, the third refused", "four connections hold two each: the pool of eight is full" and "a fifth connection's stream is refused" on h2c, and "a fifth connection's stream is H3_REQUEST_REJECTED" on HTTP/3; at `requests` 1, 2 and 3, "a connection's second stream is refused" and "the next connection's stream is refused" (h2c) or "is H3_REQUEST_REJECTED" (HTTP/3). For HTTP/1.1, `link/net_http_server` pins the full pool at `requests` 1: "under requests 1 a held request takes the only pool entry", "a second connection's request waits unread while the pool is empty". |
| HTTPSRV-5 | Medium if it failed | `wait`, `expireAll`, `late`, `h2Expire`, `h3Expire`, `h1Sweep`, `listenH2c`, `listenHttp1Tls` | A slow or silent peer must not hold a request past a deadline on any version, while the server reads its body; a streamed request is the program's from its head (HTTPSRV-20). | **Holds.** `bodyTimeout` runs from the turn a head was read (`since`); `expireAll` ends a request still reading past it: the HTTP/1.1 connection closes, the HTTP/2 or HTTP/3 stream is reset, and the request goes back to the pool. An HTTP/2 response whose client takes none of it for `idleTimeout` has its stream reset too, and an HTTP/1.1 response over TLS whose client takes none of it for its listener's `Http1Config.idleTimeout` has its connection closed (HTTPSRV-36). An HTTP/2 connection with no open stream closes after `idleTimeout`, which also bounds a handshake that never finishes; an h2c connection that has not sent its preface is closed by its carrier after `prefaceTimeout`, and `idleTimeout` runs from its preface. HTTP/1.1 and HTTP/3 keep their carriers' own idle timeouts (HTTP/3's is QUIC's `maxIdleTimeout`); over TLS, HTTP/1.1's idle and head timeouts run through `Http1TlsServer.expire`, which `wait` calls beside the cleartext carrier's `expire` before the one `h1Sweep`, and the idle timeout also bounds a handshake that never finishes. `link/net_http_server_carriers` pins both h2c deadlines: "an h2c connection that never sends its preface is closed by prefaceTimeout", "one silent after its preface is closed by idleTimeout". `link/net_http_server_timeouts` pins `bodyTimeout` on h2c ("a body that never comes has its stream reset CANCEL") and HTTP/3 ("its stream is reset H3_REQUEST_CANCELLED and its sending stopped"), and `idleTimeout` over TLS ("a connection with no stream is closed"). `link/net_http_server_h1_tls` pins HTTP/1.1 over TLS: "idleTimeout 100: a handshake, then silence", "is closed by the server"; "a head that stops part way is closed by the server", "and not handed to the program" (`headTimeout`); "a body that stops after 2 of 10 bytes is closed by the server", "never handed to the program" (`bodyTimeout`). As HANDLER-5 records, the deadline is checked only when `wait` returns. |
| HTTPSRV-6 | Low | `listenHttp2Tls`, `listenHttp3`, `acceptHttp1`, `acceptHttp1Tls`, `acceptHttp2` | The per-connection cap (HTTPSRV-4) bounds a connection, not a peer: a client that opens four HTTP/2 or HTTP/3 connections, or `requests` HTTP/1.1 connections, and sends heads with no body can hold the whole pool until `bodyTimeout` ends them, and every other client's stream is refused meanwhile. | **Open.** A per-address bound needs the peer's address, which the façade does not see, and is a deployment's policy: a proxy, a firewall's connection limit, or the carriers' `slots`. The pool's fill is bounded in time by `bodyTimeout` while a request is read (HTTPSRV-5) and, on HTTP/2, by `idleTimeout` while its response waits for the client, which each byte the client takes restarts (HTTPSRV-36). Neither bounds a request on a streaming route, which holds its entry for as long as the program waits (HTTPSRV-20), nor a response waiting on HTTP/3 (HTTPSRV-38), and a refused HTTP/2 or HTTP/3 stream is retryable. |
| HTTPSRV-7 | Low if it failed | `outFields`, `listenHttp3` | The Alt-Svc field must come only from configuration, never from a request, and must not be sent in cleartext HTTP/2, where an on-path attacker could not be told apart from the server that advertised it. | **Holds.** `listenHttp3` builds it once from the UDP socket's own port, or `altSvcPort`, and `altSvcMaxAge`; `outFields` adds that buffer to each HTTP/1.1 answer and each HTTP/2 over TLS answer whose own fields name no `alt-svc`, and to no h2c answer (`r.secure` false). No byte of a request reaches it. `link/net_http_server_carriers` pins "every stream ended, and no alt-svc on any" over h2c, and with `altSvcMaxAge` 0 "HTTP/2 over TLS says alt-svc: clear", "h2c says nothing of alt-svc". |
| HTTPSRV-8 | Low | `take` | A request the program has taken and not answered stays allocated after its connection closes. | **Accepted**, as HANDLER-7: how long the program holds a request is its policy. Answering, even with a dropped result, returns it, and the pool never grows past `requests`. |
| HTTPSRV-9 | Low | `param`, `query` | A decoded parameter or query value may hold `/`, `..`, NUL or any byte. | **Accepted**, as HANDLER-8 and ROUTE-8: refusing those is the caller's job, and the guide page says so. |
| HTTPSRV-10 | High if it failed | `sharedSlot`, `h2Reach`, `h2Widen`, `h2Holds`, `h2Conn`, `h2Event`, `live` | HTTP/2 over TLS and h2c share one table of slots, generations and stream entries; an answer or a request must not cross from a connection of one into a slot of the other, and widening the stream tables for the second listener must not move a request already taken. | **Holds.** `sharedSlot` gives slot `s` of the TLS carrier the table entry `2s` and slot `s` of the h2c one `2s + 1`, and `h2IsClear` and `h2Local` read the carrier and its slot back from that number alone, so a slot index means one connection of one carrier however far `h2Reach` has grown the arrays (`link/net_http_server_carriers` serves both side by side). Every stream table has the larger of the two listeners' caps as its width; when the second listener is wider, `h2Widen` lays every table made out again at the new width and remaps the entry of each HTTP/2 request already in the pool, so `live`'s slot and generation check (HTTPSRV-3) still names the same connection. A slot holds a table only while a connection is open on it (HTTPSRV-33). `r.secure` is set from the owning carrier, false on h2c. |
| HTTPSRV-11 | Medium | `listenH2c` | An h2c connection is neither encrypted nor authenticated: anyone on the path reads and rewrites every request and answer. | **Accepted.** That is what h2c is; the guide page says to serve it only behind a proxy that ends TLS, or on a trusted network. The façade adds nothing on top that would claim otherwise: `r.secure` is false and no Alt-Svc is sent (HTTPSRV-7). |
| HTTPSRV-12 | Medium | `h2Close`, `h3Clear`, `release`, `drop` | A stream reset while its answer was still flushing left its request outside the pool for good, so a client that reset enough streams emptied the pool and every later stream was refused. | **Fixed.** A reset now hands back a request in any state the program no longer holds (commit `2fa11bf`). `link/net_http_server_carriers` pins it with a pool of one: "the reset handed the request back: the next stream is answered, not refused", which failed before the fix. |
| HTTPSRV-13 | Medium if it failed | `trailers`, `push`, `carryTrailers` | A trailer section the program ends an HTTP/2 answer with must not split the answer or smuggle a field the head could not carry, must not grow past `maxResponseFields` or the connection's output, and must not be sent on a carrier that has no trailers in the façade (HTTP/1.1, HTTP/3). | **Holds.** `trailers` runs the same `httpFieldsCheckOutgoing` as a head, so a name that is not a lowercase token (a pseudo-field included), a connection-specific field, or a value with CR, LF or NUL is not written: the stream is reset, since its head is out, and the call answers `HANDLER_REFUSED` (HTTPSRV-40). More fields than `maxResponseFields` answer `HANDLER_DROPPED` and reset the stream if it is still open, on a HEAD, 204 or 304 answer too, since the count is checked before a quiet answer's trailers are set aside; a section larger than the connection's output buffer answers `HANDLER_SENT`, is `H2_INVALID` from `Http2Connection.writeTrailers` when it comes to be sent, and `carryTrailers` resets the stream. On HTTP/1.1 and HTTP/3 nothing of the section is written: the response ends without it (HTTPSRV-42), as it does on HTTP/2 after a head that declared a length of 0 (HTTPSRV-44). `trailers` keeps the caller's `names` and `values` arrays and `carryTrailers` reads them when it sends, which can be after the call returns; a program that reuses one pair across requests sends what they hold then. The section goes only after the body's last byte, as one HEADERS frame with END_STREAM, and a HEAD, 204 or 304 answer, whose head ended the stream, sends none. A call after `end`, or after an earlier `trailers`, finds the answer no longer streaming and answers `HANDLER_REFUSED`; `net_http_server_trailers_after_end` pins the first. |
| HTTPSRV-14 | Medium if it failed | `before`, `after`, `field`, `admit`, `start`, `outFields` | A step (WP43 stage 5) must run only for the route `Router.use` bound it to, on every version; a step that answers a request must stop the route body and every later step; and a field a step adds must not reach another request's answer, split the head, set a field the carrier reserves, or grow an answer without bound. | **Holds.** `before` and `after` run the same algorithm as the handler's (HANDLER-14), with an `own` check in front, over the request the façade laid out, so a request on HTTP/1.1, h2c or HTTP/3 runs the same steps in the same order. `admit` clears `stepped` and `added` for every request it lays out, whichever carrier read it. `field` keeps at most `HANDLER_MAX_ADDED` (16) fields and answers `false` to a seventeenth, which is not added (`tests/link/net_http_server_steps_full`). `outFields` puts the added fields beside the answer's own, counts them against `maxResponseFields` (an answer over it is dropped as one the program gave too many fields is: the HTTP/1.1 connection ends, the HTTP/2 or HTTP/3 stream is reset), and hands them to the carrier's `respond`, so they meet the checks the program's own fields meet: a reserved name or a value holding CR LF is refused before a byte of the head is written, and the client is answered 500 (HTTPSRV-40; `tests/link/net_http_server_refused` drives a step's CR LF value on HTTP/1.1, h2c and HTTP/3). The count against `maxResponseFields` and the refusal of a step's reserved name hold by reading `outFields` and the carriers' `respond`, and no test drives either. The answers a carrier or the façade sends itself, to a malformed or oversized request, a timeout or a full pool, never reach `take`, so they run no step. |
| HTTPSRV-15 | Low | `before`, `after` | A step runs only when the program's loop calls `before` and acts on what it answers, so a loop that skips it runs the route body unguarded. | **Accepted**, as HANDLER-15: steps are pulled and the loop is the program's. `before` and `after` here run the same algorithm as the handler's pair, with an `own` check in front; their cost was not measured (HANDLER-15 states the handler's), and a loop that calls neither pays nothing per request for them. The guide page (`docs/guide/using-nish/http-server.md`, "Steps before and after a route") shows the one to copy. |
| HTTPSRV-16 | Medium | `outFields` | A field a step adds must not be sent twice: the server adds `content-length` on HTTP/2 and HTTP/3, and `alt-svc` on HTTP/1.1 and HTTP/2 over TLS, only when the answer carries none. Before the fix `outFields` looked only at the program's own fields, so a step that added either one sent the answer with two of it (two `content-length`s on an HTTP/2 or HTTP/3 stream, which a client must treat as malformed and an intermediary may read two ways). | **Fixed.** `outFields` now looks for the name among the step's added fields too, and adds its own only when neither gave one. `link/net_http_server_steps` pins it on the route `/sized`, whose step adds both: "HTTP/1.1 /sized: one alt-svc, the server adds none beside the step's", "h2c /sized: one content-length, the server adds none beside the step's" and "HTTP/3 /sized: one content-length, the server adds none beside the step's", the three of which failed before the fix. |
| HTTPSRV-17 | High if it failed | `streamBody`, `h2Event`, `h2Piece`, `consume`, `h2Settle`; `Http2Connection.hold`, `consumeBody`, `settleCredit` | A streamed body is read past `maxBody`, so what the server holds of it must be bounded some other way, and a route's mark must not lift `maxBody` where nothing else bounds the body. | **Holds.** A request is streamed only on HTTP/2, only when its route is marked and its head did not end the stream; `h2Event` then calls `Http2Connection.hold`, after which the stream's DATA credits the connection's window on arrival but the stream's own only through `consumeBody`, which `consume` calls with the bytes the program hands back and which credits no more than the stream was sent (`owed`); a WINDOW_UPDATE with no room in the output stays owed, and `h2Settle` sends it through `Http2Connection.settleCredit` once a flush makes room. `link/net_http2_stream` pins the credit at the carrier: "credits the 600 sent, no more", "a consume with no room for its WINDOW_UPDATE: H2_AGAIN", "once drained, settleCredit sends what was owed", the last of which failed with the owed flag never set. A peer that sends past the window it was given gets RST_STREAM FLOW_CONTROL_ERROR from the carrier, so the bytes a streamed request holds unconsumed never pass the stream window: `max(initialWindowSize, 65535)` of the listener's `Http2Config` until the peer acknowledges its SETTINGS, exactly `initialWindowSize` after, which the program sets. The array is the pool entry's own: `admit` reserves nothing for a declared length on a request that streams, and `h2Piece`, when a piece does not fit, grows it by doubling from 64 bytes but never past the window. So a streamed request adds nothing to HTTPSRV-2's bound but an array of at most one window: per pool entry, the larger of the two. The total a streamed body may reach is not bounded: the program reads it as it comes. A declared length past `maxBody` is still 413 on an unmarked route, as is DATA past it; with any route marked, such a request takes a pool entry before its route is known, so with the pool full it is refused REFUSED_STREAM, which a client may retry, rather than answered 413; HTTP/1.1 and HTTP/3 ignore the mark and keep the whole body under `maxBody`. `link/net_http_server_stream` pins it on HTTP/2 over TLS and on h2c with a `maxBody` of 1000 and a body of 300000 bytes: "never more than one stream window held", "the body array never longer than the window", "one byte past the window resets the stream FLOW_CONTROL_ERROR", "no WINDOW_UPDATE for a stream nothing consumed", "a declared length past maxBody is still 413", and "HTTP/1.1: a body past maxBody is 413 on a marked route". |
| HTTPSRV-18 | Medium | `h2Serve`, `h2Ended` | An h2c peer that closed its connection part way through a streamed body left the request with the program, waiting for a piece that would never come: the connection lingers while its streams are open, so no generation moved and nothing handed the request back, and its pool entry stayed taken for as long as the program waited. | **Fixed.** When an HTTP/2 connection's input has ended, `h2Ended` marks each streamed request on it whose body has not ended hung up and hands it back to the program once (commit `1de1312`). `link/net_http_server_stream` pins it: "h2c: a body whose connection closed comes back hung up", which failed before the fix, "the lost request's answer is dropped"; the same two pass over TLS. |
| HTTPSRV-19 | High if it failed | `h2Piece`, `requeue`, `unqueue`, `release`, `ready` | A streamed request whose stream is reset or whose connection is lost must reach the program again as hung up, and its answer must go nowhere (HTTPSRV-3); one answered before its body ended must not keep the peer sending into nothing; and a request queued twice must not be taken twice or outlive its release in the queue. | **Holds.** `h2Piece` marks a reset, drops the request (HTTPSRV-3) and queues it again through `requeue`, which queues a request the program holds at most once until `take` hands it over; `release` takes a second place out of the queue (`unqueue`), so a request answered while queued again is not taken after it is free. A request reset before the program first took it is released by `ready` unseen, as a whole-body one is. A request queued again and answered since (`end`, `trailers`) is flushing on its own, and `ready` skips its queue place rather than hand it to `take` a second time; review found it handed back, and "a request answered since it was queued again stays out of take" failed before the fix. An answer before the body ends is followed by RST_STREAM NO_ERROR (RFC 9113 §8.1); with no room in the output for that frame the stream stays held, so the peer stops at the window. DATA for a streamed request already answered and still flushing is credited back at once. The second queue place (`unqueue`) and that credit are by construction; no test reaches them. `link/net_http_server_stream` pins the rest on both carriers: "a cancelled body comes back hung up", "the cancelled request's answer is dropped", "the unconsumed request comes back hung up", "the unconsumed request's answer is dropped", "the answer goes out with the body unfinished", "then RST_STREAM NO_ERROR for the rest". That the entry goes back to the pool, taking the body buffer it held with it for the next request to reuse (the buffer's reuse is read from the code), is pinned by `link/net_http_server_stream_freed`, on a server of one entry and on both carriers: "h2c: the one entry is free again: a new stream on the connection is answered" after RST_STREAM mid-body, and "h2c: the one entry is free again: a request on the new connection is answered" after the connection is lost mid-body; both fail when `release` keeps the entry out of the pool, or when the dropped answer does not call `release`. |
| HTTPSRV-20 | Low | `late`, `take` | `bodyTimeout` runs only while the server reads a body; a streamed request is the program's from its head, so a peer that sends its head and then nothing holds a pool entry, and up to one stream window, for as long as the program waits. | **Accepted**, as HTTPSRV-8: how long the program waits for a piece is its decision. The guide page says to keep a deadline of its own for each streamed request and to answer one that misses it (a 408, say), after which the server resets the rest of its stream with NO_ERROR, as for any early answer (HTTPSRV-19). The held entry's release once answered is pinned under HTTPSRV-19; the wait itself is the program's, and no check holds a head-only stream to show the stream window bounds what it holds: untested, read from the flow control. |
| HTTPSRV-21 | Medium | `h2Ended`, `release`, `live` | A streamed request whose connection's input ended was handed back hung up, but its stream stayed open: `release` resets only a live request's stream, so the connection, which closes when no stream is open, lingered for good, and its socket's hang-up woke every turn of the loop without end. | **Fixed.** `h2Ended` resets the stream CANCEL when it hands the request back (commit `325de11`). `link/net_http_server_stream` pins it: "h2c: and the connection it was on closes", which failed before the fix, and the same over TLS. |
| HTTPSRV-22 | Medium | `h1Next`, `listenHttp1Tls` | The HTTP/1.1 over TLS listener must serve only a connection whose handshake chose `http/1.1` or no protocol. `Http1TlsServer` shuts a slot with another ALPN down, and its own refusal reads the TLS state, which that shutdown moves past open; so a client that offered only `h2` to a listener offering `http/1.1` and `h2`, and sent a GET right after its Finished, had that GET read and handed to the program as an HTTP/1.1 request. | **Fixed.** `h1Next` reads the slot's chosen protocol and answers `H1_ERROR`, which closes the slot, unless it is `""` or `http/1.1`, before it asks the carrier for an event, in the change that adds the listener. `link/net_http_server_h1_tls` pins it: "then the server closes" and "no request taken" both failed in a run of the test with that check removed, and "with close_notify, and no HTTP byte" passed in it, so it does not pin the fix alone; and, against a listener offering `http/1.1` alone, "but a fatal no_application_protocol alert", "and the connection closed, no request taken". |
| HTTPSRV-23 | Medium | `settle`, `drain`, `h1Sealing` | A drain must not cut a response short: an HTTP/1.1 connection over TLS whose answer is written must stay open until every sealed record of it is sent. The drain closed a TLS slot once `Http1Connection.wantsWrite` was false, but the connection's bytes are sealed into records the TLS carrier holds and sends later, and `TlsTcpServer.close` makes one send attempt; so a large response, or a client reading slowly, during a drain lost the rest of its body and its close_notify. | **Fixed.** A draining TLS slot with no request held is closed only once its flush answers no `H1_WANT_WRITE` and its connection is not ending (`h1Sealing`); one that is ending runs through its carrier's shutdown to `H1_DONE`, whose close_notify is sent before the slot closes, so its close waits for the client to hang up, bounded by `idleTimeout`. `link/net_http_server_h1_tls` pins it with an 8 MiB body, drained while the client has read none of it: "every body byte arrived" and "then close_notify" both failed before the fix, in a run of the test with `std/net/http-server.ts` stashed; "and closes the slot once the client hangs up" pins the close. |
| HTTPSRV-24 | Medium if it failed | `listenHttp1`, `h1Opened`, `h1Sniff`, `h1Decided`, `h1ToH2c`, `expireAll`, `drain` | A `listenHttp1` opted in with `h2c` reads a new connection's first bytes, up to 24, before either carrier sees them. The read must lose no byte of an HTTP/1.1 request, send nothing before it decides, hand only a whole preface to h2c, answer a `PRI` request as HTTP/1.1, not hold a partial preface past a deadline, and leave an h2c peer the carrier cannot take closed rather than held. | **Holds.** `h1Sniff` reads into the slot's own 24-byte `head` and compares each byte with the preface as it arrives. At the first that differs, or at the peer's end, `h1Decided` feeds every byte read to the slot's `Http1Connection`, which parses them as if it had read them itself. All 24 matching, `h1ToH2c` takes the socket back with `Http1Server.release` and gives it to `Http2CleartextServer.adopt` with the 24 bytes; a full h2c pool closes it. Nothing is written before either. `expireAll` closes a slot that has read part of a preface and nothing more `prefaceTimeout` after it opened, so a silent peer holds one HTTP/1.1 slot and its 24 bytes until then; `drain` closes a slot still deciding, which holds no request, as it closes an idle one. `h1Opened` sniffs only on the cleartext carrier of a listener whose `h1Sniffs` is set, which only the `h2c` argument does, and makes the slot's 24-byte `head` the first time it sniffs. The checks, each failing without its guard: `link/net_http_server_h2c_preface` (a preface split after 10 bytes: "after ten bytes: 0 bytes back, ended false", then "version 2" and "first frame type 4"); `link/net_http_server_h2c_preface_partial` (23 matching bytes one write a byte, then "X": "after 23 bytes: 0 bytes back" where a default port has already sent 118, then "HTTP/1.1 505 HTTP Version Not Supported, taken false"; fails when the sniff decides early, so sends nothing before 24 bytes and hands 23 to HTTP/1.1, not h2c); `link/net_http_server_h2c_preface_h1` ("version 1", "HTTP/1.1 200 OK": fails if a byte read ahead is lost); `link/net_http_server_h2c_preface_pri` (`PRI * HTTP/1.1` is handed to the program as an HTTP/1.1 request and answered, "version 1, PRI true" and "HTTP/1.1 200 OK", on an opted-in port as on a default one); `link/net_http_server_h2c_preface_ended` (12 bytes of the preface, then the peer's end: "0 bytes back, ended true, taken false" on both ports; fails when the end is not handed to HTTP/1.1); `link/net_http_server_h2c_preface_silent` ("ended true" after `prefaceTimeout` 200 with `idleTimeout` 60 s, which fails without the `expireAll` clause); `link/net_http_server_h2c_preface_drain` ("after drain: 0 bytes back, ended true"; fails when `drain` skips a deciding slot); `link/net_http_server_h2c_preface_full` (on a one-slot listener the second h2c peer gets "0 bytes back, ended true" while the first is served "version 2"; fails when `adopt` keeps the socket of a full pool). A failed read while deciding is HTTPSRV-25. `link/net_http_server_h2c_default_refused` shows a preface on a default port answered "HTTP/1.1 505 HTTP Version Not Supported" and never handed to the program, "taken: false", as before. |
| HTTPSRV-25 | Low | `h1Sniff` | A read that fails while a slot decides (`netRead` answering an error other than "nothing waiting") must hand the slot to HTTP/1.1, which reads the socket again and closes it, as a default port does. | **Open, untested.** `h1Sniff` takes the same `n <= 0` branch for a failure as for the peer's end, which `link/net_http_server_h2c_preface_ended` checks; no check provokes a failed read on a loopback socket, so the failure path is read from the code only. |
| HTTPSRV-26 | High if it failed | `acceptWebSocket`, `frame`, `drivePass` | A WebSocket must be served only on an HTTP/1.1 connection whose request is a valid opening handshake, and its frames must be read by `nish/net/websocket`'s decoder and nothing else: an upgrade on HTTP/2 or HTTP/3 (RFC 8441's extended CONNECT) is out of scope and must be refused, a request without the handshake's fields must not become a socket, and a client frame that breaks the protocol must end the connection with the decoder's code. | **Holds.** `acceptWebSocket` answers `H1_INVALID` for a request whose `kind` is not HTTP/1.1, before it looks for a connection, and for any request on a draining server, whose connection must still close after its answer (the carrier's accept clears that mark), and otherwise hands the handshake's check to `Http1Connection.acceptWebSocket`, which answers `H1_INVALID` for a request that is not one; the program answers each with a status, and the request stays an HTTP request. A frame the decoder refuses is an `H1_ERROR` from the carrier, which has sent its close; `drivePass` marks the program's WebSocket closed with the carrier's `status`. The checks, each run with its guard removed in a mutation of `std/net/http-server.ts`: `link/net_http_server_ws` "acceptWebSocket answers H1_INVALID on HTTP/2" (fails without the `kind` check, when `acceptWebSocket` answers `H1_CLOSED`), "and the program answers it 400"; "a GET with no Upgrade: acceptWebSocket answers H1_INVALID", "no request was upgraded"; "a handshake with no Sec-WebSocket-Key: acceptWebSocket answers H1_INVALID", "a handshake for version 8: acceptWebSocket answers H1_INVALID", "neither became a WebSocket"; "during a drain: acceptWebSocket answers H1_INVALID", "then the server closes the connection" and "no request was upgraded during the drain" (each fails without the `draining` check, when the handshake is answered 101 and stays open); "an unmasked client frame is closed with 1002", and "the program saw it closed with 1002" (fails when `drivePass` marks it with another code). Every case of the Autobahn fuzzing client is run against `tests/link/net_http_server_ws/autobahn.ts` by the `autobahn` job of `.github/workflows/interop.yml`, which fails unless each is OK or INFORMATIONAL. Over `listenHttp1Tls`, "TLS: the handshake is answered 101 with RFC 6455's accept value" and "TLS: a text message is echoed as text" show the same path inside TLS records. |
| HTTPSRV-27 | High if it failed | `frame`, `shut`, `holding`, `h1Forget`, `sendFrame`, `received`, `closeWebSocket` | A WebSocket holds a pool request for its life, so every way it ends must hand that request back and tell the program once; a message the program holds must not be overwritten by the next frame; and an echo stopped by a full output must resume, not drop the rest. | **Holds.** A close from the peer, a protocol error and the connection's end (`h1Forget`, 1006) each go through `shut`, which marks `closed` once and queues the request; the program's `closeWebSocket` moves it to flushing, and the slot's close drops it into the pool. `holding` stops the slot's reads while a message is held and the output is not stalled, so nothing is read past it until `received`. `sendFrame` answers `H1_AGAIN` with nothing sent when the output is full, and the carrier's `H1_WRITE` sets `writable` and queues the request again. The checks, each failing in a mutation without its guard: "the program saw it closed with 1006" and "every WebSocket was handed back" (without `h1Forget`'s `shut`); "a client that stops reading stalls the echo on H1_AGAIN", "the echo went on when the connection was writable again" and "every message sent while it stalled came back whole" (without `holding`'s check; the last two also without `frame`'s `H1_WRITE` branch); "a pool of one serves three WebSockets one after another"; "the program's own close does not come back as closed"; and "200 warmed round trips are echoed", "and leave the arena where it was (0 bytes kept)", which reads `Arena.used()` around every server call of the round trips. Over `listenHttp1Tls`: "TLS: a close from the client is answered with 1000", "TLS: and the server holds no connection" and "TLS: the program saw it closed with the client's 1000". |
| HTTPSRV-28 | Medium if it failed | `late`, `h1Sweep`, `h1Forget` | A WebSocket may be quiet for longer than a body may take, so `bodyTimeout` must not cut it off, but a quiet connection must still end at the listener's `idleTimeout`. | **Holds.** `late` reads only a request still reading its body (`HTTP_SERVER_READING`), and a WebSocket is in `HTTP_SERVER_SOCKET`; the HTTP/1.1 carrier's `expire` closes a slot idle past `idleTimeout` whether it carries HTTP or a WebSocket, and `h1Sweep` hands the WebSocket back closed with 1006. `link/net_http_server_ws`: "bodyTimeout 1: a WebSocket quiet for 1.5 s is still open" and "and still echoes" fail when `late` also reads a WebSocket; "idleTimeout 300: a quiet WebSocket's connection is closed", "and the program saw it closed with 1006" and "and handed it back" (the last two fail without `h1Forget`'s `shut`). |
| HTTPSRV-29 | Low | `acceptWebSocket`, `obtain` | A WebSocket keeps its pool request until it closes, so a client with many WebSocket connections can hold the pool for as long as it keeps each one active inside `idleTimeout`, and HTTP/2 and HTTP/3 clients find it full. | **Open.** The bound is the HTTP/1.1 listeners' `slots`, each connection holding one request; as HTTPSRV-6, a cap per peer belongs in front of the server. `link/net_http_server_ws` "while a WebSocket holds the pool of one, a second handshake waits unanswered" and "and is upgraded once the first one closes" show that a WebSocket holds its request until it closes, and a second one opens only after; "a pool of one serves three WebSockets one after another" shows the request is reused once it is handed back. |
| HTTPSRV-30 | Low | `acceptHttp1Tls`, `acceptHttp2`, `drawHandshake`, `refuseWaiting` | A TLS connection's handshake random and key share were drawn with `crypto.getRandomValues`, which exits the process when the operating system gives no randomness: one failed draw stopped every connection the server was serving. | **Fixed** by the entropy-result plan (#2559): `drawHandshake` handles the `Err` `crypto.getRandomValues` now answers, and on a failed draw the accept closes each waiting connection having sent it no byte; the listener stays and the next connection draws again. The `tests/run.js` check "net_http_server_h1_tls: with getrandom refused, HttpServer's HTTP/1.1 over TLS and HTTP/2 over TLS accepts close each waiting connection having sent no byte, and the listener takes the next connection and draws again, exit 0" runs `tests/link/net_http_server_h1_tls/starved.ts` under a helper that makes `getrandom` answer EPERM; a draw that unwraps the `Result` with `.expect` exits 1 there and fails it. |
| HTTPSRV-31 | Low | `drawHandshake` | Two branches of HTTPSRV-30's route have no check. A draw that fails after the client random was drawn and before the key share was must still refuse the connection; and the key share a failed draw leaves behind is zeroed (`secureZero(this.keyBuf)`) so no part of it waits in the server's buffer for the next connection, which draws it afresh in any case. | **Open, untested.** Both are read in the source only. The starved helper refuses every 32-byte draw, so the client random's draw already fails and the partial-draw branch never runs; and no check reads `keyBuf` after a refused draw, so taking the `secureZero` out fails nothing. |
| HTTPSRV-32 | Low | `openHttpServer`, `httpServerLimitsFault` | A server the program cannot make because the kernel refuses its poll set, as it does a process out of descriptors, must reach the program as a value it can answer, not stop the process; and a limit out of range must be answerable the same way. Before, the only way to make a server was its constructor, which panicked on both. | **Fixed.** `openHttpServer` answers a limit out of range (the first `httpServerLimitsFault` finds) and a failed `pollCreate` as an `Err`, and hands the poll set it made to the constructor. `net_http_server_open: openHttpServer answers a limit out of range and a failed pollCreate as an Err, as openPgCarrier does a failed pollCreate, and opens once a descriptor is back` (under `ulimit -n 64`) fails when either check is taken out. A server made by the constructor with either fault takes no listener and answers each wait `HANDLER_REFUSED`, with `whyRefused` naming it (`net_http_server_bad_limit`). |
| HTTPSRV-33 | Medium if it failed | `h2Reach`, `h2Opened`, `h2TakeTable`, `h2Forget`, `h1Opened` | An HTTP/2 slot must cost no stream table until a connection opens on it, so that a `listenHttp1` opted in with `h2c`, whose h2c carrier has as many slots as the HTTP/1.1 one, holds no HTTP/2 stream table for an HTTP/1.1 connection (a slot that has sniffed keeps its 24-byte preface buffer, and a slot no connection reached costs nothing in the façade: HTTPSRV-39), and a table a connection held must come back when it closes, so that peers that come and go do not grow the server. | **Holds.** `h2Reach` gives each new slot no table (`h2Table` -1). `h2Opened`, which runs when an HTTP/2 listener accepts a connection (`acceptHttp2`, `acceptH2c`) or an HTTP/1.1 slot opted in with `h2c` has read the whole preface (`h1ToH2c`), takes one from `h2TakeTable`: the last one given back, or `perConnection2` new entries at the end. `h2Forget`, after it has let go of every request the table named, pushes the table on the free list and sets the slot's to -1. `link/net_http_server_h2c_lazy_cost` pins the first: `listenHttp1` at 65536 slots with and without `h2c`, "h2c by preface within 4096 KiB of none at 65536 slots" (resident set, Linux), which failed when every slot was given its table when the listener was configured (7268 KiB against 63216 KiB) and when `listenHttp1` gave every slot its 24-byte preface buffer up front (6896 KiB against 12096 KiB): `h1Opened` makes a slot's buffer the first time it sniffs. `link/net_http_server_h2c_lazy_reuse` pins the second: 4000 h2c peers one after another, each served and closed, "resident set within 2048 KiB over 4000 peers", which failed with the free-list push removed (4160 KiB). `link/net_http_server_h2c_lazy_mixed` serves HTTP/1.1 and h2c peers side by side on one port, and `link/net_http_server_h2c_lazy_refused` serves a peer on a slot a closed connection gave back, while one that came past the h2c slots is closed with nothing sent (HTTPSRV-24). |
| HTTPSRV-34 | Low | `h2TakeTable`, `h2Opened`, `acceptHttp2`, `acceptH2c`, `h1ToH2c` | A connection for which no stream table can be made must be closed, not served with another slot's table. | **Open, untested.** `h2TakeTable` answers -1, making nothing, when the table entries would pass 2^31 - 1, and `h2Opened` then answers false, so its caller (`acceptHttp2`, `acceptH2c` or `h1ToH2c`) closes the connection. No listener's slots and caps reach that many entries under test (65536 slots of 100 entries is 6553600), so the branch is read from the code only. |
| HTTPSRV-35 | Medium if it failed | `nudge`, `end`, `sendFrame`, `received`, `consume`, `moreComing`, `holdOutput`, `h2Later`, `listUnsent`, `flushUnsent`, `start`, `abort` | An answer is kept in its connection's output so that the answers of one turn share a write. A peer that opens many requests must not make the server keep output without bound, a kept answer must not wait for the peer to send something more, and a kept answer must not make a later one fail or be lost with its connection. | **Holds**, by the rules and checks under [Output held for the turn](#output-held-for-the-turn). |
| HTTPSRV-36 | Medium | `h2Expire`, `h2Stalled`, `h2Settle`, `h2CutStuck`, `h2CutOff`, `waiting`, `stalled`, `expireAll`, `carry`, `taken` | An HTTP/2 or HTTP/1.1 over TLS response that waits for its client must not hold its request for good. | **Fixed.** `h2Expire` resets the stream with CANCEL once its client has taken nothing for `idleTimeout`, and the request goes back to the pool; any byte taken restarts it, so the deadline covers a client that takes nothing, and one that takes a byte within each `idleTimeout` keeps its request. While the stream's window is open and only the connection's is shut, progress on any stream of the connection counts. A client that has ended its input can open no window, so `h2Settle` resets what still waits once the connection has nothing left to read or write. Input that was read but not parsed when the input ended may leave that to `idleTimeout`. Over TLS on HTTP/1.1, `expireAll` closes the connection once its carrier has taken nothing of the waiting body for the listener's `Http1Config.idleTimeout`, whatever the client sends meanwhile; the carrier's own timeout counts what the client sends as activity. The carrier takes more of the body once half of its `outputSize` is free, so a client must drain about that much in each `idleTimeout` to be seen taking it. Cleartext HTTP/1.1 has the bound from its carrier, which counts only bytes the client took. A request the program still holds, or a streamed response with nothing to send yet, is not waiting for the client and is kept (HTTPSRV-8). Before: the deadline ran only for a request still being read. After: `link/net_http_server_h2_stall`, "a stream window left shut: the program holds the other request", "the waiting response's stream is reset with CANCEL", "the reset stream's request is back in the pool"; "a stream window opened a byte at a time: no reset"; "the connection's window left shut, both its streams are"; "a client about to end its input: the program holds the other request", "without waiting for idleTimeout"; `link/net_static_slow_reader`, "TLS: after idleTimeout, its bytes are given back, though it went on sending"; "TLS: the slow client took longer than idleTimeout", "TLS: and was sent the whole file". |
| HTTPSRV-37 | Medium if it failed | `holdBody`, `heldBytes`, `release` | The count of body bytes held for clients must come off on every way a response ends, or the bound that reads it (STATIC-16 in [static.md](static.md)) would refuse for good. | **Holds.** `holdBody` adds to the request and to the total, and `release`, the one way a request returns to the pool, takes the request's share off: a response sent whole, a reset, a closed connection, `idleTimeout` on HTTP/1.1 and HTTP/2, and a drain all reach it; on HTTP/3 a client that takes nothing keeps its share until its connection ends (HTTPSRV-38). `link/net_static_slow_reader` pins each ending on HTTP/1.1 and h2c, and `idleTimeout` on HTTP/1.1 over TLS. |
| HTTPSRV-38 | Medium | `h3Expire` | An HTTP/3 response that waits for its client's window holds its request, and the body bytes counted for it (HTTPSRV-37), for as long as the connection lives. | **Open.** `h3Expire` ends requests still being read; a waiting response ends only with its stream, or with its connection at QUIC's `maxIdleTimeout`, which any packet from the client restarts. One connection holds at most a quarter of the pool (HTTPSRV-4). |
| HTTPSRV-39 | Medium if it failed | `sharedSlot`, `h1Record`, `h2Reach`, `h2Opened`, `spare`, `obtain`, `starve`, `feedStarved` | A slot's bookkeeping and a pooled request are made when a connection first reaches the slot or a request is first needed, not when the listener is configured. Making them late must not let the server pass a bound it was given, give one slot's record to another connection, or leave a slot that has no record in the table a sweep walks to be read as one that has. | **Holds.** `obtain` makes a request only while fewer than `limits.requests` exist, and `spare`, which `starve` and `feedStarved` ask, says the same, so a slot waits when the pool is spent as it did when the pool was made whole. `http1Fault` still refuses more than 1048576 HTTP/1.1 slots between the listeners (`link/net_http_server_h1_tls_slots`), and the HTTP/2 poll tokens start at twice that, past the last index `sharedSlot` gives an HTTP/1.1 slot. A record and an entry once made are kept for the slot's next connection, so what the façade holds follows the most connections open at once on a carrier, as the carriers take a freed slot before a new one. `drain`, `h1Sweep` and `expireAll` skip a slot without a record. `link/net_http_server_lazy_slots` pins the cost: a pool of 65536 requests, then a listener of 1048576 slots taking h2c peers, each adds at most 4096 KiB of resident set before any client connects (736 KiB and 184 KiB; 34156 KiB and 145140 KiB when both were made at configuration, which fails it). `link/net_http_server_lazy_pool` pins the bound: with a pool of two, a third connection's request waits and is served in the request the first gives back; it fails when `spare` does not stop at the pool's size. |
| HTTPSRV-40 | Medium | `start`, `refuseHead`, `sendFields`, `trailers` | A response field a client's bytes reach, such as a redirect's `location`, must not end the server when the carrier refuses it. | **Fixed.** The carriers refuse a name that is not a token, a reserved name, a value holding CR, LF or another control byte, and on HTTP/1.1 and HTTP/2 a head larger than their output; nothing of it is written. Before: `start` panicked on the refusal on every version, and `trailers` on HTTP/2, so one request for `/go?to=/a%0d%0ax:1` to a program that decodes `to` into `location` ended the process, and every connection with it. Now `refuseHead` answers that request a bare 500 on the same connection or stream, drops the fields steps added, since either may be the cause, and the call answers `HANDLER_REFUSED`; what the program then writes is dropped, and `end` hands the request back. `trailers`, whose head is out, resets the stream and hands the request back. `whyRefused` answers a constant, so a refusal allocates nothing. After: `link/net_http_server_refused` (the values, versions and calls are under "Refused fields" below), which ends at its first refused head without the fix. An HTTP/3 head past the client's own field-section limit is not refused but resets its stream and answers `HANDLER_DROPPED`, as before. |
| HTTPSRV-41 | High if it failed | `append`, `taken`, `release`, `drop` | The bytes a response has not sent wait in blocks that other clients' responses held before. A client must be sent only bytes its own response wrote, and a block must not go back while a response still reads it. | **Holds.** A block is not cleared between two responses, so the earlier bytes are in it; what is sent is bounded by where the response's own bytes start and end in each block, and no public call answers the others. A block goes back as its last byte is sent, and however the response ends, `release` or `drop` gives back the rest, after which the request holds none. `link/net_http_server_block_edges` sends bodies that leave 16,383, 16,384, 16,385 and 65,537 bytes waiting and compares every byte that arrives: 25 of its 32 lines fail when a part-filled block is sent whole. `link/net_static_memory_rounds` pins the giving back, and that the next client gets its own answer. |
| HTTPSRV-42 | Medium | `trailers` | A client chooses the HTTP version its request arrives on, so that choice must not end the server when a handler ends its response with trailers. | **Fixed.** Before: `trailers` panicked on an HTTP/1.1 or HTTP/3 request, so with a second kind of listener open, one plain request to a handler that did not check `r.version` ended the process and every connection with it. Now the call does what `end` does: the body goes out whole (after a refused `start` the client has a bare 500 instead), the fields are neither checked nor sent, the request goes back to the pool, and the call answers `HANDLER_REFUSED`, with a constant `whyRefused` sentence of its own, or `HANDLER_DROPPED` once the client has gone. A client still learns only that the trailers are absent, so a program whose answer needs them reads `r.version` before `start`. A body short of its declared length answers `HANDLER_REFUSED` on every version, as it does in `end`, and leaves the response open for the rest of it: the program declared that length and a client cannot cause it. On a HEAD, 204 or 304 answer, or once the client has gone, it is not checked. After: `link/net_http_server_trailers_h1`, `link/net_http_server_trailers_h3` and `link/net_http_server_trailers_unsent`, each of which ends at its first such call without the fix ("Unsent trailers" below). |
| HTTPSRV-43 | Low if it failed | `turnWith`, `pace` | Clients with many streams each must not make one turn read thousands of requests before the program answers the first, and what keeps a turn small must not let some connections be served ahead of others. | **Holds.** After a turn whose ready connections queued more than 256 requests, `pace` gives the next turn about half as many events, down to one connection, and a server's first turn takes one. So the turn that passes 256 is followed by smaller ones, but is not itself cut short: a quiet server that has grown its room can still read one burst from every ready connection, at most `maxEvents` of them and `limits.requests` requests. An event left behind stays ready and is reported before the connections just served, on a ring listener too when a watched descriptor is ready beside them ([net-uring.md](https://github.com/amritk/nish/blob/main/docs/security/net-uring.md), NURING-72). `link/net_http_server_turn_bound` sends 50 requests from each of 16 clients at once, twice: no turn queues more than 306, and the first 16 batches come from 16 clients. Without `pace` one turn queues all 800. |
| HTTPSRV-44 | Medium | `trailers` | A client chooses how long its request's body is, so an empty one must not end the server when a handler echoes it with a declared length and ends the response with trailers. | **Fixed.** Before: on HTTP/2 (TLS or h2c) a head that declares a body length of 0 ends the stream, and `trailers` then panicked, so one POST with no body to a handler that starts its response with `r.bodyLength` ended the process and every connection with it. The panic was recorded here as the program's mistake, which it is not when the length is the client's. Now the client keeps the response its head completed, the fields are neither checked nor sent, the stream is not reset, the request goes back to the pool, and the call answers `HANDLER_REFUSED` with a constant `whyRefused` sentence of its own, or `HANDLER_DROPPED` once the client has gone. The client learns only that the trailers are absent, so a program whose answer needs them starts with `HTTP1_CHUNKED`; `std/net/grpc.ts` never declares 0 before `trailers`. After: `link/net_http_server_trailers_ended` and `link/net_http_server_trailers_unsent`, each of which ends at its first such call without the fix ("Unsent trailers" below). |
| HTTPSRV-45 | Low | `tryParamStart`, `tryParamEnd` | A request must not leave memory behind, or a client grows the server by asking. | **Open** for these two calls. Each answers a `Result`, 16 bytes, which stays in the arena after the request, and the caller cannot give it back: a route that reads where its parameter starts and ends keeps 32 bytes a request. `paramStart` and `paramEnd` answer the same offsets, or -1 when the route has no such parameter, and keep nothing. `link/net_request_memory` pins it over HTTP/1.1 and h2c for a route with a parameter and for each answer the guide writes (HANDLER-25 in [handler.md](handler.md) has the figures). |
| HTTPSRV-46 | Medium | `drain`, `settle`, `h1Finish`, `h1Ended`; `Http1Connection.finish`, `Http1Server.finish`, `drainRested`, `swallow`, `Http1TlsServer.finish`, `lingerOut` (`std/net/http1-server.ts`); `ServeConns.drain`, `ServeConns.settle` (`std/net/serve.ts`) | A graceful stop must not cut short an answer the program finished. `drain` closed an HTTP/1.1 socket as soon as the last answer was handed to the kernel. When the client had sent anything the server had not read, or sent its next request a moment later, the kernel answered with a reset, and the client lost the part of the answer it had not read yet (#4673). Any client on a keep-alive connection meets this at a deploy, without meaning harm. | **Fixed** here and in `serve`; **open** in `HttpHandler` (HANDLER-26 in [handler.md](handler.md)) and for cleartext HTTP/2 (H2C-2 in [http2-cleartext.md](http2-cleartext.md)). A connection that the stop ends goes through the lingering close a refusal has (H1-2 in [http1-codec.md](http1-codec.md)): the write side is shut only after the last answer byte is handed over, over TLS after its `close_notify`, and then what the client sends is thrown away, never parsed. The same limits end it, `lingerBytes` (64 KiB) and `lingerTimeout` (2 s), plus the one-second sweep, and bytes that arrive do not extend it. Both hold over TLS too: `Http1TlsServer` hands `lingerBytes` to its `TlsTcpServer` (at 0 only this wait is off, and the linger TLS-6 describes keeps its 64 KiB). A connection that is between requests, has been quiet for `lingerTimeout` and has sent nothing unread closes at once. One that holds part of a request waits, in cleartext and over TLS: its client will send the rest. Three waits are not this one and last up to an `idleTimeout`: for a client that does not read its answer, for a TLS connection that was already closing after a `Connection: close` answer when the stop began, and for HTTP/2 over TLS, whose client is waited for up to `HttpServerLimits.idleTimeout` or 65,536 bytes more from it (`TLS_TCP_LINGER_LIMIT`). Tests: `link/net_http_server_drain_linger`, `link/net_serve_drain_linger`, and the 300,000-byte rows of `link/net_http_server_h1_tls`, which fail without the fix; "a client that trickles for ever is given lingerTimeout", "and no longer than that and the sweep after it" and "until it has sent lingerBytes" hold the limits in cleartext, and over TLS "4096 bytes sent after the drain end it" with a `lingerBytes` of 1,024 and "131072 bytes sent after the drain do not end it" with one of 262,144. A linger of 30 times the setting fails both programs. Left: the quiet rule reads a clock, since no call asks the kernel what it still holds, so a client that takes longer than `lingerTimeout` to read its answer, or sends more than `lingerBytes` meanwhile, can still be reset (HTTPSRV-47). |
| HTTPSRV-47 | Low | `Http1Server.finishRested`, `Http1TlsServer.finish` (`std/net/http1-server.ts`) | A client that has been quiet for longer than `lingerTimeout` behind an answer it has not read, and has sent nothing else, looks the same to a graceful stop as an idle one whose answer arrived long ago, and is closed at once. If it sends a request after that and only then reads, the kernel resets it and it loses the end of the answer. Of 300,000 bytes the client read 128,256 and then the reset in cleartext, and 114,888 over TLS, both with HTTPSRV-46 fixed and before. | **Open**. Waiting for every quiet client instead would hold each deploy for `lingerTimeout` on idle connections. Telling the two apart needs the kernel's count of unacknowledged bytes, which no call here reads. A longer `lingerTimeout` narrows it. |

## Properties verified

HTTP/1.1 is pinned by `tests/link/net_http_server/expected.out`, which
`link/net_http_server: exits with 0 and stdout matches expected.out`
compares byte for byte, over loopback sockets: the body cap (HTTPSRV-2):
"a declared body one byte over the cap is answered 413", "and the connection
ends", "a body exactly at the cap is taken whole and echoed byte for byte";
late answers (HTTPSRV-3): "its peer leaves, and the idle timeout ends the
connection before the answer", "the late answer is dropped", "an answer for
the old connection is dropped though the slot is in use again", "and the new
connection never sees it", "the dropped requests went back to the pool"; the
body deadline (HTTPSRV-5): "a body trickled inside the idle timeout is cut
off at the body deadline", "with no answer", "and its slot is freed"; and the
drain: "a draining connection's answer says it closes", "and the pipelined
request is not read: the connection ends".

The lingering close of a graceful stop (HTTPSRV-46) is pinned by
`link/net_http_server_drain_linger: exits with 0 and stdout matches
expected.out`: a 300,000-byte answer whose client sends its next request
before the drain, after it, while the answer is owed, or in pieces throughout
arrives whole, "then the end of the stream, no reset"; "one answer, and the
late request is not handed over"; "half a head", then "no answer, and nothing
handed over".

Its limits are in the same case: "a client that trickles for ever is given lingerTimeout", "and
no longer than that and the sweep after it"; "a client that floods is waited
for", "until it has sent lingerBytes"; and "a client quiet for lingerTimeout
is still connected", "and the drain ends it at once".

A client that is
quiet for longer behind an answer it has not read, and then sends a request, or
half of one, before the drain and more after it, reads it whole, over TLS and in
cleartext; one whose only later request comes after the drain does not
(HTTPSRV-47). In cleartext: "quiet past lingerTimeout, then one request before
the drain and one after" and "quiet past lingerTimeout inside a head, and its
rest after the drain". Over TLS: "lingerTimeout 300: a 300,000-byte answer left
unread for longer, then two more requests, one before the drain and one after",
"every body byte still arrives", "then close_notify".

In one drain with those clients, "the HTTP/2 connection reads GOAWAY", "and its stream's answer", and "the
WebSocket's next message is handed over", "and echoed".

HTTP/1.1 over TLS is pinned by
`link/net_http_server_h1_tls: exits with 0 and stdout matches expected.out`,
whose scripted client drives the listener beside a cleartext one: "a TLS
handshake offering http/1.1, the server's signature and Finished verified",
"a GET of /hello: 200 and its body, with alt-svc naming the HTTP/3 port"
(HTTPSRV-7), "every request was taken, and said secure", "which did not say
secure" (the cleartext GET), "and the server's waitSigned and send kept 0
arena bytes for them" over 32 warmed requests, "is served as HTTP/1.1: 200
hello" with no ALPN, the ALPN refusals of HTTPSRV-22, the drain of
HTTPSRV-23, and `idleTimeout`, `headTimeout` and `bodyTimeout` (HTTPSRV-5):
"is closed by the server", "never handed to the program". With the TLS
listener configured first, so its connections take records 0 and 1 and the
cleartext one the records after: "the second connection, on the TLS
carrier's record 1, is answered", "the first, asking Connection: close, is
answered", "then shut down with close_notify", "a cleartext GET, on the
records after the TLS ones: 200 hello" and "drain closes the idle TLS
connection left". The same case sends a request behind a 300,000-byte answer
before and after a drain: "every body byte still arrives", "then close_notify",
"and the late request is not taken" (HTTPSRV-46). Its configuration mistakes are refused, each by name:
`link/net_http_server_h1_tls_twice`, `net_http_server_h1_tls_wait` and
`net_http_server_h1_tls_slots`.

HTTP/2 over TLS and HTTP/3 are pinned by
`link/net_http_server_carriers: exits with 0 and stdout matches expected.out`,
which drives both listeners of one server with scripted clients: "HTTP/2: a
TLS handshake offering h2, the server's signature and Finished verified", "a
GET of /hello: 200 and its body", "with alt-svc naming the HTTP/3 port, and
its content-length" (HTTPSRV-7), "a POST of /echo: its body echoed", "a GET
of a path no route has: 404 as problem+json", and on HTTP/3 "the handshake
through the listener into a slot, ALPN h3", "200 with its body echoed",
"404 as problem+json". A client that gives a stream 20,000 bytes of credit for
a 100,000-byte body, and keeps the connection busy, makes the server offer the
full stream nothing until it has room (`HttpServerRequest.blocked`), and read
the wall clock for the `date` once a turn: "turns that serve the connection
meanwhile offer the full stream nothing", "and each reads the clock for the
Date once". The room brings the rest: "MAX_STREAM_DATA: the rest of the body,
and the stream ended". A blocked request is offered again only on H3_WRITABLE,
so this relies on that event following every short write, which H3-13 in
[http3.md](http3.md#findings) fixed. The same server's h2c listener answers the same
requests alike: "h2c: a connection to the cleartext listener", "a GET of
/hello: 200, its body, its content-length and no alt-svc"; and a server with
the h2c listener alone turns by `wait`: "wait serves it: /hello answered and
every stream ended".

The configuration checks (HTTPSRV-2) and the answer API's refusals are each
pinned by a link test that prints what the call answered and `whyRefused`'s
sentence, then answers the request where there is one, among them
`link/net_http_server_h1_head`, `net_http_server_h1_fields`,
`net_http_server_h2_head`, `net_http_server_h3_head`,
`net_http_server_h2_connect`, `net_http_server_h3_webtransport`,
`net_http_server_wait_tls`, `net_http_server_h2c` (a second h2c listener) and, for `own` (HTTPSRV-3),
`link/net_http_server_foreign: exits with 0 and stdout matches expected.out`.

HTTPSRV-4's per-connection cap and HTTPSRV-5's `bodyTimeout` on HTTP/2 and
HTTP/3 are pinned by `link/net_http_server_caps` and
`link/net_http_server_timeouts`, whose scripted clients hold streams open on
a route the program does not answer until told.

`link/net_http_server_h2_stall` pins the deadline of an HTTP/2 response that
waits for its client (HTTPSRV-36), and `link/net_static_slow_reader` the count
of body bytes held for clients (HTTPSRV-37); both compile `main.ts` and
compare its output with `expected.out`.

**Blocks of waiting bytes** (HTTPSRV-41): every line of
`tests/link/net_http_server_block_edges/expected.out` but the four for
`HttpHandler`, on HTTP/1.1, h2c and HTTP/3, and of
`tests/link/net_http_server_block_edges_tls/expected.out` over TLS; and the
`HTTP/1.1` and `h2c` lines of
`tests/link/net_static_memory_rounds/expected.out`, "and what waited on it is
given back" for each way a client leaves, and "client gone after the end: and
the next client gets its own answer", which compares every byte that client
gets with the file it asked for.

`link/net_http_server_lifecycle` pins the rest of a request's life on h2c
and HTTP/3: the hang-ups of HTTPSRV-3; the arena under held bodies
(HTTPSRV-2), "eight requests with 1000-byte bodies are held", "and each
holds its body in at most 64 KiB, not maxBody's 1 MiB", read on each held
request's array, then, counting only what the server's own `wait` and `send`
calls leave allocated, "and the server keeps no more of the arena for them"
over eight more rounds; the drain, "a new HTTP/3 connection's Initial gets no answer",
"drain, h2c: and the connection carries a GOAWAY", "drain, h3: and the
server's control stream carries a GOAWAY", each held request answered; and
`maxFields` with and without `:authority`, "no :authority and 100 other
fields is served", ":authority and 99 others is served", ":authority and 100
others is 431", on each, and on h2c ":authority, host and 99 others is
served", the `host` field giving way to `:authority` (it was 431 before
`screen` counted the fields `fromFields` lays out).

Trailers (HTTPSRV-13) are pinned by
`link/net_http_server_carriers: exits with 0 and stdout matches expected.out`,
on HTTP/2 over TLS and on h2c, by the frames a scripted client reads back:
"HTTP/2: then the trailer section, a HEADERS frame with END_STREAM",
"HTTP/2: /trailers-bare: the head, then the trailer section, and no DATA",
"HTTP/2: more trailer fields than maxResponseFields reset the stream",
"HTTP/2: a trailer section too large for the output resets the stream",
"HTTP/2: a HEAD of /trailers: the head ends the stream, and no trailer
section follows", each again for h2c; behind a body that waits for window,
"then the trailer section with END_STREAM"; and on a stream the client
reset, "and trailers answers HANDLER_DROPPED". An uppercase name answers
`HANDLER_REFUSED` (`link/net_http_server_trailers_fields`). A misuse is refused
by name, and the answer then ends as it should: `link/net_http_server_trailers_unstarted`,
`net_http_server_trailers_short` and `net_http_server_trailers_h1_short` (a body
short of its declared length, on HTTP/2 and on HTTP/1.1) and
`net_http_server_trailers_after_end` (a call after `end`).

**Steps** (HTTPSRV-14): lines of `tests/link/net_http_server_steps/expected.out`,
which `link/net_http_server_steps: exits with 0 and stdout matches expected.out`
compares byte for byte, on HTTP/1.1, h2c and HTTP/3 in turn: "HTTP/1.1
/stepped: 200 with x-request-id 0 and x-tag", "HTTP/1.1 /stepped: id, the
body, then tag", "HTTP/1.1 /guarded with no authorization: 401 carrying
x-request-id 1, no x-tag", "HTTP/1.1 /guarded refused: the body never ran",
"HTTP/1.1 /hello, bound to no step: 200 with neither field", the same for
h2c ("h2c /guarded refused: the body never ran", "h2c /hello, bound to no
step: 200 with neither field") and HTTP/3 ("HTTP/3
/hello, bound to no step: 200 with neither field"), and "nine requests
named, one per stepped request". A seventeenth field is
refused (`link/net_http_server_steps_full`, which prints "16 fields added" first), and a step's value holding CR LF makes the answer a 500
(`link/net_http_server_steps_split`, and "field, send" on each version in
`link/net_http_server_refused`). `tests/link/net_handler_steps_split` pins the
same refusal through `nish/net/handler`.

**Refused fields** (HTTPSRV-40): `link/net_http_server_refused` echoes a value
holding CR LF, and one of 70,000 bytes, in a `location` field through
`sendFields`, through `start`, `write` and `end`, through a step's `field`, and
as `send`'s content type, over one kept HTTP/1.1 connection, one h2c connection
and, the first value alone, one HTTP/3 connection.

Lines such as "HTTP/1.1, CR LF, sendFields: 500 with no body", "nothing of the
value is sent",
"HANDLER_REFUSED" and "the connection serves the next request" pin each; the
pool holds four requests, fewer than are refused, so one not handed back would
run it dry; "a refused answer leaves nothing in the arena" pins that a client
repeating the request grows nothing. "h2c, refused trailers 0: the stream is
reset" and the four after it pin the trailer section.

**Unsent trailers** (HTTPSRV-42): `link/net_http_server_trailers_unsent` ends
responses with `trailers` on one kept HTTP/1.1 connection, one h2c connection
and one HTTP/3 connection. "HTTP/1.1, 0: 200 with the whole body", "no
trailers", "HANDLER_REFUSED" and the same for HTTP/3 pin each of five calls;
the pool holds four requests, so one not handed back would run it dry. A HEAD,
a 204 and a 304 answer the same, and "the connection serves the next request"
follows each.

"HTTP/1.1, client gone, 0: HANDLER_DROPPED" pins the client that left, over
more requests than the pool holds, and "HTTP/1.1, a refused head, then
trailers: a bare 500" a head that was refused first. "h2c, 0: the whole
body, then the trailers" pins that HTTP/2 still sends them. "a trailers call
leaves nothing in the arena" pins that a client repeating the request grows
nothing.

**Trailers after a declared length of 0** (HTTPSRV-44): the same program starts
responses with a length of 0 on one h2c connection. "h2c, 0 declared, 0: the
head is the whole response", "no trailers and no reset", "HANDLER_REFUSED" and
"the connection serves the next request" pin each of five calls, one more than
the pool holds. "h2c, 0 declared, fields HTTP/2 refuses: no trailers and no
reset" pins that a field the carrier refuses does not reset a stream whose
response is whole, and "h2c, 0 declared, client gone, 0: HANDLER_DROPPED" the
client that left. `link/net_http_server_trailers_ended` takes the 0 from the
request's own empty body.

A pipeline of HTTP/1.1 requests behind a held one must not grow the stack
per request. `tests/run.js` runs `tests/link/net_http_server/deep.ts` under
a 512 KiB stack: "net_http_server_deep: twenty-five thousand pipelined
OPTIONS * behind a held request are answered on a 512 KiB stack".

## Output held for the turn

An HTTP/1.1, HTTP/2 or WebSocket answer may stay in its connection's output
after the call that made it returns (HTTPSRV-35). HTTP/3 answers do not go
through this path. The checks are in `link/net_http_server_flush`,
`link/net_websocket_batch` and the `net_http_server_flush_count` section of
`tests/run.js`, which counts the server's `send`, `sendmsg` and `epoll_ctl`
calls on Linux.

- **When it is kept.** While the program still owes the same connection
  something. On HTTP/1.1 that is another request already read, the rest of a
  response it has started, or a WebSocket message it holds; on HTTP/2 it is
  any stream the façade still holds, the one being answered included. A lone
  answer leaves in the call that ends it: "h1 alone: its answer leaves with
  no turn", "h2c alone: its answer leaves with no turn", and "alone: its echo
  leaves with no turn". So the head and body bytes of a response that has not
  ended wait for the next `wait`, even with nothing else on the connection
  ("h1 stream: a chunk of an answer not ended waits", "h2c stream: a chunk of
  an answer not ended waits"). So does a WebSocket frame sent while no message
  is held ("push: a frame no message asked for waits"), and the window credit
  `consume` gives an HTTP/2 peer, whose request is held by definition: the
  section's `upload` profile counts more sends when it does not.
- **For how long.** Until the last answer owed is made ("h2c burst: the 16th
  answer sends them all, with no turn between"), or the start of the next
  `wait`, before it blocks, whether or not the rest were answered: "h2c
  parked: and leave with the next wait", "h1 parked: and leaves with the next
  wait", "h1 stream: and leaves with the next wait", "h2c stream: and leaves
  with the next wait", "push: and leaves with the next wait". No byte from the
  peer is needed. A program that stops calling `wait` keeps what it made and
  has not sent; the guide says to call `wait(0)` first,
  or `waitSigned(0, key)` with a TLS or QUIC listener.
- **How much.** A connection's output is the buffer it already had, of
  `outputSize` bytes, and once that is more than half full the call that
  filled it sends: "h2c full: an answer past half the output leaves at once"
  and "h1 full: an answer past half the output leaves at once". On HTTP/1.1 a
  second rule gives the same answer, that the next request read is parked while
  more than half is unsent, so the `h1 full` check fails only with both taken
  out; "full: and both leave with no turn" pins the first alone. At most
  `HTTP_SERVER_MAX_UNSENT` (1024) connections are kept back in one turn, and
  an answer on any other is sent as it is made.
  The section's `list` profile holds 1025 WebSockets to pin that the last one
  is still answered.
- **What a kept answer may not cost.** A head or a frame that does not fit
  behind kept output has that output sent first and is tried again: "h1 full: a
  head that does not fit behind it is sent", "h2c full: a head that does not
  fit behind it is sent" and "full: one that does not fit behind it is taken".
  An HTTP/1.1 connection the server closes sends what it kept first ("h1 close:
  the two answers held before it arrive", "close: the frame held before a close
  leaves with it"), and so does an HTTP/2 connection that resets a stream ("h2c
  reset: both answers arrive"): kept output is at most half the buffer, so the
  reset fits behind it. The server closes an HTTP/2 connection with output
  unsent when the reset does not fit, which takes a socket that already refused
  bytes; no check reaches that branch. On HTTP/1.1 a drain leaves it for the
  next `wait` ("h1 drain: an answer held when the drain began arrives with the
  next wait"); on HTTP/2 `drain` sends it with the GOAWAY ("h2c drain: the two
  answers held when it began arrive with no turn").
- **Poll changes.** `h2Settle` changes a connection's registration only when
  the events wanted differ from the last ones set, and `h2Opened` starts that
  record at what it registers. The section's `h2c` and `upload` profiles fail
  on one change when either is undone.
  A WebSocket whose message is handed over is kept for the next `wait` too,
  so one answered within the turn never stops reading: the `ws` profile
  counts no change, and 16 when the slot is settled at once. A message still
  held at the next `wait` stops the reads before that `wait` blocks, so bytes
  the peer goes on sending do not wake the loop (`link/net_http2_end_stream_held`:
  "held: the wait sleeps while its peer sends", "held: the message behind it
  comes once it is let go").

## Not pinned

These are read from the code; no check fails when they are taken out.

- HTTPSRV-35: that `flushUnsent` passes over an HTTP/1.1 slot that closed
  after its output was kept.
- HTTPSRV-35: that `h2Opened` starts the poll record afresh on a slot used
  again. The `h2c` and `upload` profiles see only a slot's first connection.
- HTTPSRV-19: that the entry a reset or lost stream gives back takes its
  body buffer with it, for the next request on that entry to reuse. The
  entry's return is pinned (`link/net_http_server_stream_freed`); the
  buffer's reuse is untested.
- HTTPSRV-20: that a peer which sends a streamed request's head and then
  nothing holds at most one stream window of body for the program. No check
  holds a head-only stream; the bound is untested, read from the flow
  control.

## Notes

These hold and are recorded so an audit need not rediscover them.

- A request is made when the pool first needs one more (HTTPSRV-39), and its
  head, spans and parameter ranges on its first use; all are reused after, so
  a pool's memory is bounded by its high-water mark.
- An answer past `maxResponseFields` is dropped (`HANDLER_DROPPED`): no head
  is written, and the stream is reset (HTTP/2 `INTERNAL_ERROR`, HTTP/3
  `H3_INTERNAL_ERROR`, 0x102) or the HTTP/1.1 connection closed.
  `link/net_http_server_matrix` pins it on h2c and HTTP/3: "nothing of it is
  written, and the stream is reset".
- A HEAD answer on HTTP/2 and HTTP/3 carries no `content-length`.
- `pushH1` ignores a write error other than `EAGAIN`: the bytes stay
  pending, and the connection's next read sees the peer gone and closes it.
- The return values of the carriers' `reset` calls are not checked: a reset
  of a stream already gone does nothing, which is the outcome wanted.
- `problem` passes -1 as the body length to `send` when not even an empty
  problem object fits the `jsonBytes` scratch buffer. Its size is
  configuration, which is trusted, and every default fits one.
- The slot counts a listener is given, and their products with the
  per-connection caps, are not bounded by the façade, which is
  configuration, and trusted, with one exception: `http1Fault` refuses
  a listener whose `slots`, with the other HTTP/1.1 listener's if there is
  one, pass 1048576, since a slot's record index is its poll token and
  must stay below the HTTP/2 ones (`link/net_http_server_h1_tls_slots`).
- The body-deadline rows of `link/net_http_server` depend on timing: they
  trickle within the idle timeout and wait past `bodyTimeout`.
- A drain leaves a WebSocket open until the program closes it or its
  connection ends, as it leaves a request the program holds (HTTPSRV-8).
  `link/net_http_server_drain_linger` pins it: "the WebSocket's next message
  is handed over".
- When `acceptWebSocket` answers `H1_AGAIN` (the 101 did not fit the
  output), nothing hands the request back once the output drains, since
  `resume` passes over a request the program holds; the program must call
  `acceptWebSocket` again itself. A 101 is about 130 bytes and the output is
  at least half free when a request is read, so this is unlikely in
  practice; untested, read from the code.
- During a drain the HTTP/3 listener takes no new connection: `h3Drained`
  drops an Initial for an unknown connection, and `h3Owned` checks a
  datagram's DCID against the connections still open.
- `h3Drained`'s `udpRecvFrom` of `HTTP_SERVER_UDP_SIZE` bytes into the
  private `h3Rx` is proven inside it (WP88 S4): each burst turn first returns
  when `h3Rx` is shorter than `HTTP_SERVER_UDP_SIZE`. The function makes
  `h3Rx` that long when it is empty, and nothing else writes it, so the
  return is never taken and no check reaches it: untested at run time. A copy
  of the module with the test taken out must report the read's `slice`
  unproven (`net_window_s4: http-server HttpServer.h3Drained: … taken out
  leaves that call's slice unproven`), and `net_window_s4:
  std/net/http-server.ts has no unproven slice on a net-call line` checks the
  module whole; `tests/std-panics.json` drops the file's one `slice`.
