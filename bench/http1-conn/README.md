# Http1Connection's per-request cost

`main.ts` drives `Http1Connection` the way `Http1Server` does, with no
socket: each request is fed whole (a GET of about 350 bytes with an
`Authorization` header), answered with a 67-byte JSON body, the output is
consumed as if sent, and the connection is parked and released. The clock is
pinned so the `Date` header never reformats. What is timed is the
connection and the codec under it, per request.

```bash
node bench/http1-conn/run.mjs                  # 15 rounds, 96a38347 against the working tree
node bench/http1-conn/run.mjs --rounds 5 --base origin/main   # on a branch: main against the branch
node bench/http1-conn/run.mjs --connections 10000 --rounds 15 --base 98c4f9a7   # the table below
bash bench/http1-conn/misses.sh                # then: where the misses land, per function and line
build/nish bench/http1-conn/bytes.ts --link build/bench/http1-conn/bytes && build/bench/http1-conn/bytes   # bytes a connection holds, by object
```

`run.mjs` builds `main.ts` twice at `--profile speed`, once against `std/` as
`--base` has it (default: `96a38347484f`, the commit before the hot-field
layout, so the default compares against something on `main` too) and once
against the working tree's, and links a byte-identical copy of the first. A base from before
`nish:net`'s `netWrite2` (v0.34.1) builds too: `run.mjs` gives it `netWrite` in the stages calibration that base
never runs. The old build is made by a copy of the compiler placed in
`build/bench/http1-conn/old-package/` beside the base's `std/`, `scripts/` and
`runtime/`, since the compiler reads `nish/<module>` from the package it sits
in: a change to `http1-codec.ts` or any other module is compared too. Every
round runs the three binaries on each shape `--shape` names (a comma list,
default all six), rotating which goes first:

- `hot`: every request on one connection, so its fields stay in cache.
- `cold`: the same requests dealt round-robin over `--connections`
  connections of one pool (default 50,000), so each request finds its
  connection out of cache, as a busy server does.
- `idle`: the same spread over an `Http1Server`-shaped pool with
  `Http1Config.idleInput` on. A class in `main.ts` repeats `Http1Server`'s
  `readable`, `next`, `flush`, `settle` and `send` with the socket taken out:
  the read copies the request into the server's scratch buffer, as `netRead`
  would, and the send takes all the output at once. Each connection parks
  after its response and lends its input and head buffers back, and the
  requests alternate between the GET and a POST of about 550 bytes with a
  small JSON body, whose body bytes go into the checksum. Each pass over the
  connections swaps which of the two a connection gets, so every
  connection serves both.
- `direct`: `idle` with the read made straight into the lent `parser.buf`
  when it has room, as a carrier could if `Http1Server` handed its socket
  read the parser's buffer, so the scratch copy and `feed` are skipped. It
  is in the bench only; `Http1Server` does not read this way.
- `idle-dram` and `direct-dram`: the same two with every connection's lines
  out of every cache level. Before each request the bench writes one byte
  per cache line over its slice of an eviction ring (`--evict`, default
  1024 MiB), so each pass over the connections sweeps the whole ring; only
  the requests are timed, between two clock reads each, and a batch is
  `--dram-requests` requests (default 20,000).

The working set, against `lscpu` on the machine below (L1d 48 KiB and L2
2 MiB a core, L3 504 MiB shared): an idle connection holds about 1 KiB, so
10,000 of them are about 10 MiB, past L2 and well inside L3. `idle` and
`direct` therefore measure L2 misses that L3 serves. The 1 GiB ring is twice
L3, so in the `-dram` shapes a connection's lines come from DRAM; cachegrind's
LL (512 MiB, 32-way) misses about 9 to 11 times per request there, against 0
in `idle`.

With the idle shape (or `--rss N`, or `--shape rss` for the memory alone) it
also reports the peak RSS one idle connection costs: each binary's `rss` mode
builds the idle pool with `idleInput` on, as it is by default, its `rss-kept`
mode with it off, serves every connection one request, or `--passes` (default 4)
in turn so each has kept its response head, so each parks, and prints its
`VmHWM` from `/proc/self/status`; the table gives a row for each of the four,
and a fifth for the `rss-serving` mode: the rss mode's passes, then every
connection fed one more request and answered, its output buffer taken and
written and the date held, but not flushed, so all of them hold their input,
head and output buffers at once, as a server answering every connection in the
same moment does. Its row is a serving connection's RSS, against the bytes
`bytes.ts` sums by object for the same state,
over `--rss` runs (default 5), the median and min–max of the peak at
`--connections` less the peak at 0, divided by `--connections`. `getrusage`'s `ru_maxrss` cannot stand in for
it, because it keeps the peak of the image `exec` replaced too, and under
`taskset` from Node that is larger than the bench at 0 connections.

Each run executes under `taskset -c 1` when `taskset` is there (the header
says whether it was) and reports the fastest of `--batches` batches (default
5) of `--requests` requests (default 200,000). The table gives the median and the min–max over the
rounds, and the ratio of medians to `old`; `old′` against `old` is the noise
band. A checksum that differs between the binaries fails the run.

`main.ts` alone takes `hot|cold|idle|direct|rss [requests] [connections]
[batches] [evict-MiB]` and prints `shape ns requests checksum` for its fastest
batch. The checksum adds the body bytes, which of the two routes each request
matched by `methodIs` and `targetIs`, and its `Content-Type`, so a binary that
skipped the lookups would not match. The idle, direct and rss shapes add how
many input, head and output buffers the pools made, which with the lending
LIFO is one each however many connections there are; `run.mjs` fails the run
if it is not.
The rss shape prints its peak in KiB where the others print nanoseconds.

