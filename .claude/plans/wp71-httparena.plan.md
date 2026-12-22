---
name: WP71 — an HttpArena entry, and what it asks of std/net
overview: TechEmpower is archived and HttpArena took its place. This package builds the entry in bench/httparena/ on 8 of the 9 overall-board profiles that wait on nothing (connections-1m, which asks for capacity rather than a route, is S2g) and async-db on the database board, joins the other 12 as the packages they wait on land (RSA certificates on the TLS server above all, which every TLS profile needs), and checked io_uring under the façade (in S3 the rings lost, so the entry stays on epoll), before the owner decides whether to enter it. It runs nothing HttpArena-specific of its own; HttpArena's validate.sh is the entry's check.
spec: docs/wp71-httparena.md
priority: 90
labels: [ready]
issue: 2015
stages:
  - id: s1-entry
    title: WP71 S1 — bench/httparena/ on what is built, the 8 plaintext scored profiles and async-db, passing validate.sh
    goal: bench/httparena/ is a framework entry in HttpArena's layout, standard mode, serving 8 of the 9 overall-board profiles of the spec's §3 that wait on no other package (all plaintext, on 8080 and 8082; connections-1m is S2g), async-db on the database board and the reference-only pipelined, with one pinned worker a core, and HttpArena's validate.sh passes on it.
    verification: node tests/run.js httparena_entry passes with a nonzero case count; validate.sh nish passes in an HttpArena checkout at the commit bench/httparena/README.md names; npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs
    issue: 2020
    status: completed
    todos:
      - id: entry-layout
        content: Add bench/httparena/ with a Dockerfile from a released compiler, a meta.json (type emerging, standard mode, routing, middleware, request and response all declared, D5) and a README — see WP71 S1
        status: completed
      - id: entry-h1
        content: Serve baseline, limited-conn, async, latency-1m and latency-10k on port 8080 through nish/net/http-server under nish/net/prefork — see WP71 S1
        status: completed
      - id: entry-json-comp
        content: Serve json-comp from /data/dataset.json with JsonWriter and gzip through nish/net/http-compress — see WP71 S1
        status: completed
      - id: entry-h2c
        content: Serve baseline-h2c and json-h2c on 8082 through listenH2c (baseline-h2 and baseline-h3 wait on RSA certificates, S2f) — see WP71 S1
        status: completed
      - id: entry-reference
        content: Join async-db (scored on the database board) through nish/net/postgres with a pool sized from DATABASE_MAX_CONN, and the reference-only pipelined; not fortunes (D4) — see WP71 S1
        status: completed
      - id: entry-workers
        content: Run one prefork worker a core, each pinned with setCpuAffinity and steered by CPU (tcpListenFlags flag 4, QUIC by connection ID) — see WP71 S1
        status: completed
      - id: entry-link-test
        content: Add tests/link/httparena_entry checking every route's answer over loopback, as tests/link/tfb_entry does, including validate.sh's fragmented, chunked and lower-cased content-length requests and its overlapping /delay probe — see WP71 S1
        status: completed
      - id: entry-validate
        content: Run validate.sh on the entry and record the HttpArena commit it passed at in bench/httparena/README.md — see WP71 S1
        status: completed
  - id: s2-tls
    title: WP71 S2a — json-tls and 8gbit, HTTP/1.1 over TLS on port 8081, after WP39 G7's TLS on the façade and RSA certificates
    goal: The entry serves json-tls and 8gbit on port 8081 through the façade's HTTP/1.1-over-TLS listener and passes validate.sh for both.
    verification: node tests/run.js httparena_entry passes with the TLS routes; validate.sh nish passes with both profiles in meta.json
    issue: 2021
    status: completed
    todos:
      - id: tls-routes
        content: Serve json-tls and 8gbit's POST /echo on 8081 through the façade's HTTP/1.1-over-TLS listener and add them to meta.json — see WP71 S2a
        status: completed
      - id: tls-link-test
        content: Extend tests/link/httparena_entry to the TLS routes — see WP71 S2a
        status: completed
  - id: s2-ws
    title: WP71 S2b — echo-ws, echo-ws-pipeline and echo-ws-limited, after WP39 G7's WebSocket on the façade
    goal: The entry upgrades /ws on port 8080 through the façade's WebSocket, echoes text, and passes validate.sh for the three echo profiles.
    verification: node tests/run.js httparena_entry passes with the WebSocket route; validate.sh nish passes with the three profiles in meta.json
    issue: 2022
    status: completed
    todos:
      - id: ws-route
        content: Upgrade /ws on 8080 through the façade's WebSocket, echo text frames, and add the three profiles to meta.json — see WP71 S2b
        status: completed
      - id: ws-link-test
        content: Extend tests/link/httparena_entry to the echo — see WP71 S2b
        status: completed
  - id: s2-grpc
    title: WP71 S2c — unary-grpc and unary-grpc-tls, after WP39 G7's h2c by preface and RSA certificates
    goal: The entry answers BenchmarkService/GetSum over TLS on 8443 and over cleartext h2c on 8080 beside HTTP/1.1, and passes validate.sh for both.
    verification: node tests/run.js httparena_entry passes with the gRPC calls; validate.sh nish passes with both profiles in meta.json
    issue: 2024
    status: completed
    todos:
      - id: grpc-tls
        content: Answer GetSum through nish/net/grpc on the façade's 8443 listener and join unary-grpc-tls — see WP71 S2c
        status: completed
      - id: grpc-cleartext
        content: Answer GetSum over h2c on 8080 beside HTTP/1.1 through WP39 G7's h2c-by-preface and join unary-grpc — see WP71 S2c
        status: completed
      - id: grpc-link-test
        content: Extend tests/link/httparena_entry to both calls — see WP71 S2c
        status: completed
  - id: s2-static
    title: WP71 S2d — static-h2 and static-h3 on 8443, after RSA certificates on the TLS server
    goal: The entry serves the 20 files of /data/static/ over HTTP/2 and HTTP/3 through nish/net/static, with br or gzip when offered, and passes validate.sh for both.
    verification: node tests/run.js httparena_entry passes with the static routes; validate.sh nish passes with both profiles in meta.json
    issue: 2025
    status: completed
    todos:
      - id: static-routes
        content: Serve /data/static/ through nish/net/static on 8443 over HTTP/2 and HTTP/3 and join static-h2 and static-h3 — see WP71 S2d
        status: completed
      - id: static-link-test
        content: Extend tests/link/httparena_entry to a static file over both versions — see WP71 S2d
        status: completed
  - id: s2-br
    title: WP71 S2e — br for json-comp, after WP43 S4's br coding on WP73's encoder
    goal: json-comp answers br when the request offers it, and its bytes per response are recorded against the gzip-only entry's.
    verification: node tests/run.js httparena_entry passes with a br response; validate.sh nish passes; bench/httparena/README.md records both codings' bytes per response
    issue: 2027
    status: cancelled
    todos:
      - id: br-coding
        content: Offer br on json-comp through nish/net/http-compress's br coding (WP43 S4, issue 2006) when Accept-Encoding asks for it — see WP71 S2e
        status: cancelled
      - id: br-size
        content: Record json-comp's bytes per response with br and with gzip in bench/httparena/README.md — see WP71 S2e
        status: cancelled
  - id: s2-tls-baseline
    title: WP71 S2f — baseline-h2 and baseline-h3 on 8443, after RSA certificates on the TLS server
    goal: The entry serves /baseline2 over HTTP/2 on TLS and over HTTP/3 on 8443 under HttpArena's mounted RSA-2048 certificate, and passes validate.sh, its TLS posture probe included, for both.
    verification: node tests/run.js httparena_entry passes with the 8443 routes; validate.sh nish passes with both profiles in meta.json
    issue: 2312
    status: completed
    todos:
      - id: tls-baseline-routes
        content: Serve baseline-h2 through listenHttp2Tls and baseline-h3 through listenHttp3 on 8443 with the certificate and key from /certs/, and join both in meta.json — see WP71 S2f
        status: completed
      - id: tls-baseline-link-test
        content: Extend tests/link/httparena_entry to /baseline2 over HTTP/2 on TLS and over HTTP/3 under an RSA-2048 leaf — see WP71 S2f
        status: completed
  - id: s2-conn
    title: WP71 S2g — connections-1m, a million held keep-alive connections at 250K req/s on port 8080
    goal: The entry holds HttpArena's connections-1m fleet on 8080, listening on every loopback address with no connection cap below the fleet, and passes validate.sh for it, with the memory one held connection costs measured and recorded.
    verification: node tests/run.js httparena_entry passes with the held-connection checks; validate.sh nish passes with connections-1m in meta.json; bench/httparena/README.md records bytes per held connection with the machine and commit
    issue: 2313
    status: completed
    todos:
      - id: conn-listener
        content: Listen on 0.0.0.0 (not 127.0.0.1) on 8080 and size each worker's slots and descriptors for its share of 1,000,000 connections, with no idle close under 5 seconds — see WP71 S2g
        status: completed
      - id: conn-link-test
        content: Extend tests/link/httparena_entry to /baseline11 on 127.0.0.2 and on the last loopback address of the range — see WP71 S2g
        status: completed
      - id: conn-measure
        content: Measure the entry's memory per held keep-alive connection at the largest fleet the machine can hold, and record it in bench/httparena/README.md — see WP71 S2g
        status: completed
  - id: s2-conn-tls
    title: WP71 S2h — connections-1m-tls, a million held TLS 1.3 sessions on port 8081, after S2a
    goal: The entry holds HttpArena's connections-1m-tls fleet of TLS 1.3 sessions on 8081, listening on every loopback address, passes validate.sh for it, and records the TLS state one held session costs.
    verification: node tests/run.js httparena_entry && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs; validate.sh nish passes with connections-1m-tls in meta.json, in an HttpArena checkout at the commit bench/httparena/README.md names
    issue: 2314
    status: completed
    todos:
      - id: conn-tls-harness
        content: Re-read HttpArena's connections-1m-tls profile and scripts/validate.sh at its current commit (port, address range, rate, TLS version, what validate.sh checks for it) before relying on any of it, and name that commit in bench/httparena/README.md — see WP71 S2h
        status: completed
      - id: conn-tls-listener
        content: Size each worker's 8081 HTTP/1.1-over-TLS slots for its share of 1,000,000 sessions with the steering headroom 8080 gets from arenaSlots (today they get MIN_SLOTS, 16,384, the even share at 64 workers with none), within the 1,048,576 one server holds across cleartext and TLS, without growing 8443's HTTP/2-over-TLS slots, whose stream tables are allocated up front; keep 0.0.0.0 and no idle close under 5 s; add connections-1m-tls to meta.json — see WP71 S2h
        status: completed
      - id: conn-tls-link-test
        content: Extend tests/link/httparena_entry to /baseline11 over TLS 1.3 on 127.0.0.2 and on the last address of the range validate.sh checks, recording the skip on a host that does not answer loopback aliases — see WP71 S2h
        status: completed
      - id: conn-tls-measure
        content: Measure the memory one held TLS 1.3 session costs the entry, and what an unused TLS slot costs, by the method of README.md "Memory per held connection" with TLS 1.3 clients, and record both in bench/httparena/README.md with the machine, the commit and the fleet held; a std change that would cut it is recorded as an open finding, not made — see WP71 S2h
        status: completed
      - id: conn-tls-validate
        content: Pass scripts/validate.sh nish with connections-1m-tls subscribed, record its counts and HttpArena commit in README.md's Validation section, and show connections-1m-tls as built in docs/wp71-httparena.md §3 — see WP71 S2h
        status: completed
  - id: s3-iouring
    title: WP71 S3 — io_uring under the nish/net/http-server façade, checked and measured on the CPU-scored profiles
    goal: A tests/link case proves the façade's carriers run on ring slots when its listener is opened with tcpListenFlags flag 8, and the CPU-scored profiles' routes are measured with and without the rings.
    verification: node tests/run.js net_http_server_ring passes with a nonzero case count; docs/BENCHMARKS.md has the with-and-without rows with the machine, the commit and the noise band; npm run check && npm run lint
    issue: 2028
    status: completed
    todos:
      - id: ring-facade-test
        content: Add tests/link/net_http_server_ring opening the façade's listener with tcpListenFlags flag 8 and proving its carriers take ring slots — see WP71 S3
        status: completed
      - id: ring-facade-fix
        content: Fix whatever the test finds in std/net/http-server.ts so the façade runs on the rings it is given — see WP71 S3
        status: completed
      - id: ring-measure
        content: Measure latency-1m's and latency-10k's route at a fixed rate with and without the rings, CPU per request, p99 and mean, and record both in docs/BENCHMARKS.md — see WP71 S3
        status: completed
  - id: s4-harness
    title: WP71 S4a — bring the entry to current HttpArena and add the placement harness
    goal: The entry passes validate.sh at a current HttpArena commit on the latest nish release, and bench/httparena/placement/ can run every profile meta.json lists against named board frameworks, interleaved and resumable, and render the table.
    verification: node bench/httparena/placement/report.mjs --check && node tests/run.js httparena && npm run check && npm run lint
    status: pending
    issue: 3602
    todos:
      - id: harness-entry
        content: Drop the two profiles HttpArena removed from meta.json, move the image to the latest nish release, and pass validate.sh at a recorded HttpArena commit — see WP71 S4a
        status: pending
      - id: harness-host
        content: Add an HttpArena host file that sizes all 21 listed profiles for a 4-CPU container, with every scaled value stated — see WP71 S4a
        status: pending
      - id: harness-runner
        content: Add run.mjs, which runs the sides interleaved over HttpArena's own benchmark.sh, saves each sample as it lands and resumes — see WP71 S4a
        status: pending
      - id: harness-report
        content: Add report.mjs, which computes medians, spreads, the A-vs-A band and the placement from the saved samples, with a --check over fixtures — see WP71 S4a
        status: pending
  - id: s4-measure-plain
    title: WP71 S4b — measure the HTTP/1.1, database and WebSocket profiles against the board
    goal: Every one of the 11 cleartext HTTP/1.1, database and WebSocket profiles has 5 or more interleaved rounds for every side, or a recorded reason it has none.
    verification: node bench/httparena/placement/report.mjs --check --group plain --complete
    status: pending
    issue: 3603
    todos:
      - id: plain-run
        content: Run the plain group's 11 profiles, 5 rounds or more, all sides of a profile on one machine, pushing the samples after each profile — see WP71 S4b
        status: pending
      - id: plain-gaps
        content: Record each side or profile that could not run with the command and its output — see WP71 S4b
        status: pending
  - id: s4-measure-tls
    title: WP71 S4c — measure the HTTP/2, HTTP/3, TLS and gRPC profiles against the board
    goal: Every one of the 10 HTTP/2, HTTP/3, TLS and gRPC profiles has 5 or more interleaved rounds for every side, or a recorded reason it has none.
    verification: node bench/httparena/placement/report.mjs --check --group tls --complete
    status: pending
    issue: 3604
    todos:
      - id: tls-run
        content: Run the tls group's 10 profiles, 5 rounds or more, all sides of a profile on one machine, pushing the samples after each profile — see WP71 S4c
        status: pending
      - id: tls-gaps
        content: Record each side or profile that could not run with the command and its output — see WP71 S4c
        status: pending
  - id: s4-report
    title: WP71 S4d — the placement table, and what it says about entering
    goal: docs/BENCHMARKS.md shows where Nish lands on each of the 21 profiles against the measured frameworks, with its noise band and its limits, and the spec states the owner's decision and that table.
    verification: node bench/httparena/placement/report.mjs --check --complete --verify docs/BENCHMARKS.md && node docs/check-links.mjs && npm run lint
    status: pending
    issue: 3605
    todos:
      - id: report-band
        content: Make the A-vs-A band the same whichever Nish side is named first, with a fixture that fails on the old formula, before the table is written — see WP71 S4d
        status: pending
      - id: report-table
        content: Put the generated placement table in docs/BENCHMARKS.md with its machine, commits, rounds and band — see WP71 S4d
        status: pending
      - id: report-trust
        content: Compare the peers' local order with their published order, and say per profile whether the small box can be trusted — see WP71 S4d
        status: pending
      - id: report-spec
        content: Update the spec's status, S4 and D3 lines to the measured result — see WP71 S4d
        status: pending
  - id: s4-enter
    title: WP71 S4 — ask D3 again, then enter the entry in HttpArena
    goal: The owner answers D3 with S4d's placement table in hand; on a yes, a pull request to MDA2AV/HttpArena adds frameworks/nish/ from bench/httparena/.
    verification: the owner's answer is recorded on the issue; if entering, the HttpArena pull request passes its validate.sh and its benchmark comment's figures are recorded in docs/BENCHMARKS.md
    labels: [needs-decision]
    issue: 2030
    status: pending
    todos:
      - id: enter-decide
        content: Ask the owner D3 again on issue 2030 (enter now, or keep holding), with S4d's placement table — see WP71 S4
        status: pending
      - id: enter-pr
        content: Copy bench/httparena/ into frameworks/nish/ in a fork of MDA2AV/HttpArena and open the pull request, only on the owner's yes — see WP71 S4
        status: pending
  - id: gateway
    title: WP71 S5 — the gateway board, gateway-64, gateway-h3 and production-stack
    goal: The entry joins HttpArena's gateway board behind its proxy, and production-stack reads Redis through a std/ client that does not exist yet.
    verification: validate.sh nish passes for the gateway profiles joined
    labels: [deferred]
    issue: 2031
    status: pending
    todos:
      - id: gateway-h2-h3
        content: Join gateway-64 (HttpArena's gateway over HTTP/2) and gateway-h3 behind HttpArena's proxy — see WP71 S5
        status: pending
      - id: gateway-redis
        content: Plan a Redis client for std/net in its own package, then join production-stack on it — see WP71 S5
        status: pending
---

# WP71: an HttpArena entry, and what it asks of `std/net`

## Context

TechEmpower archived its Framework Benchmarks on 2026-03-24. [HttpArena](https://www.http-arena.com/) took its place: one machine, entries added by pull request and benchmarked on that pull request, a leaderboard over HTTP/1.1, HTTP/2, HTTP/3, gRPC and WebSocket. The spec is [`docs/wp71-httparena.md`](../../docs/wp71-httparena.md): how it scores (§1), the rules that bind a framework entry (§2), the 21 profiles on its overall board and the ones on its own boards, against what is built (§3), the stages (§4) and the decisions (§5). Breadth is worth more on that board than the last 10% on one profile, so the order is every family first.

This package builds the entry and the features it needs. It does not stand up HttpArena's machine: HttpArena's own `validate.sh` checks the entry, and HttpArena's machine measures it when it is entered (S4). S4a–S4d measure its *relative* placement first, against a few frameworks already on the board, on one small machine. HttpArena's facts move; each stage re-reads the site and the harness before it relies on one. The spec was last re-read at HttpArena `3388e458` (2026-11-24).

## Approach

The spec's decisions are taken as written:

| | Decision |
| --- | --- |
| D1 | A framework entry of type `emerging`, **standard mode**. Tuned mode is a second entry once standard is measured. |
| D2 | The entry lives in `bench/httparena/`, beside [`bench/techempower/`](../../bench/techempower/), copied into `frameworks/nish/` when entered. |
| D3 | Entering is the owner's call each time — S4 carries it as an open decision (held off on 2026-11-22 until S1 landed; on 2026-12-21 the owner asked for a local placement measurement before being asked again, #2030). |
| D4 | Join `async-db` (scored on the database board) and the reference-only `pipelined`; **not `fortunes`**, which standard mode wants rendered by a template engine `std/` lacks. |
| D5 | `meta.json` declares routing, middleware, request and response: middleware is [WP43](../../docs/wp43-http-app-layer.md) S5's route steps (#2007), which have landed. |

**The S2 stages wait on other packages.** Each opens with a **Waits on** line naming the package (its issue where one exists, else its design note) and is labelled `deferred` so no agent builds it early. When that dependency closes, the label comes off and the stage is ready. The dependency most of them share is **RSA certificates on the TLS server** ([`tls-rsa-server.plan.md`](tls-rsa-server.plan.md), #481): HttpArena mounts an RSA-2048 pair and `validate.sh` fails a TLS listener that serves any other certificate, and the TLS server signs only with ECDSA P-256 today.

## WP71 S1 — bench/httparena/ on what is built, the 8 plaintext scored profiles and async-db, passing validate.sh

Nine of the 21 profiles on HttpArena's overall board wait on no other package ([§3](../../docs/wp71-httparena.md#3-the-profiles-against-what-is-built)), all of them plaintext. This stage joins the eight that need only their routes; the ninth, `connections-1m`, asks for capacity and is S2g. `bench/httparena/` serves them on [`std/net/http-server.ts`](../../std/net/http-server.ts) (`nish/net/http-server`) under [`std/net/prefork.ts`](../../std/net/prefork.ts):

| Family | Profiles | Port | Through |
| --- | --- | --- | --- |
| HTTP/1.1 | `baseline`, `limited-conn`, `async`, `latency-1m`, `latency-10k` | 8080 | `listenHttp1`; `async` answers after a real timer, held past the turn ([http-one-handler.md §3.3](../../docs/http-one-handler.md#33-streams-slots-and-late-answers)) |
| HTTP/1.1 | `json-comp` | 8080 | `JsonWriter` over `/data/dataset.json`, gzip through [`std/net/http-compress.ts`](../../std/net/http-compress.ts) |
| HTTP/2 | `baseline-h2c`, `json-h2c` | 8082 | `listenH2c` |

Also `async-db` on the database board (D4): a range query a request on `nish/net/postgres` against `DATABASE_URL`, its pool sized from `DATABASE_MAX_CONN`; and the reference-only `pipelined`. Not `fortunes`. `baseline-h2` and `baseline-h3` were planned here; they serve on 8443 under TLS, so they wait on RSA certificates and moved to S2f.

- `Dockerfile` installs a released compiler, as `bench/techempower/`'s do; `meta.json` declares type `emerging`, standard mode, the profiles joined, and all four completeness axes (D5).
- Standard mode: no precomputed or URL-cached body ([§2](../../docs/wp71-httparena.md#2-the-rules-that-bind-the-entry)).
- **Workers.** One prefork worker for each CPU the container is given, each pinned with `setCpuAffinity` and its connections steered to its CPU by the reuseport program behind `tcpListenFlags`'s flag 4 ([`runtime/runtime-net.c`](../../runtime/runtime-net.c)). HttpArena gives the server 64 CPUs (32 on the database profiles); the entry takes the count from the container, not a constant.
- `tests/link/httparena_entry` checks every route's answer over loopback, as [`tests/link/tfb_entry`](../../tests/link/tfb_entry) does for TechEmpower's. It also sends what `validate.sh` sends beyond the happy path: a request split before its headers, inside its request line and between headers and body; a chunked `POST` and a lower-cased `content-length`; random `a` and `b`; 32 overlapping `/delay` requests with different delays; and `json-comp` asked with no `Accept-Encoding`, which must answer uncompressed.
- Done when `validate.sh nish` passes in an HttpArena checkout with `bench/httparena/` copied into `frameworks/nish/`; `bench/httparena/README.md` names the HttpArena commit.

## WP71 S2a — json-tls and 8gbit, HTTP/1.1 over TLS on port 8081, after WP39 G7's TLS on the façade and RSA certificates

**Waits on** [WP39](../../docs/wp39-http-server.md) G7's HTTP/1.1 over TLS on the `nish/net/http-server` façade (#2010; [F2](../../docs/http-one-handler.md#42-finding-f2-one-tls-port-for-http11-and-http2) puts `Http1TlsServer` outside it today), and RSA certificates on the TLS server (#481).

- `json-tls`: the `json-comp` JSON over HTTP/1.1 on TLS, port 8081.
- `8gbit`: `POST /echo`, 10 KB at a fixed 50,000 req/s over 512 connections, scored on CPU per request and latency. `validate.sh` also posts chunked bodies of 10 KB and 100 KB and an empty one, and compares each echo byte for byte.

Both join `meta.json`, `tests/link/httparena_entry` covers their routes, and `validate.sh` passes with them, its TLS posture probe included (the mounted certificate, TLS 1.3, an AEAD suite, no ALPN the client did not offer).

## WP71 S2b — echo-ws, echo-ws-pipeline and echo-ws-limited, after WP39 G7's WebSocket on the façade

**Waits on** [WP39](../../docs/wp39-http-server.md) G7's WebSocket on the façade's HTTP/1.1 listener (#2011; [`std/net/websocket.ts`](../../std/net/websocket.ts) runs on `Http1Server` today, not on the façade).

`echo-ws`, `echo-ws-pipeline` and `echo-ws-limited`: an upgrade on `/ws`, port 8080, text frames echoed. They join `meta.json`, `tests/link/httparena_entry` covers the echo, and `validate.sh` passes with them. The WebSocket board takes no completeness penalty.

## WP71 S2c — unary-grpc and unary-grpc-tls, after WP39 G7's h2c by preface and RSA certificates

**Waits on** WP39 G7's h2c by preface (#2012), the opt-in on the façade's HTTP/1.1 listener that routes an h2c peer by its 24-byte preface, for `unary-grpc`; and RSA certificates on the TLS server (#481) for `unary-grpc-tls`. [WP72](../../docs/wp72-grpc.md) (#2008), which this stage first waited on, has landed: `nish/net/protobuf`, trailers on the façade and unary calls in `nish/net/grpc`. Its open acceptance item (#2172, `nish proto` refusing streaming methods) does not block this stage: both profiles are unary.

- `unary-grpc-tls`: `BenchmarkService/GetSum` over TLS on 8443.
- `unary-grpc`: the same over h2c on 8080, beside HTTP/1.1, through #2012's opt-in.

## WP71 S2d — static-h2 and static-h3 on 8443, after RSA certificates on the TLS server

**Waits on** RSA certificates on the TLS server (#481). [WP43](../../docs/wp43-http-app-layer.md) stage 3 (#485), which this stage first waited on, has landed: `nish/net/static` serves through `HttpServer` with a cache that follows the disk and `.br`/`.gz` siblings (`precompressed`).

`static-h2` and `static-h3`: the 20 files of `/data/static/` on 8443 over HTTP/2 and HTTP/3, br or gzip when the request offers it (15 of the 20 ship `.gz` and `.br` siblings). Standard mode allows a cache only if the framework owns it and it follows the disk ([§2](../../docs/wp71-httparena.md#2-the-rules-that-bind-the-entry)).

## WP71 S2e — br for json-comp, after WP43 S4's br coding on WP73's encoder

**Cancelled (#2027, not planned).** [WP73](../../docs/wp73-brotli.md) S1 measured br as no gain over gzip at the level the entry needs (no-go, #2531), and WP43 stage 4 (#2006), `br` as a response coding in `nish/net/http-compress`, was closed as not planned with it; `json-comp` stays on gzip. The text below is the stage as it was planned.

**Waited on** [WP43](../../docs/wp43-http-app-layer.md) stage 4 (#2006), `br` as a response coding in `nish/net/http-compress`, on [WP73](../../docs/wp73-brotli.md)'s Brotli encoder.

`json-comp`'s rate is multiplied by (smallest bytes per response ÷ ours)², so a smaller body is worth more than a faster one. Offer br when `Accept-Encoding` asks for it, and record the bytes per response with br beside gzip's in `bench/httparena/README.md`.

## WP71 S2f — baseline-h2 and baseline-h3 on 8443, after RSA certificates on the TLS server

**Waits on** RSA certificates on the TLS server (#481).

`baseline-h2` (`GET /baseline2` over HTTP/2 on TLS, ALPN `h2`) and `baseline-h3` (the same over QUIC) on 8443, through `listenHttp2Tls` and `listenHttp3` with `/certs/server.crt` and `/certs/server.key`. QUIC steers by connection ID ([h3-multicore.md](../../docs/h3-multicore.md)). Both were in S1's first cut. `validate.sh`'s TLS posture probe runs on `baseline-h2`, so the served certificate must be the mounted RSA-2048 one, and an entry that generated its own P-256 certificate would fail it.

## WP71 S2g — connections-1m, a million held keep-alive connections at 250K req/s on port 8080

Scored on HttpArena's HTTP/1.1 board since the spec was first read, and not in its first list of profiles. `connections-1m` holds 1,000,000 keep-alive connections spread over `127.0.0.1` to `127.0.0.32`, 31,250 on each, and paces `GET /baseline11?a=1&b=2` across them at 250,000 req/s, one request per connection every four seconds. It is scored like the fixed-rate profiles, on CPU per request, the container's peak memory, p50 and p99, a quarter each. The container has a 96 GiB memory cap and `--ulimit nofile` 2,097,152.

The route is S1's. What the profile asks of the entry:

- **Listen on every address**: `0.0.0.0` or `[::]`, never `127.0.0.1`. `validate.sh` checks `/baseline11` on `127.0.0.2` and `127.0.0.160`.
- **No cap below the fleet**: each prefork worker's `listenHttp1` slots and descriptors are sized for its share of the million.
- **No idle close under five seconds.** `Http1Config`'s and `HttpServerLimits`' `idleTimeout` default to 60,000 ms.
- **Memory per connection is a quarter of the score**, so the stage measures what one held connection costs the entry, at the largest fleet the machine can hold, and records it in `bench/httparena/README.md`.

The link test's extra addresses are loopback aliases, which Linux answers on all of `127.0.0.0/8`. On a host that does not, the case records the skip.

## WP71 S2h — connections-1m-tls, a million held TLS 1.3 sessions on port 8081, after S2a

**Waits on** S2a's HTTP/1.1 over TLS on 8081, and through it WP39 G7 (#2010) and RSA certificates (#481).

`connections-1m-tls` is S2g over TLS 1.3 on 8081, over `127.0.0.1` to `127.0.0.32`. Every connection handshakes once and then carries its requests encrypted. The client hands each session to kernel TLS, so what the profile adds is the TLS state the server keeps per session. TLS 1.3 is the only version the generator offers. The stage listens on `0.0.0.0` on 8081 and measures and records the bytes one held session costs.

**Owns:** `bench/httparena/**`, `tests/link/httparena_entry/**`, `docs/wp71-httparena.md` (its §3 row and S2h text), `tests/nish-cmp.js` (only entries naming those programs). The same files S2a–S2f owned (the owner's decision of 2026-12-01 on #2314).

Refined at pickup on 2026-12-10 against `main` @ 092c566c:

- **8081's slots.** With `slots` 0, `server.ts` gives the TLS listener `MIN_SLOTS` (16,384) a worker: on HttpArena's 64-CPU cpuset that is 1,048,576 in all, the even share of the fleet with no room for the uneven steering README.md's "Held connections" describes, so a worker handed more than its share refuses sessions. The same `tlsSlots` also sizes 8443's HTTP/2-over-TLS listener, whose stream tables are allocated for every slot up front, so 8081 is sized on its own.
- **Addresses.** README.md records that `validate.sh` checked `/baseline11` on `127.0.0.2` and `127.0.0.160` for `connections-1m`; the stage re-reads which addresses it checks for `connections-1m-tls` and tests the last one.
- **Measuring.** The sandbox caps a process at 20,000 descriptors, so the fleet measured is the largest it holds, as in S2g; a million is not claimed.

## WP71 S3 — io_uring under the nish/net/http-server façade, checked and measured on the CPU-scored profiles

[WP63](../../docs/wp63-iouring-net.md) S4 measured 29.5% less CPU a request under `HttpHandler` at 96,000 connections, the rings taken through the listener (`tcpListenFlags`'s flag 8, `HandlerLimits.listen`). **Landed (#2330):** `tests/link/net_http_server_ring` holds the façade's carriers on ring slots, and `bench/http-server-ring/run.sh` measured it at HttpArena's latency shape ([BENCHMARKS.md → "io_uring under the http-server façade (WP71 S3)"](../../docs/BENCHMARKS.md#io_uring-under-the-http-server-façade-wp71-s3)). **The rings did not win:** at 100,000 req/s ring spent 24.8% more server CPU a request than epoll (7.86 against 6.30 µs, medians of 5, bands up to 3.3%), so the entry's listeners stay off flag 8 (`bench/httparena/server.ts` sets 1, 2 and, under prefork, 4). Switching is a follow-up for a run where the rings win. The text below is the stage as it was planned.

1. `tests/link/net_http_server_ring`: the façade over a flag-8 listener, proving its carriers take ring slots. Fix in [`std/net/http-server.ts`](../../std/net/http-server.ts) what it finds.
2. Measure the CPU-scored profiles' route (`/baseline11` at a fixed rate, as `latency-1m` and `latency-10k` drive it) with and without the rings: CPU per request, p99 and mean latency, the three HttpArena scores them on, with their noise band, on the machine the `docs/BENCHMARKS.md` table names. `8gbit` joins the measurement once S2a has landed; until then the stage records it as not measured. If the rings win, the entry opens its listeners with flag 8.

**Shared (append-only):** none. The four S4 stages below touch no shared list.

## WP71 S4a — bring the entry to current HttpArena and add the placement harness

**Owns:** `bench/httparena/**`, `tests/link/httparena_entry/**`, `docs/wp71-httparena.md`, `scripts/old-idioms.txt`, `tests/nish-cmp.js` (the last two only for the entry's own lines, if a validation fix moves them)
**Generated:** `tests/self/goldens/checked/bench/httparena/**` (only if a `.ts` file of the entry changes)

**Why first.** At HttpArena `3433ebf3` (2026-12-19) `validate.sh` fails an entry whose `meta.json` names an unknown profile, and `pipelined` and `connections-1m-tls` are gone, so the entry as committed cannot validate. `nish.dockerfile` also builds with nish 0.54.0, many releases behind: a placement measured on it would not be ours.

1. **The entry.** Clone HttpArena with `GIT_LFS_SKIP_SMUDGE=1 git clone --depth 1` and record its commit; every S4 stage uses that one commit. Take `pipelined` and `connections-1m-tls` out of `meta.json` (23 → 21), move `NISH_VERSION` to the latest release, copy the entry to `frameworks/nish/` and pass `validate.sh nish`. The five sandbox workarounds are in `bench/httparena/README.md`; they are applied to the HttpArena checkout, never to the entry. Fix in the entry what validation finds. The routes behind the removed profiles stay, so `httparena_entry` keeps its coverage. The spec's rows for the two profiles say they were removed upstream.
2. **The host file.** `placement/host-nish4.sh`, copied to HttpArena's `scripts/lib/hosts/`, which is that repo's own way to size profiles for a machine. It lists all 21 profiles (`lite.sh` has 12) with **one connection count each**, as `lite.sh` does, so a profile is one row. Values below HttpArena's real shape are scaled the same for every side, and a comment and the README say each one: the held connections of `connections-1m` (a 20,000-descriptor limit a process here) and the offered rates of `latency-1m`, `latency-10k` and `8gbit`, set to a rate the slowest side still carries.
3. **`setup.sh`** is the one place the sandbox is accommodated, so S4b and S4c apply the same thing. It checks out the recorded HttpArena commit into a directory given as an argument, copies in the entry and the host file, lowers the `memlock` and `nofile` limits in HttpArena's `docker run` lines to what the container allows, sets `SKIP_TUNE=true` and the `CONN1M_*` limits, and builds every side's and load generator's image with the README's workarounds. It patches limits and image builds only, never a load shape or a metric, and prints its patch, which the README records.
4. **`run.mjs`** calls the patched checkout's `benchmark.sh` with `HOST_PROFILE=nish4`, one profile and one repeat a call, and reads the result file it saves. The sides are `nish`; `nish` again as the A-vs-A side; and four board entries, `rama`, `libuvcpp`, `genhttp-ioxide` and `proa`. `rama`, `libuvcpp` and `proa` list all 21 profiles and `genhttp-ioxide` all but the two gRPC ones, so every profile has at least three. `proa` is a tuned entry, near the top of the board; the other three are standard, as Nish is. The order rotates each round. Options: `--group plain|tls`, `--profile`, `--rounds` (default 5), `--smoke` (one round, saved outside `results/`). A sample is keyed by profile, side and round and written to `placement/results/<group>/` when it lands, with a machine id made once per container, the CPU model, the HttpArena commit, the nish commit and release, and the image id. A rerun continues where the files stop on the same machine id, and starts an unfinished profile again from round 1 on another. Every child process has a timeout, and a failed sample is recorded as failed, never dropped.
5. **`report.mjs`** prints, per profile, each side's mode, median and spread on the metrics HttpArena scores there, the A-vs-A band, Nish's rank and its ratio to the best side; a gap inside the band is printed as a tie. It refuses a profile that mixes machine ids.
   - `--check` runs it over small committed fixtures (a tie, a missing side, a mixed machine, a short round count), and fails unless `meta.json`, the host file and the two groups name the same 21 profiles.
   - `--complete` also fails unless every profile and side that lists it has 5 good samples or an entry in that group's `GAPS.md`.
   - `--verify <file>` fails unless the generated section of that file equals what the samples give.
6. Prove it with a `--smoke` round of **all 21 profiles over all six sides**: S4b and S4c cannot edit the harness, so what breaks has to break here. The PR body holds the smoke output and `validate.sh nish`'s summary. A smoke round is not a result.

## WP71 S4b — measure the HTTP/1.1, database and WebSocket profiles against the board

**Owns:** `bench/httparena/placement/results/plain/**`
**Depends on:** S4a merged, because the results name a commit `main` can reach.

`baseline`, `limited-conn`, `json-comp`, `async`, `async-db`, `latency-1m`, `latency-10k`, `connections-1m`, `echo-ws`, `echo-ws-pipeline`, `echo-ws-limited`. Run `setup.sh`, then `run.mjs --group plain`. The container can be reclaimed, so commit and push after each finished profile; if it is, a replacement reruns an unfinished profile from its first round. Nothing else runs on the machine meanwhile. A profile that cannot run is recorded in `results/plain/GAPS.md` with the command and its output. A bug in the harness blocks the stage; it is not worked around here.

## WP71 S4c — measure the HTTP/2, HTTP/3, TLS and gRPC profiles against the board

**Owns:** `bench/httparena/placement/results/tls/**`
**Depends on:** S4a merged.

`baseline-h2`, `static-h2`, `baseline-h2c`, `json-h2c`, `baseline-h3`, `static-h3`, `json-tls`, `8gbit`, `unary-grpc`, `unary-grpc-tls`. As S4b, with `--group tls` and `results/tls/GAPS.md`. It runs beside S4b in its own container.

## WP71 S4d — the placement table, and what it says about entering

**Owns:** `docs/BENCHMARKS.md`, `docs/wp71-httparena.md`, `docs/README.md`, `bench/httparena/README.md`, `bench/httparena/placement/render.mjs`, `bench/httparena/placement/report.mjs`, `bench/httparena/placement/check.mjs`, `bench/httparena/placement/fixtures/**`
**Depends on:** S4b and S4c merged.

1. **The band, first** (#3716, its band point only). `standing()` in `render.mjs` divides each round's gap by the `nish` side, so the band depends on which of two identical sides drew the slow round. Per round the gap becomes `larger / smaller - 1`, and the band is the largest gap. A side is ahead when its median is over `nish * (1 + band)`, behind when it is under `nish / (1 + band)`, and otherwise tied. A round where exactly one Nish side scored 0 has no finite gap, so the row gets no place and says why; the both-zero case is settled explicitly and tested. A fixture with the two sides exchanged gives the same band and fails on the old formula. Regenerate every `expected.txt` with `report.mjs --update-fixtures` and read the diff. The band's descriptions in `report.mjs`'s header and `bench/httparena/README.md` move with it.
2. The table `report.mjs` prints goes into `docs/BENCHMARKS.md` between `<!-- httparena-placement:begin -->` and `<!-- httparena-placement:end -->` (`bench/run.mjs` keeps only marked sections when it rewrites the file), under the rules for that file: machine, commits, rounds, medians, spreads, band. `--verify` compares that section exactly, so everything written by hand goes in a second marked section, `httparena-placement-reading`. Absolute rates are not claimed as HttpArena rates.
3. The reading names the commits the samples came from (entry `b61341c3be9647d1f73aaf5cbb0dfae1724deea2`, HttpArena `3433ebf3eb09a8be177a36f4fe1f0b130abbd6f9`, Nish 0.74.0) and says the table is the picture before the performance work that follows it.
4. For each profile, compare the four peers' local order with their order in HttpArena's published results at the recorded commit (`site/data/results/<framework>.json` there, keyed `<profile>-<connections>`; say which connection count was compared). Where the two disagree, or where S4a scaled the profile, that profile's line says the local placement is weak evidence.
5. State plainly which profiles are last (every peer ahead by more than the band), which are tied and with whom, and which cannot be ranked. A profile cannot be ranked when every peer is inside the band. Call out the profiles where one Nish side's rounds split into two rates (`baseline-h2c`, `json-h2c`, `unary-grpc`) even where a place comes out. The cause of the split is not this stage's.
6. State the profiles where Nish is slower than the best side by more than the band; each is listed as a follow-up for the lead to file, not a fix here.
7. The spec's status, S4 and D3 lines say what was decided on 2026-12-21 and link the table. The spec's row in `docs/README.md`, which still says "Proposed, design only", says the same.

Out of this stage: the server code, the split-round cause, and the other points in #3716.

This stage opens no pull request to HttpArena and makes no recommendation the table does not support. The question itself is S4's.

## Acceptance criteria (S4a–S4d)

1. `validate.sh nish` exits 0 at the recorded HttpArena commit with the entry copied from `main`, and `bench/httparena/README.md` names that commit and the nish release.
2. `docs/BENCHMARKS.md` has one row for each of the 21 profiles in `meta.json`, with Nish's rank and its ratio to the best side, or a stated reason the profile was not measured.
3. Every measured row covers at least 5 interleaved rounds against at least 3 board frameworks (a row that lost one to a recorded gap says so), marks a tuned entry as tuned, and gives the A-vs-A band, the medians and spreads, the CPU model and commits `main` can reach.
4. `node bench/httparena/placement/report.mjs --check --complete --verify docs/BENCHMARKS.md` exits 0 on a fresh clone of `main`.
5. Every scaled profile is marked as scaled, and the text says how far the peers' local order matches the published board.
6. #2030 holds D3 asked again with that table, and no pull request from this project exists on MDA2AV/HttpArena.

## WP71 S4 — ask D3 again, then enter the entry in HttpArena

Waits on S4d. A pull request to [MDA2AV/HttpArena](https://github.com/MDA2AV/HttpArena) adding `frameworks/nish/` from `bench/httparena/`; HttpArena benchmarks it on its own machine and posts a public number. Its `CODEOWNERS` asks two maintainers to review every file.

### Decision (D3) — measure placement first, then ask again (owner, 2026-12-21)

On 2026-11-22 the owner held off until S1 had landed. Asked again on 2026-12-21, the owner chose to measure first: HttpArena's own benchmark scripts, run locally on the Nish entry and on 3 to 5 frameworks already on the board, on the same machine, interleaved over 5 or more rounds, for every profile `meta.json` lists, reported as relative placement with its A-vs-A band. S4a–S4d do that. No pull request to HttpArena until the owner has answered with that table:

- **A. Enter now**, with every profile `bench/httparena/meta.json` lists. HttpArena's `/benchmark` comment is the first figure at its size, recorded in `docs/BENCHMARKS.md` with its commit. The owner confirms each later update to the pull request too.
- **B. Keep holding**: no pull request and no public number, until the owner names a trigger.

**Default if skipped: B — keep holding, no public number.**

## WP71 S5 — the gateway board, gateway-64, gateway-h3 and production-stack

`gateway-64` (HttpArena's gateway over HTTP/2, called Gateway (H2) on the board), `gateway-h3` and `production-stack` run the server behind an edge proxy, on a board of their own, not in the overall score. `production-stack` adds a Redis cache-aside and a JWT checked on every request. `std/crypto/jwt.ts` exists, but `std/` has no Redis client; that client is its own package. Deferred until the overall board is joined.

## Out of scope

- **`fortunes`** (D4): standard mode wants it rendered by a template engine with its own syntax and auto-escaping, which `std/` does not have. A tuned entry may hand-write the HTML, so it is a candidate for the tuned entry (D1).
- **The reference-only `static-tls`.** It is HTTP/1.1 over TLS on 8081 and could join after S2a and S2d for nothing. (`connections-5m`, once listed here, is gone from HttpArena.)
- **The compliance and resilience columns.** HttpArena scores an entry's `spec` suites (Http11Probe, h2spec, h3spec, Autobahn) and runs an opt-in resilience suite. Neither counts toward any composite, and both need a `/spec` route or an opt-in this package does not add. [WP39](../../docs/wp39-http-server.md) G7's WebSocket stage (#2011) adds an Autobahn run against the façade's echo, which is the suite the `ws` column uses.
- **A rig of HttpArena's size.** HttpArena's own machine measures the entry when it is entered; S4b and S4c compare frameworks on a small machine and claim no absolute rate.
- **`json`, `uneven-con` and `static-tls`.** HttpArena added a scored `json` profile (`POST /json`) in December 2026, which the entry does not serve; the decision covers the profiles `meta.json` lists. Joining `json` is a follow-up.
- **Tuned mode** (D1): a second entry once standard is measured.
- The work of the packages S2 waits on (RSA certificates, WP39 G7, WP43 stage 4, WP73): each is planned in its own package.

## Tests

- `tests/link/httparena_entry` (S1, extended by each S2 stage): every route's status, headers and body over loopback, mirroring [`tests/link/tfb_entry`](../../tests/link/tfb_entry).
- `tests/link/net_http_server_ring` (S3), mirroring [`tests/link/net_http_server_carriers`](../../tests/link/net_http_server_carriers).
- HttpArena's own `validate.sh` for every joined profile.

## Verification

```bash
node tests/run.js httparena_entry
```

```bash
node tests/run.js net_http_server_ring
```

```bash
npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs
```

In an HttpArena checkout at the commit `bench/httparena/README.md` names, with `bench/httparena/` copied to `frameworks/nish/`:

```bash
./scripts/validate.sh nish
```
