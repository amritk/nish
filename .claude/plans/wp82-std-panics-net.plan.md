---
name: WP82 — std panic-free for QUIC, HTTP/3, TLS, DNS and the rest of std/net
overview: Every std/net module outside the HTTP/1 server stack (WP80) and PostgreSQL (WP81) holds 3579 distinct unproven, non-OOM, non-call, non-unchecked panic sites as of 071ed014 - DNS 484, TLS record and handshake 472, the TLS and fetch client side 580, QUIC 808, HTTP/3 and QPACK 460, HTTP/2 and HPACK 348, WebTransport, WebSocket, gRPC and OIDC 427. This package removes or proves them, unblocking http-get-json (tls/record-client.ts:802, fetch.ts:431 and 1550, plus one slice in the example itself) and relay (tls/codec.ts:1093, quic-packet.ts:642, plus relay's own grant.ts and main.ts sites). Its first todo adds instruction-count benches for QUIC packet parse, a TLS record seal and open, and a DNS message encode and decode, baselined before any site changes; no PR may raise a count. This is attacker-facing code - update the docs/security record of the area whenever a finding's code moves.
priority: 190
labels: [ready]
issue: 2137
stages:
  - id: s1-dns
    title: WP82 S1 — DNS
    goal: DNS config, message, resolver and client sites are removed or proved; the bench programs land first and are baselined. Waits for WP96 S1 (#2500) for the caller contract sites of `DnsResolver.constructor`, `DnsClient.constructor`.
    verification: node tests/run.js std-panics && node tests/run.js instructions && node tests/run.js performance && node tests/run.js net && node tests/run.js link && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs && node scripts/gen-reference.mjs --check && node tests/nish-cmp.js && node scripts/security-scope.mjs
    issue: 2138
    todos:
      - id: s1-bench
        content: Add instruction-count programs to bench/instructions.json (see bench/README.md, Instruction counts, and bench/run.mjs) that call the functions this package changes - QUIC packet parse (quic-packet), a TLS record seal and open (tls/record), a DNS message encode and decode (dns-message), an HTTP/2 frame parse and HPACK decode; baseline them on CI's runner before any site is changed, and take every count from CI's table, never a local run — see WP82 S1
        status: pending
      - id: s1-fix
        content: Remove or prove every site in std/net/dns-config.ts, std/net/dns-message.ts, std/net/dns-resolver.ts, std/net/dns.ts the way #2103 did (no nish:unsafe, no made-up-value guards, a Result where the failure is real, a proof where unreachable) — see WP82 S1
        status: pending
      - id: s1-security
        content: Update the docs/security record where a fixed finding moved — see WP82 S1
        status: pending
      - id: s1-pins
        content: Regenerate the pinned std line numbers, the checked goldens and docs/reference, and add the nish-cmp DECLARED and file exit entries the PR's IR moves need — see WP82 S1
        status: pending
      - id: s1-ratchet
        content: Lower tests/std-panics.json to the new exact per-module counts and lower each instruction count that fell to CI's figure, with the before and after table in the PR body — see WP82 S1
        status: pending
  - id: s2-tls-record
    title: WP82 S2 — TLS codec, record, schedule, ticket and verify
    goal: The TLS handshake codec and record layer are cleared, which clears tls/codec.ts:1093 (relay) and tls/record-client.ts:802 (http-get-json). Waits for WP96 S1 (#2500) for the caller contract sites of `TlsTicketStrikes.constructor`.
    verification: node tests/run.js std-panics && node tests/run.js instructions && node tests/run.js performance && node tests/run.js net && node tests/run.js link && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs && node scripts/gen-reference.mjs --check && node tests/nish-cmp.js && node scripts/security-scope.mjs
    issue: 2139
    todos:
      - id: s2-fix
        content: Remove or prove every site in std/net/tls/client.ts, std/net/tls/codec.ts, std/net/tls/record-client.ts, std/net/tls/record-server.ts, std/net/tls/record.ts, std/net/tls/schedule.ts, std/net/tls/ticket.ts, std/net/tls/verify.ts the way #2103 did (no nish:unsafe, no made-up-value guards, a Result where the failure is real, a proof where unreachable) — see WP82 S2
        status: pending
      - id: s2-security
        content: Update the docs/security record where a fixed finding moved — see WP82 S2
        status: pending
      - id: s2-pins
        content: Regenerate the pinned std line numbers, the checked goldens and docs/reference, and add the nish-cmp DECLARED and file exit entries the PR's IR moves need — see WP82 S2
        status: pending
      - id: s2-ratchet
        content: Lower tests/std-panics.json to the new exact per-module counts and lower each instruction count that fell to CI's figure, with the before and after table in the PR body — see WP82 S2
        status: pending
  - id: s3-client
    title: WP82 S3 — the TLS, fetch and outbound client side
    goal: tls, tls-tcp, fetch, http1-client-codec, outbound and upstream are cleared, which clears fetch.ts:431 and 1550 (http-get-json). Waits for WP96 S2 (#2501) for the compile-time config sites of `Upstream.constructor`.
    verification: node tests/run.js std-panics && node tests/run.js instructions && node tests/run.js performance && node tests/run.js net && node tests/run.js link && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs && node scripts/gen-reference.mjs --check && node tests/nish-cmp.js && node scripts/security-scope.mjs
    issue: 2140
    todos:
      - id: s3-fix
        content: Remove or prove every site in std/net/tls.ts, std/net/tls-tcp.ts, std/net/fetch.ts, std/net/http1-client-codec.ts, std/net/outbound.ts, std/net/upstream.ts the way #2103 did (no nish:unsafe, no made-up-value guards, a Result where the failure is real, a proof where unreachable) — see WP82 S3
        status: pending
      - id: s3-example
        content: Remove the one slice in examples/http-get-json's own source that panics, then drop its opt-out header and smoke args and the guide marker and sentence about it — see WP82 S3
        status: pending
      - id: s3-security
        content: Update the docs/security record where a fixed finding moved — see WP82 S3
        status: pending
      - id: s3-pins
        content: Regenerate the pinned std line numbers, the checked goldens and docs/reference, and add the nish-cmp DECLARED and file exit entries the PR's IR moves need — see WP82 S3
        status: pending
      - id: s3-ratchet
        content: Lower tests/std-panics.json to the new exact per-module counts and lower each instruction count that fell to CI's figure, with the before and after table in the PR body — see WP82 S3
        status: pending
  - id: s4-quic-wire
    title: WP82 S4 — QUIC wire layer
    goal: QUIC packet, frame, ack, connection-id, parameter and datagram sites are cleared, which clears quic-packet.ts:642 (relay).
    verification: node tests/run.js std-panics && node tests/run.js instructions && node tests/run.js performance && node tests/run.js net && node tests/run.js link && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs && node scripts/gen-reference.mjs --check && node tests/nish-cmp.js && node scripts/security-scope.mjs
    issue: 2141
    todos:
      - id: s4-fix
        content: Remove or prove every site in std/net/quic-packet.ts, std/net/quic-frame.ts, std/net/quic-conn-ack.ts, std/net/quic-conn-cid.ts, std/net/quic-conn-params.ts, std/net/quic-datagram.ts the way #2103 did (no nish:unsafe, no made-up-value guards, a Result where the failure is real, a proof where unreachable) — see WP82 S4
        status: pending
      - id: s4-security
        content: Update the docs/security record where a fixed finding moved — see WP82 S4
        status: pending
      - id: s4-pins
        content: Regenerate the pinned std line numbers, the checked goldens and docs/reference, and add the nish-cmp DECLARED and file exit entries the PR's IR moves need — see WP82 S4
        status: pending
      - id: s4-ratchet
        content: Lower tests/std-panics.json to the new exact per-module counts and lower each instruction count that fell to CI's figure, with the before and after table in the PR body — see WP82 S4
        status: pending
  - id: s5-quic-engine
    title: WP82 S5 — QUIC recovery, streams, connection and listener
    goal: QUIC loss recovery, stream, connection and listener sites are cleared. Waits for WP96 S2 (#2501) for the compile-time config sites of `quicWorkerCheck`.
    verification: node tests/run.js std-panics && node tests/run.js instructions && node tests/run.js performance && node tests/run.js net && node tests/run.js link && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs && node scripts/gen-reference.mjs --check && node tests/nish-cmp.js && node scripts/security-scope.mjs
    issue: 2142
    todos:
      - id: s5-fix
        content: Remove or prove every site in std/net/quic-recovery.ts, std/net/quic-stream.ts, std/net/quic.ts, std/net/quic-listener.ts the way #2103 did (no nish:unsafe, no made-up-value guards, a Result where the failure is real, a proof where unreachable) — see WP82 S5
        status: pending
      - id: s5-relay
        content: Clear relay's own grant.ts and main.ts sites, then drop examples/relay's opt-out header, smoke args and guide marker and sentence — see WP82 S5
        status: pending
      - id: s5-security
        content: Update the docs/security record where a fixed finding moved — see WP82 S5
        status: pending
      - id: s5-pins
        content: Regenerate the pinned std line numbers, the checked goldens and docs/reference, and add the nish-cmp DECLARED and file exit entries the PR's IR moves need — see WP82 S5
        status: pending
      - id: s5-ratchet
        content: Lower tests/std-panics.json to the new exact per-module counts and lower each instruction count that fell to CI's figure, with the before and after table in the PR body — see WP82 S5
        status: pending
  - id: s6-http3
    title: WP82 S6 — HTTP/3, its frames, QPACK and the HTTP/3 server
    goal: HTTP/3 and QPACK sites are cleared; malformed frames become a Result that maps to the protocol's connection error.
    verification: node tests/run.js std-panics && node tests/run.js instructions && node tests/run.js performance && node tests/run.js net && node tests/run.js link && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs && node scripts/gen-reference.mjs --check && node tests/nish-cmp.js && node scripts/security-scope.mjs
    issue: 2143
    todos:
      - id: s6-fix
        content: Remove or prove every site in std/net/http3.ts, std/net/http3-frame.ts, std/net/qpack.ts, std/net/http3-server.ts the way #2103 did (no nish:unsafe, no made-up-value guards, a Result where the failure is real, a proof where unreachable) — see WP82 S6
        status: pending
      - id: s6-security
        content: Update the docs/security record where a fixed finding moved — see WP82 S6
        status: pending
      - id: s6-pins
        content: Regenerate the pinned std line numbers, the checked goldens and docs/reference, and add the nish-cmp DECLARED and file exit entries the PR's IR moves need — see WP82 S6
        status: pending
      - id: s6-ratchet
        content: Lower tests/std-panics.json to the new exact per-module counts and lower each instruction count that fell to CI's figure, with the before and after table in the PR body — see WP82 S6
        status: pending
  - id: s7-http2
    title: WP82 S7 — HTTP/2, its frames, cleartext and TLS entry points, and HPACK
    goal: HTTP/2 and HPACK sites are cleared. Waits for WP96 S1 (#2500) for the caller contract sites of `hpackEncodeInteger`, `hpackDecodeInteger`, `HpackTable.constructor`, `HpackDecoder.constructor`; WP96 S2 (#2501) for the compile-time config sites of `http2CheckCap`, `Http2CleartextServer.constructor`.
    verification: node tests/run.js std-panics && node tests/run.js instructions && node tests/run.js performance && node tests/run.js net && node tests/run.js link && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs && node scripts/gen-reference.mjs --check && node tests/nish-cmp.js && node scripts/security-scope.mjs
    issue: 2144
    todos:
      - id: s7-fix
        content: Remove or prove every site in std/net/http2.ts, std/net/http2-frame.ts, std/net/http2-cleartext.ts, std/net/http2-tls.ts, std/net/hpack.ts the way #2103 did (no nish:unsafe, no made-up-value guards, a Result where the failure is real, a proof where unreachable) — see WP82 S7
        status: pending
      - id: s7-security
        content: Update the docs/security record where a fixed finding moved — see WP82 S7
        status: pending
      - id: s7-pins
        content: Regenerate the pinned std line numbers, the checked goldens and docs/reference, and add the nish-cmp DECLARED and file exit entries the PR's IR moves need — see WP82 S7
        status: pending
      - id: s7-ratchet
        content: Lower tests/std-panics.json to the new exact per-module counts and lower each instruction count that fell to CI's figure, with the before and after table in the PR body — see WP82 S7
        status: pending
  - id: s8-realtime
    title: WP82 S8 — WebTransport, WebSocket, gRPC and OIDC
    goal: WebTransport, WebSocket, gRPC and OIDC sites are cleared. Waits for WP96 S1 (#2500) for the caller contract sites of `GrpcServer.finish`, `GrpcServer.fail`; WP96 S2 (#2501) for the compile-time config sites of `GrpcServer.constructor`.
    verification: node tests/run.js std-panics && node tests/run.js instructions && node tests/run.js performance && node tests/run.js net && node tests/run.js link && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs && node scripts/gen-reference.mjs --check && node tests/nish-cmp.js && node scripts/security-scope.mjs
    issue: 2145
    todos:
      - id: s8-fix
        content: Remove or prove every site in std/net/webtransport.ts, std/net/websocket.ts, std/net/grpc.ts, std/net/oidc.ts the way #2103 did (no nish:unsafe, no made-up-value guards, a Result where the failure is real, a proof where unreachable) — see WP82 S8
        status: pending
      - id: s8-security
        content: Update the docs/security record where a fixed finding moved — see WP82 S8
        status: pending
      - id: s8-pins
        content: Regenerate the pinned std line numbers, the checked goldens and docs/reference, and add the nish-cmp DECLARED and file exit entries the PR's IR moves need — see WP82 S8
        status: pending
      - id: s8-ratchet
        content: Lower tests/std-panics.json to the new exact per-module counts and lower each instruction count that fell to CI's figure, with the before and after table in the PR body — see WP82 S8
        status: pending
  - id: s9-fixup
    title: "WP82 S9 — fix-up: S1–S7 io-exit and slice sites, tlsHeldWindow, http-get-json, guide markers"
    goal: The io-exit and slice sites S1–S7 left in ticket, dns, dns-resolver, tls, tls-tcp, fetch, upstream, http3-server and http2-cleartext are removed or proved, tlsHeldWindow is proved, or answers a Result where its window comes from runtime data, examples/http-get-json.ts builds without --allow-panics, and the guide's stale allow-panics markers are gone.
    verification: node tests/run.js std-panics && node tests/run.js instructions && node tests/run.js performance && node tests/run.js net && node tests/run.js link && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs && node scripts/gen-reference.mjs --check && node tests/nish-cmp.js && node scripts/security-scope.mjs
    issue: 2205
    todos:
      - id: s9-fix
        content: Remove or prove the io-exit, slice and overflow sites #2202's AC1 table lists, the way #2103 did (no nish:unsafe, no made-up-value guards, a Result where the failure is real, a proof where unreachable) — see WP82 S9
        status: pending
      - id: s9-held-window
        content: Prove tlsHeldWindow's panic away, or answer a Result where its window comes from runtime data; it is not added to tests/std-panics.json as kept, and a site the prover cannot reach stays counted as a prover gap — see WP82 S9
        status: pending
      - id: s9-example
        content: Build examples/http-get-json.ts without --allow-panics and drop its smoke opt-out and header, or keep them with a header naming each site left — see WP82 S9
        status: pending
      - id: s9-guide
        content: Drop or correct the stale allow-panics markers and record-layer prose in docs/guide/using-nish (http-client, calling-services, networking, standard-library, tls-client) — see WP82 S9
        status: pending
      - id: s9-pins
        content: Update the docs/security records where a finding moved, regenerate the pinned std line numbers, the checked goldens and docs/reference, and add the nish-cmp DECLARED entries the IR moves need — see WP82 S9
        status: pending
---

# WP82 — std panic-free for QUIC, HTTP/3, TLS, DNS and the rest of std/net

## Context

Every std/net module outside the HTTP/1 server stack (WP80) and PostgreSQL (WP81) holds 3579 distinct unproven, non-OOM, non-call, non-unchecked panic sites as of 071ed014: DNS 484, TLS record and handshake 472, the TLS and fetch client side 580, QUIC 808, HTTP/3 and QPACK 460, HTTP/2 and HPACK 348, WebTransport, WebSocket, gRPC and OIDC 427. This package removes or proves them, unblocking http-get-json (tls/record-client.ts:802, fetch.ts:431 and 1550, plus one slice in the example itself) and relay (tls/codec.ts:1093, quic-packet.ts:642, plus relay's own grant.ts and main.ts sites). Its first todo adds instruction-count benches for QUIC packet parse, a TLS record seal and open, and a DNS message encode and decode, baselined before any site changes; no PR may raise a count. This is attacker-facing code: update the docs/security record of the area whenever a finding's code moves.

Examples unblocked: http-get-json (S2, S3, S9), and relay's sites in WP82 modules only (tls/codec.ts, quic-packet.ts; S2, S4, S5): relay's own grant.ts and main.ts sites are outside this package (AC4 as restated by S9, #2202). The diagnostic names only the first site per call, so more can appear after a fix.

## Rules every stage of this package follows

1. **The panic order is WP80's rule 1** ([wp80-std-panics-examples.plan.md](wp80-std-panics-examples.plan.md)): a compile error where the compiler can know (types, a caller contract, a total call), then a `Result`, and no `misuse` and no `kept` panic. A slice, index, overflow or array-length site is a proof first, and a prover gap stays counted. A wrap is spelled, never cast (`CLAUDE.md`). The compiler work is WP96 (#2499): comparisons against a constant are S1 (#2500), a fault check on a literal config is S2 (#2501).
2. Each PR lowers `tests/std-panics.json` to the new exact counts (`node tests/run.js std-panics` fails on a fall that is not written back).
3. Drop every opt-out the PR makes unneeded: the example's header comment, its `// smoke: args --allow-panics`, the guide markers and their sentences. The stale opt-out check (`node tests/run.js performance`) fails otherwise.
4. Regenerate every pinned `std/<file>.ts:LINE:COL` (`tests/link/*/expected.caps.json`, `tests/wordings/*.err`, `docs/reference/diagnostics/`; grep `std/<file>.ts:[0-9]`), the checked goldens (`node tests/self/goldens.js --update`) and the reference (`node scripts/gen-reference.mjs`).
5. Declare nish-cmp moves: `DECLARED` entries in a file of its own under `tests/nish-cmp/` for every corpus program whose IR moves, and `file: "exit"` entries for a program that flips between refused and compiled or calls a new `std/` export (the seed refuses it). Run nish-cmp locally with `MAX_ROWS` raised in an uncommitted scratch copy to see every row.
6. Performance must improve as the work goes. A PR that removes a panic site may not raise any count in `bench/instructions.json` (`CLAUDE.md`, "Definition of done"); a count that falls is lowered in that PR. Where a proof needs a slower form, teach the prover instead, as #2303 did for `new Array` lengths and slice ranges; only where that cannot be done is the raise recorded in the file's `raises`, with a measured reason (`node bench/run.mjs --instructions --update --raise <row> --why "..."`; `bench/README.md`, "Raising a baseline"). CI's `lint` job compares every row against the merge-base's file and fails on a raise `raises` does not record. Every new or lowered count is taken from the table CI's runner prints (the instructions check in the bench shard), never from a local cachegrind run, and `bench/instructions.json` is never lowered from a local run. Each PR body shows the before and after table.

## The tier each former kept panic takes

Each function below held an explicit panic the old policy kept as a caller's contract. Under WP80's rule 1 it takes one of these tiers, and none stays as `misuse` or `kept`.

- **types**, a type makes the bad value unwritable: `HpackEncoder.encodeField`.
- **caller contract (waits for WP96 S1 (#2500))**, the check stays in the callee as a caller contract: `DnsResolver.constructor`, `DnsClient.constructor`, `TlsTicketStrikes.constructor`, `hpackEncodeInteger`, `hpackDecodeInteger`, `HpackTable.constructor`, `HpackDecoder.constructor`, `GrpcServer.finish`, `GrpcServer.fail`.
- **compile-time config (waits for WP96 S2 (#2501))**, a fault guard the compiler runs on the literal config: `Upstream.constructor`, `quicWorkerCheck`, `http2CheckCap`, `Http2CleartextServer.constructor`, `GrpcServer.constructor`.
- **Result**, an error code, `null`, `false` or a `Result`: `dnsConfigCheckWindow`, `dnsParseIpv4`, `dnsParseIpv6`, `dnsParseAddressVia`, `dnsCommentCut`, `dnsOption`, `dnsHostsFind`, `dnsCheckLength`, `dnsBuildQuery`, `dnsParseReply`, `DnsResolver.start`, `DnsResolver.nextOutgoing`, `DnsResolver.receive`, `DnsResolver.receiveStream`, `DnsResolver.result`, `DnsResolver.cancel`, `DnsResolver.settle`, `dnsResolverCheckQuery`, `DnsClient.ready`, `dnsLookupWith`, `HttpBodyReader.read`, `Upstream.take`, `Upstream.release`, `qpackPushStreamCancellation`, `h3CheckWindow`, `http2CheckWindow`, `Http2Connection.received`, `HpackTable.resize`, `HpackDecoder.setSettingsLimit`, `http2FrameCheckWindow`, `http2FrameCheckStream`, `http2WriteHeader`, `http2FrameWritePadded`, `http2WriteData`, `http2WriteHeaders`, `http2WritePriority`, `http2WriteRstStream`, `http2WriteSettings`, `http2WritePushPromise`, `http2WriteWindowUpdate`, `http2WriteContinuation`, `GrpcServer.call`, `GrpcServer.send`, `GrpcServer.reply`, `GrpcServer.held`.

The types, total, `Result` and proof work starts now; a stage's caller-contract and compile-time-config sites wait for the WP96 stage named in its section.

## Stages

### S1 — DNS

DNS config, message, resolver and client sites are removed or proved; the bench programs land first and are baselined.

Sites as of 071ed014 (484): net/dns-config 117, net/dns-message 80, net/dns-resolver 232, net/dns 55. Kinds: index 228, overflow 187, panic 32, array-length 30, slice 4, divide 2, io-exit 1.

Waits for WP96 S1 (#2500) for the caller contract sites of `DnsResolver.constructor`, `DnsClient.constructor`.

Explicit panics to fix, not kept (their reasons were internal invariants or unreachable guards, not a contract the doc states): `dnsFallbackServers`.

### S2 — TLS codec, record, schedule, ticket and verify

The TLS handshake codec and record layer are cleared, which clears tls/codec.ts:1093 (relay) and tls/record-client.ts:802 (http-get-json).

Sites as of 071ed014 (472): net/tls/client 36, net/tls/codec 149, net/tls/record-client 63, net/tls/record-server 63, net/tls/record 62, net/tls/schedule 26, net/tls/ticket 72, net/tls/verify 1. Kinds: overflow 315, index 105, array-length 39, slice 5, panic 3, io-exit 3, divide 2.

Waits for WP96 S1 (#2500) for the caller contract sites of `TlsTicketStrikes.constructor`.

### S3 — the TLS, fetch and outbound client side

tls, tls-tcp, fetch, http1-client-codec, outbound and upstream are cleared, which clears fetch.ts:431 and 1550 (http-get-json).

Sites as of 071ed014 (580): net/tls 121, net/tls-tcp 64, net/fetch 112, net/http1-client-codec 157, net/outbound 59, net/upstream 67. Kinds: overflow 304, index 175, array-length 52, slice 23, panic 10, io-exit 7, divide 7, pop 2.

Waits for WP96 S2 (#2501) for the compile-time config sites of `Upstream.constructor`.

### S4 — QUIC wire layer

QUIC packet, frame, ack, connection-id, parameter and datagram sites are cleared, which clears quic-packet.ts:642 (relay).

Sites as of 071ed014 (267): net/quic-packet 127, net/quic-frame 67, net/quic-conn-ack 20, net/quic-conn-cid 21, net/quic-conn-params 9, net/quic-datagram 23. Kinds: overflow 221, index 26, array-length 11, divide 5, slice 4.

### S5 — QUIC recovery, streams, connection and listener

QUIC loss recovery, stream, connection and listener sites are cleared.

Sites as of 071ed014 (541): net/quic-recovery 124, net/quic-stream 132, net/quic 203, net/quic-listener 82. Kinds: overflow 433, index 53, array-length 30, divide 17, panic 6, pop 2.

Waits for WP96 S2 (#2501) for the compile-time config sites of `quicWorkerCheck`.

Explicit panics to fix, not kept (their reasons were internal invariants or unreachable guards, not a contract the doc states): `QuicStreams.borrowRecv`, `QuicStreamPools.lend`.

### S6 — HTTP/3, its frames, QPACK and the HTTP/3 server

HTTP/3 and QPACK sites are cleared; malformed frames become a Result that maps to the protocol's connection error.

Sites as of 071ed014 (460): net/http3 248, net/http3-frame 21, net/qpack 38, net/http3-server 153. Kinds: index 221, overflow 182, array-length 32, panic 12, divide 7, slice 4, io-exit 2.

Explicit panics to fix, not kept (their reasons were internal invariants or unreachable guards, not a contract the doc states): `Http3Connection.share`.

### S7 — HTTP/2, its frames, cleartext and TLS entry points, and HPACK

HTTP/2 and HPACK sites are cleared.

Sites as of 071ed014 (348): net/http2 92, net/http2-frame 81, net/http2-cleartext 48, net/http2-tls 8, net/hpack 119. Kinds: overflow 202, index 103, panic 28, pop 6, array-length 4, slice 3, divide 2.

Waits for WP96 S1 (#2500) for the caller contract sites of `hpackEncodeInteger`, `hpackDecodeInteger`, `HpackTable.constructor`, `HpackDecoder.constructor`; WP96 S2 (#2501) for the compile-time config sites of `http2CheckCap`, `Http2CleartextServer.constructor`.

### S8 — WebTransport, WebSocket, gRPC and OIDC

WebTransport, WebSocket, gRPC and OIDC sites are cleared.

Sites as of 071ed014 (427): net/webtransport 214, net/websocket 165, net/grpc 30, net/oidc 18. Kinds: index 196, overflow 162, array-length 45, panic 13, slice 7, divide 3, io-exit 1.

Waits for WP96 S1 (#2500) for the caller contract sites of `GrpcServer.finish`, `GrpcServer.fail`; WP96 S2 (#2501) for the compile-time config sites of `GrpcServer.constructor`.

Explicit panics to fix, not kept (their reasons were internal invariants or unreachable guards, not a contract the doc states): `websocketFrame`, `websocketWriteFrame`.

### S9 — fix-up: S1–S7 io-exit and slice sites, tlsHeldWindow, http-get-json, guide markers

The owner's decision on #2202 (option 1, via /decide, 2026-11-22) adds this stage: S1–S7 closed with these sites still standing, and the example and guide pages they were meant to unblock still opt out.

Sites from #2202's AC1 table:

- `std/net/tls/ticket.ts`: io-exit (`crypto.getRandomValues`) in `tlsTicketKeyDraw` and the ticket seal's nonce.
- `std/net/dns.ts`: io-exit in `nextOutgoing`'s query id; slice at the `udpSendTo`, `udpRecvFrom`, `netWrite` and `netRead` windows.
- `std/net/dns-resolver.ts`: the overflow of the query deadline in `dnsResolverSend`.
- `std/net/tls.ts`: io-exit in the ticket age-add draw.
- `std/net/tls-tcp.ts`: io-exit in the key-share draws; slice at five `netRead`/`netWrite` windows.
- `std/net/fetch.ts`: io-exit in `httpClientTlsStart`'s draws; slice at eight `netRead`/`netWrite` windows (900 and 1894 among them).
- `std/net/upstream.ts`: slice at three `netRead`/`netWrite` windows.
- `std/net/http3-server.ts`: io-exit in `build` and slot reuse; slice at four `udpSendTo`/`udpRecvFrom` windows.
- `std/net/http2-cleartext.ts`: slice at three `netRead`/`netWrite` windows.
- `std/net/tls/schedule.ts`: the explicit panic in `tlsHeldWindow`.

What no std change can do: every io-exit site is `crypto.getRandomValues`, which exits on a failed draw and has no non-exiting twin, and every slice site is the range check `emitNetCall` always emits for a `netRead`, `netWrite`, `udpSendTo` or `udpRecvFrom` window, which no prover marks proven. Each needs compiler work (a fallible entropy builtin; a net-window proof in `src/analysis/bounds.ts` that the emitter and `noteBuiltinSite` honour), so this stage clears what std can and records the rest on its PR. `examples/http-get-json.ts` keeps its opt-out until both land, and `std/net/url.ts:678` (outside WP82) is a third site it reaches.

