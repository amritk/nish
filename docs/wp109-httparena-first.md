# WP109: HttpArena, measured again

Status: Measured 2026-12-25, one local build. The stages are under
[#3764](https://github.com/amritk/nish/issues/3764). The first run is in
[docs/BENCHMARKS.md](BENCHMARKS.md#httparena-entry-where-nish-places-against-four-board-entries-on-one-small-machine-wp71-s4),
and the entry is [WP71](wp71-httparena.md).

**Nish is now first, or tied for first, on 15 of the 21 profiles.** It is second
on five, always behind `proa`, the one tuned entry in the comparison. The last,
`unary-grpc`, cannot be ranked: its band stayed too wide in two measurements. No
profile that was first or tied for first in the first run has a worse place now.

These rows are a build of commit `7b65ee0f`, **not a release**. The
[last section](#6-measure-a-profile-again) has the commands that repeat them.

## 1. What was measured

- **The machine.** One container: Intel(R) Xeon(R) Processor @ 2.60GHz, 4 CPUs,
  16 GiB. HttpArena's own machine has 64 CPUs. **Nothing here was measured on
  it**, and these places are not the board's.
- **The build.** One Nish build for every profile, from
  `7b65ee0f466996622edcee50ca5436968a4b30ff`, and the entry as of
  `8fc9d0e12148`. HttpArena is at `3433ebf3eb09`, the commit of the first run.
- **The rounds.** Five for each side, interleaved, each round starting one side
  later. No sample failed.
- **The band.** Nish runs twice in every round. The band is the largest gap
  between the two in one round. A competitor is ahead only when it leads by more
  than that. A band over 25% was measured a second time, and both are given.
- **The competitors.** `rama`, `libuvcpp`, `genhttp-ioxide` and `proa`, as in the
  first run. `genhttp-ioxide` has no gRPC, so those two profiles compare four
  sides.
- **`genhttp-ioxide` is no longer exactly its pinned commit.** YamlDotNet 18.1.0,
  which it pins, is 18.1.2 here. An advisory published since the first run
  (GHSA-r5w3-c3gf-w53h) stops the pinned version from building.

The container restarted once, part-way. It came back on the same CPU model and
with the same images. The harness recorded it as another machine, so that no
profile mixes the two: each one's rounds are all from one side of the restart.

- Before it (`70838b44`): `baseline`, `limited-conn`, `json-comp` (first
  measurement), `latency-1m`, `echo-ws-pipeline`, `json-tls`, `baseline-h2c` and
  `baseline-h3`.
- After it (`b3dfc0da`): the other 13, and all four second measurements.

`connections-1m` was also stopped during round 2 by a time limit on the session
that ran it, and carried on in the same boot. The samples show it as 5 minutes
between two starts, where about 3 is usual.

## 2. Before and after

Each ratio is Nish's median over the best side's, so 1.00 means Nish has the
best median. The two runs were on different machines (the first on a 2.30GHz
Xeon). Compare places and ratios, not rates. A better ratio in this table does
not by itself show that Nish got faster: the measurements that show it, with
both builds on one machine, are in the pull request of each stage.

Six of the first run's bands were over 25%: `baseline`, `async`, `baseline-h2c`,
`json-h2c`, `static-h3` and `unary-grpc`. Their places before say little, because
a wide band ties Nish with sides that are far ahead of it.

"2nd" marks a profile shown by its second measurement.

| Profile | Before: ratio | Band | Place | Now: ratio | Band | Place |
| --- | ---: | ---: | --- | ---: | ---: | --- |
| `baseline` | 0.94 | 27.9% | 1 of 5, tied with libuvcpp, genhttp-ioxide, proa | 1.00 | 15.8% | 1 of 5 |
| `limited-conn` | 0.88 | 20.2% | 1 of 5, tied with libuvcpp, genhttp-ioxide, proa | 1.00 | 21.7% | 1 of 5, tied with proa |
| `json-comp` (2nd) | 0.63 | 22.3% | 2 of 5 | 0.74 | 18.2% | 2 of 5 |
| `latency-1m` | 0.97 | 12.6% | 1 of 5, tied with genhttp-ioxide, proa | 1.00 | 6.5% | 1 of 5, tied with proa |
| `latency-10k` | 0.93 | 25.0% | 1 of 5, tied with rama, libuvcpp, genhttp-ioxide, proa | 1.00 | 6.4% | 1 of 5 |
| `async-db` | 1.00 | 7.2% | 1 of 5 | 1.00 | 12.2% | 1 of 5 |
| `echo-ws` | 0.92 | 13.1% | 1 of 5, tied with rama, libuvcpp, genhttp-ioxide, proa | 0.91 | 24.6% | 1 of 5, tied with genhttp-ioxide, proa |
| `echo-ws-pipeline` | 0.09 | 8.5% | 5 of 5 | 0.83 | 20.2% | 1 of 5, tied with proa |
| `echo-ws-limited` (2nd) | 0.80 | 23.3% | 2 of 5, tied with rama, libuvcpp, genhttp-ioxide | 0.98 | 4.5% | 1 of 5, tied with proa |
| `async` | 0.93 | 37.3% | 1 of 5, tied with libuvcpp, genhttp-ioxide, proa | 1.00 | 20.6% | 1 of 5, tied with proa |
| `connections-1m` | 0.69 | 10.5% | 5 of 5 | 1.00 | 6.1% | 1 of 5 |
| `json-tls` | 0.70 | 13.0% | 3 of 5 | 0.96 | 20.8% | 1 of 5, tied with rama, proa |
| `8gbit` | 0.71 | 23.0% | 3 of 5, tied with rama, genhttp-ioxide | 0.86 | 10.2% | 2 of 5, tied with rama, libuvcpp |
| `baseline-h2` | 0.27 | 6.0% | 5 of 5 | 1.00 | 15.2% | 1 of 5, tied with proa |
| `static-h2` | 0.70 | 18.6% | 2 of 5, tied with libuvcpp | 0.92 | 6.3% | 2 of 5 |
| `baseline-h2c` | 0.34 | 153.2% | 5 of 5 | 1.00 | 6.3% | 1 of 5 |
| `json-h2c` | 0.47 | 122.0% | 1 of 5, tied with rama, libuvcpp, genhttp-ioxide, proa | 1.00 | 4.5% | 1 of 5 |
| `baseline-h3` | 0.72 | 20.0% | 2 of 5, tied with libuvcpp | 0.86 | 14.0% | 2 of 5 |
| `static-h3` | 0.65 | 28.1% | 2 of 5, tied with libuvcpp, genhttp-ioxide | 0.81 | 17.0% | 2 of 5 |
| `unary-grpc` (2nd) | 0.42 | 157.7% | 1 of 4, tied with rama, libuvcpp, proa | 1.00 | 42.3% | cannot be ranked |
| `unary-grpc-tls` (2nd) | 0.34 | 8.9% | 4 of 4 | 1.00 | 13.6% | 1 of 4, tied with proa |

The best side is `proa` wherever the ratio is under 1.00, except in the first
run's `baseline-h2c` and `json-h2c`, where it was `rama`.

The four profiles measured twice:

| Profile | 1st: ratio | Band | 2nd: ratio | Band | Answer |
| --- | ---: | ---: | ---: | ---: | --- |
| `json-comp` | 0.66 | 39.3% | 0.74 | 18.2% | second |
| `echo-ws-limited` | 0.79 | 44.6% | 0.98 | 4.5% | tied for first |
| `unary-grpc` | 1.00 | 26.5% | 1.00 | 42.3% | cannot be ranked |
| `unary-grpc-tls` | 1.00 | 29.6% | 1.00 | 13.6% | tied for first |

## 3. The medians

Medians of five rounds, with the lowest and highest. The unit is requests/s,
except: `json-comp` is requests/s × (smallest body / own body)², `latency-1m`,
`latency-10k` and `8gbit` are a latency score of 100, and `connections-1m` is a
held-connection score of 100.

| Profile | Nish | Best competitor | Band |
| --- | ---: | --- | ---: |
| `baseline` | 346,261 (329,170 to 365,356) | `proa` 292,271 (229,331 to 299,267) | 15.8% |
| `limited-conn` | 221,365 (166,769 to 240,700) | `proa` 189,826 (171,360 to 196,164) | 21.7% |
| `json-comp`, 1st | 31,991 (28,883 to 37,129) | `proa` 48,642 (46,479 to 54,360) | 39.3% |
| `json-comp`, 2nd | 48,598 (42,697 to 50,490) | `proa` 65,988 (54,911 to 69,441) | 18.2% |
| `latency-1m` | 100.0 (95.4 to 100.0) | `proa` 95.2 (90.3 to 99.0) | 6.5% |
| `latency-10k` | 99.1 (94.0 to 100.0) | `proa` 90.3 (83.3 to 97.4) | 6.4% |
| `async-db` | 28,782 (26,119 to 29,282) | `genhttp-ioxide` 20,647 (17,569 to 21,623) | 12.2% |
| `echo-ws` | 326,603 (275,372 to 416,839) | `proa` 359,803 (265,692 to 437,747) | 24.6% |
| `echo-ws-pipeline` | 4,446,169 (3,992,780 to 5,377,609) | `proa` 5,325,456 (5,127,188 to 5,866,574) | 20.2% |
| `echo-ws-limited`, 1st | 171,199 (128,996 to 268,073) | `proa` 216,533 (126,572 to 237,057) | 44.6% |
| `echo-ws-limited`, 2nd | 287,262 (285,854 to 305,281) | `proa` 292,267 (275,652 to 304,114) | 4.5% |
| `async` | 204,175 (176,435 to 215,145) | `proa` 186,148 (165,887 to 206,895) | 20.6% |
| `connections-1m` | 98.3 (94.1 to 99.8) | `proa` 87.4 (82.6 to 92.3) | 6.1% |
| `json-tls` | 93,859 (81,358 to 98,386) | `proa` 98,217 (93,512 to 105,207) | 20.8% |
| `8gbit` | 80.8 (75.6 to 83.1) | `proa` 93.5 (90.3 to 94.8) | 10.2% |
| `baseline-h2` | 675,649 (486,035 to 737,790) | `proa` 599,368 (465,750 to 641,106) | 15.2% |
| `static-h2` | 101,211 (97,820 to 103,129) | `proa` 110,013 (94,835 to 117,240) | 6.3% |
| `baseline-h2c` | 981,739 (876,437 to 1,008,145) | `proa` 772,786 (755,226 to 784,277) | 6.3% |
| `json-h2c` | 334,433 (316,836 to 341,649) | `proa` 263,173 (254,507 to 271,392) | 4.5% |
| `baseline-h3` | 227,345 (208,092 to 237,544) | `proa` 265,771 (250,288 to 274,322) | 14.0% |
| `static-h3` | 37,608 (31,833 to 38,516) | `proa` 46,248 (41,588 to 48,491) | 17.0% |
| `unary-grpc`, 1st | 510,196 (434,525 to 556,007) | `proa` 445,434 (440,807 to 469,267) | 26.5% |
| `unary-grpc`, 2nd | 464,251 (412,677 to 602,930) | `proa` 451,818 (362,885 to 494,457) | 42.3% |
| `unary-grpc-tls`, 1st | 466,299 (347,001 to 475,956) | `proa` 377,179 (317,514 to 424,299) | 29.6% |
| `unary-grpc-tls`, 2nd | 495,098 (477,047 to 509,744) | `proa` 455,992 (399,921 to 469,802) | 13.6% |

`report.mjs` prints the score of every side. It adds CPU and latency only for
the profiles whose score uses them: `latency-1m`, `latency-10k`, `8gbit` and
`connections-1m`. For the others, and for the server's memory on any profile,
read the samples under
[`results/local/`](../bench/httparena/placement/results/local/).

## 4. The profiles that are not first

Each has an issue with the measurements, the options and their cost. The owner
decides which to take. The experiments behind the causes ran apart from the
table, on the same machine, with 5 interleaved rounds and an A-vs-A side.

| Profile | Ratio | Cause | Decision |
| --- | ---: | --- | --- |
| `json-comp` | 0.74 | **Measured.** Nish has the higher request rate, but its bodies are 1,881 bytes against 1,444, and the score squares that. The small encoder scores 1.21x and reaches 0.91 of `proa`. The entry's pinned release does not have it. | [#4094](https://github.com/amritk/nish/issues/4094) |
| `baseline-h3` | 0.86 | **Measured.** A QUIC packet carries at most 4 STREAM frames, so packets of small responses leave short. With 32, the rate is 1.13x and level with `proa`. | [#4095](https://github.com/amritk/nish/issues/4095) |
| `8gbit` | 0.86 | **Measured for CPU, half of the score.** Two loops walk a decrypted TLS record a byte at a time: 18.8 µs a request, the whole gap in user time. What that does to the score, and why `libuvcpp` has the better p99 and mean, was not measured. | [#4096](https://github.com/amritk/nish/issues/4096) |
| `static-h2` | 0.92 | **Partly measured.** The check that a file is inside the root is about a third of the gap, and stays by the owner's decision. AES-GCM takes about 5.5 µs a request against 1.6, by one profile sample a side. | [#4097](https://github.com/amritk/nish/issues/4097) |
| `static-h3` | 0.81 | **About half unknown.** Nish spends 11.3 µs more CPU a request. AES-GCM is about 4.9 of it, by one sample a side. The STREAM frame limit and the root check are ruled out. | [#4098](https://github.com/amritk/nish/issues/4098) |

**`unary-grpc` cannot be ranked.** Nish has the best median in both
measurements, but its own two runs differ by up to 42.3% in one round. The cause
was not measured. [#3716](https://github.com/amritk/nish/issues/3716) tracks it.
It suspects CPU steering, which cannot be the cause here, because the entry no
longer pins its workers.

## 5. What earlier stages left open

- **`latency-1m` is settled.** Earlier its p99 latency was 18% and 31% behind
  `proa`'s, with overlapping ranges. Here it is ranked by latency score, and Nish
  has 100.0 against 95.2, with a band of 6.5%: tied for first.
- **`baseline` is first alone, but no gain is shown.** It was 0.94 with a band of
  27.9%, and is 1.00 with 15.8%. The runs were on different machines, and the
  stages that compared builds on one machine found the profile flat.
- **`async` memory is still open.** Nish holds a median of 288 MiB and `proa`
  106. It grows with connections: one run at each of 512, 1,024, 2,048 and 4,096
  gave Nish 54, 80, 138 and 244 MiB, and `proa` 24, 35, 55 and 95 MiB. From the
  first run to the last, that is about 54 KiB for each added connection against
  about 20. It is in the process heap. Which buffer holds it was not found.

Memory fell from the first run on every profile but `static-h2`, whose rounds
hold 1.3 to 1.4 GiB where they held 1.3 to 1.5. Four of the others, in MiB. Each
figure is the median of five rounds, and Nish's is the side named `nish` in the
samples, not its second run `nish-again`:

| Profile | Nish before | Nish now | `proa` now |
| --- | ---: | ---: | ---: |
| `baseline` | 800 | 75 | 28 |
| `async` | 1,007 | 288 | 106 |
| `connections-1m` | 786 | 57 | 76 |
| `latency-10k` | 763 | 32 | 20 |

It fell least on HTTP/2. `baseline-h2`, `baseline-h2c`, `static-h2` and the gRPC
profiles still hold 1.1 to 1.4 GiB over their rounds, against 124 to 217 MiB for
`proa`.

## 6. Measure a profile again

The commands are in the
[harness README](../bench/httparena/README.md#measure-a-local-build). To print
the tables of this run from the committed samples:

```sh
R=bench/httparena/placement/results/local/7b65ee0f466996622edcee50ca5436968a4b30ff
node bench/httparena/placement/report.mjs --results $R --group plain
node bench/httparena/placement/report.mjs --results $R --group tls
node bench/httparena/placement/report.mjs --results $R/again --group plain
node bench/httparena/placement/report.mjs --results $R/again --group tls
```