`--shape parts` (not in the default list) builds `parts.ts` beside `main.ts`
against the same three `std/` copies and times the http-lean-get record's
components on one hot connection, in the same rotating rounds: the GET's head
parse apart from its header spans, and `Date` with its clock read. The
parser's line scan and its field-line work are one inlined loop, so the
header spans are told apart by input, not by a clock read inside `next`: the
GET with and without its four field lines after Host, less the same four lines
sent as a chunked POST's trailer section with and without them, which the
same scan reads with a token check and a count and no span. `Date` is
`hold`, `current` and `unhold` on the wall clock against a pinned date, and a
whole served GET between `hold` and `unhold` on each, with no clock read
around its `next` calls. The clock-read loop,
the three-call `Date` loop and the held-serve loop are the bench's own; every
other call is the shipped one. The table gives ns per request, median and
min–max over the rounds, with `old′` as the band; `parts.ts`'s header comment
lists each shape and how each row is derived.

`bytes.ts` also measures a pooled connection holding its buffers while it
answers: `pooled-holding-read` is the arena bytes after the next request is
read (the input and head buffers back from the pools), and
`pooled-holding-answered` after the response is written into the output
buffer. That buffer is 65,536 bytes, past the arena's chunk, so it lands in
its own chunk and the count prints `chunk`; the record sums it by object, its
length printed under `holding` plus its 24-byte array header.

## idle.sh: an idle connection through a real server

`main.ts` builds its own pool of `Http1Connection`s. `bash bench/http1-conn/idle.sh` instead measures `Http1Server` itself, behind sockets. It serves `bench/http1-server.ts` (bench/handler-ring's `h1` design) on descriptors and with `BENCH_RING=1` on `NET_LISTEN_RING` slots. `bench/fd-limit/loadgen.c` holds `--conns` keep-alive connections (default 18,000), sends `GET /plaintext` at `--rate` for `--seconds`, then sends nothing for `--idle` seconds. Its `-i` reads the server's RSS and PSS, and the box's `Slab` and TCP buffer pages, then and before the first connect.

Each line is one run. It prints those differences over the connections, in bytes a connection, beside the server CPU a request during the load. A run that closed a connection or failed a send prints -1 for the CPU. Each `--binary [name=]<path>` adds another build of `bench/http1-server.ts` as a column, run in the same interleaved rounds. That column is the before build of a change to `std/net`. Slab and TCP pages are the box's, so they count the client's end of each loopback connection too.

The script needs gcc, and a hard `RLIMIT_NOFILE` above the connections plus 64 for descriptors. Its 2026-11-18 run is `docs/BENCHMARKS.md` → "What an idle keep-alive connection costs Http1Server".

## Measured: a hot-first parser layout (2026-11-06)

`std/net/http1-codec.ts`'s `Http1Parser` puts the fields a request reads
first (its buffers, the window and scan state, the flags), makes its `spans`
before its other arrays, `Http1Connection` makes its parser before its
`HttpDate`, and `unpark` finds a lent buffer by comparing it with `noOutput`.
Against `main` at `98c4f9a7`, Intel(R) Xeon(R) Processor @ 2.30GHz, 4 cores,
pinned to core 1, `node bench/http1-conn/run.mjs --connections 10000 --rounds 15 --base 98c4f9a7`
(ns per request, median (min–max) over 15 rounds, ratio of medians to `old`):

| shape | old | old′ | new |
| --- | ---: | ---: | ---: |
| hot | 323.0 (308.1–329.9) | 324.4 (310.1–332.1) 1.004 | 320.0 (305.8–333.6) 0.990 |
| cold | 353.3 (334.5–379.9) | 356.9 (339.7–382.9) 1.010 | 341.6 (332.1–375.0) 0.967 |
| idle | 446.5 (425.9–472.9) | 439.6 (424.4–452.9) 0.984 | 441.7 (421.0–444.2) 0.989 |
| direct | 434.3 (415.2–442.4) | 435.8 (415.7–440.2) 1.004 | 434.7 (414.8–439.7) 1.001 |
| idle-dram | 672.0 (650.3–735.5) | 668.5 (632.8–701.6) 0.995 | 650.7 (620.0–677.0) 0.968 |
| direct-dram | 660.2 (643.8–715.8) | 666.5 (641.2–715.5) 1.010 | 649.1 (626.1–666.3) 0.983 |
| RSS per idle connection, bytes | 1026 (1025–1026) | 1026 (1025–1026) | 1026 (1025–1026) |

What the wall clock shows, plainly:

- **`idle`, the shape the layout was for, shows no gain outside noise**:
  `new` is 1.1% under `old` and `old′` 1.6% under it.
- **DRAM-cold, the medians move more than the noise but the ranges
  overlap**: `idle-dram` is 3.2% under `old` against `old′`'s 0.5%, and
  `direct-dram` 1.7% against 1.0% the other way. The `-dram` times include
  two clock reads per request, the same in every binary. This is a lead, not
  a settled speed-up.
- `cold` moves 3.3% against `old′`'s 1.0%, with the same overlap.
- RSS per idle connection is unchanged.

### Where the misses are

What the change does show is fewer lines touched. `bash bench/http1-conn/misses.sh`
runs Valgrind's cache simulator (cachegrind `--cache-sim=yes` for these
shapes, callgrind for the stages loop below; D1 48 KiB 12-way, LL 512 MiB
32-way) on
`-g` builds of both, each shape at 0 and N requests over 10,000 connections,
and `cg_annotate --diff`s the two so setup cancels. N is 100,000 for `idle`
and `direct` and 20,000 for the `-dram` shapes. Misses per request:

| shape | | old | new |
| --- | --- | ---: | ---: |
| idle | D1 read + write | 8.07 + 2.88 = 10.95 | 7.19 + 1.82 = 9.01 |
| idle | LL | 0 | 0 |
| idle-dram, the eviction sweep left out | LL read + write | 8.06 + 2.88 = 10.94 | 7.18 + 1.82 = 9.00 |
| idle-dram, the eviction sweep left out | D1 read + write | 59.6 + 35.4 | 59.5 + 34.3 |

`direct` and `direct-dram` miss exactly as often as `idle` and `idle-dram`.
In `idle` every miss L3 would serve is a D1 miss that LL catches. In
`idle-dram` the sweep flushes D1 and L2 before every request, so D1 counts
every line the request touches, shared or not. LL then counts the
connection's own lines, which come from DRAM, and they drop by the same 1.94
a request that D1 drops by in `idle`.

