# The HTTP/3 pacer's cost at 96 connections

Issue #700, after #694. The microsecond pacer (#694) fixed one connection's
1 ms stall; its acceptance run then measured −3.8% req/s and +3.4% CPU a
request at 100 B and c96m10, against a ±0.8% band, which the fix stage's own
run did not show. This record re-measures every scenario, profiles the
per-flight pacer work and records the decision.

## The machine

Every run below is from one cloud container: 4 cores, Linux
6.18.44-fc-v1523, `node --version` v22.23.5. The server is pinned to CPU 0
and h2load to CPUs 1-3, as `bench/h3-latency.mjs` does. Each side is built
from its own checkout by that checkout's compiler, and every round runs every
target in a rotated order.

A checkout as old as 5f983c9 does not build with this checkout's seed (0.63.0
refuses its `src/`), so its worktree was given the release seed of its day
(`bash scripts/fetch-seed.sh 0.18.0` inside the worktree), and its
`build/nish` was built by that seed before the harness ran. The harness
rebuilds a worktree's compiler only when `src/` is newer than it, so it took
that build as it stands.

## Main against 5f983c9

`node bench/h3-latency.mjs --runs 9 --baseline 5f983c9 --size 100` and
`--size 4096`, with main at eab20eb and the bench code of 7892e92. Each cell
is median / minimum of nine runs. The noise row compares `nish` with
`nish-copy`, the same bytes under another name: it is the band a difference
must leave before it means anything.

100 B:

| scenario | target | p50 | p99 | req/s | CPU/req |
| --- | --- | --- | --- | --- | --- |
| single | nish | 49 µs / 46 µs | 83 µs / 72 µs | 18.8k / 17.6k | 24.61 µs / 23.17 µs |
| single | nish-copy | 50 µs / 47 µs | 95 µs / 73 µs | 17.8k / 16.5k | 25.14 µs / 23.19 µs |
| single | base 5f983c9 | 51 µs / 49 µs | 93 µs / 76 µs | 16.8k / 13.1k | 26.51 µs / 24.36 µs |
| single | noise | ±2.0% | ±12.6% | ±5.5% | ±2.1% |
| c96 | nish | 861 µs / 476 µs | 3.03 ms / 2.25 ms | 57.7k / 49.8k | 17.03 µs / 13.45 µs |
| c96 | nish-copy | 934 µs / 694 µs | 2.66 ms / 2.37 ms | 52.9k / 47.6k | 18.64 µs / 14.07 µs |
| c96 | base 5f983c9 | 1.47 ms / 1.36 ms | 2.91 ms / 2.49 ms | 42.2k / 36.0k | 22.39 µs / 21.17 µs |
| c96 | noise | ±7.8% | ±13.8% | ±9.1% | ±8.7% |
| c96m10 | nish | 3.69 ms / 3.06 ms | 7.68 ms / 6.54 ms | 162.2k / 152.8k | 6.04 µs / 5.46 µs |
| c96m10 | nish-copy | 3.20 ms / 2.52 ms | 7.96 ms / 5.68 ms | 192.8k / 161.7k | 5.08 µs / 4.86 µs |
| c96m10 | base 5f983c9 | 4.92 ms / 4.33 ms | 7.56 ms / 5.46 ms | 129.7k / 107.9k | 7.57 µs / 6.67 µs |
| c96m10 | noise | ±15.4% | ±3.5% | ±15.9% | ±18.9% |

4096 B:

