# The HttpArena entry

[HttpArena](https://github.com/MDA2AV/HttpArena) entry for Nish, in its
`frameworks/<name>/` layout. Standard mode: every body is computed per request,
and nothing is precomputed or cached by URL.

To use it, copy this directory to `frameworks/nish/` in an HttpArena checkout
and rename `nish.dockerfile` to `Dockerfile`. HttpArena builds that name; this
repository's file-name lint refuses a capitalised one, as it does for
`bench/techempower/`.

```sh
cp -r bench/httparena "$HTTPARENA/frameworks/nish"
mv "$HTTPARENA/frameworks/nish/nish.dockerfile" "$HTTPARENA/frameworks/nish/Dockerfile"
cd "$HTTPARENA" && scripts/validate.sh nish
```

## Files

| File | What it is |
| --- | --- |
| `main.ts` | The entry point: it reads the CMD's arguments and calls `arenaMain`. |
| `server.ts` | The routes, over `nish/net/http-server` on 8080, h2c on 8082, HTTP/1.1 over TLS 1.3 on 8081, and HTTP/2 over TLS 1.3 and HTTP/3 on 8443 (with the mounted `/certs` pair; all three off when they are missing), a WebSocket echo on 8080's `/ws` through the façade's `acceptWebSocket`, and gRPC's unary `benchmark.BenchmarkService/GetSum` through `nish/net/grpc` and `nish/net/protobuf` on every HTTP/2 carrier, the mounted `/data/static` at `/static/*` through `nish/net/static` (its `.br` or `.gz` sibling when the request offers that coding, identity otherwise), one prefork worker a core in each process the image runs. An h2c port of -1 serves h2c on 8080 beside HTTP/1.1, by its preface; a port of -1 serves h2c alone. |
| `db.ts` | The `/async-db` query, over `nish/net/postgres`, its pool sized from `DATABASE_MAX_CONN`. |
| `held-rss.sh` | Measures the 8080 process's RSS idle and holding connections, for each build it is given ("Held connections" below). |
| `meta.json` | The profiles HttpArena runs and the entry's completeness axes. |
| `nish.dockerfile` | The image: a released compiler from `install.sh` and LLVM 18, and a CMD that runs two entries: HTTP/1.1, h2c by preface and TLS on 8080, 8081 and 8443, and h2c alone on 8082. One server holds one h2c carrier, and HttpArena wants h2c on 8080 (`unary-grpc`) and on 8082 (`baseline-h2c`, `json-h2c`). When either exits, the CMD stops the other and exits with its status; on a stop it stops both and exits 0. |
| `placement/` | The harness that runs HttpArena's `benchmark.sh` on every listed profile against named board entries, and reports where the entry stands ("Placement against the board" below). |

`tests/link/httparena_entry` builds `server.ts` and drives every route through
one worker: split and chunked requests, a lower-case `content-length`, random
operands, pipelined requests answered in order, 32 overlapping `/delay`
requests, `json-comp` with no `Accept-Encoding`, and `/async-db` against a
stand-in PostgreSQL (`pg.ts` there) that answers the entry's query with known
rows, and refuses it. It serves on `0.0.0.0`, as HttpArena runs it, and asks
for `/baseline11` on `127.0.0.2`, `127.0.0.32` and `127.0.0.160`, over TLS 1.3
on 8081 on `127.0.0.2` and `127.0.0.32` as `connections-1m-tls`'s validate.sh
check did (skipped, with the reason, where the host's loopback does not hold
the address), and holds 200
keep-alive connections idle for 6 s. It starts the server with `slots` 0, as
the CMD does, and checks the slots that gave each listener. It runs one worker,
so the prefork path that starts a worker a core is not tested there, nor
prefork holding the h2c port when the port is -1, which only the image's second
process reaches.
Over TLS on 8081, with an RSA-2048 pair it writes, it checks the handshake,
that the server chose `http/1.1` and an AEAD suite, sent exactly that
certificate and signed with `rsa_pss_rsae_sha256` under its key, and then
`/json/:count` and byte-exact `POST /echo` answers for chunked 10 KB and
100 KB bodies, a 1 KB `Content-Length` body and an empty one.
On 8443, under the same RSA-2048 leaf, it checks that HTTP/2 over TLS settles
on ALPN `h2` with that certificate and an RSA signature and answers
`/baseline2?a=19&b=23` with 200 `42`. It also checks that an HTTP/1.1 answer
on the cleartext port carries `alt-svc` naming 8443's port, and that a QUIC
client offering `h3` is sent exactly that certificate, verifies the server's
CertificateVerify under its key and gets `/baseline2` with random operands
back as 200 and their sum. From a static root it writes, it asks HTTP/2
over TLS for `/static/reset.css` with no `accept-encoding` (the identity
bytes, `text/css; charset=utf-8`), offering `gzip` (the `.gz` sibling, which
inflates to the file) and offering `br` and `gzip` (the `.br` sibling), for `app.js` and
`manifest.json` (their types), and for a missing file and a path that leaves
the root (404 each), and asks HTTP/3, on a connection of its own, for
`reset.css` offering `br` (the `.br` sibling, `text/css`). Started with no
certificate, the server listens for neither and advertises no HTTP/3.
On 8080's `/ws` it checks the upgrade's 101 and `Sec-WebSocket-Accept` for
RFC 6455's sample key, a text echo, 256 bytes echoed as binary, 16 messages
sent in one write and echoed in order, a 40,000-byte message echoed in frames
of at most 16,384 bytes, a close answered with a close carrying 1000, three
connections held open together echoing 10 messages each, interleaved, an
upgrade asking for version 8 answered 426 naming 13, and a `GET /ws` with no
upgrade answered 400 on a connection that then answers its next request.
An upgrade the full output cannot take yet is retried 1 ms later, not
answered; no test fills the output to reach that path.
It calls `GetSum` with random operands over h2c, over HTTP/2 on TLS on
8443, and by prior knowledge on the HTTP/1.1 port of an entry started with h2c
port -1, and checks each reply's `content-type: application/grpc`, its sum and
its `grpc-status` 0. A SumRequest
whose field 1 is not a varint gets `grpc-status` 3, a sum past int32 gets
11, and a negative operand, sent as protobuf's 10-byte varint, sums to a
negative reply in the same form. It starts the entry in the image's two modes: h2c beside HTTP/1.1, where
`/baseline11` and a chunked `POST` whose head is cut after `PO`, where `POST`
and the preface's `PRI` part, still answer on that port, and h2c alone. It checks each mode's
slots, and that both ports -1 exits 1.

HTTP/3 listens on 8443's UDP port through a socket each worker binds with
`SO_REUSEPORT`, so the kernel picks a connection's worker by its address
hash; prefork's UDP listeners, steered by connection ID, serve only the main port. With the
`/certs` pair mounted, `nish/net/http-server` adds the field line
`alt-svc: h3=":8443"; ma=86400` and its CRLF, 31 bytes, to every HTTP/1.1
answer, cleartext 8080's and TLS 8081's alike, and to every HTTP/2-over-TLS
answer on 8443. gRPC answers on 8443 carry it too. Only h2c answers, on 8080 by preface and
on 8082, and HTTP/3 answers go without it. With no
pair, no answer carries it.

The server listens with `tcpListenFlags` flag 0 for nodelay only, on the poll
loop, not io_uring (flag 8): WP71 S3's rings lost to it on CPU per request
(the record "io_uring under the http-server façade (WP71 S3)" in
`docs/BENCHMARKS.md`).

Only a connect to PostgreSQL has a deadline (5 s). A query that has started
has none, as in `nish/net/postgres`, so a database that stops answering holds
that query's connection until the socket closes.

## Held connections

`connections-1m` holds 1,000,000 keep-alive connections, 31,250 from each of
`127.0.0.1` to `127.0.0.32`, against 8080. The entry listens on `0.0.0.0` and
closes no idle connection before `nish/net/http-server`'s 60 s idle timeout
(30 s for a head that has not arrived). Its CMD passes `slots` 0, and
`arenaSlots` in `server.ts` gives each worker's HTTP/1.1 listener 4 times its
even share of the million, at least 16,384 and at most the 1,048,576 one
server holds, less what TLS on 8081 takes past half of it: 62,500 a worker on HttpArena's 64-CPU server cpuset. The
headroom is for uneven shares: the kernel picks a connection's worker by a
hash of its addresses, which spreads many connections over every worker, but
not equally.
No worker is pinned to a CPU, and nothing steers connections by CPU. A pinned
worker whose CPU another process is using waits for it while other CPUs sit
idle. Steered, a connection went to the worker numbered like the CPU it arrived
on, and a load generator busy on few CPUs left the other workers idle.
A cleartext slot gets its arrays when it takes its first connection, and a
request its buffers when it is first used, so one never used has none. That
holds in the Nish 0.77.0 `nish.dockerfile` installs. The h2c-only process on
8082 keeps 16,384 slots.

h2c by preface on 8080 shares the HTTP/1.1 slots. A slot gets its 24-byte
preface buffer on its first sniff and its HTTP/2 stream table only once those
bytes are the preface, and gives the table back on close, so a held HTTP/1.1
connection holds no HTTP/2 stream table. The six small arrays the HTTP/2 side
indexes by slot, 22 bytes a slot, grow only to the highest slot that has spoken
HTTP/2.
HttpArena's gRPC check and load call 8080 with prior knowledge, so the entry
keeps h2c there.

`held-rss.sh` measures it. The table is from before slots were made on first
use, when every slot was built at listen: one worker holding 1,048,576 slots, TLS off, its
RSS idle and while `wrk` holds 16,000 keep-alive connections on
`/baseline11`. The sides were this entry (**h2c**), a byte-identical copy of it
(**h2c-copy**, whose gap from h2c is the noise band), the entry with no h2c
carrier on 8080 (**none**: `server.ts` with `listenHttp1`'s last argument
`null`, a scratch build: `fd2 >= 0 ? null : new Http2Config()` in that call
becomes `null`), and the entry as it was before stream tables were
made lazy (**before**, main `f94cd24a`). Five rounds, sides rotated by one
each round; medians, with the range in brackets:

| Side | Idle RSS (kB) | Holding RSS (kB) |
| --- | --- | --- |
| h2c | 158,612 [158,580–158,664] | 185,404 [182,220–187,460] |
| h2c-copy | 158,564 [158,520–158,580] | 185,836 [182,656–191,136] |
| none | 134,992 [134,976–135,024] | 160,608 [160,588–164,728] |
| before | 1,022,680 [1,022,620–1,022,696] | 1,047,280 [1,046,156–1,049,880] |

h2c against h2c-copy, round by round, is at most 124 kB idle and 3,824 kB
holding. h2c costs 23,620 kB idle over none (about 23 bytes a slot, the
22-byte arrays above, which every slot then had) and 24,796 kB holding, against 887,688 kB idle before.
These are a 4-CPU cloud container's figures (Linux 6.18, node v22.23.5,
16 GB), not HttpArena's server's; `wrk`'s request rates on this box are
noise and are not a claim. `docs/BENCHMARKS.md` names the commit.