By function, `idle` D1 read / write misses per request. `idle-dram`'s LL
misses by function match these to within 0.01, except `inputRoom`, which
misses LL once fewer in both builds:

| function | old | new |
| --- | ---: | ---: |
| `Http1Connection.inputRoom` (with `buffered`, inlined) | 3.25 / 0 | 3.50 / 0 |
| `Http1Connection.feed` | 2.38 / 0.25 | 0.75 / 0 |
| `http1Next` | 2.12 / 2.26 | 2.56 / 1.76 |
| `Http1Connection.next` | 0 / 0.37 | 0 / 0.06 |
| the bench's `serve` | 0.31 / 0 | 0.31 / 0 |

By line, the counts that moved:

- **`unpark`'s length test** (`p.buf.length` on a parked slot) goes from 2.00
  read misses to 0.50, because the identity test answers it from the slot's
  line.
- **`p.method = ""`** goes from 0.62 write misses to 0.12.
- **`p.body = p.buf`** (0.25) and **`this.data = this.parser.body`** (0.37)
  write misses go to 0.
- **The request line's `http1TakeLine`** goes from 0.37 to 0.75 and
  **`buffered()`** from 0.75 to 1.00, which is the cost of what moved onto
  their lines.

The other hot spots, by line, on `new`:

- **The spans array.** Writing its data (`spans[at] = value`, 1.63 write
  and 0.25 read misses) and its header (`p.spans.length`, 1.00 read miss)
  is now the largest share.
- **The connection's first line**, read by `inputRoom`'s state test: 1.00.
- **The parser's window** (`end - start` and `buffered()`): 1.00 each.
- **`p.headHeld`**: 0.37.

The connection, the parser and its spans are each one cold object, so each
costs at least a line; what is left past that is the spans' data, which a
request writes a header at a time.

Not taken:

