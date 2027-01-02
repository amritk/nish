# Security record: HTTP/3 — frames, the connection and its UDP carrier

The record of HTTP/3 past QPACK: `nish/net/http3-frame` (the frames,
stream types, settings and error codes of RFC 9114), `nish/net/http3` (the
server side of a connection, on the streams of a `QuicConnection`) and
`nish/net/http3-server` (the connection over one UDP socket, with ALPN `h3`,
in a pool of slots).

It says what each refuses and with what, what it caps and
where the cap is set, what it keeps in memory and for how long, and the test
that pins each property. QPACK itself is `nish/net/qpack` (#464), the header
model `nish/net/http-fields` ([http2.md](http2.md)), and the transport
`nish/net/quic` ([quic.md](quic.md)); what each of those costs this lane is
named where it does. It is written with the code rather than after an audit,
so that the audit of the protocol stack starts from evidence.

**Result.** Every connection error RFC 9114 and RFC 9204 name is made with the
code they name, as an application CONNECTION_CLOSE, and every stream error
resets the one request both ways; none is a panic. A cap out of range makes a
connection that is failed from the start with H3_INTERNAL_ERROR, its `fault`
naming the rule it breaks; a window outside its buffer handed to a
connection's or a WebTransport session's write or datagram answers
H3_INVALID, and one handed to a frame reader or a QPACK entry point is
answered with that reader's failure code (WP88 S3).
Every cap is a number the program fixes at start-up and is checked against
the buffer it bounds.

A warm connection serving request after request
allocates nothing, and neither does anything a connection does after its
handshake, connection after connection through one slot; a datagram an
established connection reads, and every datagram it sends, allocates nothing
in the carrier; nor does a handshake through a reused slot, from the first
Initial to the close, nor a datagram no slot owns, whatever the listener
answers it with. No finding is open: H3-5, no clock at the HTTP/3 layer, is
closed by the server's idle and head timeouts.

H3-1, what a handshake kept per connection, and H3-3, what a datagram
no slot owns cost the listener, are closed: the first by keeping QUIC's
handshake state in the slot and signing in scratch, the second by the
listener reading a window and answering into scratch. H3-2, the copies of a
field section, is bounded and closed here; H3-4 is accepted. H3-6 and H3-7,
two ways a slot could wait for the client before sending what it had, are
closed in the carrier. H3-9, request resets the connection never counted
(rapid reset and MadeYouReset), is fixed with a reset budget.

## Scope

| File | Functions |
| --- | --- |
| `std/net/http3-frame.ts` | `h3ReadFrameHeader`, `h3ReadSettings` and `Http3Settings` (`take`, `unknown`), `h3ReadIdPayload`, `h3ReadVarint`, the writers (`h3PutVarint`, `h3PutFrameHeader`, `h3PutSettings`, `h3PutIdFrame`), `h3ReservedHttp2Frame`, `h3Greased` |
| `std/net/http3.ts` | `http3ConfigFault`, `http3ShapeFault`; `Http3Connection`: `next`, `step`, `open`, `start`, `ownStream`, `uniStep`, `typed`, `controlStep`, `controlFrame`, `requestStep`, `requestFrame`, `fieldSection`, `copyFields`, `copyOf`, `ended`, `abandon`, `streamError`, `answerTooLarge`, `writable`, `drain`, `arm`, `writeHead`, `respond`, `writeTrailers`, `writeData`, `reset`, `goaway`, `restart` |
| `std/net/http3-server.ts` | `openHttp3Server`; `Http3Server` (`receive`, `datagram`, `unowned`, `worthListening`, `takeAnswer`, `serve`, `refile`, `flush`, `queue`, `drain`, `send`, `release`, `tick`, `timeout`, `stop`), `sendBatch`, `Http3CidIndex`, `Http3Wheel` |
| `std/net/quic-listener.ts` | `QuicListener.handleWindow` and what it answers with (`versionNegotiation`, `retry`, `retryTag`, `tokenMac`, `tokenValid`, `invalidToken`, `opens`, `statelessReset`, `randomByte`, `refill`), `QuicListenerAnswer`: for H3-3 only; the listener's rules are QUIC-4 and QUIC-5's in `docs/security/quic.md` |

Out of scope: QPACK's decoder and encoder (`nish/net/qpack`), the field model
(`nish/net/http-fields`), QUIC and the listener's rules (`docs/security/quic.md`,
whose QUIC-1 to QUIC-7 this lane inherits), TLS (`docs/security/tls.md`,
TLS-3 above all) and `nish:net`. Extended CONNECT, HTTP datagrams and
WebTransport are R2's. The external suites — the quic-interop-runner's `http3`
case, `curl --http3`, Chrome — run in S2's interop job, not here; aioquic 1.3's
HTTP/3 client was pointed at `net_http3_server`'s `serve` mode by hand while
this lane was written (a GET, a 300,000-byte paced response checked byte for
byte, a 150,000-byte upload, twenty requests at once, a clean close), which
is evidence, not a test.

## Threat model

The attacker is the client: every byte after the QUIC handshake is theirs, on
any stream they may open, split anywhere, and they may open streams, reset
them, stop reading them, send frames in any order or on the wrong stream,
close or reset the critical streams, and hold the connection open. Before the
handshake, anyone may send the carrier datagrams from any address.

A win is a panic, memory or time a client can make the server spend without
bound, a request the program sees that RFC 9114 calls malformed, a frame
accepted that a rule forbids, a stream whose state outlives it, a cap a peer
can outgrow, or QPACK state that drifts from the peer's. The program driving
the connection is trusted; its mistakes panic, and what it writes is checked so
that its strings cannot become fields or frames it did not mean.

## Findings

