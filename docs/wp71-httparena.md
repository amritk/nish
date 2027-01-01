# WP71: An HttpArena entry, and what it asks of `std/net`

**Status: S1 to S3 landed. S4 (entering) has its placement measurement, and
waits on the owner's answer to it.** On 2026-12-21 the owner chose to measure
placement first and then be asked again. The measurement, taken again on Nish
0.77.0 on 2026-12-28, is in
[BENCHMARKS.md](BENCHMARKS.md#httparena-entry-where-nish-places-against-four-board-entries-on-one-small-machine-wp71-s4).
The entry is `bench/httparena/`, checked by `tests/link/httparena_entry`:
S1 (#2020), S2a to S2d and S2f to S2h (#2021, #2022, #2024, #2025, #2312,
#2313, #2314), and S3 (#2028, `tests/link/net_http_server_ring`) are closed; S2e (br) was
cancelled with WP73's no-go; S4 (#2030) is the owner's D3, and S5 (#2031) is
deferred. The facts about HttpArena below were first read from its site and
repository on 2026-11-20, and re-read on 2026-11-25 at HttpArena
`3388e458` (its `scripts/lib/profiles.sh`, `scripts/validate.sh`,
`scripts/gen_leaderboard_data.py` and the site's profile and scoring pages);
its scores are those of its results of 2026-11-16. Both move, so a stage
re-reads them before it relies on one. The anchors into this repository were
first taken at `f2b8933f` and re-checked at `c5265f9c`.

TechEmpower archived its Framework Benchmarks on 2026-03-24 and named no
successor ([wp39](wp39-http-server.md), E9). The project that took its place
for an entry like ours is [HttpArena](https://www.http-arena.com/)
([MDA2AV/HttpArena](https://github.com/MDA2AV/HttpArena)): an open benchmark
run on one machine, with entries added by pull request and benchmarked on
that pull request. Its leaderboard covers HTTP/1.1, HTTP/2, HTTP/3, gRPC and
WebSocket, not TechEmpower's seven HTTP/1.1 tests. This package is the entry
and the list of what the entry needs that `std/` does not have yet. It runs
nothing HttpArena-specific of its own: HttpArena's `validate.sh` checks the
entry, and HttpArena's machine measures it when it is entered. Each such piece is planned in the package that owns its module.

## 1. How HttpArena scores

From [the composite score](https://www.http-arena.com/docs/scoring/composite-score/)
and the board's own catalog (`scripts/gen_leaderboard_data.py`):

- **A profile is worth up to 1,000.** An entry's average requests per second
  over the profile's connection counts, divided by the best entry's, times
  1,000. A profile an entry does not join scores 0. Since HttpArena commit
  `3433ebf3` two pairs share one profile's weight, 0.5 each: `latency-1m` with
  `latency-10k`, and `json-comp` with `json-tls`.
- **Four profiles run at a fixed rate** and are scored on cost instead,
  scaled so the best is worth 1,000. `latency-1m`, `latency-10k` and `8gbit`
  are scored on CPU per request, p99 and mean latency. `connections-1m`
  ramps to a million held connections and is scored on CPU per request, the
  container's peak memory per connection held, p50 and p99, a quarter each,
  times the share of the million it held.
- **`json-comp` rewards a small body.** Its rate is multiplied by
  (smallest bytes per response ÷ ours)² before it is scored.
- **A family's score is the sum of its profiles.** The overall board is
  HTTP/1.1 (9 profiles, weighing 7) + HTTP/2 (4) + HTTP/3 (2) + gRPC (2) +
  WebSocket (3), 20 profiles that carry weight, so at most 18,000.
  `connections-1m` was added after this note was first written.
  `connections-1m-tls` was added too, and HttpArena has since removed it. A
  new `json` profile (`POST /json`) is on the HTTP/1.1 board at weight 0
  while it is new; the entry does not join it.
- **Two boards stand apart from the overall one.** The database board scores
  `async-db` and `fortunes`, which were reference-only when this note was
  first written. The gateway board scores `gateway-64` (Gateway (H2) on the
  board), `gateway-h3` and `production-stack`.
- **Completeness.** A framework entry declares in its `meta.json` whether it
  has routing, middleware, request and response; each declared missing takes
  2.5% off the composite. It does not apply to the gRPC and WebSocket
  boards.
- **Memory** is an optional toggle on the site, off unless a reader turns it
  on.
- **Reference-only profiles** are measured and shown but not scored for a
  framework: `static-tls` and `uneven-con`. `pipelined` was one until
  HttpArena removed it.
- **Compliance and resilience** are columns of their own and count toward no
  composite: protocol suites (Http11Probe, h2spec, h3spec, Autobahn) an entry
  opts into with `spec` in `meta.json`, which need a `/spec` route for the
  first two, and an opt-in resilience suite of adversarial clients.

On the results of 2026-11-16, when the overall board had 19 scored
profiles and HTTP/1.1 had 8, the HTTP/1.1 board's first place was
`dusty-tuned` (Zig) at 7,638 of 8,000. No entry joined every family. Summing
each family's published scores by hand (the site prints no overall figure in
the pages read), the two highest were `genhttp-ioxide` (C#) at about 14,500,
with no gRPC, and `ntex` (Rust) at about 14,400, with no HTTP/3. An entry at
80% of the best on every profile would sum to 14,400 of the 18,000 above.
**Breadth is worth more on this board than the last 10% on any one profile**,
and that sets this package's order: every family first, then the gaps.

## 2. The rules that bind the entry

- **A framework, not an engine.** HttpArena's
  [engine rules](https://www.http-arena.com/docs/add-framework/implementation-rules/engine/)
  count "a runtime's own HTTP server (node:http, Go net/http)" as a framework.
  `nish/net/http-server` is the standard library's server, so the entry is a
  framework entry, ranked with the frameworks and scored on every profile.
- **Standard or tuned mode.** Standard uses documented framework APIs and
  settings a production guide would recommend. Tuned may change buffer sizes,
  socket options, workers and serializers. Neither may precompute a response
  body or cache one by URL; static files need a cache the framework owns that
  follows the disk.
- **The machine.** One AMD Threadripper PRO 3995WX, 64 cores and 128 threads
  ([hardware](https://www.http-arena.com/docs/hardware/)). The server's
  container gets CPUs 0–31 and 64–95, and the load generators 32–63 and
  96–127, on the same machine. The database profiles split it three ways:
  the server 0–15 and 64–79, the generator 16–31 and 80–95, Postgres the rest.
- **Ports.** 8080 serves HTTP/1.1, WebSocket and cleartext gRPC; 8081 serves
  HTTP/1.1 over TLS; 8082 serves h2c with prior knowledge; 8443 serves HTTP/2
  over TLS, HTTP/3 and gRPC over TLS. The runner mounts `/data/dataset.json`,
  `/data/static/` and `/certs/` read-only and passes `DATABASE_URL` and
  `DATABASE_MAX_CONN` (256, the pool's ceiling).
- **The certificate is RSA-2048, and it is checked.** `/certs/server.crt` is
  an `rsaEncryption` 2048-bit certificate signed `sha256WithRSAEncryption`, its
  key a PKCS#8 `PRIVATE KEY`. `validate.sh`'s TLS posture probe fails a TLS
  listener whose certificate is not the mounted one (an entry that generated
  its own EC certificate would sign handshakes about 25 times cheaper, by its
  own figures), that settles on anything but TLS 1.3, that negotiates a
  non-AEAD suite, or that selects an ALPN the client did not offer. The TLS
  server here signs only with ECDSA P-256, so every TLS profile waits on RSA
  signing ([`tls-rsa-server`](../.claude/plans/tls-rsa-server.plan.md), #481).
- **Held connections.** `connections-1m` spreads a
  million connections over `127.0.0.1` to `127.0.0.32`, so the entry listens
  on `0.0.0.0` or `[::]`, caps no connections below the fleet and closes no
  idle keep-alive connection in under five seconds. The container gets a
  96 GiB memory cap and `--ulimit nofile` 2,097,152.
- **The pull request.** A `frameworks/<name>/` directory with a `Dockerfile`,
  a `meta.json` (display name, language, type, mode, completeness, the
  profiles joined, maintainers) and the source. `./scripts/validate.sh <name>`
  runs every check of every joined profile and fails on any; a
  `/benchmark -f <name>` comment benchmarks the pull request on the machine
  and posts the figures; `CODEOWNERS` asks two maintainers to review every
  file.

## 3. The profiles, against what is built

"Built" names what the entry would use at `c5265f9c`, except the rows S2a
entered, which name what the entry uses; a profile whose row names another
package or issue waited on it there. "RSA" is RSA certificates on the
TLS server, #481, which every TLS row waited on (§2); it landed before S2a,
whose rows use it, so a row marked RSA now waits only on what else it names
and its §4 stage.

| Family | Profile | What it asks | Built | Waits on |
| --- | --- | --- | --- | --- |
| HTTP/1.1 | `baseline` | `GET` and `POST /baseline11?a=&b=`, a sum; a `Content-Length` or chunked body; 4,096 connections | `nish/net/http-server`'s HTTP/1.1 listener, query parameters, a body held whole | — |
| | `limited-conn` | the same, a new connection every 10 requests | the same | — |
| | `async` | `GET /delay/{ms}` answered after a real timer, 32,000 connections held | answers that outlive a turn ([http-one-handler.md](http-one-handler.md) §3.3); the program keeps the deadlines | — |
| | `latency-1m`, `latency-10k` | `/baseline11` at a fixed rate, scored on CPU and latency | the same listener, on epoll: S3 measured io_uring under the façade and the rings lost (24.8% more CPU a request at 100,000 req/s) | — |
| | `connections-1m` | `/baseline11` across a million held connections at 250,000 req/s, scored on CPU, memory, p50 and p99 | the same listener, on `0.0.0.0`, its slots sized for the fleet | — |
| | `connections-1m-tls` | the same over TLS 1.3 on port 8081 | removed upstream, so S4a took it out of `meta.json`; the route stays. It was entered in S2h: the façade's `listenHttp1Tls`, as S2a's rows use it, on `0.0.0.0`, its slots sized for the fleet within the 1,048,576 a server holds across cleartext and TLS; a held TLS 1.3 session measured at about 168 KB of RSS ([README](../bench/httparena/README.md#memory-per-held-tls-session)), so under HttpArena's 96 GiB cap the step ramp would stop by its 601,024 step, near 578,000 held, from those figures and not a run ([README](../bench/httparena/README.md#under-httparenas-cap)); the open `std/net/tls-tcp.ts` finding is what would raise it | — |
| | `json-comp` | `/json/{count}?m=` from the dataset, gzip or br per request, scored on size² | `JsonWriter`; gzip through `nish/net/http-compress` at `DEFLATE_FAST`, the level [WP73](wp73-brotli.md#1-measured-first-s1) S1 measured best | br (#2006): WP73 S1 measured no gain over gzip (no-go) |
| | `json-tls` | the same JSON over HTTP/1.1 on TLS, port 8081 | entered in S2a: the façade's `listenHttp1Tls`, TLS 1.3 only, RSA-PSS with the mounted RSA-2048 pair, offering only `http/1.1` | — |
| | `8gbit` | `POST /echo`, 10 KB over HTTP/1.1 on TLS at 50,000 req/s, scored on cost | entered in S2a: the same listener; the body, `Content-Length` or chunked, held whole up to 256 KiB and sent back | — |
| HTTP/2 | `baseline-h2` | `GET /baseline2` over TLS, port 8443, 100 streams | entered in S2f: the façade's `listenHttp2Tls`, TLS 1.3 only, RSA-PSS with the mounted RSA-2048 pair, offering only `h2`, 100 streams a connection | — |
| | `static-h2` | 20 files from `/data/static/`, br or gzip when offered | entered in S2d: `nish/net/static` ([WP43](wp43-http-app-layer.md) stage 3) at `/static/*` on the shared router, so on the façade's `listenHttp2Tls`, the mounted `/data/static` read through a 64-entry cache, its `.br` or `.gz` sibling when `accept-encoding` offers that coding (br first), identity otherwise, 404 for a missing file or a path that leaves the root | — |
| | `baseline-h2c` | `/baseline2` over h2c, port 8082 | the façade's `listenH2c`, from the image's second entry process, which serves h2c alone on 8082 (one server holds one h2c carrier, and the first process's serves 8080's gRPC) | — |
| | `json-h2c` | `/json/{count}` over h2c | the same second process's `listenH2c`, `JsonWriter` | — |
| HTTP/3 | `baseline-h3` | `/baseline2` over QUIC, port 8443 | entered in S2f: the façade's `listenHttp3` on a UDP socket each worker binds with `SO_REUSEPORT`, the same pair, offering only `h3`, 100 streams a connection | — |
| | `static-h3` | the 20 files over QUIC | entered in S2d: the same `StaticFiles` and route on the façade's `listenHttp3` | — |
| gRPC | `unary-grpc` | `BenchmarkService/GetSum` over h2c on port 8080, beside HTTP/1.1 | entered in S2c: `nish/net/grpc` ([WP72](wp72-grpc.md)) and `nish/net/protobuf` on the façade, h2c by its preface through `listenHttp1`'s `h2c` argument, sharing the HTTP/1.1 slots; INVALID_ARGUMENT for a SumRequest that does not parse, OUT_OF_RANGE for a sum outside int32 | — |
| | `unary-grpc-tls` | the same over TLS, port 8443 | entered in S2c: the same handler on the façade's `listenHttp2Tls` | — |
| WebSocket | `echo-ws`, `echo-ws-pipeline`, `echo-ws-limited` | an upgrade on `/ws`, port 8080, text echoed | entered in S2b: the façade's `acceptWebSocket` on the HTTP/1.1 listener; each message echoed with its own opcode, in frames of at most 16 KiB, pipelined ones in order | — |

So 9 of the 21 profiles scored when S2 began could be entered on what was built at
`c5265f9c`, `json-comp` with gzip alone, and S2a entered `json-tls` and
`8gbit` once WP39 G7's TLS on the façade and RSA had landed, and S2b the
WebSocket trio once the façade's `acceptWebSocket` had. The other 7 waited
on their §4 stages: the six rows once marked RSA (`connections-1m-tls`, the
HTTP/2 and HTTP/3 pairs, `unary-grpc-tls`), and `unary-grpc` on WP39 G7's h2c
by preface. S2f has since entered `baseline-h2` and `baseline-h3`, and S2c the
gRPC pair, and S2d the static pair, through the façade, and S2h
`connections-1m-tls`, so none of the 7 is still waiting. WP73's Brotli would
shrink `json-comp`'s body.

The other boards:

| Board | Profile | What it asks | Built | Waits on |
| --- | --- | --- | --- | --- |
| Database | `async-db` | a range query of up to 50 rows from Postgres as JSON, a pool of at most `DATABASE_MAX_CONN` | `nish/net/postgres` | — |
| | `fortunes` | 200 rows from Postgres, one added, sorted and rendered as escaped HTML by a template engine | no template engine (D4) | standard mode: a template engine |
| Gateway | `gateway-64`, `gateway-h3` | the server behind an edge proxy over HTTP/2 and HTTP/3, a mixed workload | the server, behind a stock proxy that terminates TLS | S5 |
| | `production-stack` | edge, Redis cache-aside, JWT auth and the server, reads and writes | `std/crypto/jwt.ts` | S5; a Redis client |
| Reference | `pipelined` | 16 requests batched on each connection | removed upstream, so S4a took it out of `meta.json`; the route stays, on `listenHttp1` | — |
| | `static-tls` | the 20 files over HTTP/1.1 on TLS | `nish/net/static` | WP39 G7 (#2010); RSA |

Every figure this repository has is from a 4-vCPU VM with the load generator
on the same CPUs, and `nish/net/prefork` is measured at 1, 2 and 4 cores
([wp42](wp42-multicore-server.md)). Pinning and steering by CPU are built
(`setCpuAffinity`, and the reuseport program behind `tcpListenFlags`'s
flag 4 in `runtime/runtime-net.c`), and QUIC steers by connection ID
([h3-multicore.md](h3-multicore.md)). The entry does neither.
Steering (dropped in WP109 S2) follows the CPUs the load generator's packets
arrive on, and on a 4-CPU host two of four workers were seen holding every
connection. A pinned worker (until WP109 S11) waits for its CPU while another
process uses it, though other CPUs sit idle. How any of it scales to 32 cores, and how far
each profile is from its leader on HttpArena's machine, is not known until
HttpArena measures the entry (S4). S4d's table has the distance from the board entries it
ran against, on a 4-CPU container only.

## 4. Stages

- **S1, the entry on what is built.** `bench/httparena/` in HttpArena's
  layout (`Dockerfile` from a released compiler, `meta.json`, the source on
  `nish/net/http-server` and `nish/net/prefork`), joining the 8 plaintext
  profiles of §3 that need only their routes, `async-db` and `pipelined`,
  with one worker a core (pinned until WP109 S11, steered by CPU until WP109 S2), and passing `validate.sh` in an
  HttpArena checkout at a named commit. A `tests/link/` case checks the
  routes' answers over loopback, as `tfb_entry` does for TechEmpower's.
- **S2, the profiles that wait on other packages**, one stage per
  dependency, each joined as its package lands: S2a the TLS pair after WP39
  G7's TLS and RSA (entered, on port 8081; its `validate.sh` run is in
  [the entry's README](../bench/httparena/README.md#validation)), S2b the echo trio after WP39 G7's WebSocket (entered, on 8080's `/ws`), S2c gRPC
  after WP39 G7's h2c by preface and RSA (entered, on 8080 by preface and on
  8443; one server holds one h2c carrier, so the image runs a second process
  for h2c on 8082, which a server with more than one h2c carrier would
  remove. When it was entered, h2c by preface also allocated HTTP/2 stream
  tables for every HTTP/1.1 slot, about 1 GB idle at 1,048,576 slots against
  148 MB; `nish/net/http-server` now makes a table when a connection first
  speaks HTTP/2), S2d the static pair after RSA (entered), S2e
  br for `json-comp`, which WP73 S1 measured as no gain over gzip (no-go),
  S2f `baseline-h2` and `baseline-h3` after RSA, S2g `connections-1m` (it waits on nothing, but it asks for capacity
  and a measurement rather than a route), and S2h `connections-1m-tls` after
  S2a (entered, and removed upstream since).
- **S3, io_uring under the façade.** WP63 S4 measured 29.5% less CPU a
  request under `HttpHandler` at 96,000 connections, with the rings taken
  through the listener (`tcpListenFlags`'s flag 8, `HandlerLimits.listen`).
  **Landed (#2330):** `tests/link/net_http_server_ring` holds the façade's
  carriers on ring slots, and `bench/http-server-ring/run.sh` measured the
  latency route with and without the rings
  ([BENCHMARKS.md](BENCHMARKS.md#io_uring-under-the-http-server-façade-wp71-s3)).
  The rings did not win: at 100,000 req/s ring spent 24.8% more server CPU a
  request than epoll (7.86 against 6.30 µs, medians of 5, bands up to 3.3%),
  so the entry stays off flag 8 until a run where the rings win.
- **S4, the entry** *(open question, #2030)*: the pull request to
  HttpArena, a public number. The owner's call each time: held off on
  2026-11-22 until S1 landed, and on 2026-12-21 chose to measure placement
  first (D3). S4a to S4d are that measurement. No pull request goes to HttpArena before the answer.
- **S4a, the entry on the current board, and a placement harness.** The entry
  drops the two profiles HttpArena removed, installs the latest release and
  passes `validate.sh` at a recorded commit
  ([README](../bench/httparena/README.md#validation)).
  `bench/httparena/placement/` runs HttpArena's own `benchmark.sh` on every
  profile the entry lists, against named entries of the board, at a size a
  4-CPU container holds
  ([README](../bench/httparena/README.md#placement-against-the-board)). Its
  figures place the entry among those sides on that machine; they are not the
  board's.
- **S4b and S4c, the samples.** Five interleaved rounds of all 21 profiles,
  taken on 2026-12-22 against `rama`, `libuvcpp`, `genhttp-ioxide` (not on the
  two gRPC profiles, which it does not list) and the tuned `proa`: S4b the 11
  HTTP/1.1, database and WebSocket profiles, S4c the 10 on TLS, HTTP/2, HTTP/3
  and gRPC. The same 21 were taken again on 2026-12-28, on Nish 0.77.0, and
  those samples replaced the first.
- **S4d, the placement table**
  ([BENCHMARKS.md](BENCHMARKS.md#httparena-entry-where-nish-places-against-four-board-entries-on-one-small-machine-wp71-s4)).
  It holds Nish 0.77.0: first or tied for first on 17 profiles, second behind
  `proa` on 3, and 1 that the A-vs-A band cannot rank. At Nish 0.74.0, before
  the work of [WP109](wp109-httparena-first.md#2-before-and-after), it had Nish
  first alone on `async-db`, tied for first on 4 profiles, behind at least one side but not
  last on 7, last on 5, and 4 that the A-vs-A band cannot rank.
  The four peers' order matches their published order at the same load on
  one profile, `static-h3`, so the other 20 places are weak evidence of a place
  on the board.
- **S5, the gateway board** *(deferred)*: `gateway-64`, `gateway-h3` and
  `production-stack` run the server behind a stock proxy that terminates
  TLS, and `production-stack` reads Redis, which `std/` has no client for.
  They are not in the overall board.

No stage builds a rig of HttpArena's size; S4a's harness compares sides on a
small machine, and HttpArena's own machine measures the entry when it is
entered.

## 5. Decisions

| | Question | Recommendation |
| --- | --- | --- |
| **D1** | The entry's type and mode | **A framework of type `emerging`, in standard mode first**: it uses the standard library's documented server as any program would. Tuned mode, with its own buffer sizes and worker counts, is a second entry once standard is measured |
| **D2** | Where the entry lives | **`bench/httparena/` in this repository**, beside `bench/techempower/`, copied into `frameworks/nish/` when it is entered, as WP39 D2 did for TechEmpower |
| **D3** | Whether and when to enter | **Open, on #2030.** The owner held off on 2026-11-22 until S1 landed. Asked again on 2026-12-21, the owner chose to measure placement first and then be asked again, with no pull request to HttpArena until then. The measurement is [S4d's table](BENCHMARKS.md#httparena-entry-where-nish-places-against-four-board-entries-on-one-small-machine-wp71-s4). What is asked now: enter, with every profile `bench/httparena/meta.json` lists, or keep holding. The table does not settle it: it ranks the sides on a 4-CPU container, and only HttpArena's own run gives a figure at its size. Default if skipped: keep holding, no public number. A public number is the owner's call each time |
| **D4** | The database and reference-only profiles | **`async-db` and `pipelined`**, which need nothing new (`async-db` is one query per request on `nish/net/postgres`; it is scored on the database board; `pipelined` was reference-only until HttpArena removed it). Not `fortunes`, which standard mode wants from "a real template engine", which `std/` does not have; a tuned entry may hand-write the HTML |
| **D5** | The completeness axes | **Declare only what is built.** Routing, request and response are, and so is middleware since WP43 stage 5's route steps landed (#2007): ordered steps, bound to a route, that run before and after it and may refuse the request. The entry declares all four |
