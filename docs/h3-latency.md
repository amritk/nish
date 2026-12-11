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

*In progress: the pacer merge against its parent, and the profile.*
