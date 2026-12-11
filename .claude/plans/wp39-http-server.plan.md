---
name: WP39 — the HTTP server, follow-ups and open decisions
overview: Every WP39 roadmap stage is built except G9 (WebTransport pin, deferred) and three G7 additions to the nish/net/http-server façade that WP71's HttpArena profiles need (HTTP/1.1 over TLS, WebSocket, h2c by preface). Open issues add HTTP/1 pipelining, bench-record gaps, an HTTP/3 pacer cost and a few acceptance gaps. E9, the TechEmpower submission, is retired.
spec: docs/wp39-http-server.md
priority: 80
labels: [ready]
issue: 1850
stages:
  - id: g7-h1-tls
    title: WP39 G7 — HTTP/1.1 over TLS on the nish/net/http-server façade
    goal: HttpServer gets listenHttp1Tls, which runs Http1TlsServer beside listenHttp2Tls on its own port, so one handler answers HTTP/1.1 over TLS as it answers every other version.
    verification: node tests/run.js net_http_server && node tests/run.js net_http1_server && node tests/run.js net && node scripts/security-scope.mjs && npm run lint
    issue: 2010
    todos:
      - id: g7-h1-tls-listener
        content: Add HttpServer.listenHttp1Tls in std/net/http-server.ts over Http1TlsServer, with its slots, limits, Alt-Svc and timeouts as listenHttp1 has them — see WP39 G7 HTTP/1.1 over TLS
        status: pending
      - id: g7-h1-tls-tests
        content: Add tests/link/net_http_server_h1_tls with a positive round trip and an ALPN-mismatch negative, plus the warmed-request zero-allocation check — see WP39 G7 HTTP/1.1 over TLS
        status: pending
      - id: g7-h1-tls-docs
        content: Amend docs/http-one-handler.md §4.2 F2, docs/security/http-server.md and the docs/guide page for the façade — see WP39 G7 HTTP/1.1 over TLS
        status: pending
  - id: g7-websocket
    title: WP39 G7 — WebSocket on the façade's HTTP/1.1 listener
    goal: A program on nish/net/http-server accepts a WebSocket upgrade on an HTTP/1.1 listener (cleartext and, once g7-h1-tls lands, TLS) and sends and receives messages through the façade, as Http1Server's acceptWebSocket does today.
    verification: node tests/run.js net_http_server && node tests/run.js net_http1_server && node tests/run.js net && node scripts/security-scope.mjs && npm run lint
    issue: 2011
    todos:
      - id: g7-ws-api
        content: Add the façade's WebSocket surface in std/net/http-server.ts over Http1Connection.acceptWebSocket and its H1_WS_MESSAGE and H1_WS_CLOSE events — see WP39 G7 WebSocket
        status: pending
      - id: g7-ws-tests
        content: Add tests/link/net_http_server_ws with an echo round trip, a refused upgrade on an HTTP/2 or HTTP/3 request and a malformed-frame close — see WP39 G7 WebSocket
        status: pending
      - id: g7-ws-autobahn
        content: Run the Autobahn WebSocket suite against a façade echo server in the interop job — see WP39 G7 WebSocket
        status: pending
      - id: g7-ws-docs
        content: Record it in docs/http-one-handler.md, docs/security/http-server.md and the façade's docs/guide page — see WP39 G7 WebSocket
        status: pending
  - id: g7-h2c-preface
    title: WP39 G7 — an h2c peer taken by its preface on the façade's HTTP/1.1 listener
    goal: A listenHttp1 that opts in hands a connection whose first bytes are the 24-byte HTTP/2 preface to the h2c carrier and serves every other connection as HTTP/1.1, so one port speaks HTTP/1.1, WebSocket and cleartext HTTP/2.
    verification: node tests/run.js net_http_server && node tests/run.js net_http2_cleartext && node tests/run.js net && node scripts/security-scope.mjs && npm run lint
    issue: 2012
    todos:
      - id: g7-h2c-preface-option
        content: Add the opt-in to listenHttp1 in std/net/http-server.ts, off by default, that reads up to the preface's 24 bytes and routes the slot to Http2CleartextServer or Http1Server — see WP39 G7 h2c by preface
        status: pending
      - id: g7-h2c-preface-tests
        content: Add tests/link cases for an h2c peer, an HTTP/1.1 peer and a request starting PRI on an opted-in port, and an h2c peer refused on a default port — see WP39 G7 h2c by preface
        status: pending
      - id: g7-h2c-preface-docs
        content: Amend docs/http-one-handler.md §4 (no sniffing, unless opted in), docs/security/http-server.md and docs/security/http2-cleartext.md, and the façade's docs/guide page — see WP39 G7 h2c by preface
        status: pending
  - id: g9-webtransport-pin
    title: WP39 G9 — move WebTransport's pin when Chrome moves past the draft
    goal: The WebTransport draft pin follows Chrome's, with the interop job green against the new draft.
    verification: node tests/run.js webtransport && npm run lint
    status: pending
    labels: [deferred]
    issue: 1867
    todos:
      - id: g9-pin
        content: Move the draft pin in std/net webtransport once Chrome ships past it, and rerun the Chrome interop job — see WP39 G9
        status: pending
  - id: h1-pipelined-stream-end
    title: WP39 H1 — a streamed response finished by length must not drop the next pipelined request
    goal: An async streaming HttpHandler response that writes its full Content-Length body, yields, then ends keeps the next pipelined request, and both responses arrive in order.
    verification: node tests/run.js net_serve && node tests/run.js net_http1_server && node tests/run.js net_handler && npm run lint
    status: pending
    issue: 1556
    labels: [needs-decision]
    todos:
      - id: h1-pipelined-test
        content: Add a tests/link case with an async streaming handler, a fully written body, a deferred end and a pipelined second request — see WP39 H1 pipelined stream end
        status: pending
      - id: h1-pipelined-fix
        content: Apply the chosen fix in HttpHandler.drive in std/net/handler.ts or Http1Connection.nextRequest in std/net/http1-server.ts — see WP39 H1 pipelined stream end
        status: pending
  - id: http1-hot-block
    title: WP39 H1 — an inline read-buffer header and a slot-indexed hot block for http1-server
    goal: Both ideas are measured with bench/http1-conn and either adopted with a gain beyond the noise band or recorded as no gain.
    verification: node tests/run.js net_http1_server && bash bench/http1-conn/misses.sh && npm run lint
    status: pending
    issue: 1225
    todos:
      - id: inline-buffer-header
        content: Try the lent read buffer's start and capacity inline in the connection's hot block in std/net/http1-server.ts and measure D1 misses and ns per request — see WP39 H1 hot block
        status: pending
      - id: soa-hot-block
        content: Try a struct-of-arrays hot block on Http1Server indexed by slot and measure it the same way — see WP39 H1 hot block
        status: pending
      - id: hot-block-record
        content: Record both results in bench/http1-conn/README.md and docs/BENCHMARKS.md with the noise band — see WP39 H1 hot block
        status: pending
  - id: lazy-slots
    title: WP39 H1 — lazy Http1Server slots, the RSS gap and the throughput run left open after the first change
    goal: The RSS gap at 16,384 slots is accepted or removed, ping, query and body throughput are measured against the pre-change build with wrk, and the lazy-slot change reaches the TLS, HTTP/2 and HTTP/3 servers or is declined.
    verification: node bench/http.mjs --only startup --rounds 9 && node tests/run.js net && npm run lint
    status: pending
    issue: 744
    todos:
      - id: lazy-rss
        content: Make the bench server's per-slot state in bench/http1-server.ts lazy or record the 0.7 MB gap at 16,384 slots as accepted — see WP39 H1 lazy slots
        status: pending
      - id: lazy-throughput
        content: Run the ping, query and body throughput comparison with wrk on a quiet machine, with a base-against-base noise band — see WP39 H1 lazy slots
        status: pending
      - id: lazy-other-servers
        content: Apply lazy slots to Http1TlsServer, std/net/tls-tcp.ts, http2 and http3 servers, or record why not — see WP39 H1 lazy slots
        status: pending
  - id: h3-pacer-cost
    title: WP39 G5 — the HTTP/3 microsecond pacer's cost at 96 connections
    goal: The pacer's 100 B cost at c96 and c96m10 is re-measured on a quiet machine, profiled and either accepted, gated on the budget or reworked, with the decision recorded in docs/h3-latency.md.
    verification: node bench/h3-latency.mjs --runs 9 --baseline 5f983c9 --size 100 && node tests/run.js http3 && npm run lint
    status: pending
    issue: 700
    todos:
      - id: pacer-remeasure
        content: Re-measure every scenario the before-figures cover at 100 B and 4 kB with bench/h3-latency.mjs against its noise band — see WP39 G5 pacer cost
        status: pending
      - id: pacer-profile
        content: Profile pacerQuantum, quicListenerFlightTime and the microsecond refill at c96m10 and c96 in std/net/http3-server.ts — see WP39 G5 pacer cost
        status: pending
      - id: pacer-decide
        content: Accept the cost, skip pacing when a connection's budget is above the quantum, or rework the quantum, and record it in docs/h3-latency.md — see WP39 G5 pacer cost
        status: pending
  - id: date-header
    title: WP39 H1 — repeated Date fields and the HTTP/2 and HTTP/3 cost of the Date header
    goal: The outgoing field check either refuses a repeated date field or documents why not, and a load bench puts HTTP/2 and HTTP/3 Date cost inside the noise band or records it.
    verification: node tests/run.js net_http2_tls && node tests/run.js http1 && npm run lint
    status: pending
    issue: 696
    labels: [needs-decision]
    todos:
      - id: date-repeat
        content: Decide whether httpFieldsCheckOutgoing in std/net/http-fields.ts refuses a repeated date field, and add its tests/link negative — see WP39 H1 Date header Decision needed
        status: pending
      - id: date-h2h3-bench
        content: Measure the Date cost on HTTP/2 and HTTP/3 with the h2load harness and record it in docs/BENCHMARKS.md with a noise band — see WP39 H1 Date header
        status: pending
  - id: conduit-tail
    title: WP39 H1 — the Conduit coalesced-reads p99 tail and the stale submission README
    goal: The p99 regression against main is explained or recovered by the read pool's connection rule, and the submission README carries the post-coalescing figures.
    verification: node docs/check-links.mjs && npm run lint
    status: pending
    issue: 966
    todos:
      - id: conduit-tail-measure
        content: Measure how many read connections open under the 4,000-user mix and try opening one whenever none is idle and the queue is non-empty, or a per-pool minimum — see WP39 H1 Conduit tail
        status: pending
      - id: conduit-readme
        content: Update the submission README figures that still read 233 to 246 microseconds and 34 microseconds HTTP, locating the file first — see WP39 H1 Conduit tail
        status: pending
  - id: bench-base-build
    title: WP39 H1 — make bench/http1-conn's --base comparison build the base and re-measure idle memory and throughput
    goal: node bench/http1-conn/run.mjs --base builds the base, and idle RSS and keep-alive throughput are re-measured base against main with a base-against-base noise band.
    verification: node bench/http1-conn/run.mjs --shape rss --rss 5 --connections 10000 --base 7d921842 && npm run lint
    status: pending
    issue: 1560
    todos:
      - id: base-shim
        content: Shim netWrite2 for older bases in bench/http1-conn/run.mjs or pin the comparison base — see WP39 H1 bench base build
        status: pending
      - id: base-remeasure
        content: Re-measure idle bytes per connection and keep-alive throughput, base against main, interleaved, and update bench/http1-conn/README.md — see WP39 H1 bench base build
        status: pending
  - id: bench-lean-record
    title: WP39 H1 — finish the http-lean-get record and the http1-cpu-per-request gaps
    goal: BENCHMARKS.md http-lean-get gives ns per component with a band, a serving-connection byte sum checked against RSS, h1 over NET_LISTEN_RING and idle memory at 18,000 connections, and the x86 parse gain is proven or withdrawn.
    verification: node bench/http1-conn/run.mjs --connections 10000 --rounds 15 && node docs/check-links.mjs && npm run lint
    status: pending
    issue: 1780
    related: [1295]
    todos:
      - id: lean-component-ns
        content: Time head parse apart from header spans and Date including its clock read in bench/http1-conn, with a noise band — see WP39 H1 bench lean record
        status: pending
      - id: lean-serving-bytes
        content: Sum the serving connection's bytes by object and check them against RSS while serving — see WP39 H1 bench lean record
        status: pending
      - id: lean-ring-idle
        content: Run bench/http1-server.ts over NET_LISTEN_RING at 18,000 connections interleaved with epoll and a byte-identical copy, and measure idle memory with the load stopped — see WP39 H1 bench lean record
        status: pending
      - id: x86-parse-pmu
        content: Prove or withdraw the x86 gain of the 16-byte head scans on a machine with x86 hardware counters, and add ns per stage for the submission stages — see WP39 H1 bench lean record
        status: pending
  - id: bench-syscall-box
    title: WP39 H1 — measure the syscall and quickack benches on the reported box
    goal: bench/syscall-cost and bench/quickack are run on the reported Linux 6.8 Xeon box, the alternatives to per-response QUICKACK are measured, and the reset-per-response syscall is removed if it buys nothing.
    verification: bash bench/syscall-cost/run.sh && bash bench/quickack/run.sh && npm run lint
    status: pending
    issue: 1092
    todos:
      - id: syscall-split
        content: Make bench/syscall-cost/run.sh print a request's kernel time split into entry and exit and TCP work without a separate run — see WP39 H1 bench syscall box
        status: pending
      - id: quickack-alternatives
        content: Measure the ip route quickack, BPF sockops and sysctl alternatives in bench/quickack, not only reason about them — see WP39 H1 bench syscall box
        status: pending
      - id: quickack-reported-box
        content: Run both benches on the reported box and drop the per-response netSetOption NET_TCP_QUICKACK call if it measures within noise — see WP39 H1 bench syscall box
        status: pending
  - id: plaintext-codec-followup
    title: WP39 H1 — the http1 plaintext codec follow-up, the /plaintext Ir target and the /json regression
    goal: The explicit /json regression at 128 to 512 connections is isolated and fixed, bench/http1-parse runs on main again, and the plaintext Ir and browser-shaped json gaps are met or recorded.
    verification: bash bench/techempower/profile.sh --only plaintext && node bench/http1-parse/run.mjs && node tests/run.js net_http1_server && npm run lint
    status: pending
    issue: 1525
    todos:
      - id: codec-json-regression
        content: Isolate the explicit /json loss at 128 to 512 connections between the per-request section scan and the per-connection head state in std/net/http1-server.ts — see WP39 H1 plaintext codec
        status: pending
      - id: codec-checksum
        content: Update the pinned checksum b29eddcc in bench/http1-parse for the head that keeps each field line's CRLF — see WP39 H1 plaintext codec
        status: pending
      - id: codec-plaintext-ir
        content: Cut http1Next from 3,873 toward 3,251 Ir per /plaintext request, or record the owner's accepted miss — see WP39 H1 plaintext codec
        status: pending
      - id: codec-varied-browser
        content: Explain or fix varied at +1.1 percent wall time and browser-shaped /json at c=256 — see WP39 H1 plaintext codec
        status: pending
  - id: h3-config-refusal
    title: WP39 H3 — openHttp3Server answers an Err naming the rule each connection would refuse (H3-12)
    goal: openHttp3Server checks the whole Http3Config its connections will be built with (caps in range, WebTransport only with QUIC datagrams, a large enough request-stream window) and answers an Err naming the broken rule before it allocates, instead of starting and closing every client with H3_INTERNAL_ERROR.
    issue: 2496
    verification: node tests/run.js net && node tests/run.js link && node tests/run.js std-panics && node tests/run.js instructions && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs && node scripts/gen-reference.mjs --check && node tests/self/goldens.js && node tests/nish-cmp.js
    todos:
      - id: h3-config-check
        content: Check the Http3Connection constructor's rules in openHttp3Server in std/net/http3-server.ts before allocating, sharing one check with the constructor — see WP39 H3 config refusal
        status: pending
      - id: h3-config-test
        content: Add a tests/link case through openHttp3Server for each rule, failing when the check is removed; move H3-12 in docs/security/http3.md to Fixed with the before and after test and update its docs/security/README.md row — see WP39 H3 config refusal
        status: pending
      - id: h3-config-review
        content: Count handleWindow's drop, make the fault tests assert what docs/security/http3.md claims, and add an Http3Connection importer to the nish-cmp corpus — see WP39 H3 config refusal
        status: pending
  - id: h3-review-leftovers
    title: WP39 H3 — HTTP/3 and WebTransport review leftovers from the examples-strict run
    goal: 'The non-blocking HTTP/3 and WebTransport findings from #2464''s review (via #2497) are fixed or recorded - listenHttp3''s zero-timeout branch, the WT-5 cite, the ctor_timeout wording, the seccomp helper, H3-10''s single check and the WebTransport sessions below 1 answer.'
    after: [h3-config-refusal]
    verification: node tests/run.js net && node tests/run.js link && node tests/run.js std-panics && node tests/run.js instructions && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs && node scripts/gen-reference.mjs --check && node tests/self/goldens.js && node tests/nish-cmp.js
    issue: 2647
    todos:
      - id: h3-zero-timeout
        content: Add a test for listenHttp3's zero-timeout branch and a second check under H3-10 — see WP39 H3 review leftovers
        status: pending
      - id: h3-records
        content: Cite the WT_BUFFERED_STREAM_REJECTED check from WT-5, fix the ctor_timeout wording, and note the WebTransport sessions below 1 answer of 501 in the guide and record — see WP39 H3 review leftovers
        status: pending
      - id: h3-seccomp-helper
        content: Make the seccomp helper the review found brittle prove its result by its exit status, and say where it is Linux-only — see WP39 H3 review leftovers
        status: pending
  - id: json-bisect
    title: 'WP39 H1 — bisect the explicit /json loss at 128 to 512 connections between #1460 and #1457'
    goal: 'On a quiet multi-core machine, an interleaved bench of the commits before and after #1460 (section scan) and #1457 (head state) either names the commit behind the explicit /json loss at 128 to 512 connections or records that neither reproduces it, with the noise band (owner decision on #2401, 2026-11-28).'
    after: [plaintext-codec-followup]
    verification: the docs/BENCHMARKS.md follow-up names the machine, the commits, each cell's figure and its band, and a main-reachable commit for the bench code; npm run lint && node docs/check-links.mjs
    issue: 2648
    todos:
      - id: json-bisect-run
        content: Run bench/techempower explicit /json at 128, 256 and 512 connections interleaved across the four builds on a quiet multi-core machine — see WP39 H1 json bisect
        status: pending
      - id: json-bisect-record
        content: Record the result in docs/BENCHMARKS.md under the plaintext codec follow-up and fix the cause if one is named — see WP39 H1 json bisect
        status: pending
  - id: plaintext-profile
    title: 'WP39 H1 — profile /plaintext at the commit before #1532 against main'
    goal: 'A cachegrind profile of /plaintext at the commit before #1532 and at main confirms or rules out urlIsHostPort''s 412.3 Ir of self time as the cause of the rise from 3,873 to 4,125 Ir per request, and cuts it if it is the cause (owner decision on #2401, 2026-11-28).'
    after: [plaintext-codec-followup]
    verification: the profile diff and Ir per request at both commits are recorded in docs/BENCHMARKS.md; node bench/run.mjs --instructions --check; npm run lint && node docs/check-links.mjs
    issue: 2649
    todos:
      - id: plaintext-profile-run
        content: 'Profile /plaintext with cachegrind at the parent of #1532 and at main and diff by function — see WP39 H1 plaintext profile'
        status: pending
      - id: plaintext-profile-fix
        content: Cut urlIsHostPort's cost if it is the cause, or record what is — see WP39 H1 plaintext profile
        status: pending
  - id: soa-hot-block-stage
    title: WP39 H1 — a built and measured slot-indexed struct-of-arrays hot block for Http1Server
    goal: 'A slot-indexed struct-of-arrays hot block for Http1Server is built and measured with bench/http1-conn against the current server, and adopted with a gain beyond the noise band or recorded as no gain (owner decision on #2401, 2026-11-28; #2394 measured only a stand-in).'
    after: [http1-hot-block]
    verification: node tests/run.js net_http1_server && bash bench/http1-conn/misses.sh && node bench/run.mjs --instructions --check && npm run lint && node docs/check-links.mjs
    issue: 2650
    todos:
      - id: soa-build
        content: Build the struct-of-arrays hot block in std/net/http1-server.ts on a branch, with the public API and idle connection size unchanged — see WP39 H1 SoA hot block
        status: pending
      - id: soa-measure
        content: Measure D1 misses and ns per request interleaved against main and record it in bench/http1-conn/README.md and docs/BENCHMARKS.md — see WP39 H1 SoA hot block
        status: pending
  - id: lazy-h2-streams
    title: WP39 G7 — HTTP/2 stream state given to a slot only once its first bytes are the preface
    goal: 'On a listenHttp1 that takes h2c peers by preface, a slot holds no HTTP/2 stream table until its 24 bytes match the preface, and gives it back when the connection closes, so a million held HTTP/1.1 connections idle at about the RSS they do with no h2c carrier (owner decision on #2015, 2026-12-01).'
    after: [g7-h2c-preface]
    verification: node tests/run.js net_http_server && node tests/run.js net_http2_cleartext && node tests/run.js httparena_entry && node tests/run.js net && node scripts/security-scope.mjs && npm run lint && node docs/check-links.mjs
    issue: 2703
    todos:
      - id: lazy-h2-tables
        content: Replace the slot × perConnection2 h2Streams and h2Reqs tables in std/net/http-server.ts with per-connection tables taken from a free list on the preface match (or on accept on listenH2c and listenHttp2Tls) and returned on close, with every request's entry still resolving — see WP39 G7 lazy HTTP/2 stream state
        status: pending
      - id: lazy-h2-tests
        content: Extend tests/link/net_http_server* with h2c and HTTP/1.1 peers interleaved on an opted-in port, a table reused after close, Arena.used() flat over warmed rounds, and h2c refused past the slots' tables — see WP39 G7 lazy HTTP/2 stream state
        status: pending
      - id: lazy-h2-measure
        content: Measure idle and holding RSS of the HttpArena entry's 8080 process at 1,048,576 slots with h2c by preface against no h2c carrier, and record it in bench/httparena/README.md and docs/BENCHMARKS.md — see WP39 G7 lazy HTTP/2 stream state
        status: pending
      - id: lazy-h2-docs
        content: Amend docs/http-one-handler.md, docs/security/http-server.md and the façade's docs/guide page for what an h2c-by-preface slot costs before and after its preface — see WP39 G7 lazy HTTP/2 stream state
        status: pending