| Id | Severity | Where | Description | Disposition |
| --- | --- | --- | --- | --- |
| H3-1 | Low | `std/net/http3-server.ts` (`unowned`, `serve`), through `std/net/quic.ts` and `std/net/tls.ts` | **Each new connection's handshake leaves memory in the arena.** The slot is built on the first Initial accepted into it (`build`, from `unowned`), kept, and `reset` for the next client, and nothing HTTP/3 does after the handshake allocates (this sentence and the start-up figures of the next are at `0fcab5c`, #779). **Slots are built lazily:** start-up costs about 232 bytes a slot in the fixed tables (the connection-ID index 184, the timer wheel 20, the other per-slot tables 28), 16,435,200 arena bytes for 65,536 slots with the receive buffer and scratch (`net_http3_server`, `startup.ts`, under `HTTP3_SERVER_START_BYTES`), and each slot built costs 189,272 bytes once (75,848 of them the record of 32 STREAM frames a packet, #4095, 120 #474's ECN state, 64 the ephemeral key, x25519 and the ML-KEM draw, 352 the two rings of streams with something to send, 1,352 the QPACK encoder's date table, those two measured with WP109 S6, 8 the count of `bufferBlocked`'s walks, and 184 the end of what is acknowledged past a gap, in each of its 23 stream records) (`net_http3_server`, `startup.ts`, "building one Http3Server slot takes exactly HTTP3_SERVER_SLOT_BYTES"), where a client taking a slot released and kept costs none (`net_http3_server`, `loopback.ts`, the server's calls metered across chunks: "the first Initial into a slot never built keeps the slot in the arena", "a client taking the slot released keeps 0 bytes in the arena: the re-accept builds nothing"); so the pool's full footprint is reached at run time, one slot per accepted Initial a released slot does not take, and is still bounded by `size` times the per-slot cost; but the QUIC handshake kept 89,288 bytes of server calls a connection under this lane's test configuration, measured after #467 with `NqMeter`, which reads only the chunk a call ends in; read across every chunk, about 100 KB (#489: 100,216 to 103,768 bytes a connection over loopback). A client that connects in a loop drives it. **N9's QUIC stage** moved the QUIC handshake's state into the slot (QUIC-3's remainder in [quic.md](quic.md)): one `TlsServer` a slot, restarted; every level's keys derived in place into key slots the connection made once; the Initial secrets, reset tokens and connection IDs computed in arena blocks; the transport parameters encoded and parsed in place. Through one `QuicConnection` slot a connection now keeps 0 bytes where it kept 87,328 to 127,312 (`net_quic_memory`), `TlsServer`'s copy of the client's transport parameters included. **What remained after it** (`net_http3_server`, `loopback.ts`, every server call metered across chunks, five connections through a one-slot carrier with real entropy) was 10,912 to 11,040 bytes a handshake, none of it the QUIC connection's: (1) the CertificateVerify signature `serve` made with `tlsSignEcdsaP256`, 9,248 to 9,376 bytes as its DER length is 70 to 72, since `p256SignSha256` stores what it allocates and the compiler refuses an arena block around it (NL2424); and (2) the carrier's copy of the client's first Initial and the listener's parse of it (H3-3). **The signature is gone:** `serve` signs in the server's `TlsP256Signer`, which signs with `p256SignSha256Into` over a `P256SignScratch` the server made once and keeps nothing. That left 1,600 bytes a handshake, all of it (2), and over loopback 1,600 bytes a whole HTTP/3 or WebTransport connection, Initial to close, with 3,072 more in some as the listener answered what arrived around the close. **(2) is gone with H3-3:** the carrier hands the listener the first Initial where it lies in the receive buffer, the listener parses it in place and answers into the carrier's one `QuicListenerAnswer`, and the slot reads the same window. **What remains: nothing.** From the second connection through a slot on, a handshake keeps 0 bytes from the first Initial to the close (`net_http3_server`, five connections through a one-slot carrier with real entropy, "each handshake through the listener into the slot keeps 0 bytes"), and over loopback every HTTP/3 and WebTransport connection kept 0 bytes, Initial to close, in each of 20 runs of three connections a carrier (`net_loopback`, `lbHandshakeBand`). | **Closed** (#492 moved the QUIC handshake's state into the slot, #512 made the server's P-256 signature in scratch, and #515 read the first Initial in place). About 100 KB a connection, then 1,600 bytes, now 0. The first connection into a slot builds it and fills what it made once; nothing grows after it. |
| H3-2 | Low | `std/net/http3.ts` (`copyFields`, `copyOf`) | **A field section is copied, and the copies are kept.** `nish/net/http-fields` reads a section as one `u8[]` per name and value, and `nish/net/qpack` answers windows into one buffer, so each decoded name and value is copied into an array the connection keeps and reuses. Kept one per line, a client could grow every line's array in turn, request by request, to the section cap — about 16 MiB a connection at the default 16,384 — though no single request was large. They are kept by size class instead: class *j* holds arrays made with room for 2^*j* bytes, for strings at least half that long, and a section takes each class's arrays in order. A class grows only when one section needs more of its size than any before it, and since a section is at most `maxFieldSectionSize` bytes counting 32 per field (§4.2.2), the most it can ever hold is about 44 times the cap: 720 KiB at the default, reached only by a client that sends section after section shaped to fill each class. Seven sections, each with a 3,000-byte field on a different line, keep 0 bytes after the first (`net_http3`). A reused array is brought to the new string's length and written over whole (`copyOf`), so no byte of an earlier field is left to read: `net_http3` checks it with "19 requests over the same arrays: every field is the bytes its own request sent, and no byte more". | **Closed** (bounded). A decoder that wrote into storage the connection owns, and a field model that read windows, would remove the copies; neither module is this lane's. |
| H3-3 | Low | `std/net/http3-server.ts` (`unowned`, `worthListening`, `takeAnswer`), through `std/net/quic-listener.ts` (`QuicListener.handleWindow`) | **What a datagram no slot owns could cost.** `QuicListener.handle` took a whole `u8[]` and allocated as it parsed and answered, so the carrier copied such a datagram and the listener kept memory for it: 3,128 bytes for one answered with a stateless reset, 1,720 for a Version Negotiation, 456 for one it parsed and dropped, and an Initial that took a free slot or was answered with a Retry allocated without a budget. The relay's soak (#488) measured 131 such answers over 2,500 sessions, about 116 bytes a session. **Now `QuicListener.handleWindow` reads the datagram where it lies**, `(buf, at, len)` in the carrier's receive buffer: the header is parsed in place into a `QuicHeader` the listener made once, the token and IDs are read as windows, and every answer — Version Negotiation, a Retry with its token and integrity tag, a stateless reset with its token, the INVALID_TOKEN close sealed under the Initial keys — is written into a `QuicListenerAnswer` the carrier made once with room for the largest (`QUIC_LISTENER_ANSWER_SIZE`, 1,200 bytes), its arrays refilled in that room. Every MAC, key and seal runs in scratch the listener made at start-up (`HkdfScratch`, two `QuicKeysSlot`s, the Retry key expanded once, the generator's block), and the reset token is `quicConnResetTokenInto`, the connection's own. The carrier still drops first, with no parse, what the listener would drop unanswered, and holds stateless resets and Version Negotiation to its budget of 16 at once and one per 100 ms, which now bounds CPU, not memory. A window outside its buffer, its length checked non-negative first, is dropped unread with no reply, where it panicked before examples-strict S8c (`net_quic_listener_bad_window`, which prints `drop` for an empty window past the end, for a negative length and for a window one byte longer than a 1,200-byte unknown-version datagram, and `version negotiation` for that datagram in its own window; the parser clamps a window's end to its array, so with the test removed the over-long window is answered with version negotiation and the case fails). | **Closed.** A thousand datagrams of each kind — reset-worthy short headers, an unknown version, ones parsed and dropped — leave `Arena.mark()` unmoved through the carrier, within the budget and past it (`net_http3_server`, `_f64`, "a thousand stateless resets…"), and through the listener alone a thousand each of those, Retries, Initials accepted on a valid token and INVALID_TOKEN closes (`net_quic_listener`, `_f64`), where a thousand through `handle`, which makes an answer each time, move it. `handleWindow` answers byte for byte what `handle` answers for each kind (`net_quic_listener`), and every refusal of `net_quic_lifecycle` holds through it. `handle` stays, over `handleWindow`, for callers that keep each answer. |
| H3-4 | Low | `std/net/http3.ts` (`requestFrame`, `uniStep`, `controlStep`), `std/net/http3-server.ts` (`Http3CidIndex`) | **Work that costs only CPU, and the index's hash.** Frames of an unknown or reserved type (§9, §7.2.8), empty DATA frames, a unidirectional stream of an unknown type (asked to stop, then read and dropped, §6.2) and a stream that ends before its type each allocate nothing and are read once, so the work is in proportion to the bytes the client sends, which QUIC's flow control already bounds; none is counted. The connection-ID index hashes an ID with eight bytes of the listener's entropy mixed in, by shifts and exclusive-or, not by a keyed PRF: a client that learned the salt could choose original DCIDs that collide, and a probe run is at most every ID of every slot (five a slot). | **Accepted.** A budget per frame type would refuse conforming clients that grease; the program owns the loop and may close a connection that sends much and asks little. A SipHash over the ID is the follow-up if a measurement shows probe runs growing. |
| H3-5 | Low | `std/net/http3.ts` (`clock`, `awaitsHead`), `std/net/http3-server.ts` (`flushSlot`) | **No clock at the HTTP/3 layer.** QUIC's idle timeout closes a connection that has gone quiet, but a client that keeps trickling bytes, or only sends PING, kept its slot, and one that opened request streams and never finished their HEADERS kept up to `maxStreamsBidi` of them, until the program closed it. | **Fixed.** `Http3Config.idleTimeout` (60 s by default) and `headTimeout` (30 s), each 1 to 2,147,483,647 ms, checked by `Http3Connection` when it is built, and by `openHttp3Server` before it builds the server, which answers either out of range as an `Err`; `HttpServer.listenHttp3` panics at setup on that `Err` (`tests/link/net_http_server_h3_zero_timeout`, an `idleTimeout` of 0). `new Http3Server` checks neither: like the other rules `Http3Connection` checks, they are met at a slot's first Initial, which fails that connection with H3_INTERNAL_ERROR, and only `openHttp3Server` refuses them up front (H3-12). Until examples-strict S9 the constructor panicked on either timeout; a server under one now fails closed instead (`tests/link/net_http3_server_ctor_timeout`, which reads the close under an `idleTimeout` and a `headTimeout` out of range). `Http3Server.flushSlot` asks each slot's `clock(now)` on every flush and files its answer in the timer wheel, so the program writes no timer. The idle clock runs from the slot's last progress: its start, a request head arriving whole, or the last request in hand finishing its head. QUIC traffic, PING and ACK included, is not progress, and a stream reset and opened again does not restart it. A slot with no request open past `idleTimeout` is closed with H3_NO_ERROR; one with a counted request still short of its head is closed with H3_EXCESSIVE_LOAD past `headTimeout` from when the connection last completed a head (or, with none since, from when the clock first saw one waiting), or past `idleTimeout`, whichever is sooner. The head clock is the connection's, not each stream's: a client that completes a new request head more often than every `headTimeout` keeps another stream's HEADERS incomplete as long as it does so, bounded by `maxStreamsBidi` streams, each of which is a request the program is serving. A request whose head arrived is the program's to time: a body that trickles after it is not closed by this clock. The clock starts on the first `next` that finds the handshake chose `h3`, not when this side's control and QPACK streams open: a client whose MAX_STREAMS lets fewer than three of them open still has its requests served, so it is still timed (test: `past both timeouts, the starved trickler is closed with H3_EXCESSIVE_LOAD and the starved idle client with H3_NO_ERROR`, which fails gated on those streams: `expected "263 256 0", got "-1 -1 2"`). A slot the program never calls `next` on has no clock: one it runs another protocol on (the interop server's `hq-interop`) is left to QUIC's idle timeout; the clock had closed the interop runner's `hq-interop` transfer under cross traffic at 60 seconds with H3_NO_ERROR (test: `past idleTimeout, the clock of a connection never asked for an event neither closes it nor asks for a look`; before: `expected "-1 -1 false", got "1010 -1 true"`). The state is five fields of the connection, so it costs a built slot 24 bytes and the pool nothing (`HTTP3_SERVER_SLOT_BYTES`). Tests: `between 400 and 900 ms in, the trickler is closed with H3_EXCESSIVE_LOAD and the idle client is not yet`, `past 1,000 ms, the idle client is closed with H3_NO_ERROR` and `and the active client keeps its slot, every GET answered` in `tests/link/net_http3_server` (`clock.ts`) and `_f64`, which fail with the close removed (before: `expected "2 263 -1", got "3 -1 -1"`); `tests/link/net_http3_server_bad_idle_timeout` and `_bad_head_timeout`, which print `openHttp3Server`'s `Err` for each. Not changed: a slot whose connection closed is freed once its CONNECTION_CLOSE is out, so a client that missed it is answered with a stateless reset rather than the close again (RFC 9000 §10.2.1's closing state is not kept); memory stays bounded either way. |
| H3-6 | Low | `std/net/http3-server.ts` (`flushSlot`) | **A slot the pacer held back was woken long after the pacer's time.** `quicListenerPaceTime` answers an absolute time, `now + pacerDelay`, but `flushSlot` took it for a delay and added `now` again, after narrowing it to an i32. On a clock near 0 that filed the wake about `2 × now` away; on a real clock, milliseconds since the epoch past 2^31, the `toI32` (a `trunc`, which wraps and does not panic) left a value with no relation to either, negative about half the time, so the pacer's time was dropped, or else up to 24 days out. Either way the slot slept to its next QUIC deadline, which with everything acknowledged is the idle timeout. A client that acknowledges every packet woke it with each datagram (aioquic), so nothing showed; curl's quiche goes quiet once everything is acknowledged, and a 100 KB GET stalled at 21,875 bytes until the 30 s idle timer closed the connection (found by the interop run, #487). | **Closed.** The pacer's time is taken as a time, in i64, and the slot is filed at the earlier of it and `quic.deadline()`. A client on an epoch-milliseconds clock that only acknowledges what arrives, with time moved only to the server's `timeout`, gets a 300,000-byte response whole in under a second of the server's clock, and a held-back slot is filed at exactly `now + pacerDelay` (`net_http3_server`, `_f64`, "quiet"). |
| H3-7 | Low | `std/net/http3-server.ts` (`flushSlot`), through `std/net/quic-stream.ts` (`QuicStreams.putNextChunk`, `putResend`) | **A flight could come back empty with bytes to send.** When every byte of a stream's resend range has been acknowledged since it was queued again, `putResend` clears the range and answers nothing, and `putNextChunk` moves on without offering that stream's new bytes; with no other stream to send, the datagram, and so the flight, is empty, and `flushSlot` filed the slot under its deadline with the bytes unsent until the next datagram from the client. Exposed once H3-6 let the pacer's wakes through: in the carrier's echo, bytes declared lost and queued again were then acknowledged, and the 100,000-byte echo waited on the client. | **Closed in the carrier**: an empty flight is asked for once more before the slot is filed, which cannot spin (at most once after each flight sent, inside `flushSlot`'s 64). The carrier's checks pin it: without the second ask the echo stops at 32,969 bytes when the client's acknowledgement leaves nothing in flight (`net_http3_server`, `_f64`, "a POST of 100,000 bytes echoed whole"). `putNextChunk` offering the stream's new bytes after a cleared resend range is the fix at the source, in the QUIC lane's module, which this stage may not edit; the request is recorded in its pull request. Another caller of `quicListenerTakeFlight` or `takeDatagramInto` that stops at the first empty answer is exposed the same way until then. |
| H3-8 | Low | `std/net/http3-server.ts` (`clock`, `serve`, `flushSlot`), through `std/net/quic-recovery.ts` (`fineNow`, `pacerRefill`, `pacerDelay`) | **A response on a fast path waited for the next millisecond.** The pacer counted whole milliseconds: on loopback the smoothed RTT truncated to 0 and was floored at 1 ms, the budget earned nothing until the millisecond changed, and a datagram the pacer held back waited at least one, so one connection's 4 kB GET had a p99 of 1.62 ms against nginx's 232 µs while the server sat 29% busy (measured with [`bench/h3-latency.mjs`](https://github.com/amritk/nish/blob/main/bench/h3-latency.mjs), h2load over HTTP/3 against nginx and a byte-identical copy of the server as the noise band). Nothing here is unsafe; it is recorded because the fix lets a peer change how fast the server sends. *What a peer controls now.* The pacer's rate is 5/4 of the window per `pacerRtt`, a smoothed RTT in microseconds taken from the same samples as `smoothedRtt`; a peer that acknowledges within microseconds, or acknowledges optimistically (QUIC-7 in [quic.md](quic.md)), raises the rate up to a thousand times past what a 1 ms floor allowed. It does not raise what is sent: the congestion window still bounds the bytes in flight, a burst is still at most the initial window, 12,000 bytes (RFC 9002 §7.7), and the anti-amplification limit still holds before the address is validated. Loss detection and the probe timeout still count milliseconds with kGranularity's 1 ms floor, so a sub-millisecond RTT cannot make the server declare loss or probe sooner than before. A large ACK delay slows only the peer's own connection, and is bounded by max_ack_delay once the handshake is confirmed, as `updateRtt` bounds it. *Overflow.* `pacerRefill` counts at most a minute of microseconds and a window of at most 4 GiB, so its product stays inside an `i64`. *A wrong clock.* `clock` is read only when it falls inside the millisecond `now` names; one that is stale, never set or from another clock leaves the pacer on `now × 1000`, as before. A call with a stale `micros` that follows a fresh one inside the same millisecond steps `pacerTime` back to `now × 1000`, and the next fresh call re-earns the span between, under a millisecond's worth; the budget's cap of 12,000 bytes still holds. *The flight quantum.* A paced flight starts only once the pacer holds a millisecond's earning, from one datagram up to `QUIC_LISTENER_FLIGHT_QUANTUM`, 4,800 bytes (`quicListenerTakeFlight`, `quicListenerFlightTime`, `pacerQuantum`): a pacer that earns by the microsecond otherwise sent one datagram per GSO send, and c96m10 lost throughput. It only delays: it never lets more out than the per-datagram credit check allows, and since it is at most 4,800 bytes and the budget holds up to 12,000, the credit it waits for always comes. Before the first RTT sample (333 ms) it is one datagram, so handshake flights, probes and sends under the amplification limit pace as they did; after one, it adds less than a millisecond, and only after a send drained the budget. A CONNECTION_CLOSE waits on it as on the pacer before. `flushSlot` wakes a slot at the flight time, so a slot with something queued is never filed past it ("and the slot is filed at the flight time" in the two `net_http3_server` goldens). *Measured* ([`bench/h3-latency.mjs`](https://github.com/amritk/nish/blob/main/bench/h3-latency.mjs) `--runs 9`): one connection's 4 kB p99 went from 1.55 ms to 225 µs, against nginx's 157 µs. The server is 99 % busy at c96. c96m10 runs at 15.9k req/s against the base's 15.8k (noise ±1.0 %). | **Closed.** The carrier hands the pacer the caller's clock in microseconds (`clock`, set on every connection before `serve` and `flushSlot` call into it). Pinned in `link/net_quic_recovery: exits with 0 and stdout matches expected.out` and `link/net_quic_recovery_f64: exits with 0 and stdout matches expected.out` ("20 µs later, inside the same millisecond, it may go", "the pacer still holds the datagram past a burst of the initial window (§7.7)", "so the loss delay still floors at kGranularity, 1 ms (§6.1.2)", "a micros outside the millisecond now names is not read") and in `link/net_http3_server: exits with 0 and stdout matches expected.out` and `link/net_http3_server_f64: exits with 0 and stdout matches expected.out` ("the server hands its clock in microseconds to the connection's pacer", "and serve hands it to the pacer before any flush"). The flight quantum is pinned in the two `net_quic_recovery` goldens ("with credit for two datagrams a fast connection starts no flight", "and waits for the next millisecond", "with credit for four it sends the four together", "before an RTT sample a flight starts on one datagram: 12000 × 5/4 per 333 ms is 45 bytes a millisecond") and in `link/net_loopback: exits with 0 and stdout matches expected.out` ("http/3: a slot whose pacer has no credit left is woken when it has some, not at its idle deadline"). Anchors are function names. |
| H3-9 | Low | `std/net/http3.ts` (`chargeReset`, `answered`, `requestStep`, `ended`, `streamError`, `answerTooLarge`) | **Resets were not counted.** A client could open a request stream, send its HEADERS and reset it at once, with RESET_STREAM, STOP_SENDING or both, and open the next without limit: the program was handed each request and kept whatever work it started, and QUIC's stream credit, which the connection returns as streams close, bounded only how many were open at a time, not how many came and went. That is rapid reset (CVE-2023-44487) over HTTP/3. Its twin, MadeYouReset (CVE-2025-8671), had the server reset the stream instead: a malformed request, a stream error the client provokes, a field section past the cap (the 431) or a request or body cut short each reset one stream and freed it, with nothing counted. H2-4 closed both for HTTP/2; this connection had no budget at all. CPU and the program's work, not memory: what a request costs the connection is in its slot (H3-2). | **Fixed.** `Http3Config.resetBudget` (100 by default, checked at start-up, 0 to 2^31 − 1) is the connection's `resetCredit`, refilled on `restart`. Each request the client resets or stops, and each the server resets for a stream error, answers with a 431 or finds incomplete, costs one, once a stream however many of those it draws (`chargeReset`, `H3_FLAG_CHARGED`); the one past the budget is the connection error H3_EXCESSIVE_LOAD (RFC 9114 §10.5, 0x107). A response the server ends with a FIN on a request it delivered earns one back, up to the budget (`answered`), as `localEnd` does for HTTP/2. What it does not bound is what H2-4 does not: a client that alternates one answered request with one reset keeps its credit, at one whole response of the server's work per reset; and a 431's request is never delivered, so it is never refunded, and a conforming client that draws `resetBudget` + 1 of them on one connection is closed. Tests in `tests/link/net_http3` and `_f64` (`resets.ts`): `rapid reset: the third the client resets, past a budget of two, closes the connection with H3_EXCESSIVE_LOAD`, `RESET_STREAM alone, three times: H3_EXCESSIVE_LOAD`, `STOP_SENDING alone, three times: H3_EXCESSIVE_LOAD`, `MadeYouReset: the stream errors the client provokes are charged too, and past the budget close the connection`, `a 431 is charged, and never earned back: the third closes the connection`, and up to the budget `two requests the client resets, each with RESET_STREAM and STOP_SENDING, cost one each: the connection still answers` and `a response the server ends earns the budget back: a budget of one takes a reset after every answer, ten times`; `tests/link/net_http3_bad_reset_budget` refuses a negative budget.With `chargeReset` never failing, the five past the budget fail and the four within it pass. |
| H3-10 | Low | `std/net/http3-server.ts` (`build`, `unowned`) | **A failure to get entropy exited the process.** `build` filled `entropy` with `crypto.getRandomValues` before each slot's `QuicConnection` was made, and `unowned` refilled it for each connection accepted. The builtin had no failure answer: a source that failed exited 1, so a server stopped every connection, not only the one being accepted, and relay's strict build reported `http3-server.ts:906` six times, once for each route to `build`. **Now only the accept draws**, handling the `Result` `crypto.getRandomValues` answers since #2559, after the slot is chosen and before it is taken. When the source fails, the Initial is dropped, the partly written `entropy` is zeroed, `starved` counts it, and the slot stays free; the peer may send the Initial again. `build` draws nothing: the slot's connection is made from `entropy` as it stands, which is zeros (each `QuicConnection` zeroes what it copies), and no peer reaches it until an accept seeds it again with `reset` from bytes the source gave, which is read from the code and untested (H3-11). | **Closed.** With a seccomp filter that refuses every `getrandom` but the 16-byte Map seed, an Initial is counted in `starved` with no slot busy and the program exits 0; sent again to the one-slot server, it finds that slot still free and is counted again, where a slot taken before the draw would leave it busy and the count at 1; with the source working, the same Initial takes a slot (`net_http3_server`, `entropy.ts`, "with getrandom refused, the Initial is counted as starved with no slot taken and the room refuses the stream", "with getrandom refused, the same Initial sent again to a one-slot server finds the slot free and is starved again", "with entropy, the Initial takes a slot and the room files the stream"). The filter is seccomp, so these checks run on Linux only and record a skip elsewhere; the helper that installs it first proves it by its own exit status (`--probe`: the refused `getrandom` answers EPERM and the allowed sizes pass), and the checks skip rather than pass when it cannot be installed. The file has no `io-exit` site left (`std-panics`). |
| H3-11 | Low | `std/net/http3-server.ts` (`build`, `unowned`, `connection`, `quic`) | **A built slot's connection holds all-zero entropy until an accept seeds it.** `build` makes each slot's `QuicConnection` from `entropy` as it stands, which is zeros, so its connection IDs and reset tokens before the accept's `reset` are derived from no secret. The accept path seeds a slot with `reset` from bytes `crypto.getRandomValues` gave before the slot is taken, and a slot whose draw fails stays free, so by the code no peer's datagram reaches a connection still built from zeros; a program that calls `connection(k)` or `quic(k)` gets that connection before any accept. No check sends a datagram to a slot built before its first accept and observes that it is dropped or answered from seeded state. | **Open, untested.** The property is read from `unowned` and `build`; a `tests/link` case that builds a slot with `connection(k)`, sends it a datagram for a connection ID derived from zeros, and sees it refused would close it. |
| H3-12 | Low | `std/net/http3-server.ts` (`openHttp3Server`, `build`), through `std/net/http3.ts` (`Http3Connection`, `fault`, `http3ConfigFault`) and `std/net/quic.ts` (`quicConnConfigFits`) | **A server under a configuration its connections refuse started, and failed every client.** Before examples-strict S8c an `Http3Connection` whose `Http3Config` broke one of its constructor's rules (a cap out of range, WebTransport without QUIC datagrams, a request-stream window too small) panicked, so an `Http3Server` under one stopped at the first slot it built, on a peer's first Initial. The constructor then failed that connection with H3_INTERNAL_ERROR and named the rule in `fault`, but `openHttp3Server` checked only the slot count and the two timeouts, and nothing in `http3-server.ts` reads `fault`: such a server answered `Ok`, then closed every connection it accepted with H3_INTERNAL_ERROR and reported the rule to no one. | **Fixed.** `openHttp3Server` now answers an `Err` before it builds anything for a configuration `http3ConfigFault(config, quicConfig)` refuses: the same rules `Http3Connection` checks (the one `http3ShapeFault` both run), read from the stream table and datagram rings `QuicConnection` makes under `quicConfig`, and a `quicConfig` `quicConnConfigFits` refuses, under which every slot's connection gets no streams. `HttpServer.listenHttp3` panics at setup on that `Err`, as it does on the slot count. `new Http3Server` still accepts such a configuration, as before; `openHttp3Server` is the checked opener. A slot count outside 1 to 65,536 and a worker pair out of range are `Err`s of `openHttp3Server` too, pinned by the same case; `new Http3Server` makes a server of no slots of the first (`link/net_http3_server_bad_config`) and panics on the second. *Before and after*: `link/net_http3_server_refused_config` opens a server of 4 slots under each of a field section past half a stream buffer, WebTransport without datagrams, datagrams without WebTransport, a connection window under 16 request streams' field sections, two client unidirectional streams, and a 7-byte stateless reset key, and pins the `Err` each answers (`link/${name}: exits with ${wantCode} and stdout matches expected.out`); before the fix each line was "opened with 4 slots", and the defaults still are. |
| H3-13 | Low | `std/net/http3.ts` (`writable`), through `std/net/quic-stream.ts` (`QuicStreams.write`, `chunkAcked`) | **A held-back response could wait for an H3_WRITABLE that never came.** When a frame header did not fit, the bytes left of it are owed and `writable` writes them as room comes. QUIC names a stream again only while its last write was short (`wantsWrite`). If the room an acknowledgement freed was exactly the bytes owed, that write was taken whole, `wantsWrite` was cleared, and `writable` answered H3_NEED_MORE because no room was left: no later acknowledgement named the stream, and a program that waits for H3_WRITABLE, as `writeData` tells it to, waited until the client gave up or the connection closed. It needs an acknowledgement, or credit from the client, of exactly 1 to a few bytes, so a client could do it only to its own response, which then held its stream and its send buffer. `HttpServer` hid it by offering a waiting response again at every event on its connection, until it stopped doing so (`HttpServerRequest.blocked`, in the same change as this fix). | **Fixed.** When what was owed took all the room, `writable` offers QUIC one more byte, which takes nothing and asks for the event again, as `arm` does after its filler. *Before and after*: `net_http3` (`refusals.ts`, `owedAt`) leaves one byte of room for a three-byte DATA header, then acknowledges exactly two bytes: "the two bytes it waited for go, and fill the buffer again" and "the next room is told of: H3_WRITABLE"; before the fix the second fails. |

**H3-1, the slot a program asks for before a client has taken it.**
`Http3Server.connection(k)`, `quic(k)` and the private `slotAt(k)` under them
build every slot of the pool that is not built yet, 0 through `k`, not `k`
alone. The pool's `conns`, `quics` and `addresses` are dense arrays grown by
`push` in `build`, so slot `k` sits at index `k` only once the `k` before it
exist; building `k` alone would put it at the wrong index, and the accept path
(`unowned`) relies on the same order, taking slots `0, 1, 2 ...` through
`slotAt(used)` once a released slot, taken first from the free list, is not
available. A program that binds state to each slot's connection up front
gets the connection the slot keeps for the whole run, which is why the call
builds rather than answers null. The cost is the per-slot figure above,
189,272 bytes of arena for each slot built, once: `connection(k)` on a fresh
pool costs `k + 1` of them, and `connection(size() - 1)` on a 65,536-slot pool
builds every slot, about 12.4 GB, which is why the arena (not a limit of this
class) bounds it. It is bounded by `size` times the per-slot cost, the same
bound as the H3-1 row, and a slot out of range names slot 0, so a caller cannot make
it build more than the pool holds. The server's own accept path never calls
it with a slot above the next never used one. Recorded here, not changed: the
behaviour is as documented on `connection`.

## Properties verified

Each property below is pinned by a test that fails if it stops holding.

**Every frame, both ways** (`tests/link/net_http3_frame`, `_f64`). RFC 9114
prints no vectors, so each frame is written out by hand from the layouts of
§7.1 and §7.2 — DATA, HEADERS with a two-byte length, CANCEL_PUSH, SETTINGS of
the three pairs this endpoint sends (16,384 as the four-byte varint
`80 00 40 00`), PUSH_PROMISE, GOAWAY, MAX_PUSH_ID, a reserved type of four
bytes, a length of 2^62 − 1 — read from its bytes and written back to them.

A header cut at any byte is not a header yet; a writer answers -1 for a frame
that does not fit or a value no varint holds, and leaves the buffer alone.
SETTINGS: an identifier twice, or one HTTP/2 used with no HTTP/3 setting (0x00,
0x02 to 0x05), is H3_SETTINGS_ERROR; a payload that ends inside a pair is
H3_FRAME_ERROR; unknown identifiers are kept for an extension, the first eight,
and counted past them without being compared. A one-identifier payload of the
wrong length is -1, H3_FRAME_ERROR's case. The error codes are §8.1's table, in
order. A window outside its buffer handed to one of these readers is the
program's mistake, answered without a read: `h3ReadFrameHeader` answers -1,
`h3ReadSettings` H3_INTERNAL_ERROR with the settings reset, and
`h3ReadIdPayload` H3_FRAME_NONE, and a good window after it reads as before
(`link/net_http3_frame_bad_window: exits with 0 and stdout matches expected.out`,
which fails without the first two guards, the header read as cut off (0) and
the settings as some other failure, and no longer compiles with a panicking
window guard back in any of the three, a `window` panic site in a package held
to no panic).
Untested: deleting `h3ReadIdPayload`'s guard outright changes no answer, since
`quicVarintRead` refuses a window past its buffer too; the guard keeps the
payload's end exact rather than narrowed from an overflowed sum.
QPACK's `QpackDecoder.decode`, `receiveEncoderStream`,
`QpackEncoder.receiveDecoderStream` and `encodeField` answer
`QPACK_BAD_WINDOW` (-2) for one, which does not stick
(`net_qpack_bad_window`, `net_qpack_bad_encoder_stream_window`,
`net_qpack_bad_decoder_stream_window`, `net_qpack_bad_field_window`,
`net_qpack_bad_value_window`, each printing 0, -2, then 0 for a good window
again).

**Every connection error, with its code** (`tests/link/net_http3_errors`,
`_f64`, 55 checks, each on a fresh connection, each asserting the code of the
CONNECTION_CLOSE the client receives and that the program was told with
H3_ERROR): a second control, encoder or decoder stream, and a push stream from
a client (H3_STREAM_CREATION_ERROR, §6.2.1, §6.2.2); a control stream whose
first frame is not SETTINGS, unknown or not (H3_MISSING_SETTINGS); the client's
control, encoder or decoder stream ended or reset, and STOP_SENDING for any of
the server's three (H3_CLOSED_CRITICAL_STREAM); DATA, HEADERS, a second
SETTINGS, PUSH_PROMISE or an HTTP/2 type on the control stream, and DATA
before HEADERS, PUSH_PROMISE, SETTINGS, GOAWAY, MAX_PUSH_ID, CANCEL_PUSH or an
HTTP/2 type on a request stream, and HEADERS or DATA after trailers
(H3_FRAME_UNEXPECTED); SETTINGS with a reserved or repeated identifier
(H3_SETTINGS_ERROR); a SETTINGS, GOAWAY or MAX_PUSH_ID payload of the wrong
length, and a DATA, HEADERS or unknown frame or a frame header cut short by
its stream's end (H3_FRAME_ERROR, §7.1); a client's GOAWAY push ID that rises,
a MAX_PUSH_ID that falls, a CANCEL_PUSH past the push IDs allowed (H3_ID_ERROR,
§5.2, §7.2.7, §7.2.3); SETTINGS past `H3_CONTROL_FRAME_MAX`
(H3_EXCESSIVE_LOAD); a Set Dynamic Table Capacity above 0 or an Insert on the
encoder stream (QPACK_ENCODER_STREAM_ERROR), a Section Acknowledgment for a
stream with no section waiting for one, or an Insert Count Increment of 0 or
past what this side inserted, on the decoder stream
(QPACK_DECODER_STREAM_ERROR), and
a field section with a Required Insert Count, a static index past 98 or no
prefix (QPACK_DECOMPRESSION_FAILED).

Requests before the client's SETTINGS are
served, as §6.2.1 allows.

**Every stream error, and the connection lives** (`tests/link/net_http3`,
`refusals.ts`). A malformed request — no `:path`, an uppercase name,
`connection`, `transfer-encoding`, a pseudo-header after a field, `:protocol`
without extended CONNECT, `:status` in a request, a `host` that disagrees, a
bad `content-length`, `te` but `trailers`, `:method` twice — is reset both
ways with H3_MESSAGE_ERROR and never reaches the program (§4.1.2, §4.3); a body
shorter or longer than its `content-length` is H3_MESSAGE_ERROR, which the
program, holding the request, sees as H3_RESET; so are trailers with a
pseudo-header.

A request stream that ends before HEADERS, empty or after an
unknown frame, is H3_REQUEST_INCOMPLETE (§4.1.1). Trailers past the
field-section cap, in the frame or once decoded, are H3_EXCESSIVE_LOAD. A
request on a stream at or past the GOAWAY this side sent is H3_REQUEST_REJECTED
both ways, unseen by the program, and only its response is refused when it
arrived whole (§5.2). Unknown and reserved frames before HEADERS, between DATA
frames and at the end are skipped, and a unidirectional stream of an unknown
type is asked to stop with H3_STREAM_CREATION_ERROR (§6.2, §9).

**A field section past the cap is answered with a 431** (`net_http3`): one
whose HEADERS frame is longer than `maxFieldSectionSize` is skipped unread,
and one that fits its frame but decodes past it (QPACK's own count, §4.2.2),
are each answered with a 431 and the FIN, the rest of the request asked to
stop with H3_NO_ERROR (§4.1.2), and neither reaches the program. The cap is
advertised in SETTINGS, so a conforming client never sends one.

**Cancellation** (`net_http3`): a request the client cancels mid-body with
RESET_STREAM and STOP_SENDING reaches the program as H3_RESET with
H3_REQUEST_CANCELLED, and the server's half ends with the same code; RESET_STREAM
alone abandons the response the same way (§4.1.1); STOP_SENDING alone on a
held response is H3_RESET, answered by QUIC's RESET_STREAM.

**GOAWAY** (`net_http3`): it names the first stream the client has not opened,
so every request in flight finishes; a second never raises the ID; a request
past it is refused; with every request finished and every response byte
acknowledged the connection is done, and the carrier closes it with
H3_NO_ERROR and frees the slot (`net_http3_server`). A client's GOAWAY and
MAX_PUSH_ID are checked and otherwise ignored, since this server never pushes.

**What the program writes is checked** (`net_http3`, `refusals.ts`): a status
outside 200 to 599, a field name that is not a lowercase token, a
connection-specific field, names and values that do not pair, a second head,
DATA or trailers before the head, the FIN or trailers inside a DATA frame the
last write did not finish — each H3_INVALID, and nothing is sent; a stream
that is not an open request of the client's, or one already finished or reset,
is H3_CLOSED; a head past the client's SETTINGS_MAX_FIELD_SECTION_SIZE (as
§4.2.2 counts it) or past a stream's buffer is H3_TOO_LARGE.

`set-cookie`, `cookie`, `authorization` and `proxy-authorization` go as
never-indexed literals (RFC 9204 §7.1.3) and never enter the encoder's dynamic
table: the server's own `date` is the only field it inserts.

**Back-pressure** (`net_http3`): a 200,000-byte POST in DATA frames of 50,000
bytes reaches the program at most 16,384 bytes at a time while the client
never sends past the credit QUIC gave it, and comes back whole through a
32 KiB send buffer, in DATA frames of at most `writeChunk`, H3_WRITABLE
naming the stream each time acknowledgements free room.

One `writeData` of 20,000 bytes goes as two frames and is taken whole: a call
answers short only when the buffer filled, so the event the program waits for
always comes, also when the first room freed goes whole to the rest of a frame
header (H3-13, fixed).

A HEADERS frame that must go whole and does not fit pads the buffer with a
reserved frame the client skips, sized to fill the room exactly — its length
written in a longer varint where the shortest would leave a byte over, as RFC
9000 §16 allows — so that QUIC names the stream once there is room (`arm`);
trailers on streams with 0, 1, 66 and 300 bytes of room all arrive after their
body, the padding skipped (66 is where the shortest length would have left a
stray byte in the stream).

A GOAWAY goes whole or not at all, and
not again when its ID has not fallen.

**Concurrency** (`net_http3`): twelve requests open at once, ended in reverse;
two large responses interleaved; each whole.

**The carrier** (`tests/link/net_http3_server`, `_f64`): a handshake across
loopback through the listener into a slot; requests, a 100,000-byte echo and
a 300,000-byte response the pacer lets out over time, in GSO flights; a client
whose handshake chose another ALPN closed with CRYPTO_ERROR
no_application_protocol (0x0178) before any HTTP/3 byte, and its slot freed
(RFC 9114 §3.1); an Initial when every slot is taken dropped and counted; the
datagrams of H3-3 dropped, or answered, for nothing.

**One batch carries every slot's datagrams, and no slot pays for another's**
(`tests/link/net_http3_server`, `_f64`, `batch.ts`). `flush` writes the
datagrams of every connection that has something to send into one buffer and
hands them to the kernel up to eight messages a call. A message the kernel refuses stops such a
call, so what it did not take is sent one message at a time, and a refused
message costs only its own connection: with a client the kernel will not send to
in a slot between two others, the slot below it and the slot above it both get
their answers in the same flush. Each datagram goes to the address of its own
connection. When the buffer has less room left than the longest flight the pacer
allows (eleven datagrams), it is sent and starts empty again. So where a slot
falls in the batch never changes what it sends: no flight is cut short, which
would leave the pacer refusing the rest until a timer. Eight clients with 14,000
bytes each, and eight with 10,600, all get everything in one flush.
Every datagram keeps its connection's ECT(0) mark. A CONNECTION_CLOSE queued
behind other clients' datagrams leaves in the same flush. A flush keeps 0 bytes
of the arena (`loopback.ts`: a handshake into a slot taken before, and a client
taking a slot released, each keep none). Congestion control, pacing and the amplification limit count a
datagram when the connection hands it over, as before; the second and later
flights of one connection are sent at once and not held, and the first
one's result is known only when the batch leaves, so a connection whose address
the kernel refuses, or that meets a full socket, has at most one more flight
counted as sent, and lost, than one send a flight had.

The connection-ID index keeps every ID found across removals in the middle of
probe runs, never files one twice or one over 20 bytes; the timer wheel answers
the earliest deadline, files one past its horizon at the horizon and again when
it comes round (a whole turn away after a tick, never "due now", so the loop
does not spin), and runs at most its 2,048 buckets in one `tick`, from a turn
ago when it is called late.

A connection closed while its pacer has no credit still sends its
CONNECTION_CLOSE before the slot is freed. A client on a clock in epoch
milliseconds that sends only to acknowledge what arrived, with time moved
only to the server's `timeout`, gets a 300,000-byte paced response whole, and
a slot the pacer holds back is filed at `now + pacerDelay` (H3-6).
The clock the carrier is given in microseconds reaches each connection's
pacer (H3-8).

**One date on every final head** (`net_http3`, `dates.ts`; `net_http3_server`;
and their `_f64` twins; written against `main` at `f8643b9`, cited by function
rather than by line). `writeHead` puts the connection's `date` straight after
`:status` on every final head, a refusal's 431 included, and never on trailers
(HTTP/3 has no 1xx for a program to send); a program's own `date`
(`http3NamesHoldDate`, which matches any ASCII case) is sent instead, so a head
never carries two. A mixed-case `Date` never reaches it: `respond` refuses an
uppercase name with `H3_INVALID` (§4.2). Two of the program's own were sent as
they came until #696; `httpFieldsCheckOutgoing` now refuses a second `date`
(`HTTP_FIELDS_DATE_REPEATED`, RFC 9110 §5.3), so `respond` answers
`H3_INVALID` and writes nothing (`net_http_date`, `net_http_fields` and their
`_f64` twins; before: the head went out with both).

The date counts against the client's SETTINGS_MAX_FIELD_SECTION_SIZE as any
field does, 65 bytes (RFC 9114 §4.2.2): a head that fits a limit of 107 bytes
exactly without it is refused with `H3_TOO_LARGE` with it. The server's own 431
counts 42 bytes bare and 107 with the date, so `answerTooLarge` sends it
without the date to a client whose limit has room only for the bare one, rather
than resetting the stream with H3_EXCESSIVE_LOAD. The size counted is the
field's whatever its encoding (RFC 9114 §4.2.2), so a date sent as an index
counts the same 65 bytes. A bare `Http3Connection` is given no date and sends
none.

The date is the second the program's answer is written in, however late that is:
`HttpServer` takes the connection for a head through `Http3Server.connection`,
which reads the clock, and for a body, a reset or a generation check through
its own `h3Conn`, which does not (`net_http_server_carriers`, "HTTP/3, late
answers": three answers held for over two seconds with no turn of the loop,
one of them streamed).

The answers `HttpServer` writes by itself inside its HTTP/3 turn (`h3Turn`),
a refusal for instance, are different: the turn reads the clock once and holds
it, so a turn that crosses a second stamps the earlier one on the heads it
writes after the crossing. It did the same before `h3Conn`.

**The date is the one entry of a QPACK dynamic table** (`net_http3_file_date`
and its `_f64` twin). `QpackEncoder` sends the date as a literal the first time
it meets one, inserts it for the second response of the same second
(`offerDate`), and names it with one byte once the client has acknowledged the
insert (`holdsDate`). What the client controls is bounded:

- **No stream is ever blocked.** A section names the entry only when the
  client's Known Received Count covers every insert, so this side needs no
  SETTINGS_QPACK_BLOCKED_STREAMS and never counts on one.
- **The table is at most three dates**, 195 bytes, however large a capacity the
  client allows (`QPACK_DATE_ROWS`), and off below 65 bytes.
- **An entry in use is never evicted.** A client that does not acknowledge its
  inserts or its sections keeps the table as it is: the next dates go out as
  literals, and nothing waits. The state is fixed arrays: 128 sections waiting
  for an acknowledgment (`QPACK_SECTIONS`), one a place, and a stream whose
  place is taken sends a literal.
- **An acknowledgment of nothing closes the connection**
  (QPACK_DECODER_STREAM_ERROR): for a stream with no section waiting, or an
  increment of 0 or past the inserts made.
- **An insert is written whole or not at all**, and only with room on the
  encoder stream, so a client that stops reading it gets literals.
- **`restart` empties the table** (`QpackEncoder.reset`), so the slot's next
  client starts with none.

`Http3Server` points every slot at its one `HttpDate`, refreshed at
`connection(slot)` and `ready()`, so a date is at most one turn of the
program's loop stale. Connection after connection through one slot, the pinned
clock a second on for each, keeps the arena at zero after the first; two slots
answered in one second share one format. Tests: `link/net_http3: exits with 0
and stdout matches expected.out`, `link/net_http3_f64: exits with 0 and stdout
matches expected.out`, `link/net_http3_server: exits with 0 and stdout matches
expected.out`, `link/net_http3_server_f64: exits with 0 and stdout matches
expected.out`.

**Caps, all fixed at start-up** (`Http3Config`, the QUIC configuration, the
pool's size): the field section (`maxFieldSectionSize`, 16,384, which must fit
half a QUIC stream buffer with a frame header — checked when the connection
is made, since a HEADERS frame is read once all of it is in and QUIC raises a
stream's credit only once half a buffer is read, so a larger frame could stall
— and sizes the section buffer and the decoder's limit; the QUIC
connection's window must likewise hold one such frame on every request
stream twice over), the body chunk
(`bodyChunk`, 16,384, the `data` buffer), the DATA frame written
(`writeChunk`, 16,384), a control frame (`H3_CONTROL_FRAME_MAX`, 1,024 bytes),
the unknown settings kept (`H3_SETTINGS_KEEP`, 8), the client's unidirectional
streams and this side's own (at least 3 each, checked), the slots, the
datagrams one `receive` reads (`H3_SERVER_RECEIVE_BURST`, 256) and the answers
to unowned datagrams (`H3_SERVER_ANSWER_BURST`, 16, one per
`H3_SERVER_ANSWER_INTERVAL`, 100 ms), and the slot's two timeouts
(`idleTimeout`, 60,000 ms, and `headTimeout`, 30,000 ms).

**A slot's clock** (`net_http3_server`, `clock.ts`, and `_f64`; H3-5). Three
clients on one clock against a server with `headTimeout` 300 ms and
`idleTimeout` 1,000 ms: one sending a GET every 20 ms, one trickling a
request's HEADERS frame a byte a step, one sending only PING. The trickler is
closed with H3_EXCESSIVE_LOAD between 400 and 900 ms, the PING-only client
with H3_NO_ERROR past 1,000 ms, and the active client keeps its slot with
every GET answered. With the close removed the slot count stays at 3 and both
codes at -1.

A cap out of range does not panic. `Http3Connection` sets `fault` to the
rule it breaks and fails the connection with H3_INTERNAL_ERROR, QUIC
closing, at once and on every `restart`; it sizes its buffers to one byte
and tracks no stream. Each of `net_http3_bad_config`, `_bad_body_chunk`,
`_bad_write_chunk`, `_bad_reset_budget`, `_bad_uni_limit`,
`_bad_local_limit`, `_bad_credit`, `net_webtransport_bad_sessions`,
`_bad_datagrams` and `_bad_datagrams_off` prints `refused, closing: yes`
and the fault and exits 0. `net_http3_bad_body_chunk` also prints that
`errorCode` is H3_INTERNAL_ERROR and the QUIC connection is closed, and that
after `quic.reset` and `restart` the connection is failed again the same way,
QUIC closed once more. `Http3Server`'s constructor makes a server of no slots of a slot count out of
range, which accepts nothing (`net_http3_server_bad_config`), and `openHttp3Server` answers a slot count,
a worker pair or a timeout out of range as an `Err` before it builds anything
(`net_http3_server_bad_idle_timeout`, `net_http3_server_bad_head_timeout`), and a
configuration the connection's rules refuse the same way, naming the rule its
`fault` would (`net_http3_server_refused_config`, H3-12, fixed). A write's window outside its buffer is
not a panic: `writeStream`, `writeData` and `writeDataWhole` answer
H3_INVALID before anything about the stream is asked
(`net_http3_write_window`, which prints -22 and exits 0).

Every counter a peer drives saturates: requests rejected, sections answered
431, stream errors, connections accepted, Initials refused, answers limited,
sends failed, unknown settings dropped.

**No lookup grows with a table.** A stream's state is found through the QUIC
connection's own hash index (`QuicStreams.slotOf`), a datagram's slot through
the carrier's connection-ID index, and a timer through the wheel's bitmap;
nothing scans the slots or the streams per frame or per datagram.

**Nothing on the request path allocates** (`net_http3`, `arena.ts`, every
server call measured on its own with `Arena.used()`): 200 requests on a warm
connection — HEADERS and 1,000 bytes of DATA in, a 200 with two fields and
1,000 bytes out, ACKs and credit — keep 0 bytes; six connections through one
slot keep 0 bytes for the reset and 0 for everything after each handshake
(the client's streams, SETTINGS, ten requests, the close), from the second
on; through the carrier, five connections in one slot keep 0 bytes for each
handshake and 0 after it, from the second on (`net_http3_server`).

The slot itself, built on the first Initial accepted into it and kept (`net_http3_server`, "the first client builds one slot, and takes it"): HTTP/3 adds 1,344
bytes of buffers at the defaults (the control frame, scratch) and 108 bytes
per QUIC stream slot to the QUIC slot's own (QUIC-3); the body chunk and the
field section, 16,384 bytes each at the defaults, are lent per event from
pools the carrier shares across its slots (see below), so an idle slot holds
neither.

On the interop server (80 stream slots, 64 KiB of stream credit),
the resident memory an HTTP/3 slot adds went from 12,462 kB to 254 kB. Add
the decoder's and the field copies' growth to the largest
section seen (H3-2).

**A slot's address is the program's to trust only once QUIC validates it**
(#806). `Http3Server.addresses[slot]` is the source of the slot's first
datagram, which anyone may forge; `quic(slot).addressValidated` says when
RFC 9000 §8.1 has proven it, by a Handshake packet or, with `retry` on, a
Retry token the listener checked.

The relay of `examples/relay`, which caps sessions per address with `retry`
off, claims an address's place only from that point, so Initials that name a
real client's address and never answer the server's flight hold a slot each
until the hello deadline, and none of the address's places (`net_relay_forged`,
"they hold no place of the address and no global place, and none is shed", "two
clients from that address then open sessions under its cap of two"); a
validated client past the cap is still refused ("a third validated client from
it is refused").

After the handshake the slot's
address follows the client when its NAT rebinds (QUIC-11 in
[quic.md](quic.md)), first to an address not yet validated; the relay keeps
the address it counted the session under, so a move neither frees nor takes a
place.

The trade-off: before validation nothing caps an address. With `retry` off,
one real address, forging nothing, can open every slot of the pool
(`maxSessions + spareSlots`, 4,160 by default) and hold each until the hello
deadline, each answered within QUIC's amplification limit; when the cap was
claimed at the first Initial it held one address to `maxPerPeer +
spareSlots`. Forged sources could fill the pool that way already; now no
forging is needed.

`retry` on closes both this and the hole of #806, at a
round trip's cost to every client: the listener answers an Initial without a
valid token with a Retry and gives it no slot (`net_relay_forged`, "with
retry on, each of four Initials without a token is answered with a Retry",
"and none of them holds a slot"). The relay ships with `retry` off.

## Panic sites

WP82 took the four files off the panic ratchet's to-fix list. A site is one
place the compiler would insert a panic (`build/nish --emit-panics`): an index,
an arithmetic overflow, a `slice`, a divide, an explicit `panic`. Counted
without the sites the prover discharges:

| File | Before | After | What is left |
| --- | --- | --- | --- |
| `std/net/http3-frame.ts` | 21 | 0 | none: the three exported readers answer a failure code for a window outside its buffer (WP88 S3, where they passed it on to their caller as three `window` sites); `h3CheckWindow`, the panicking guard `examples/relay` called, is gone since WP88 S5: the relay tests its windows inline and answers a code (`link/net_relay_frame_window`, `net_relay_encode_window`, `net_relay_grant_window`, `net_relay_json_window`: each exits 0 and matches its expected.out, which a window read without the test does not) |
| `std/net/qpack.ts` | 38 | 1 | `qpackPushStreamCancellation`'s stream ID; the five window sites (`QpackDecoder.decode`, `receiveEncoderStream`, `QpackEncoder.receiveDecoderStream`, and `encodeField`'s name and value) answer `QPACK_BAD_WINDOW` since WP88 S3; a negative `QpackDecoder` limit is refused by every `decode` with `QPACK_REASON_LIMIT` (examples-strict S8c) |
| `std/net/http3.ts` | 248 | 0 | none: a configuration out of range fails the connection and names the rule in `fault` (examples-strict S8c) |
| `std/net/http3-server.ts` | 153 | 1 | the constructor's one fault contract, `quicWorkerCheck` (a fault contract since examples-strict S8c, `quicWorkerFault` its test), passed on to the constructor's caller. A slot count out of range makes a server of no slots and a bad timeout fails each connection, both without a panic (examples-strict S9). `openHttp3Server` runs `http3ConfigFault`, `http3ServerSizeFault` and `quicWorkerFault` first and answers an `Err` for any of them, so it cannot panic. `http3ServerListener`'s fault arm repeats the worker check for the prover, never runs, and has no test. The two runtime exits when `crypto.getRandomValues` failed are gone (H3-10) |

Every `panic` left checks an argument the program passes: a stream ID, or a
server's worker pair. None is reached by a byte a peer sends. The server's
own guards prove every range it hands `udpRecvFrom` and `udpSendTo` inside its
buffer, as told below. Its two `io-exit` sites, the runtime's exit when the
system could not supply random bytes, are gone: the accept draws with
`crypto.getRandomValues` and drops the Initial when it answers `Err` (H3-10). Every other site is
either proven or now returns a result. Where an index or a length comes from
the wire (a varint, a frame length, a QPACK prefix or string length, a table
reference), a value that does not fit is refused with the code the protocol
already gives it: H3_FRAME_ERROR, H3_SETTINGS_ERROR,
QPACK_DECOMPRESSION_FAILED, QPACK_ENCODER_STREAM_ERROR or
QPACK_DECODER_STREAM_ERROR, each sent as the
connection's CONNECTION_CLOSE. `link/net_http3_malformed` feeds ten
malformed inputs to the frame reader and the QPACK decoder and exits 0
(`link/net_http3_malformed: exits with 0 and stdout matches expected.out`).
Seven are answered with their protocol code, one of them a dynamic-table
reference refused for `QPACK_REASON_DYNAMIC`. The other three are the
readers' own answers: -1 for a GOAWAY payload with a byte after its
identifier, 0 for a frame header not yet whole, and 9, the header's size,
for one claiming the largest length a varint holds.

**From examples-strict S8 to WP88 S5** `h3CheckWindow` had the window
guard's shape (`src/contracts/window.ts`), so a caller's window over its own
buffer was a `window` site the prover discharged where it could, not the one
`panic` inside the guard every caller reached; WP88 S5 removed it once
`examples/relay`, its last caller, tested its windows inline. A program that
built `nish/net` as a dependency (relay) saw its calls proven or forwarded. The sweep above builds
each module as the root package, where an exported forwarder keeps its own
guard call as an unproven `window` site (`link/window_contract_proven`): the
three in `http3-frame.ts` (`h3ReadFrameHeader`, `h3ReadSettings` and
`h3ReadIdPayload`) were such sites until WP88 S3, which has each check its
window inline and answer a failure code. `Http3Connection.writeStream`, `writeData` and
`writeDataWhole`, and `WebTransport.close`, `write` and `sendDatagram`, do not
call the guard: a window outside `buf` is a failure their callers already
handle, so they answer H3_INVALID and count no site
(`net_http3_write_window`, `net_webtransport_stream_window`,
`net_webtransport_whole_window`, `net_webtransport_close_window`,
`net_webtransport_datagram_window`; `net_webtransport_write_window` calls
`WebTransport.write` itself on a stream that layer does not hold, so it
prints -32 for a window inside its buffer and -22 for one outside it, and
-32 for both once the guard is removed). `http3-server.ts`'s
receive now hands `udpRecvFrom` the whole of `rx`, and its guard refuses a
length past `rx`'s 65,536 bytes, so its range is proven; `send` hands
`udpSendTo` only `buf[at .. at + len)`, checked against `buf`, and windows of it
its datagram loop keeps inside that range, so those are proven too and the server
counts no `slice` site, where it counted four. The batch's windows are checked by
the runtime, which answers an error for one outside `buf` and never panics.

Where a guard cannot fail, a comment says why: the index is below a length
read on the line before, or the slot is one the connection numbered. Where
the function has an answer for "nothing to do", the guard returns it; most
of `controlStep`'s guards answer H3_NEED_MORE this way. The guards in
`requestStep`, `requestFrame`, `fieldSection` (a failed field copy
included), the `again` ring (`stepAgain`), and `controlStep`'s check of a
read's length fail the connection with H3_INTERNAL_ERROR instead, so a
broken invariant there closes the connection rather than leaving it open
with a stream dropped. `Http3Server` takes a
slot only after the guards on it pass.

These changes alter what a caller sees:

- `Http3Connection.share` used to panic when it was given pools whose buffers
  were the wrong size for this connection. It now leaves them and keeps its
  own pools. `Http3Server` always passes pools of the right size.
- The `Http3Connection` constructor now checks the QUIC bidirectional
  stream limit, 0 to 1,024, as it already checked the unidirectional and
  local ones: past it, the connection fails like any cap out of range. `quicConnConfigFits` caps each stream kind at
  `QUIC_CONN_MAX_STREAMS` (1,024), so no connection built by
  `std/net/quic.ts` reaches it. With the three limits checked, the stream
  table `QuicStreams` builds holds at most 3,072 slots, the bound the
  per-slot tables are sized to, so the constructor needs no check of its
  own on the slot count. The connection-window check divides where it
  multiplied, so a large limit cannot overflow it.
- The idle and head deadlines in `Http3Connection.clock` are now summed in
  `f64` (`http3Deadline`). That sum is exact for any clock below 2^53 ms and
  saturates at `i64`'s maximum, where the `i64` sum would have overflowed.
- `writeHead` stops adding to its section-size estimate once it passes 2^30
  bytes. A section that large is already past any stream buffer, so it is
  refused either way.
- Each slot now keeps one `contentLeft` count, the content-length bytes still
  owed, in place of the running body total and the declared length. A body
  longer or shorter than its `content-length` is still H3_MESSAGE_ERROR on
  the request.
- QPACK's field copies are kept in power-of-two size classes. A class above
  2^15 bytes, reached only under a field cap larger than the default 16,384,
  now starts its buffer at 2^15 bytes and grows it as it fills.
- `Http3Server.serve` now ignores a slot outside the pool. It used to panic
  on one.
- `Http3Server.tick` now returns without running timers when `now` is at or
  past 2^50 ms. The old code ran them, and panicked at `i64`'s maximum. A
  millisecond reading of the monotonic clock stays below 2^44.
- `Http3Server` sets a slot's state before it restarts or releases the
  slot's connection. The connection reads neither field.
- A window outside `buf` passed to `Http3Connection.writeStream`,
  `writeData` or `writeDataWhole`, or to `WebTransport.close`, `write` or
  `sendDatagram`, answers H3_INVALID (-22) where it used to panic
  (examples-strict S8). `WebTransport.write` checks its window before it
  looks up stream `id`, so such a window on a stream this layer does not hold
  answers H3_INVALID where it used to answer H3_CLOSED.
- A configuration that breaks one of the `Http3Connection` constructor's
  rules, a cap out of range, no longer panics (examples-strict S8c). The
  connection is failed with H3_INTERNAL_ERROR from the start and on every
  `restart`, and its new `fault` field names the rule in the words the
  panic used (the ten `bad_*` cases above).
- `QpackDecoder` keeps a negative field-section limit, where it panicked,
  and every `decode` under it answers QPACK_DECOMPRESSION_FAILED with
  `QPACK_REASON_LIMIT` (13) before reading a byte, even for a section with no
  fields (`net_qpack_bad_limit`: a limit of 0 accepts the empty section, -1
  refuses it twice with reason 13; with the refusal removed, -1 accepts it).
- `QpackEncoder` reads every string's length, and checks both windows,
  before it writes the first byte of a field line, so a window outside its
  array writes no part of the field. Before, `qpackPushString` checked its
  window again after the length prefix was out, since `out` may be the
  source, and on that test's failure left the prefix with no string after
  it. The prefix is now followed by `hpackHuffmanAppend`, `hpackHuffmanEncode`
  without the window check, which codes only octets inside its source.
- Untested arms of examples-strict S8c, each read from the code: no test
  reaches them, since every caller passes a window its own parse proved.
  `Http3Connection` answers H3_INTERNAL_ERROR where what `readData` read
  from a QPACK encoder or decoder stream (`n > data.length`) or a field
  section (`length < 0 || length > section.length`) would run past its
  buffer; `qpackReadString` answers
  QPACK_REASON_TRUNCATED for a string window outside its input after the
  length prefix was checked against it; and `QpackEncoder.encodeLine` writes
  nothing for a name or value window outside its array, and
  `qpackStringLength` answers the raw length for one, both tests kept for the
  prover though `encodeField` checked both windows first. A configuration the constructor
  refuses is answered as an `Err` by `openHttp3Server` before any connection
  is made (H3-12, fixed).

`Http3Connection` gained one public field, `fault`; no signature changed.

## What is and is not wiped

HTTP/3 holds no key material: the packet keys are QUIC's and TLS's
(`docs/security/quic.md`, QUIC-1, QUIC-2). The carrier takes the signing key
as a `Secret` on each `receive` and keeps nothing of it; its per-connection
entropy is wiped by `QuicConnection` as soon as it is copied. The
connection-ID index keeps eight bytes of the listener's entropy as its salt
for the server's life, and `Http3Server.stop` wipes it with the listener's
seed and the configuration's static keys (QUIC-5). The carrier signs
through one `TlsKeySigner`, which signs with P-256 or RSA-PSS as the
configuration's `signatureScheme` says ([tls.md](tls.md),
[crypto-rsa.md](crypto-rsa.md)); H3-1's figures of 0 bytes a handshake
were measured under P-256, and an RSA-PSS handshake's arena use is not
measured. Under the RSA certificate, a third-party QUIC client, OpenSSL's
`s_client -quic` (3.2 or later), shakes hands with the listener; it sends no
HTTP/3 request, so the requests the RSA listener answers in a test are the
in-repo client's ([tls.md](tls.md), "A production handshake also signs with
RSA-PSS", lists the checks and what skips). No QUIC check offers that
listener only `ecdsa_secp256r1_sha256` and expects a refusal, as the TCP
half's "an s_client offering only ecdsa_secp256r1_sha256 is refused with
handshake_failure" does; that gap is untested. What
the connection holds is application data — request field sections in
`section`, the decoder's buffer and the field copies, bodies in `data` — which
may carry credentials (`cookie`, `authorization`).

`data` and `section` are fixed-size buffers lent from pools an `Http3Server`
shares across its slots (a standalone `Http3Connection` makes a private pool of
one each): `section` for the one read and decode of a HEADERS frame, `data` for
the window an `H3_DATA` event hands the program, kept across the `H3_DATA`
events of a body read chunk by chunk and given back by the first `next()` call
that answers any other event.

Each is zeroed over the extent it was written as it goes back
(`BufferPool.give`, a plain fill the next borrower's reads keep), so the next
connection, or the next request of this one, borrows no byte of the last; the
QUIC stream buffers under them are lent and zeroed the same way (QUIC-3 in
[quic.md](quic.md)). The fill is `give`'s and not `giveSecret`'s `secureZero`:
a later borrower reads the buffer, so the fill is no dead store `-O2` may drop,
and `secureZero` clears all 16,384 bytes where the fill costs the bytes the
request wrote; before pooling, neither buffer was wiped at all.

A give the pool refuses (it answers `false` and keeps nothing) fails the
connection with `H3_INTERNAL_ERROR`; only a caller that shares the pools and
gives back a buffer it did not borrow reaches that
(`tests/link/net_buffer_pool_misgiven`). A buffer a shared pool does not have
fails the connection the same way: each borrow is `BufferPool.tryTake`, and its
`null` is `H3_INTERNAL_ERROR` rather than `take`'s panic
(`tests/link/net_buffer_pool_spent`).

`WebTransportSession.data` is `h3.data` itself during a `WT_STREAM_DATA`
event, not a copy, so it is lent and given back with it and is valid only
until the next `next()`. Anchors, by name (line numbers drifted and the commit they were taken at
is not on `main`): `Http3Connection.next`, `giveData` and `giveSection` in
`std/net/http3.ts`, `WebTransportSession`'s alias of `h3.data` in
`std/net/webtransport.ts`, and `Http3Connection.share` in `std/net/http3.ts`, and `Http3Server.release` and
`Http3Server.stop` in `std/net/http3-server.ts` (the slot's give-back on release and stop). Not wiped: the decoder's buffer and the field
copies, which are the slot's own and overwritten by the next section, and a
pooled buffer while it is lent. A
credential the server sends is never indexed, and the only value the dynamic
table ever holds is the server's own `date`, so none sits in a compression
table where a peer could probe it.