HttpArena has since removed `connections-1m-tls`, and `meta.json` no longer
lists it; its route and these measurements stay. The profile asked for its million as TLS 1.3 sessions against 8081,
spread over the same 32 addresses (HttpArena commit
`58f61745bfe5c323cc6841f27b8518f017951686`: `scripts/lib/profiles.sh`,
`scripts/lib/tools/gcannon.sh`, and `scripts/validate.sh`, which asks for
`/baseline11` over TLS 1.3 on `127.0.0.2` and `127.0.0.32`). The TLS listener
is on `0.0.0.0` too, and the same idle timeouts hold. One server holds
1,048,576 HTTP/1.1 slots across cleartext and TLS. With `slots` 0, 8081 gets
the same `arenaSlots` count as 8080, at most half of that, and 8080 keeps its
count where the two fit, the rest where they do not: 62,500 each a worker on
64 CPUs, 524,288 each for one to four workers. A TLS slot builds its
connection and handshake state on first use. HTTP/2 over TLS on 8443 keeps
16,384 slots, h2c's count. At about
168 KB a held session (below), the entry's memory, not its slots, sets how
many sessions it holds under HttpArena's 96 GiB cap: near 578,000, so its
step ramp would stop by the 601,024 step ([Under HttpArena's
cap](#under-httparenas-cap)).

The descriptors are HttpArena's: its `--ulimit nofile` is 2,097,152.

### Memory per held connection

Measured on a 4-CPU Intel Xeon at 2.10 GHz with 16 GB of memory, Linux 6.18,
on the `server.ts` of the pull request that added this section (its branch
commit `694bb76f`), built with Nish 0.46.0 at `--profile speed`, 4 workers,
`slots` 0. The largest fleet held was 78,000 connections, 19,500 a worker:
the sandbox caps every process at 20,000 descriptors, and cannot raise it. Four Python clients, one pinned
to each CPU, each opened their connections from `127.0.1.x` to
`127.0.0.1`–`127.0.0.32`:8080, sent one `/baseline11` on each, read its answer
and held it. The figure is the summed RSS of the entry's processes holding
them, less the same sum before the first connect, over the connections held.

| Held | Idle RSS (kB) | Holding RSS (kB) | Bytes a connection |
| --- | --- | --- | --- |
| 36,000 (2 runs) | 345,452–345,676 | 360,220–360,460 | 420 |
| 72,000 (3 runs) | 345,460–345,632 | 363,300–363,464 | 252–253 |
| 78,000 (3 runs) | 345,320–345,696 | 363,304–363,668 | 235–237 |

The band across runs is 2 bytes a connection. The figure falls as the fleet
grows because part of the growth is not per connection: from 36,000 to 78,000
held, RSS grew by 3,249 kB, 79 bytes for each connection added. That is RSS
only: the kernel's socket memory is not in it. A million was not held here,
and these figures are not a measurement of one.

### Memory per held TLS session

Measured on the same machine, on the `server.ts` of the pull request that
added this section (its branch commit `87a83b41`), built with Nish 0.62.2 at
`--profile speed`, 4 workers, `slots` 0, with a self-signed RSA-2048
certificate: 524,288 TLS slots and 524,288 cleartext HTTP/1.1 slots a worker.
Four Python clients, one pinned to each CPU, each opened their sessions from
`127.0.1.x` to `127.0.0.1`–`127.0.0.32`:8081, completed a TLS 1.3 handshake,
sent one `/baseline11` on each, read its answer and held it. The entry closes
a connection idle for 60 seconds and a client completes about 75 handshakes a
second, so in the 12,000 runs and the last 4,000 run each client sent another
`/baseline11` on every session it held every 20 seconds, and once more before it reported them held.
The figure is the summed RSS of the entry's processes holding them, less the
same sum before the first connect, over the sessions held; each worker's
descriptor count showed it held its share.

| Held | Idle RSS (kB) | Holding RSS (kB) | Bytes a session |
| --- | --- | --- | --- |
| 400 (1 run) | 705,168 | 771,508 | 169,830 |
| 4,000 (3 runs) | 705,060–705,088 | 1,361,704–1,362,884 | 168,093–168,400 |
| 12,000 (3 runs) | 705,012–705,152 | 2,677,060–2,677,540 | 168,281–168,311 |

A held TLS 1.3 session costs about 168 KB of RSS, and that does not fall as
the fleet grows: from 4,000 to 12,000 held, RSS grew by about 168,300 bytes
for each session added. A million held sessions would need about 168 GB, so a
million was not held here, and these figures are not a measurement of one.
That is RSS only: the kernel's socket memory is not in it. Under HttpArena's
96 GiB cap that is a ceiling near 578,000 sessions ([below](#under-httparenas-cap)).

An unused TLS slot cost about 88 bytes, measured before slots were made on
first use. With one worker and `slots` 0, the
entry's summed RSS at rest was 175,584–175,632 kB with 524,288 TLS slots and
131,912–131,964 kB with 16,384 (3 runs each, a build with only the TLS count
changed): 43,620–43,720 kB less for 507,904 fewer slots, 87.9–88.1 bytes
each.

#### Under HttpArena's cap

At HttpArena commit `58f61745bfe5c323cc6841f27b8518f017951686`, the server
container of a held-connection profile runs under a memory cap of 96 GiB
(`scripts/lib/common.sh:100`, `CONN1M_MEM_LIMIT`), with swap off
(`scripts/lib/framework.sh:128`, `--memory-swap` equal to `--memory`).
`connections-1m-tls` runs `connections-1m`'s step ramp
(`scripts/lib/profiles.sh:106-122`; `scripts/lib/tools/gcannon.sh:52-53`):
1,024 connections, then 100,000 more a step, stopping at the first step whose
connections fail or whose p99 goes over 1 s (`CONN_RAMP_P99`,
`scripts/lib/profiles.sh:111-116`), and scored on how many were held. The steps are 1,024, 101,024, and so
on to 1,000,000.

The entry's idle memory at 64 workers is bounded here, not measured: the
machine had 4 CPUs, and the entry then pinned its workers, which refuses more
workers than CPUs. These runs too are from before slots were made on first use.
The shipped entry sizes h2c, and HTTP/2 over TLS with it
(`arenaH2TlsSlots`), from `slots` when it is above 0, so `slots` 62,500 alone
would give both 62,500. A scratch build that changed only h2c's count to a
fixed 16,384, which HTTP/2 over TLS then followed, run as one worker with
`slots` 62,500, has a 64-worker worker's slots under `slots` 0 (62,500
HTTP/1.1, 62,500 TLS, 16,384 h2c, 16,384 HTTP/2 over TLS), and idled at 88,940–88,988 kB of RSS (3 runs).
The 4-worker entry idled at 705,012–705,152 kB, within 3 MB of four times the
one-worker entry's 175,600 kB, so a worker's idle cost scales with its slots,
not with the worker count. Sixty-four such workers are about 5.43 GiB
(64 × 88,988 kB). Summed RSS counts pages the workers share once in each
worker, so the bound is high, not low.

That leaves about 90.6 GiB for held sessions, 577,821 of them at 168,300
bytes each, or 612,473 if the idle cost were nothing. The 601,024 step needs
more than the cap holds, so the ramp would stop by it, with 501,024 the last
step memory leaves room for. The cgroup v2 cap charges the server's socket
memory to the container too, and that is not in these figures, so the
ceiling is lower still by however much a held socket costs the kernel. None
of this was run under the cap or at 64 workers: it is these figures'
arithmetic.

Keeping the record buffers and handshake state only while they are used (the
open finding below) is what would raise the ceiling.

Open finding, not changed here: most of a held session's cost is state
`std/net/tls-tcp.ts` keeps for the whole connection. A connection borrows
three record buffers of `TLS_MAX_RECORD` (16,645 bytes, 49,935 in all) and
gives them back only when it ends, and the slot's `TlsServer` keeps its
handshake state (input and output buffers, transcript hashers, secret pools)
after the handshake. How the rest of the 168 KB splits between them was not
measured. Giving the record buffers back while a session is idle, and
dropping handshake state once the handshake ends, are `std/` changes that
would cut it; this stage does not make them.

## Validation

`scripts/validate.sh nish` exited 0 on 2026-12-28, with 103 passed, 0 failed
and none skipped, at HttpArena commit
`3433ebf3eb09a8be177a36f4fe1f0b130abbd6f9`. `H2LOAD_H3_IMAGE=h2load-h3:local`
was set, the tag `placement/setup.sh` builds: without it the script skips the
two HTTP/3 checks. The entry was the one this
directory holds as of the pull request that moved it to 0.77.0, installing the
Nish 0.77.0 its dockerfile names. Its subscribed profiles were the 21
`meta.json` lists: `baseline`, `limited-conn`, `async`, `latency-1m`,
`latency-10k`, `json-comp`, `baseline-h2`, `baseline-h2c`, `json-h2c`,
`baseline-h3`, `static-h2`, `static-h3`, `async-db`, `connections-1m`,
`json-tls`, `8gbit`, `echo-ws`, `echo-ws-pipeline`, `echo-ws-limited`,
`unary-grpc` and `unary-grpc-tls`.

- **HTTP/1.1.** The exhaustive fragmentation check (9 request shapes, 1,047
  split offsets), and `/baseline11` on `127.0.0.2` and `127.0.0.32`. 32
  overlapping `/delay` requests with 32 different delays finished in 0.54 s.
  `json-comp` answered gzip when it was offered and identity when it was not.
- **TLS.** The posture probe on 8081 for `json-tls` and `8gbit`, and on 8443
  for `baseline-h2`, `static-h2` and `unary-grpc-tls`: the mounted certificate
  served, TLS 1.3 with `TLS_AES_256_GCM_SHA384`, and ALPN `http/1.1` on 8081
  and `h2` on 8443. For `json-tls`, `baseline-h2` and `unary-grpc-tls` it also
  offered obsolete protocols and weak ciphers, and each was refused. Its
  openssl could not offer SSLv3, so that was not probed.
- **`8gbit`.** 1 B, 1 KB, 10 KB and 100 KB bodies with `Content-Length`,
  chunked 10 KB and 100 KB bodies, and an empty body, echoed byte for byte.
- **HTTP/2 and gRPC.** `/baseline2` over HTTP/2 on 8443, and the h2c profiles
  on 8082. `static-h2` served `reset.css`, `app.js` and `manifest.json` with
  their content types and answered 404 for `nonexistent.txt`. `GetSum`
  answered two random pairs over h2c by prior knowledge on 8080 and two over
  TLS on 8443, each with the right sum.
- **HTTP/3.** `baseline-h3` and `static-h3` each answered 4 of 4 requests 2xx
  over QUIC, with ALPN `h3`.
- **`async-db`.** Four limits with the right structure, and an empty range.
- **WebSocket**, on 8080's `/ws`. The upgrade's 101 and
  `Sec-WebSocket-Accept`, a text echo, 256 bytes echoed as binary, 5 messages
  echoed in order, a `GET /ws` with no upgrade answered 400, and the server
  still answering afterwards.

The opt-in certificate-rotation check (`tls_check`) was not subscribed.

The run was in a sandbox, in the checkout `placement/setup.sh` prepares, with
the images it had built (`VALIDATE_SKIP_BUILD=1
H2LOAD_H3_IMAGE=h2load-h3:local`). What that script changes is listed
[below](#what-setupsh-changes), and none of it is in the entry.

## Placement against the board

`placement/` runs HttpArena's own `benchmark.sh` on every profile `meta.json`
lists, against named entries of its board, on a 4-CPU container. It compares
the sides on one machine. Its numbers are not the leaderboard's, which
come from a far larger host.

The sides are `nish`, `nish` again as the A-vs-A side, `rama`, `libuvcpp`,
`genhttp-ioxide` and `proa`. `rama`, `libuvcpp` and `genhttp-ioxide` are
standard entries, as `nish` is, and `proa` is a tuned one. `genhttp-ioxide`
does not list the two gRPC profiles, and the others list all 21.

```sh
bench/httparena/placement/setup.sh ~/httparena-board
node bench/httparena/placement/run.mjs --arena ~/httparena-board --smoke
node bench/httparena/placement/run.mjs --arena ~/httparena-board --group plain
node bench/httparena/placement/report.mjs --group plain
```

`run.mjs` takes one measurement a call and rotates the order of the sides each
round, for `--rounds` rounds (5 by default). Each sample is written to
`placement/results/<group>/` when it lands, so a stopped run continues where
it stopped. On another machine it starts an unfinished profile again from
round 1 and sets the old samples aside in a `.dropped` file. A failed
measurement is recorded as failed, `--retry-failed` takes it again, and the
exit status is 1 until it succeeds. It refuses to start while the entry,
`setup.sh` or `host-nish4.sh` has uncommitted changes, because the commit a
sample names would not be what it measured. `--smoke` skips that check, takes
one round and saves it under `build/`, in place of the profile's last smoke
round: it shows that the harness runs, and is not a result.

`report.mjs` prints each side's median and spread, the A-vs-A band, and the
rank and ratio of `nish` to the best side. The band is the largest gap between
the two Nish sides in one round: the larger score over the smaller, less 1, so
it is the same whichever side is named first. A side is ahead when its median
is over `nish * (1 + band)`, behind when it is under `nish / (1 + band)`, and
tied otherwise. Two scores of 0 in a round are no gap. A round where only one
Nish side scored 0 has no finite gap, so that profile gets no place, and its
row says why. Every profile of a group gets a row: one with no
samples reads "not measured", with the reasons `GAPS.md` gives below it.
`--check` runs it over the committed fixtures, `--complete` fails on a missing
sample that the group's `GAPS.md` does not explain, and `--verify <file>`
compares a file's generated section with the samples. The last two also fail
on samples of another HttpArena commit or Nish release than this tree names.

The committed samples are rendered in
[docs/BENCHMARKS.md](../../docs/BENCHMARKS.md#httparena-entry-where-nish-places-against-four-board-entries-on-one-small-machine-wp71-s4),
with what they say and how far the peers' order there matches the board's.

`benchmark.sh` prunes Docker's unused volumes and dangling images and removes
every `httparena-*` container when it starts and exits, so run it where that
is safe. `run.mjs` refuses to start while another one runs on the machine.

### Measure a local build

This measures a compiler before a release ships it. From a clean checkout of
the commit to measure:

```sh
npm ci && npm run build
bench/httparena/placement/setup.sh --local . ~/httparena-board
node bench/httparena/placement/run.mjs --arena ~/httparena-board --local --profile json-tls
node bench/httparena/placement/report.mjs --group tls \
  --results bench/httparena/placement/results/local/$(git rev-parse HEAD)
```

Leave `--profile` out, or pass `--group`, to measure more than one. Run nothing
else on the machine meanwhile. A profile whose band is too wide to rank by is
measured a second time with `--results <the same directory>/again`, and both
are kept.

The committed samples of a local build, in `results/local/`, are of `7b65ee0f`,
and [docs/wp109-httparena-first.md](../../docs/wp109-httparena-first.md) says
what they show. The release's are in `results/plain` and `results/tls`, and its
second measurements in `results/again`, which
`report.mjs --results bench/httparena/placement/results/again` prints. `run.mjs` leaves a finished profile as it is, so to repeat one of
them, build that commit in a worktree and save the rows somewhere else:

```sh
git worktree add ../nish-7b65ee0f 7b65ee0f466996622edcee50ca5436968a4b30ff
(cd ../nish-7b65ee0f && npm ci && npm run build)
bench/httparena/placement/setup.sh --local ../nish-7b65ee0f ~/httparena-board
node bench/httparena/placement/run.mjs --arena ~/httparena-board --local \
  --profile json-tls --results build/bench/httparena/repeat
node bench/httparena/placement/report.mjs --group tls --results build/bench/httparena/repeat
```

### What the host file scales

`host-nish4.sh` gives each profile one connection count, as HttpArena's own
`lite.sh` does, and gives the load generators half of the CPUs as threads.
Every value it sets is the same for every side. These are all of them, with the
values here for a container with 4 CPUs:

| Profile or setting | Here | HttpArena |
| --- | --- | --- |
| `baseline`, `limited-conn`, `json-tls` connections | 512 | 4,096 |
| `json-comp` connections | 512 | 4,096 and 16,384 |
| `async-db` connections | 512 | 1,024 |
| `async` connections | 4,096 | 32,000 |
| `echo-ws`, `echo-ws-pipeline` connections | 512 | 512, 4,096 and 16,384 |
| `echo-ws-limited` connections | 512 | 512 and 4,096 |
| `baseline-h2`, `static-h2`, `unary-grpc`, `unary-grpc-tls` connections | 256 | 256 and 1,024 |
| `baseline-h2c` connections | 256 | 256, 1,024 and 4,096 |
| `json-h2c` connections | 256 | 1,024 and 4,096 |
| `baseline-h3`, `static-h3` connections | 64 | 64 |
| `latency-1m` | 40,000 requests a second on 128 connections | 1,000,000 on 1,024 |
| `latency-10k` | 10,000 requests a second on 128 connections | 10,000 on 1,024 |
| `8gbit` | 5,000 requests a second on 32 connections | 50,000 on 512 |
| `connections-1m` | 16,000 held, in steps of 4,000, at 4,000 requests a second | 1,000,000, in steps of 100,000, at 250,000 |
| `connections-1m` server limits | the container's descriptor limit, 8 GB | 2,097,152 descriptors, 96 GB |
| Repeats a call | 1 (the rounds repeat it) | 3 |
| Cool-down after a test, after a run | 5 s, 5 s | 30 s, 15 s |
| CPU pinning | none: the server and the load generator share every core | separate cores: servers on 0-31,64-95, `gcannon` on 32-63,96-127 |
| Load generator threads (`THREADS`, `ASYNC_THREADS`, `H2THREADS`, `H3THREADS`) | 2 | 64 |
| `async-db` cores | the generator's 2 threads, the server and Postgres share every core | a three-way split: 32 generator threads on 16-31,80-95, Postgres on 32-63,96-127, the server on 0-15,64-79 |
| Load generators run | in Docker | on the host |
| System tuning (`SKIP_TUNE`) | skipped: the host's governor, sysctls, loopback MTU and page cache stand | the performance governor, larger socket, `TIME_WAIT` and UDP buffer limits, a local port range of 1024-65535 with the harness's own ports reserved, a loopback MTU of 1,500, a Docker restart, a dropped page cache; for `connections-1m` also higher descriptor (`fs.nr_open`), memory map and conntrack limits |
| Profile order | HttpArena's, less the profiles the entry does not list | all profiles |

`connections-1m` is bounded by the 20,000 descriptors a process may open in the
container it was sized for.

The paced profiles count a rate as held at 98% of the requests offered, and
the report counts each side's rounds that fell short. Their connection counts
are low because the time connections take to open counts against the rate.

### What setup.sh changes

`setup.sh` checks out the recorded HttpArena commit, copies in the entry and
the host file, patches the checkout, prints the patch, and builds every image.
It changes limits, image builds, where counters are read, and what a side needs
to start on the container's kernel. It changes no load shape or metric:

- `memlock=-1:-1` and `nofile=1048576` in HttpArena's `docker run` lines
  become the container's own hard limits (8 MiB and 20,000 where this was
  written), which runc cannot raise.
- `benchmark.sh` reuses a built image. `setup.sh` builds them itself with
  `docker build --network host`, because a sandbox's proxy may be reachable
  only from there.
- `stats.sh` and `conn_hold.py` also look for the server's CPU and memory
  counters where a cgroup v1 or hybrid host keeps them.
- `libuvcpp`'s dockerfile takes the OpenSSL 3.5.0 source from the
  `openssl-src` crate on crates.io, checked by its sha256, because the
  sandbox refuses the GitHub archive.
- On a kernel without IPv6, `rama` and `genhttp-ioxide` bind IPv4 addresses.
  Both otherwise fail to start.
- It runs `modprobe tls`, which loads the kernel's TLS module on the host where
  there is one. On a kernel without it, `genhttp-ioxide` encrypts in OpenSSL. It
  hands that work to the kernel on the board, so its TLS rows here are not its
  board configuration. `run.mjs` records which files of a side's entry
  `setup.sh` changed, and the report names them under the table's machine line.
- `genhttp-ioxide` is built with YamlDotNet 18.1.2 where the GenHTTP source its
  commit names pins 18.1.0. `dotnet restore` refuses 18.1.0 since the advisory
  GHSA-r5w3-c3gf-w53h was published, so the side no longer builds as it is
  pinned. This happens on every machine, and the report gives both versions.
- The official base images come from `mirror.gcr.io`, because Docker Hub limits
  anonymous pulls. Behind a proxy that re-signs TLS they also get its CA and
  `https://` apt sources.

  **This replaces local tags.** Such a base image (`debian:trixie-slim`, say)
  then names a copy that trusts the proxy's CA for every other build on the
  machine too. The unchanged image stays under `nish-placement-plain/<name>`,
  and `docker tag nish-placement-plain/<name> <name>` puts it back.
- `gcannon` is built at a recorded commit. HttpArena's dockerfiles for `wrk`,
  `nghttp3` and `ngtcp2` name no commit, so those are whatever was current when
  the image was built.