---

# WP39 — the HTTP server, follow-ups and open decisions

## Context
27 of 29 roadmap stages have landed (E1 to E8, G1 to G8, G10); see [the design note](../../docs/wp39-http-server.md). G9 is deferred and E9 is retired (see Out of scope). G7's façade, `nish/net/http-server`, landed in #1473 ([`docs/http-one-handler.md`](../../docs/http-one-handler.md)); [WP71](https://github.com/amritk/nish/pull/1809)'s HttpArena entry asks it for three more things, the first three stages below. Their spec is #1809's `docs/wp39-http-server.md` §1 to §4 (G7's row) and `docs/wp71-httparena.md` §3. The other stages here come from open follow-up issues; every issue was read, and several items inside them are already settled, noted per stage. Spec: [design note](../../docs/wp39-http-server.md).

## WP39 G7 — HTTP/1.1 over TLS on the nish/net/http-server façade
[`docs/http-one-handler.md`](../../docs/http-one-handler.md#42-finding-f2-one-tls-port-for-http11-and-http2) §4.2, finding F2, left `Http1TlsServer` out of the façade: one TLS port that lets ALPN choose between `http/1.1` and `h2` needs a carrier change, and a second TLS port for HTTP/1.1 was judged not worth its setup. WP71 now needs it: HttpArena's `json-tls` (the JSON test over HTTP/1.1 on TLS, port 8081) and `8gbit` (`POST /echo`, 10 KiB at 50,000 req/s over HTTP/1.1 on TLS, scored on CPU per request and p99) profiles run on a port of their own, so this is the second-port shape F2 already describes, not ALPN fallback.

- Add `HttpServer.listenHttp1Tls(fd, tls: TlsServerConfig, config: Http1Config, slots)` beside `listenHttp2Tls` (`std/net/http-server.ts:982`), over `Http1TlsServer` (`std/net/http1-server.ts:3038`), which already takes ALPN `http/1.1` or none and shuts any other protocol down with `close_notify`.
- It keeps the façade's rules: `Alt-Svc` for HTTP/3 on its responses, the limits (`bodyTimeout`, `idleTimeout`, the head deadline) applied as `listenHttp1` applies them, and a warmed request allocates nothing (`docs/http-one-handler.md` §6).
- ALPN fallback on one port (`http/1.1` and `h2` together) stays out of scope: it is a change to `http2-tls.ts`, F2's deferral stands.
- Amend F2 to say HTTP/1.1 over TLS is on the façade on its own port; add the listener to `docs/security/http-server.md`'s scope and the façade's `docs/guide/` page.

Likely files: `std/net/http-server.ts`, `std/net/http1-server.ts` (read-only unless a carrier hook is missing), `tests/link/net_http_server*`, `docs/http-one-handler.md`, `docs/security/http-server.md`, `docs/guide/`.

## WP39 G7 — WebSocket on the façade's HTTP/1.1 listener
`Http1Server` and `Http1Connection` speak WebSocket today (`acceptWebSocket(protocol)` at `std/net/http1-server.ts:2173`, events `H1_WS_MESSAGE` and `H1_WS_CLOSE`, Autobahn in the interop job since G1), but `nish/net/http-server` exposes none of it, so a façade program cannot answer an upgrade. WP71's three echo profiles (`echo-ws`, `echo-ws-pipeline`, `echo-ws-limited`: an upgrade on `/ws`, port 8080, text echoed) need it on the same listener that serves HTTP/1.1.

- Add a WebSocket surface to the façade: a request that asked to upgrade reaches the handler as any other; the handler accepts it, and the slot then yields message and close events and takes sends through `HttpServer`, mapped onto the carrier's existing calls without a copy beyond §3's one in and one out.
- An upgrade on an HTTP/2 or HTTP/3 request is refused (RFC 8441 extended CONNECT is out of scope), and on a TLS listener it works once the `g7-h1-tls` stage has landed.
- A warmed message round trip allocates nothing, as a warmed request does; the façade's slot and timeout accounting covers an upgraded slot (`idleTimeout` applies, `bodyTimeout` does not).
- Point the interop job's Autobahn run at a façade echo server as well as the existing one.

Likely files: `std/net/http-server.ts`, `std/net/websocket.ts`, `tests/link/net_http_server*`, the interop job, `docs/http-one-handler.md`, `docs/security/http-server.md`, `docs/guide/`.

## WP39 G7 — an h2c peer taken by its preface on the façade's HTTP/1.1 listener
[`docs/http-one-handler.md`](../../docs/http-one-handler.md#4-h2c-prior-knowledge-only) §4 rules sniffing out: an h2c port never falls back to HTTP/1.1, and a deployment that wants both runs two ports. HttpArena serves HTTP/1.1, WebSocket and cleartext gRPC on one port (8080), so WP71's `unary-grpc` profile (with [WP72](https://github.com/amritk/nish/pull/1809)'s gRPC) cannot be entered without it.

**Decided (owner, 2026-11-20): yes, opt in per listener.** `listenHttp1` takes an option, off by default, so a listener that does not ask behaves exactly as today and §4's rule stays the default.

- On an opted-in listener, a new slot reads into a 24-byte array first, as the h2c carrier does (§4.1, finding F1). The first byte that differs from `PRI * HTTP/2.0\r\n\r\nSM\r\n\r\n` sends the slot to `Http1Server` with those bytes as the start of its input; all 24 matching sends it to `Http2CleartextServer`, which feeds them to `Http2Connection` as F1's step 3 does.
- An HTTP/1.1 request whose method is `PRI` but whose line differs from the preface goes to `Http1Server` with the bytes read so far, which answers it as it answers that request today; a peer that sends a partial preface and stops is closed by `prefaceTimeout`, as on an h2c port.
- Neither carrier is edited if a hand-over hook can be had from the façade; if `Http1Connection` needs a way to take bytes already read, that is the one carrier change, recorded in the note.
- No `Upgrade: h2c` (RFC 9113 §3.1 deprecates it; §4 stands on that).
- Amend §4 to "no sniffing unless the listener opts in", and record the preface read in `docs/security/http-server.md` and `docs/security/http2-cleartext.md` (a slot held by a silent peer costs 24 bytes until `prefaceTimeout`).

Likely files: `std/net/http-server.ts`, `std/net/http2-cleartext.ts`, `std/net/http1-server.ts`, `tests/link/net_http_server*`, `docs/http-one-handler.md`, `docs/security/`, `docs/guide/`.

## WP39 G9 — move WebTransport's pin when Chrome moves past the draft
Deferred until Chrome moves past the WebTransport draft. Nothing to do until then.
Likely files: `std/net/` webtransport modules, the interop job.

## WP39 H1 — a streamed response finished by length must not drop the next pipelined request
Issue #1556, a follow-up to #1546. After #1546, `Http1Connection.nextRequest` finishes a response itself once its whole `Content-Length` body is sent; `HttpHandler.drive` (`std/net/handler.ts:800-813`) still loops `next(slot)` for a slot streaming a response, so a pipelined r2 can begin, then a deferred `handler.end(r1)` ends or drops r2. Found by reading, not reproduced; the first step is a failing test.
Likely files: `std/net/handler.ts`, `std/net/http1-server.ts`, `tests/link/`.

### Decision needed
Which fix. (a) `HttpHandler.drive` stops taking `next()` for a slot whose request is `HANDLER_STREAMING` or `HANDLER_FLUSHING`, so the handler's `end` stays the boundary; (b) the connection gets a flag saying a response is ended explicitly, so implicit finishing is skipped; (c) narrow `nextRequest`'s implicit finish. The issue gives no recommendation; (a) is the smallest change in one file.

## WP39 H1 — an inline read-buffer header and a slot-indexed hot block for http1-server
Issue #1225, a follow-up to #1211, which cut D1 misses per idle request from 10.95 to 9.01 with no wall-time gain. Not evaluated: the lent buffer's start and capacity inline in the hot block (3.50 D1 read misses per idle request sit in `Http1Connection.inputRoom`), and a struct-of-arrays hot block on `Http1Server` indexed by slot. Public API stays the same and an idle connection stays about 1.1 KiB (1,026 B today). Bench: `node bench/http1-conn/run.mjs --connections 10000 --rounds 15 --base <base>` and `bash bench/http1-conn/misses.sh`. Settled, do not redo: LIFO lending and reading straight into the lent buffer.
Likely files: `std/net/http1-server.ts`, `bench/http1-conn/`.

## WP39 H1 — lazy Http1Server slots, the RSS gap and the throughput run left open after the first change
Issue #744 (after #734). Open: (1) RSS at 16,384 slots is 0.7 MB above 1,024 (2.6 against 1.9 MB), likely the bench server's own per-slot state at `bench/http1-server.ts:269-272`; accept it or make that lazy; (2) ping, query and body throughput were never compared with `wrk`. Item 3, a stale preallocation claim in `bench/README.md`, is already met per the owner's comment of 2026-11-12. Also unblocked: the same lazy-slot change for `Http1TlsServer`, `std/net/tls-tcp.ts`, `http2*` and `http3*`.
Likely files: `bench/http1-server.ts`, `std/net/http1-server.ts`, `std/net/tls-tcp.ts`, `bench/README.md`.


**Run of 2026-12-11.** Wave 2, after `soa-hot-block-stage`, `lazy-h2-streams` and `h3-pacer-cost` merge (it shares `std/net/http1-server.ts`, the HTTP/2 files and `std/net/http3-server.ts` with them).
Owns: `bench/http1-server.ts`, `bench/http.mjs`, `bench/README.md`, `std/net/http1-server.ts`, `std/net/tls-tcp.ts`, `std/net/tls.ts`, `std/net/http2.ts`, `std/net/http2-tls.ts`, `std/net/http2-cleartext.ts`, `std/net/http3-server.ts`, `tests/link/net_http1_*/**`, `tests/link/net_http2_*/**`, `tests/link/net_http3_server*/**`, `tests/link/net_tls_*/**`, `tests/runtime-budgets.js`, `docs/wp7-runtime.md`, `docs/security/http1-codec.md`, `docs/security/http-server.md`, its own section of `docs/BENCHMARKS.md`.
Verification: `node bench/http.mjs --only startup --rounds 9 && node tests/run.js net && node tests/run.js budget && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs`.
Machine (owner's undefer decision of 2026-11-30 on this issue): measure in the worker's own cloud container, every side built from this checkout and interleaved, with a base-against-base noise band for each figure; act only on a difference outside its band, and record the machine (cores, kernel, `node --version`) and the bench code's commit with each table. `wrk` installs with `apt-get install -y wrk`.

## WP39 G5 — the HTTP/3 microsecond pacer's cost at 96 connections
Issue #700 (after #694). At 100 B and 96 connections the fix measured −3.8% req/s (c96m10, band ±0.8%) and +3.4% CPU a request, against the fix stage's own run showing none; the 4 kB cases are at or just outside the band. The owner's decisions (comment of 2026-10-19): profile first, re-measuring every scenario the before-figures cover on a quiet machine, then profile `pacerQuantum`, `quicListenerFlightTime` and the microsecond refill and decide from that; criterion 2 at 100 B is dropped; the p256 WASI intermittent is #708. Measure: `node bench/h3-latency.mjs --runs 9 --baseline 5f983c9 --size 100` and `--size 4096`.
Likely files: `std/net/http3-server.ts`, `std/net/quic*.ts`, `docs/h3-latency.md`.


**Run of 2026-12-11.** Wave 2, after `h3-review-leftovers` merges (both read the HTTP/3 server's tests and records).
Owns: `std/net/http3-server.ts`, `std/net/quic*.ts`, `std/net/http3.ts`, `bench/h3-latency.mjs`, `bench/h3-latency/**`, `docs/h3-latency.md` (new), `tests/link/net_http3_server*/**`, `tests/link/net_quic*/**`, its own section of `docs/BENCHMARKS.md`.
Verification: `node bench/h3-latency.mjs --runs 9 --baseline 5f983c9 --size 100 && node bench/h3-latency.mjs --runs 9 --baseline 5f983c9 --size 4096 && node tests/run.js http3 && node tests/run.js quic && node bench/run.mjs --instructions --check && npm run check && npm run lint && node docs/check-links.mjs`.
Machine (owner's undefer decision of 2026-11-30 on this issue): measure in the worker's own cloud container, every side built from this checkout and interleaved, with a base-against-base noise band for each figure; act only on a difference outside its band, and record the machine (cores, kernel, `node --version`) and the bench code's commit with each table. `wrk` installs with `apt-get install -y wrk`. Criterion 2 at 100 B stays dropped (decision of 2026-10-19); a code change lands only if the profile names a cost outside the band.

## WP39 H1 — repeated Date fields and the HTTP/2 and HTTP/3 cost of the Date header
Issue #696 (after #675 and #692). Two open points: a program passing two `date` fields gets both sent because `httpFieldsCheckOutgoing` does not refuse a repeated singleton field, and HTTP/2 and HTTP/3 have no measured cost (h1 is measured inside the band; `bench/http.mjs` drives only h1). Criterion 5 was judged met.
Likely files: `std/net/http-fields.ts`, `std/net/http2.ts`, `std/net/http3-server.ts`, `docs/BENCHMARKS.md`.

### Decision needed
Whether the outgoing field check refuses a repeated `date` (RFC 9110 section 5.3 forbids combining it), and whether h2/h3 need a load bench such as h2load over TLS. Options: refuse and bench; refuse only; accept both gaps. No recommendation in the issue; refusing is cheap and matches the RFC.

## WP39 H1 — the Conduit coalesced-reads p99 tail and the stale submission README
Issue #966 (after #963). Mean p99 got worse, 201 against 173 ms (the first pair 308 ms), while mean p95 improved, 108 against 117 ms. A possible cause is the read pool's connection rule (a third read connection opens only when 9 or more groups are in flight); #963 proposes opening one whenever none is idle and the queue is non-empty, or a per-pool minimum, unmeasured. The submission README (`bench/multicore/submission/nish-std-amritk/README.md:91`) still gives 233 to 246 microseconds and 34 microseconds HTTP; that path does not exist in this checkout, so locate where the submission now lives first. Whether either needs action was the owner's call; this stage measures and then decides.
Likely files: `std/net/` pool code, the submission directory.

## WP39 H1 — make bench/http1-conn's --base comparison build the base and re-measure idle memory and throughput
Issue #1560. `node bench/http1-conn/run.mjs --shape rss --rss 5 --connections 10000 --base 7d921842` fails with `Module nish:net has no export netWrite2` because `bench/http1-conn/main.ts:57` imports it and run.mjs's `dated` shim does not cover it. Until then the idle-memory figure (4,258 to 1,215 B per connection; arena 3,384 to 904 B at `tests/runtime-budgets.js:847`) and keep-alive throughput (162,653 to 171,743 plaintext; band 12 to 17% from two copies of the new build) are unreproduced against a base.
Likely files: `bench/http1-conn/run.mjs`, `bench/http1-conn/main.ts`, `bench/http1-conn/README.md`.

## WP39 H1 — finish the http-lean-get record and the http1-cpu-per-request gaps
Issue #1780 (BENCHMARKS.md section `http-lean-get`; verdict STOP stands): ns per component with a band (head parse apart from header spans, and Date including its clock read, estimated up to about 28 ns); the serving connection's bytes summed by object and checked against RSS; `bench/http1-server.ts` over `NET_LISTEN_RING` (`BENCH_RING=1`) at 18,000 connections, plus idle memory with the load stopped. Related #1295, the same kind of gap: the x86 gain of the 16-byte head scans is unproven (aarch64 parse 474.3 to 314.5 ns; x86 ranges overlap) and the submission stages lack ns; its small defects were fixed per the owner's comment of 2026-11-12.
Likely files: `bench/http1-conn/`, `bench/http1-server.ts`, `bench/http1-e2e/`, `docs/BENCHMARKS.md`.

## WP39 H1 — measure the syscall and quickack benches on the reported box
Issue #1092 (after #1085 and #1088). `bench/syscall-cost/run.sh` splits a request's kernel time only with `--split` from a separate run; `bench/quickack` measured `none`, `once0`, `reset0` and `reset1` but only reasoned about the route, BPF sockops and sysctl alternatives; every figure is from cloud VMs on Linux 6.18, never the reported Xeon Platinum 8260 on Linux 6.8. Actionable if it holds there: the per-response `netSetOption(conn, NET_TCP_QUICKACK, 0)` buys nothing and costs one syscall (3.6 to about 2.6 syscalls a request). Needs access to that box.
Likely files: `bench/syscall-cost/`, `bench/quickack/`, the Conduit submission's QUICKACK call.

## WP39 H1 — the http1 plaintext codec follow-up, the /plaintext Ir target and the /json regression
Issue #1525 (after #1416). Open: explicit `/plaintext` at 3,873 to 3,883 Ir against the 3,251 target (the owner accepted the miss); explicit `/json` worse in four cells from 128 to 512 connections, as low as −18.7%, cause not isolated (candidates #1460's section scan and #1457's head state); `varied` +1.1% wall against a ±0.9% band; `node bench/http1-parse/run.mjs` refuses to run on main because `new`'s checksum 5937a130 no longer matches the pinned `b29eddcc`; browser-shaped `/json` at c=256 is −5.9% and −11.7%. Fuzz sanitizer replays did not run in the acceptance container.
Likely files: `std/net/http1-server.ts`, `bench/http1-parse/`, `bench/techempower/`, `docs/BENCHMARKS.md`.

## WP39 H3 — openHttp3Server answers an Err naming the rule each connection would refuse (H3-12)

Issue #2496, from #2490's review (examples-strict S8c), where it was blocking but did not land. [`docs/security/http3.md`](../../docs/security/http3.md) H3-12 (Low, Open, untested): `openHttp3Server` in [`std/net/http3-server.ts`](../../std/net/http3-server.ts) checks only the slot count and the two timeouts. An `Http3Connection` refuses a config that breaks one of its constructor's rules (a cap out of range, WebTransport without QUIC datagrams, a request-stream window that is too small). Under such a config the server answers `Ok`, then closes every connection it accepts with H3_INTERNAL_ERROR, and nothing reads `fault`.

- `openHttp3Server` answers an `Err` naming the rule, before it allocates. One check is shared with the constructor so the two cannot drift.
- A `tests/link` case through `openHttp3Server` for each rule, failing when the check is removed. H3-12 moves to Fixed with the before and after test; its [`docs/security/README.md`](../../docs/security/README.md) row updates.
- From the same review (non-blocking): count `handleWindow`'s drop; make the fault tests assert what `http3.md` claims; add an `Http3Connection` importer to the nish-cmp corpus.
- A guide sentence for the new `Err` in [`docs/guide/`](../../docs/guide/index.md), if the HTTP/3 page shows `openHttp3Server`.

## WP39 H3 — HTTP/3 and WebTransport review leftovers from the examples-strict run

From #2497 (the #2464 relay-handoff review). Confirm each is still live on `main` first.

- `listenHttp3`'s zero-timeout branch is untested: add a `tests/run.js` check or `tests/link` case.
- WT-5 in `docs/security/webtransport.md` does not cite the WT_BUFFERED_STREAM_REJECTED check.
- The other `Http3Connection` caps are still checked at the first Initial, so the `ctor_timeout` wording overclaims: reword it to what the code checks.
- The seccomp helper the review flagged is brittle and Linux-only: it proves its result by a built helper's exit status (CLAUDE.md, "CI's runners are not this container") and says it is Linux-only.
- H3-10 rests on one check: add a second, independent one.
- WebTransport `sessions < 1` now answers 501. That is a contract change: note it in the guide page and the record.


**Run of 2026-12-11.** Wave 1. Confirm each item live on `main` first; one already met is recorded as met in the PR body, not redone.
Owns: `tests/link/net_http3_server*/**`, `tests/link/net_http_server_h3_*/**` (a new zero-timeout case goes here), `tests/link/net_webtransport*/**`, `docs/security/http3.md`, `docs/security/webtransport.md`, its rows of `docs/security/README.md`, the HTTP/3 and WebTransport sections of `docs/guide/using-nish/networking.md`, the HTTP/3, WebTransport and seccomp checks in `tests/run.js`. No `std/` source change, except `std/net/webtransport.ts` where a test shows it wrong (with the pinned `LINE:COL` files regenerated). `std/net/http-server.ts` is `lazy-h2-streams`' file in this wave: a fix `listenHttp3` needs is named in the PR body as a follow-up, not made.
Verification: `node tests/run.js net_http3_server && node tests/run.js net_http_server && node tests/run.js webtransport && node tests/run.js std-panics && node scripts/security-scope.mjs && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs`.

## WP39 H1 — bisect the explicit /json loss at 128 to 512 connections between #1460 and #1457

Owner decision on #2401 (2026-11-28), from the second WP39 run's acceptance (#2324, criterion 7). The explicit `/json` loss at 128 to 512 connections (as low as −18.7%) did not reproduce on a shared 4-core VM within ±2.4% and ±3.4%, and neither candidate was isolated: #1460's section scan or #1457's head state. This stage needs a quiet multi-core machine; a shared VM cannot answer it.

- Build the commits before and after #1460 and #1457 and run `bench/techempower` explicit `/json` at 128, 256 and 512 connections, interleaved, enough rounds for a band below the loss.
- Record the machine, commits, figures and band in [`docs/BENCHMARKS.md`](../../docs/BENCHMARKS.md) under "Follow-up at `9533b5d5`", naming a main-reachable commit for the bench code. Fix the cause if one is named, as its own PR.


**Run of 2026-12-11: left out.** The stage says a shared VM cannot answer it and no decision since says otherwise, so it is labelled `needs-decision` with a request: wait for a quiet multi-core machine, or run it in a cloud container with a base-against-base band.

## WP39 H1 — profile /plaintext at the commit before #1532 against main

Owner decision on #2401 (2026-11-28), criterion 7. `/plaintext` measures 4,125 Ir per request, 242 (+6.2%) above the accepted 3,873 to 3,883. `urlIsHostPort` (#1532) costs 412.3 Ir of self time, but no pre-#1532 build was profiled, so the cause is unproven.

- Profile `/plaintext` with cachegrind at the parent of #1532 and at `main`, and diff by function.
- If `urlIsHostPort` is the cause, cut it (no `bench/instructions.json` row may rise); otherwise record what is. Either way the figures go into [`docs/BENCHMARKS.md`](../../docs/BENCHMARKS.md).


**Run of 2026-12-11.** Wave 1. Profile in the worker's container with valgrind's cachegrind (installed); Ir counts do not depend on machine noise.
Owns: `std/net/url.ts`, `std/net/http1-codec.ts`, `bench/techempower/**`, `tests/link/net_url_parse*/**`, its own section of `docs/BENCHMARKS.md`, `bench/instructions.json` (regenerated by `--update`; falls only).
Verification: `node bench/run.mjs --instructions --check && node tests/run.js url && node tests/run.js net_http1 && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs`.

## WP39 H1 — a built and measured slot-indexed struct-of-arrays hot block for Http1Server

Owner decision on #2401 (2026-11-28), criterion 8. #2394 measured only a stand-in for the inline offsets (a private `parked` flag: 15.28 against 15.27 D1 misses per idle request) and did not build the slot-indexed struct-of-arrays hot block. `Http1Server` already keeps resting slots in slot-indexed arrays and lends warm spare connections LIFO ([`bench/http1-conn/README.md`](../../bench/http1-conn/README.md)).

- Build the struct-of-arrays hot block in [`std/net/http1-server.ts`](../../std/net/http1-server.ts), with the public API unchanged and an idle connection still about 1.1 KiB.
- Measure it with `node bench/http1-conn/run.mjs --connections 10000 --rounds 15 --base <main>` and `bash bench/http1-conn/misses.sh`, interleaved. Adopt it only with a gain beyond the noise band; otherwise record "no gain" with the figures in [`bench/http1-conn/README.md`](../../bench/http1-conn/README.md) and [`docs/BENCHMARKS.md`](../../docs/BENCHMARKS.md).


**Run of 2026-12-11.** Wave 1.
Owns: `std/net/http1-server.ts`, `bench/http1-conn/**`, `tests/link/net_http1_server*/**`, `tests/runtime-budgets.js`, `docs/wp7-runtime.md`, its own section of `docs/BENCHMARKS.md`, `bench/instructions.json` (regenerated by `--update`).
Verification: `node tests/run.js net_http1_server && node tests/run.js budget && bash bench/http1-conn/misses.sh && node bench/run.mjs --instructions --check && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs`.
Machine (owner's undefer decision of 2026-11-30 on this issue): measure in the worker's own cloud container, every side built from this checkout and interleaved, with a base-against-base noise band for each figure; act only on a difference outside its band, and record the machine (cores, kernel, `node --version`) and the bench code's commit with each table. `wrk` installs with `apt-get install -y wrk`. A build that is not adopted is not merged: the PR then carries only the figures and the "no gain" record.

## WP39 G7 — HTTP/2 stream state given to a slot only once its first bytes are the preface

Owner decision on #2015 (2026-12-01): plan this follow-up to `g7-h2c-preface`; the HttpArena entry keeps `unary-grpc` on 8080 beside `connections-1m` meanwhile.

`listenHttp1`'s `h2c` calls `clearHttp2`, which calls `h2Grow(slots, perOf(config))`. That allocates `h2Streams` and `h2Reqs` as `slots × perConnection2` `i32`s each, for every HTTP/1.1 slot, before any peer arrives. The HttpArena entry's 8080 process gives each worker up to 1,048,576 slots at 100 streams, so the two tables alone are about 839 MB. [`bench/httparena/README.md`](../../bench/httparena/README.md#held-connections) measured one such worker idling at about 1 GB of RSS, against 148 MB with an h2c port of its own. `Http2CleartextServer` already builds its `Http2Connection`s on first accept; only the façade's tables are eager.

- Give each HTTP/2 connection its own stream table (`perConnection2` entries for its stream and its request) when the slot is decided as HTTP/2: on the preface match on an opted-in `listenHttp1`, on accept on `listenH2c` and `listenHttp2Tls`. A slot decided as HTTP/1.1 never takes one.
- Memory is a bump arena ([`docs/http-one-handler.md`](../../docs/http-one-handler.md), "What the arena can hold"), so a closed connection's table goes on a free list and the next HTTP/2 connection reuses it; nothing is freed, and `Arena.used()` stays flat over warmed rounds. The high-water mark is the most HTTP/2 connections open at once, not the slot count.
- A request's `entry` keeps naming its cell through `httpServerCell`; the widening path in `h2Grow`, for a second HTTP/2 listener with a wider `maxStreams`, still moves every live entry.
- Measure with the entry's two-process layout, on the machine the record names: idle RSS at 1,048,576 slots with h2c by preface against with none, and the holding RSS of the largest fleet the box can hold. The result says whether the entry can return to one process (more than one h2c carrier a server, the other change WP71 S2c names, is not part of this stage).

Likely files: `std/net/http-server.ts`, `tests/link/net_http_server*`, `tests/link/httparena_entry`, `bench/httparena/README.md`, `docs/BENCHMARKS.md`, `docs/http-one-handler.md`, `docs/security/http-server.md`, `docs/guide/`.


**Run of 2026-12-11.** Wave 1.
Owns: `std/net/http-server.ts`, `std/net/http2-cleartext.ts`, `std/net/http2.ts`, `tests/link/net_http2_cleartext*/**`, `tests/link/net_http_server_h2*/**` (new lazy-table cases go here), `tests/link/net_http_server/**`, `tests/link/httparena_entry/**`, `bench/httparena/**`, `docs/http-one-handler.md`, `docs/security/http-server.md` and its row of `docs/security/README.md`, the h2c section of `docs/guide/using-nish/networking.md`, its own section of `docs/BENCHMARKS.md`, its own new checks in `tests/run.js` and the `std/net/http-server.ts:LINE:COL` layout pin there ("request-slot") that its edits move.
Verification: `node tests/run.js net_http_server && node tests/run.js net_http2_cleartext && node tests/run.js httparena_entry && node tests/run.js net && node scripts/security-scope.mjs && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs`.
Machine (owner's undefer decision of 2026-11-30 on this issue): measure in the worker's own cloud container, every side built from this checkout and interleaved, with a base-against-base noise band for each figure; act only on a difference outside its band, and record the machine (cores, kernel, `node --version`) and the bench code's commit with each table. `wrk` installs with `apt-get install -y wrk`. The RSS figures are this container's; the record says so and does not claim the HttpArena box's.

## Run of 2026-12-11: stages, waves and acceptance criteria

Building: `h3-review-leftovers` (#2647), `plaintext-profile` (#2649), `soa-hot-block-stage` (#2650), `lazy-h2-streams` (#2703) in wave 1; `h3-pacer-cost` (#700) after `h3-review-leftovers`, and `lazy-slots` (#744) after `soa-hot-block-stage`, `lazy-h2-streams` and `h3-pacer-cost`. Left out: `json-bisect` (#2648, `needs-decision`). No stage is `Model: sonnet`, and no stage's Owns matches a sensitive path.

Shared, append-only across concurrent stages (each its own section or row, a conflict resolved by keeping both): `docs/BENCHMARKS.md`, `tests/run.js`, `docs/security/README.md` (each record its own row), `docs/guide/using-nish/networking.md` (each its own section). Generated, regenerated never hand-merged: `tests/self/goldens/checked/**`, `docs/reference/**`, `bench/instructions.json` (by `--update`), `tests/link/*/expected.caps.json`, `tests/link/*/expected.panics`, `tests/wordings/*.err`, `docs/reference/diagnostics/**`.

Acceptance criteria:

1. `listenHttp3`'s zero-timeout branch is reached by a `tests/run.js` check or `tests/link` case that fails when the branch is removed (#2647).
2. WT-5 in `docs/security/webtransport.md` cites the WT_BUFFERED_STREAM_REJECTED check; the `ctor_timeout` wording claims only what the constructor checks; WebTransport `sessions < 1` answering 501 is stated in the guide and the record (#2647).
3. The seccomp helper check proves its result by a built helper's exit status and says it is Linux-only, and H3-10 cites two independent checks (#2647).
4. `docs/BENCHMARKS.md` records `/plaintext` Ir per request at the parent of #1532 and at `main`, a per-function diff, and what the rise is; if `urlIsHostPort` is the cause it is cut, and no `bench/instructions.json` row rose (#2649).
5. A slot-indexed struct-of-arrays hot block for `Http1Server` was built and measured interleaved against `main` with a band, and is either on `main` with a gain beyond the band and the public API unchanged, or recorded as "no gain" with the figures in `bench/http1-conn/README.md` and `docs/BENCHMARKS.md` (#2650).
6. On an opted-in `listenHttp1`, a slot holds no HTTP/2 stream table until its preface matches, a closed connection's table is reused, `Arena.used()` stays flat over warmed rounds, each with a test that fails without it; idle RSS at 1,048,576 slots with h2c by preface against none is recorded (#2703).
7. The pacer's cost at 100 B and 4 kB is re-measured with a band, `pacerQuantum`, `quicListenerFlightTime` and the microsecond refill are profiled, and the decision is in `docs/h3-latency.md` (#700).
8. The 16,384-slot RSS gap is removed or accepted with its cause; ping, query and body throughput against the pre-change build are measured with `wrk` and a band; the TLS, HTTP/2 and HTTP/3 servers take lazy slots or each records why not (#744).
9. CI on `main` is green after the run's merges.

## Out of scope
- **E9, submitting the entry to TechEmpower.** TechEmpower archived TechEmpower/FrameworkBenchmarks on 2026-03-24 ([its issue 10932](https://github.com/TechEmpower/FrameworkBenchmarks/issues/10932)) and takes no entries; #1859 is closed as not planned. The entry stays in `bench/techempower/` as this repository's benchmark, and a public number goes through [WP71](https://github.com/amritk/nish/pull/1809)'s HttpArena entry.
- ALPN fallback between `http/1.1` and `h2` on one TLS port (F2's deferral), `Upgrade: h2c`, and WebSocket over HTTP/2 or HTTP/3 (RFC 8441, RFC 9220).
- `sendfile`, kernel TLS, 0-RTT and HTTP/2 server push.