| scenario | target | p50 | p99 | req/s | CPU/req |
| --- | --- | --- | --- | --- | --- |
| single | nish | 58 µs / 55 µs | 90 µs / 85 µs | 16.2k / 15.7k | 31.06 µs / 28.76 µs |
| single | nish-copy | 59 µs / 54 µs | 97 µs / 80 µs | 15.8k / 14.1k | 31.60 µs / 28.28 µs |
| single | base 5f983c9 | 131 µs / 118 µs | 1.38 ms / 1.33 ms | 2.2k / 2.1k | 89.72 µs / 78.60 µs |
| single | noise | ±1.7% | ±7.2% | ±2.9% | ±1.7% |
| c96 | nish | 1.48 ms / 1.31 ms | 3.88 ms / 3.18 ms | 39.1k / 34.9k | 25.20 µs / 22.11 µs |
| c96 | nish-copy | 1.49 ms / 1.31 ms | 3.94 ms / 3.04 ms | 38.8k / 35.1k | 25.45 µs / 21.67 µs |
| c96 | base 5f983c9 | 3.83 ms / 3.36 ms | 10.83 ms / 5.48 ms | 16.4k / 15.0k | 60.27 µs / 56.47 µs |
| c96 | noise | ±0.3% | ±1.3% | ±0.8% | ±0.9% |
| c96m10 | nish | 4.13 ms / 3.33 ms | 62.43 ms / 52.29 ms | 57.1k / 52.8k | 17.16 µs / 14.76 µs |
| c96m10 | nish-copy | 4.25 ms / 3.44 ms | 56.85 ms / 44.03 ms | 62.2k / 52.1k | 15.96 µs / 14.27 µs |
| c96m10 | base 5f983c9 | 10.78 ms / 9.99 ms | 160.11 ms / 144.61 ms | 19.0k / 17.8k | 52.24 µs / 48.52 µs |
| c96m10 | noise | ±2.8% | ±9.8% | ±8.3% | ±7.5% |

The 4096 B c96m10 rows each had about 200 requests with no status in a run
(median 194 for `nish`, 201 for `nish-copy`, 193 for the base), in every
target alike, so they are not this change's.

Main is ahead of 5f983c9 in every scenario and both sizes, by far more than
any band. That comparison does not isolate the pacer: 5f983c9 is #676, and
between it and main thirteen QUIC and HTTP/3 files moved by about 11,000
lines. And at 100 B the c96m10 band in this container is ±15.9% on req/s,
twenty times the ±0.8% the acceptance run had, so a 4% difference there is
inside it either way.

## The pacer merge against its parent

To isolate the pacer, the harness ran from #694's own squash commit,
bf1442d, against that commit's parent, 157e021, so the two sides differ
only by the pacer. Both compilers were built by the 0.18.0 seed. Same
machine, nine rounds:

```
git worktree add build/h3-pacer-after bf1442d
cd build/h3-pacer-after
NISH_BOOTSTRAP=<0.18.0 seed> node bench/h3-latency.mjs --runs 9 --baseline 157e021 --size 100 --no-nginx
```

100 B, bench code of bf1442d, median / min per cell:

| scenario | target | p50 | p99 | req/s | CPU/req |
| --- | --- | --- | --- | --- | --- |
| single | nish (pacer) | 52 µs / 48 µs | 95 µs / 72 µs | 17.2k / 3.7k | 26.95 µs / 24.35 µs |
| single | nish-copy | 51 µs / 50 µs | 82 µs / 79 µs | 18.3k / 14.0k | 26.16 µs / 25.62 µs |
| single | base 157e021 | 51 µs / 47 µs | 81 µs / 73 µs | 18.7k / 16.4k | 25.92 µs / 24.20 µs |
| single | noise | ±2.0% | ±15.9% | ±6.0% | ±3.0% |
| c96 | nish (pacer) | 1.50 ms / 1.38 ms | 3.37 ms / 2.50 ms | 40.1k / 37.1k | 23.68 µs / 21.45 µs |
| c96 | nish-copy | 1.59 ms / 1.38 ms | 3.26 ms / 2.33 ms | 38.0k / 35.5k | 25.99 µs / 21.85 µs |
| c96 | base 157e021 | 1.47 ms / 1.41 ms | 3.27 ms / 2.67 ms | 38.5k / 36.9k | 24.56 µs / 22.71 µs |
| c96 | noise | ±5.4% | ±3.3% | ±5.4% | ±8.9% |
| c96m10 | nish (pacer) | 5.28 ms / 4.57 ms | 8.26 ms / 6.04 ms | 119.6k / 101.7k | 8.23 µs / 7.10 µs |
| c96m10 | nish-copy | 5.56 ms / 4.66 ms | 8.55 ms / 6.94 ms | 114.1k / 101.4k | 8.65 µs / 7.24 µs |
| c96m10 | base 157e021 | 5.44 ms / 4.63 ms | 8.38 ms / 6.04 ms | 115.2k / 103.7k | 8.52 µs / 7.15 µs |
| c96m10 | noise | ±5.1% | ±3.4% | ±4.9% | ±4.9% |