- **The spans inline in the parser.** It would save about one miss per
  request (the spans' array header), but `std/net/websocket.ts` reads
  `p.spans` as an `i32[]`, so it waits for a change that may touch that
  module.
- **Reading straight into `parser.buf`** (the `direct` shapes). Measured, it
  saves no misses: the copy moves from `feed` into the read, onto the same
  lines the parse reads next. It does save about 77 of 2,485 data references
  a request. On the wall clock, `direct` is 1.6% under `idle` on `new` (2.7%
  on `old`), against `old′`'s 1.6% gap on `idle`, and 0.2% under it in
  `-dram` on `new`. That is not enough to change `Http1Server`'s read path
  for every carrier, so it stays in the bench.

## Measured: library stages per request, v0.34.1 to now (2026-11-08)

The `stages` shape times one cold keep-alive request through each step of
`Http1Server`'s path, 10,000 connections, the clock read and `sendmsg`
taken out. What the library itself spends per request:

    node bench/http1-conn/run.mjs --shape stages --connections 10000 --rounds 15 --base <ref>

### x86-64, wall clock

Intel(R) Xeon(R) Processor @ 2.10GHz, 4 cores (AVX2, SSE4.2, SHA-NI),
Linux 6.18.44, builds at `--profile speed` with `nish:simd` lowered to SSE2,
pinned to core 1. Each column is the `old` column of a run against that
base; `cut` is this branch's `new` against v0.35.0. ns per request, median
(min–max) over 15 rounds:

| stage | v0.34.1 | v0.35.0 | main `17275317` | cut |
| --- | ---: | ---: | ---: | ---: |
| recv | 46.3 (44.3–49.0) | 46.9 (41.7–52.3) | 48.9 (46.1–51.1) | 48.9 (46.9–53.1) |
| parse | 308.9 (301.2–326.0) | 344.1 (320.4–360.1) | 346.3 (337.8–365.9) | 312.4 (303.4–327.2) |
| dispatch | 29.3 (18.6–30.3) | 28.2 (23.6–30.9) | 28.0 (25.5–30.8) | 29.3 (27.6–32.5) |
| respond | 96.3 (94.8–98.7) | 102.9 (96.0–110.0) | 103.8 (99.7–108.7) | 106.1 (102.8–111.3) |
| sendBody | n/a | 73.5 (35.8–94.3) | 75.9 (61.2–97.7) | 77.1 (50.4–101.5) |
| park | 16.1 (12.2–17.1) | 12.1 (10.0–13.2) | 12.1 (11.2–13.5) | 12.8 (11.5–15.2) |
| total | 554.0 (539.6–572.9)\* | 604.6 (539.7–657.3) | 617.4 (582.1–651.1) | 587.9 (553.7–640.2) |
| clock read | 27.6 | 27.3 | 27.3 | 27.2 |
| `sendmsg` (kernel) | — | 486.9 | 494.7 | 492.9 |

In the v0.35.0 run, `old′` (a second build of v0.35.0) put parse at 346.5,
1.007 of `old`; `cut` is 0.908 of it. On this machine the wall-clock ranges
of parse overlap (`cut` 303.4–327.2 against v0.35.0's 320.4–360.1), so the
x86 claim rests on the exact instruction count below, 518 fewer a request;
the ranges are apart on aarch64's. The other stages are not cut. Against
`old`, `old′` put them at 1.021 (recv), 1.002 (dispatch), 1.011 (respond),
0.988 (sendBody) and 1.026 (park), and `cut` at 1.043, 1.037, 1.031, 1.049
and 1.055: 0.02 to 0.06 above `old′`, so just outside the band one rebuild
gives. Each of `cut`'s ranges overlaps `old′`'s, and callgrind below counts
the same instructions for all of them, so this run cannot tell that from
noise.

The sendBody row times `sendBody` less a separately timed hot `sendmsg` of
the same lengths. That subtraction is noisy (`cut`'s minimum on aarch64 is
2.1 ns), so read the row's median, not its range, in both tables.

\* v0.34.1 has no `Http1Connection.sendBody`: `run.mjs` builds its bench
with `write`, which has no bare `sendmsg` to take out, so its sendBody cell
is not comparable with the others and is left out; its total still holds the
untaken-out `write`.

### x86-64, callgrind: instructions and misses per request

Valgrind gives no hardware counters here, so `bash bench/http1-conn/misses.sh`
(callgrind with its cache simulator, D1 48 KiB 12-way, LL 512 MiB 32-way,
the `stages-loop` shape at 0 and N requests diffed, so no calibration loop is
counted) stands in for them. Callgrind cannot part parse from dispatch (the
loop's three `next()` calls inline to the same lines), so their row is the
two together. `settle` counts in recv, including the `settle` that `flush`
makes, which `main.ts`'s wall-clock park span times, so callgrind's park row
drops cost the wall-clock park includes. `total` is the timed loop as a
whole: `other` is the bench's own clock reads and drain, not library work.
Valgrind's CPUID hides SHA-NI, which
touches nothing on this path. Ir / D1 read misses / D1 write misses per
request:

| stage | v0.34.1 | v0.35.0 = main | cut |
| --- | ---: | ---: | ---: |
| recv | 579 / 5.82 / 0.25 | 580 / 4.46 / 0 | 580 / 4.46 / 0 |
| next (parse + dispatch) | 4,486 / 2.12 / 1.88 | 4,488 / 2.78 / 1.22 | 3,970 / 2.78 / 1.22 |
| respond | 1,258 / 0 / 0 | 1,258 / 0 / 0 | 1,258 / 0 / 0 |
| sendBody | 468 / 0 / 0\* | 86 / 0.11 / 0 | 86 / 0.11 / 0 |
| park | 76 / 0 / 0 | 62 / 0 / 0 | 62 / 0 / 0 |
| other | 348 / 0.13 / 0 | 473 / 0.13 / 0 | 473 / 0.13 / 0 |
| total | 7,215 / 8.07 / 2.13 | 6,947 / 7.47 / 1.22 | 6,429 / 7.47 / 1.22 |

\* v0.34.1's sendBody is its `write` path, a different call.

The cut removes 518 instructions a request from the parse and moves no
miss. The simulated last level is 512 MiB, so its 0 misses here say nothing
about DRAM; only aarch64's `ll_cache_miss_rd` below is evidence for that.

Parse is ~35 ns slower on v0.35.0 than on v0.34.1 on x86, with the same
instruction count. The only difference callgrind sees in `next` is 0.66 write
misses a request turned into 0.66 read misses, and a read miss stalls the
parse where a write miss can drain from the store buffer. That is a likely
cause, not a measured one. On arm the two differ by 1%.

### aarch64, wall clock and hardware counters

GitHub's `ubuntu-24.04-arm` runner, 4 cores (the CPU model is not reported),
Linux 7.0.0-1017-azure, `nish:simd` lowered to NEON, pinned to core 1, from
the stages workflow on the runner branch. ns per request, median (min–max)
over 15 rounds. Each base column is the `old` of its run, and `cut` is the
`new` of the v0.35.0 run:

| stage | v0.34.1 | v0.35.0 | main `17275317` | cut |
| --- | ---: | ---: | ---: | ---: |
| recv | 43.7 (43.2–46.0) | 49.4 (46.5–50.3) | 50.3 (46.6–52.3) | 50.0 (48.1–52.3) |
| parse | 469.1 (468.6–469.8) | 474.3 (473.7–475.5) | 474.3 (473.4–476.2) | 314.5 (313.6–316.5) |
| dispatch | 16.8 (16.1–17.2) | 16.9 (16.0–18.1) | 17.0 (16.7–17.4) | 16.1 (15.2–18.5) |
| respond | 80.7 (80.4–81.4) | 87.1 (86.1–87.6) | 87.1 (86.2–87.6) | 90.3 (88.7–91.9) |
| sendBody | n/a | 64.9 (30.4–69.7) | 66.2 (30.5–72.2) | 70.8 (2.1–105.6) |
| park | 7.4 (7.0–7.5) | 4.7 (4.5–5.7) | 4.7 (4.6–5.7) | 4.6 (4.0–5.8) |
| total | 665.3 (663.3–667.1)\* | 696.9 (660.6–705.0) | 697.5 (663.7–707.8) | 545.8 (481.4–578.8) |
| clock read | 31.1 | 31.1 | 31.1 | 31.2 |
| `sendmsg` (kernel) | — | 674.2 | 674.7 | 669.3 |

\* As on x86: v0.34.1's sendBody is not comparable and is left out.

Parse is 0.663 of v0.35.0 here, against `old′`'s 1.001, a larger cut than on
x86. The scans it replaces were a 64-bit word trick (the line's end) and a
byte loop (the target).
Respond is 1.037 of v0.35.0 with the ranges apart (`old′` 0.996). The cuts
do not touch `respond`, so this is likely code layout; it is recorded, not
explained. An earlier arm run, before the cuts, built the same std twice and
put respond at 1.001.

`node bench/http1-conn/counters.mjs` (`perf stat`, user mode, 7 rounds),
per request, median (min–max):

| build | cycles | instructions | L1D load misses | `ll_cache_miss_rd` |
| --- | ---: | ---: | ---: | ---: |
| v0.34.1 | 3,175 (3,169–3,180) | 8,553 | 8.50 (6.33–12.45) | 0.00 |
| v0.35.0 | 3,364 (3,349–3,379) | 8,352 | 11.24 (6.27–22.18) | 0.00 |
| main | 3,361 (3,351–3,398) | 8,352 | 12.36 (4.96–15.90) | 0.00 |
| cut | 2,818 (2,813–2,855) | 6,812 | 8.57 (6.81–26.24) | 0.00 |

The cut takes 1,540 instructions and 546 cycles a request off v0.35.0 on
arm. The L1D miss ranges overlap; `ll_cache_miss_rd` is 0, so on this shape
a connection's lines do not come from DRAM.

### The cuts

Each is a `perf(net)` commit, measured by the deterministic callgrind Ir
count of the stages loop (same build flags, `-g`):

| change | Ir / request before → after |
| --- | ---: |
| `http1TakeLine` finds `\r\n` with one 16-byte compare per block | 7,051 → 6,710 (−4.8%) |
| `http1RequestLine` checks the target sixteen bytes at a time for a byte outside `!`..`~` | 6,710 → 6,534 (−2.6%) |

`misses.sh`'s count of the same trees, the timed loop's own function with no
calibration, runs 104 to 105 Ir below this whole-program one (6,947 →
6,429), and the two cuts together come to 517 by one count and 518 by the
other.

Tried and dropped, each against the tree it would have landed on:

- **The request target's tail vectorised** (an overlapping last 16-byte
  load for targets shorter than a block): +176 Ir, slower than the byte loop
  on the 1 to 15 bytes it covers.
- **A clamp on the tail loop's bound** instead of `if (i > b)`: −31 Ir,
  inside the wall clock's noise.
- **`EndOfHead` found by a `switch` on the byte after `\r\n`**: −45 Ir,
  inside the noise.

What is above 0.5 µs: no single `std/net` stage, now or on v0.35.0 (parse,
the largest, was ~344 ns on x86 and ~474 ns on arm). Parse is now ~312 ns
on x86 and ~315 ns on arm. The whole library path is ~590 ns on x86 and
~546 ns on arm. What is left in parse past the scans: the OWS trims (~220
Ir), `http1HeadIs`'s length check (92), `http1BytesAreToken` (74) and `http1MethodOverrun` (22).

### `Jwt.verify`, outside `std/net`

The issue's profile put the challenge app's `Jwt.verify` (HMAC-SHA256) at
~2.9 µs a request on x86 from a cachegrind instruction count. Timed natively
on the same x86 machine (`taskset -c 1`, a 147-byte HS256 token, 1,000,000
calls a batch, the best of 5 batches, over several runs), ns per call. The
timed code is the challenge submission's `src/jwt.ts` (not in this
repository) under a 50-line driver that issues one token, then times
`jwt.verify(tok, 0, len, now + (k & 1023))` and `jwt.sign` over the signed
part in a loop with `monotonicNanos`; it was built with
`build/nish main.ts --profile speed -g --link v` and run as
`taskset -c 1 ./v 1000000`, with `NISH_SHA256=soft` set for the third row.
`bench/jwt-verify` times std's `JwtVerifier` the same way and is the
re-runnable one in this repository:

| path | ns per call |
| --- | ---: |
| `verify`, SHA-256 on SHA-NI | 691–752 |
| `sign`, the HMAC over the 103-byte signed part | 304–329 |
| `verify`, `NISH_SHA256=soft` (the scalar kernel) | 1,211–1,242 |

So the 2.9 µs was largely Valgrind's: its CPUID hides SHA-NI, so the
cachegrind run took the scalar kernel, and an instruction count is not a
time. Natively `verify` is ~0.7 µs, still above 0.5 µs on its own. About
400 ns of it is outside the HMAC (the base64url decode and the claims'
JSON tokenizer), which is the follow-up; the HMAC is already at its minimum
of three SHA-256 compressions, the key's pads absorbed once.

### Idle RSS per connection

`--shape rss`, peak RSS per idle connection at 10,000, median (min–max) of
5 runs: v0.34.1 1,026 bytes, v0.35.0 1,036 (1,034–1,038), main 1,036, cut
1,034 (1,034–1,035). The cuts allocate nothing.

### The public API

The cuts change no exported name or signature. As a check, the challenge
server (`bench/http1-e2e/run.sh`'s `S` arm, built with this tree's
`build/nish`) ran one short loadgen round on the full seed (500,000
articles): `USERS=2000 RAMP=10 MEASURE=30 SKIP=5`, 60,006 requests, 0
errors, 30,435 ns on-CPU per request (10,063 user).

## Measured: what an idle connection holds (2026-11-13)

`Http1Connection`'s constructor no longer builds an `HttpDate` the server
drops (it takes the server's), its spans wait for the first field line and
its input and head buffers start as one shared empty array, and the response
head a connection keeps to write again is sized to that head, rounded up to 64
bytes, rather than `H1_HEAD_KEEP`'s fixed 1 KiB. `Http1Config.idleInput` is
now on by default.

Peak RSS per idle connection, `node bench/http1-conn/run.mjs --shape rss
--rss 5 --base 7d921842`, 50,000 connections on the machine above, bytes,
median (min–max) of 5 runs; `old′` is a second copy of the base, the noise
floor (±1 byte):

| | old | old′ | new |
| --- | ---: | ---: | ---: |
| idleInput, 1 request | 1,170 (1,170–1,171) | 1,170 | 1,031 (1,031–1,031) |
| idleInput, 4 requests | 2,385 (2,384–2,385) | 2,384 | 1,215 (1,215–1,216) |
| idleInput off, 1 request | 3,044 (3,043–3,044) | 3,043 | 2,900 (2,900–2,900) |
| idleInput off, 4 requests | 4,258 (4,257–4,258) | 4,258 | 3,084 (3,084–3,085) |

On the default config an idle keep-alive connection therefore goes from
4,258 bytes (idleInput off on the base) to 1,215 (on, now the default), 3.5x
less. (Not reproduced against this base on 2026-11-25: see
"Measured: idle memory and the codec's cost per request" below.) In the arena, `tests/link/net_http1_server/startup.ts` reads 3,384
bytes for a connection that has served four GETs and parked on the base,
2,232 with the trims and idleInput off, and 904 with it on; that last figure
is `HTTP1_SERVER_IDLE_BYTES`'s measurement.

### Turning idleInput on by default

It costs two pool operations a request. `bench/http.mjs` against the
plaintext, json and post-json servers, keep-alive c=256, server on CPU 0 and
`wrk -t3` on CPUs 1–3, 7 rounds of 5 s, median req/s (min–max); `new2` is a
second copy of `new`, the noise floor:

| | old | new (off) | new2 (off) | idleInput on |
| --- | ---: | ---: | ---: | ---: |
| plaintext | 162,653 (149,534–213,197) | 176,685 (117,521–205,449) | 207,053 (139,091–234,636) | 171,743 (154,703–190,883) |
| json | 172,834 (157,495–220,407) | 171,621 (144,561–216,108) | 168,834 (141,726–225,154) | 172,632 (122,124–224,076) |
| post-json | 116,150 (80,470–128,495) | 114,729 (78,332–119,979) | 101,582 (87,407–124,326) | 111,768 (71,823–117,227) |

The four builds run interleaved, `bench/http.mjs` alternating their order
each round, so drift on the machine falls on all of them alike. Two copies
of one binary differ by up to 17% (plaintext) and 12% (post-json),
and every idleInput-on median sits between them or within 3% of the nearer,
so the throughput change is inside the noise band. User CPU per request
moved no more: 0.75 µs against 0.76 for plaintext, 0.80 against 0.85–0.94
for json, 3.80 against 3.71–3.80 for post-json.

## Measured: idle memory and the codec's cost per request, base against main (2026-11-25)

This section re-measures the per-connection memory and the socket-less codec.
It does **not** re-measure the keep-alive server throughput of the
2026-11-13 table (`bench/http.mjs`, wrk, req/s over sockets): `wrk` is not
installed on the machine that ran this, so that figure stands as recorded and
is neither confirmed nor contradicted here.

Timings: `node bench/http1-conn/run.mjs --shape hot,cold,idle --rss 5 --connections 10000 --rounds 15 --base 7d921842`
on main `7d0c7699` (`main.ts` and `run.mjs` as that commit has them; `7d921842`
has `netWrite2`, so the shim above does not touch this run). Intel(R) Xeon(R)
Processor @ 2.30GHz, 4 cores, pinned to core 1, builds at `--profile speed`.
`old′` is a second copy of the `old` binary run in the same interleaved
rounds: the noise band.

ns per request, median (min–max) over 15 rounds, each the fastest of 5
batches of 200,000, ratio of medians to `old`:

| shape | old | old′ | new |
| --- | ---: | ---: | ---: |
| hot | 228.9 (224.5–241.2) | 230.9 (225.3–240.5) 1.008 | 227.5 (224.3–238.5) 0.994 |
| cold | 238.8 (233.5–314.9) | 260.9 (234.6–320.2) 1.093 | 240.6 (233.8–317.8) 1.008 |
| idle | 317.7 (314.2–340.2) | 319.7 (314.2–340.1) 1.006 | 317.4 (314.4–335.6) 0.999 |

`new` is within the band of `old` on all three: 0.6% under on `hot`, 0.8%
over on `cold` and 0.1% under on `idle`, against `old′` at 0.8%, 9.3% and
0.6% over. `cold`'s `old′` is 9.3% off `old` because its median caught a slow
stretch (`old′`'s range reaches 320; `new`'s reaches 318 and `old`'s 315), so
read `cold` as no change, not as a measurement to the percent. The idle
median implies at most 3.1 million requests a second through
`Http1Connection` on one core, a maximum of the codec with no socket, not
what a server serves.

Memory: `node bench/http1-conn/run.mjs --shape rss --rss 5 --connections 50000 --base 7d921842`,
the same machine and tree. Peak RSS per idle connection in bytes: the
difference of the peak at 50,000 connections and the peak at 0, divided by
50,000, median (min–max) of 5 runs:

| | old | old′ | new |
| --- | ---: | ---: | ---: |
| idleInput, 1 request | 1,202 (1,201–1,202) | 1,202 (1,201–1,202) | 1,089 (1,089–1,090) |
| idleInput, 4 requests | 1,386 (1,386–1,386) | 1,386 (1,386–1,386) | 1,273 (1,273–1,274) |
| idleInput off, 1 request | 3,071 (3,071–3,072) | 3,071 (3,071–3,071) | 2,959 (2,958–2,959) |
| idleInput off, 4 requests | 3,255 (3,255–3,255) | 3,255 (3,255–3,255) | 3,143 (3,143–3,143) |

The same run at 10,000 connections (timings run above) gave 1,404 and 1,290
for the 4-request idleInput rows, within 20 bytes, so the connection count is
not the difference below. `new` is about 113 bytes under `old` in every row.

**This does not reproduce the 2026-11-13 table above, which names the same
`--base 7d921842`.** That table's base rows are 1,170 and 2,385
(idleInput on, 1 and 4 requests) and 3,044 and 4,258 (off); here they are
1,202, 1,386, 3,071 and 3,255, so the four-request rows are 1,000 bytes
apart, and its headline "4,258 to 1,215, 3.5x" does not hold against this
base. The base `e0a1661e3` (the parent of #1552's squash) and `96a38347` (at
2,000 connections, see the note below) give 1,386 and about 1,450 for the same
row: no base
tried gives the 11-13 figures. Its `new` column (1,215) is also 58 bytes
under today's 1,273; that is later main, not bisected. Which run is right is
not settled here; the 11-13 figures stay as recorded, unreproduced, and this
section's are the ones a reader can rerun with the commands above.

A base before `netWrite2` builds: `--base v0.34.1` and the default
`96a38347484f` each ran `--shape rss --rss 1 --connections 2000` to the end
(v0.34.1: 1,268 and 1,460 for the idleInput rows on `old`). These 2,000-connection
runs, and the 1,386 and about 1,450 above, are single runs that show a base
builds and reads near these figures; they are not comparable to the
50,000-connection tables and are not counted in the figures below.

Figures: 63 numbers in the tables (27 timing and 36 memory medians and
ranges) and 6 timing ratios, each checked against the recorded runs' printed
tables; the percentages above are recomputed from the medians.

## Measured: a parked flag in the hot block; a slot-indexed block not yet built (2026-11-27)

Issue #1225 left two ideas from #1211 unmeasured: the lent read buffer's
start and capacity inline in `Http1Connection`'s hot block, where on `main`
2.56 of an idle request's D1 read misses fall in `IdlePool.readable`, into
which `inputRoom` inlines; and a struct-of-arrays hot block on `Http1Server`
indexed by slot. Neither is adopted. The first was measured: it moves a
miss and saves none. The second was not built and not measured then,
because `Http1Server` already keeps a resting slot that way (below); it was
built and measured on 2026-12-11, in "Measured: a slot-indexed hot block on
`Http1Server`, no gain" below.

**The parked flag.** `parked-flag.patch` (apply it to `3a5bbbaf` with
`git apply bench/http1-conn/parked-flag.patch`) is the first idea as far as
`std/net/http1-server.ts` reaches: the start and end offsets are the parser's
own fields in `std/net/http1-codec.ts`, which the codec moves, so the
connection keeps the one fact it can keep in step, that `park` lent the input
buffer away and left the parser nothing unread. A private boolean beside the
other front flags says so; `inputRoom` answers `bufferLimit` from it without
loading the parser, and `unpark` takes a buffer on it without loading
`parser.buf`. It adds no bytes to an idle connection (1,105 B a connection
with and without it, below).

`node bench/http1-conn/run.mjs --connections 10000 --rounds 15 --base 3a5bbbaf`
with the patch applied to the working tree, Intel(R) Xeon(R) Processor @ 2.10GHz,
4 cores on a shared cloud VM (L1d 48 KiB and L2 2 MiB a core, L3 260 MiB),
pinned to core 1; ns per request, median (min–max) over 15 rounds, ratio of
medians to `old`:

| shape | old | old′ | new |
| --- | ---: | ---: | ---: |
| hot | 243.0 (228.9–321.8) | 289.3 (229.4–319.6) 1.191 | 236.4 (220.2–302.1) 0.973 |
| cold | 294.1 (273.6–360.9) | 284.1 (269.9–356.3) 0.966 | 317.2 (249.0–347.1) 1.079 |
| idle | 398.6 (330.9–485.7) | 386.0 (332.3–426.9) 0.968 | 398.5 (320.3–415.9) 1.000 |
| direct | 406.1 (317.6–423.7) | 360.5 (320.1–417.6) 0.888 | 345.5 (304.9–409.0) 0.851 |
| idle-dram | 662.9 (612.1–755.2) | 651.3 (618.3–778.5) 0.983 | 623.6 (567.8–728.1) 0.941 |
| direct-dram | 645.4 (588.4–702.3) | 640.8 (586.1–792.2) 0.993 | 596.6 (551.1–727.3) 0.924 |
| peak RSS per idle connection (idleInput, 1 request), bytes | 1105 (1105–1107) | 1106 (1105–1107) | 1105 (1105–1109) |

Each shape's band is its own `old′` ratio, the same binary as `old` timed
again: hot ±19.1%, cold ±3.4%, idle ±3.2%, direct ±11.2%, idle-dram ±1.7%
and direct-dram ±0.7%. `new` sits inside its band in `hot` (−2.7%) and
`idle` (0.0%, the shape that does what `Http1Server`'s readable path does),
and outside it in `cold` (+7.9%), `direct` (−14.9%; −4.2% against `old′`),
`idle-dram` (−5.9%) and `direct-dram` (−7.6%). One `old′` a shape on a
shared VM is a single sample of the noise, and those moves go both ways, so
the wall times do not settle the question: the cachegrind totals below carry
the verdict, and they show no miss saved in `idle`, `direct` or
`idle-dram`. `cold` was not run under cachegrind; the patch adds it one load
from a line `inputRoom` already reads, and this run does not separate its
+7.9% from noise.

`bash bench/http1-conn/misses.sh` on the same two builds (100,000 requests
less 0 over 10,000 connections; 20,000 in `idle-dram`) shows why. An idle
request misses D1 on reads 12.05 times on `main` and 10.67 with the flag, and
on writes 3.23 and 4.60 times, so 15.28 and 15.27 misses in all. The read
misses saved are in `IdlePool.readable` (2.56 to 1.62, `inputRoom` inlined)
and come back in `Http1Connection.feed` (read misses 0.75 to 1.19, write
misses 0 to 1.38): `unpark` still writes `parser.buf` and `parser.body`, so
the parser's line is loaded one call later, as a write miss instead of a read
miss. `direct` gives the same totals. In `idle-dram` LL read misses fall by
27,517 and LL write misses rise by 27,517, so the run's LL misses are
33,856,519 on both builds. The stages profile agrees: `recv` goes from 4.50
read misses and 0 write misses to 3.13 and 1.38, every other stage the same.

**A slot-indexed hot block, as of 2026-11-27** (superseded by "Measured: a
slot-indexed hot block on `Http1Server`, no gain" below, which built and
measured it). `Http1Server` on `main` already keeps a
resting slot as five slot-indexed arrays, `fds`, `at`, `rested`,
`restedMss` and `owner`, and hands its `Http1Connection` back to a LIFO stack
of spare connections at `flush`; `attach` lends the next readable slot the
stack's top, the connection the server touched last. The block the idea
names is that, and a request on `Http1Server` finds its connection's lines
where the last request left them. `IdlePool` in `main.ts` keeps one
connection per slot instead, as `Http1Server` did before the lending, so its
`idle` shapes measure a connection out of cache that `Http1Server` no longer
serves from; it stands for a carrier that holds a connection per slot, as
`Http1TlsServer` does. No struct-of-arrays copy of the connection's own
fields was tried: `Http1Connection`'s methods read those fields with no slot
to index by, and a copy on the server would have to be kept in step at every
state change for a request that, on `Http1Server`, already takes a warm
connection.

The bench code is `main`'s at `3a5bbbaf`; this section adds
`parked-flag.patch` and no change to `main.ts` or `run.mjs`.

## Measured: a slot-indexed hot block on `Http1Server`, no gain (2026-12-11)

This supersedes "A slot-indexed hot block, as of 2026-11-27" above.
Issue #2650 asked for the block to be built and timed against `main`. It was
built and gives no gain outside the noise band, so it is not adopted.
`soa-hot-block.patch` holds it (apply it to `f94cd24a` with
`git apply bench/http1-conn/soa-hot-block.patch`). It is not merged. The
patch's base blob is `31a842f6`, `std/net/http1-server.ts` at `f94cd24a`;
check that `git apply --check` passes before a run, because `run.mjs` builds
`new` from the working tree, and without the patch applied it times two
identical builds.

The patch was tested with the block in the tree: `node tests/run.js
net_http1_server` (1,581 passed, 0 failed) and `node tests/run.js budget`
(215 passed, 0 failed). The NL9007 ratchet (`node tests/run.js wasi` and
`performance`) was not run with it, because the patch changes no `src/`
file.

**The block.** The patch replaces `Http1Server`'s private slot-indexed arrays
`at`, `rested`, `restedMss`, `owner` and `armed` with one `i64[]`, four words
a slot: when the slot rested, its accept serial, its lent connection's index
packed with its descriptor, and its rested segment size packed with its armed
state. The public `fds` stays as it was, and so does the
public API, and `fd(slot)` and `busy()` still read `fds`. Per slot, the
arrays the block replaces hold 28 bytes (4 + 8 + 4 + 8 + 4) and the block
32, so with `fds` a slot's table grows from 32 to 36 bytes. The RSS row
below does not show that: it is `IdlePool`'s, which builds no
`Http1Server`, so it is the same 1,105 B on every build by construction.

**A new shape reaches it.** No earlier shape called `Http1Server`. The pools
in `main.ts` copy its shape without its sockets, so they cannot time a change
to it. The new `server` shape serves the shipped `Http1Server` over loopback
TCP. Each request is the client's `netWrite`, `readable`, `next` until the
request ends, `respond`, `write`, `end`, `flush`, `rearm` and the client's
`netRead`, round-robin over every accepted slot. Two descriptors a connection
are open, and this machine's `ulimit -n` is 20,000 and cannot be raised, so
`run.mjs` caps the shape at 9,950 connections, not the 10,000 the other
shapes use.

`node bench/http1-conn/run.mjs --connections 10000 --rounds 15 --base f94cd24a`
with the patch in the working tree and `build/nish` built from this branch's
`src/` (`npm run build`). Intel(R) Xeon(R) Processor @ 2.30GHz, 4 cores on a
shared cloud VM (L1d 48 KiB and L2 2 MiB a core, L3 504 MiB), Linux
6.18.44-fc-v1523, Node v22.23.5, pinned to core 1. ns per request, median
(min–max) over 15 rounds, ratio of medians to `old`:

| shape | old | old′ | new |
| --- | ---: | ---: | ---: |
| hot | 230.2 (221.6–240.2) | 231.5 (221.7–237.0) 1.006 | 233.0 (223.8–237.2) 1.012 |
| cold | 242.3 (234.6–308.6) | 247.7 (232.3–311.1) 1.022 | 243.6 (233.5–318.0) 1.005 |
| idle | 338.4 (321.1–345.5) | 331.1 (321.2–369.1) 0.979 | 321.0 (311.7–337.9) 0.949 |
| direct | 321.8 (312.7–343.4) | 321.5 (312.8–379.5) 0.999 | 316.2 (303.0–327.8) 0.983 |
| idle-dram | 549.9 (532.3–620.5) | 543.0 (529.7–652.2) 0.988 | 526.4 (504.9–607.1) 0.957 |
| direct-dram | 530.1 (509.9–591.5) | 525.2 (514.5–604.8) 0.991 | 529.5 (506.6–590.5) 0.999 |
| server | 4705.9 (4403.9–5518.2) | 4764.8 (4516.8–5952.1) 1.013 | 4769.0 (4266.9–5652.0) 1.013 |
| peak RSS per idle connection (idleInput, 1 request), bytes | 1105 (1104–1105) | 1105 (1105–1106) | 1105 (1105–1106) |

`old′` is the same binary as `old` timed again, so each shape's band is its
own `old′` ratio. `server` is the only shape that runs the changed code. Its
band of medians is ±1.3%, and `new` is +1.3% against `old` and +0.1% against
`old′`. Its rounds spread far wider than that: from 6.4% under to 17.3%
over the median on `old`, 5.2% under to 24.9% over on `old′` and 10.5% under
to 18.5% over on `new`, so the timing alone could not show a gain of a few
percent either way. The verdict rests on cachegrind (below), where
the block saves no D1 read miss: 0.56 a request on both builds. No gain. The other shapes build the same code on both sides, and cachegrind
gives them identical totals on both builds (below). Their ratios are noise:
`idle` reads 0.949 against `old′`'s 0.979, and `idle-dram` 0.957 against
0.988, on code that did not change.

`bash bench/http1-conn/misses.sh` on the same two builds: `server` runs
20,000 requests less 0 over 9,950 connections. A request reads data 1,610
times on `main` and 1,534 with the block, and writes 619 and 615 times. It
misses D1 on reads 0.56 times on both builds: 11,276 and 11,263 misses in
all. The misses move and are not saved. On `main`, 7,514 fall in `Http1Server.attach`, 1,253
in `lent`'s read of `at[slot]` and 1,253 in `Http1Server` code inlined into
the bench's `serve`: 10,020. With the block, 10,003 fall in `attach`'s read of
the slot's third word. A slot is 32 bytes, two to a line, so one request in
two takes that line cold on 9,950 slots served in turn. A request takes
about 4.7 µs and four system calls (strace: 20,200 `sendto` and 20,200
`recvfrom` over 10,100 requests). Most of its time is the kernel's: four
runs of `server 200000 9950 1`, connection setup included, took 0.99 to 1.09
s of system time and 0.10 to 0.17 s of user time each, on both builds. `idle`,
`direct` and `idle-dram` give identical totals on both builds (in `idle`,
156,096,409 data reads and 1,204,558 D1 read misses; in `idle-dram`,
33,768,885 LL misses, against the 33,856,519 of the parked-flag section's
run at `3a5bbbaf`), and so does the `stages` profile, because none of them
calls `Http1Server`.

`run.mjs --shape all` now includes `server`, capped by `ulimit -n` as
above; `misses.sh` caps it the same way, and printed "20000 requests over
9950 connections" for both builds. The patch's constructor caps a pool's
size at `H1_SLOT_CAP`, 536,870,910, without a message, so that a slot's four
words index within an `i32`; `main`'s has no cap. No descriptor limit here
comes near it.

The bench code is the commit that lands this section on `main` (the pull
request's squash commit, to be named here once it is merged): it adds the
`server` shape to `main.ts`, `run.mjs` and `misses.sh`, and
`soa-hot-block.patch`.