No request went without a status in any cell.

At 96 connections every difference lies inside its band. Throughput and
CPU per request lean the pacer's way: +4.2% req/s and −3.6% CPU/req at c96,
+3.8% req/s and −3.4% CPU/req at c96m10. Latency leans slightly the other
way at c96 (p50 +2.0%, p99 +3.1%). The acceptance run's −3.8% at c96m10
does not reproduce here.

The single-connection row is the one outside its band: −8.0% req/s against
±6.0%, and +4.0% CPU/req against ±3.0%. Its latency moves by
microseconds: the p50 is 52 µs against 51 µs, and the p99 is 95 µs against
81 µs, just past its ±15.9% band. A request held for a pacer tick would wait
a whole millisecond, so none was. The profile below puts the pacer's
instructions at 0.9% of the server's, too little to account for 4% of CPU.
One round of the pacer side ran at 3.7k req/s, which shows the row is
noisy.

## The profile

The profile used callgrind on main's (eab20eb) interop server, built with `-g`. Only
`nish.QuicRecovery.pacerDelay` survives inlining as a symbol, so the
pacer's cost is counted two ways:

- the inclusive cost of `pacerDelay`, with everything it calls;
- the self cost on the source lines of `fineNow`, `pacerWindow`,
  `pacerRefill`, `pacerDelay`, `pacerQuantum` and `onPaced` in
  `std/net/quic-recovery.ts`, and of `quicListenerLater` through
  `quicListenerFlightTime` in `std/net/quic-listener.ts`, wherever they are
  inlined.

```
build/nish --allow-panics -g tests/link/net_interop_server/main.ts -o build/interop-g/ --link build/interop-server-g
taskset -c 0 valgrind --tool=callgrind --dump-line=yes build/interop-server-g serve ...
callgrind_control -z <pid>   # after one warm-up request
taskset -c 1-3 h2load --alpn-list=h3 -t <threads> -c <conns> -m <streams> -n <requests> https://127.0.0.1:<port>/index.html
callgrind_control -d <pid>
```

100 B, every request answered 2xx:

| scenario | requests | Ir/request | pacer lines, Ir/request | `pacerDelay` inclusive, Ir/request | share of Ir |
| --- | --- | --- | --- | --- | --- |
| single (`-t 1 -c 1 -m 1`) | 5,000 | 74,684 | 325 | 662 | 0.43% / 0.89% |
| c96 (`-c 96 -m 1`) | 20,000 | 112,676 | 473 | 1,002 | 0.42% / 0.89% |
| c96m10 (`-c 96 -m 10`) | 40,000 | 60,794 | 79 | 161 | 0.13% / 0.26% |

Under valgrind the server runs about fifty times slower, so each
millisecond holds fewer packets than in the timed runs. The pacer's work
is per flight, not per request, so this overstates its share where flights
are small. Even read that way, the pacer is under 0.9% of the server's
instructions in each scenario. Every CPU/req band in the isolated run is
±3.0% or wider.

## Decision

Accept the pacer's cost. No `std/` change.

The profile names no cost that is outside the band. The isolated run puts
both 96-connection scenarios inside their bands, and their throughput and
CPU lean the pacer's way. Pacing could be skipped when the budget is above
the quantum, or the quantum could be reworked, but either change would save
at most the 0.26% to 0.89% the profile counts. That is below what this machine can measure.
Criterion 2 at 100 B was dropped on #700.
