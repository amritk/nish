# sqlite-wal

What SQLite's WAL write path costs a commit, measured without patching it:
the frame checksum `walChecksumBytes` against a vectorised prototype of our
own, a commit of 50 single-row inserts against a scratch build with that
prototype spliced in, and how much checkpoint sorting (`walMerge`) a commit
pays for. `runtime/sqlite/` is only read. Every changed copy of `sqlite3.c`
is written by `run.mjs` under `build/bench/sqlite-wal/` and never committed.

| file | what it is |
| --- | --- |
| `proto.h` | the prototype: an AVX2 `walChecksumBytes` with the same signature, both byte orders |
| `cksum.c` | `#include "sqlite3.c"`, so upstream's `static walChecksumBytes` is the one SQLite ships, beside `proto.h`; checks them equal and times either |
| `commit.c` | `#include "sqlite3.c"`: a WAL database with `synchronous=NORMAL`, timed or hashed over commits of 50 single-row inserts; `-DWAL_COUNT` adds the counting report |
| `run.mjs` | builds the five programs, validates, counts and times |

## Running it

```
node bench/sqlite-wal/run.mjs --validate                # no timing
node bench/sqlite-wal/run.mjs --pairs 7                 # databases under build/
node bench/sqlite-wal/run.mjs --pairs 7 --dir /dev/shm  # databases on a tmpfs
```

Every build is clang with `scripts/build.sh`'s SQLite `-D` options, read from
that file with `SQLITE_THREADSAFE=0` (its single-thread value), and its speed
profile's flags less `-flto`, plus `-march=x86-64-v3`. The run prints the
command line it used. The builds are:

- `upstream`: `commit.c` against the vendored `sqlite3.c`;
- `copy`: the same binary again, the A-vs-A column;
- `proto`: `commit.c` against a copy of `sqlite3.c` whose
  `walChecksumBytes` is `proto.h`'s (upstream's is renamed and left unused);
- `count`: `commit.c -DWAL_COUNT` against a copy with a counter at the top of
  `walEncodeFrame`, `walCheckpoint`, `walIteratorInit`, `walMergesort` and
  `walMerge`;
- `cksum`: `cksum.c`, which holds both checksums.

`--validate` builds them and times nothing. `cksum validate 1` checks the
prototype against upstream on 200,002 cases, about half in each byte order:
every length from 8 to 4096, the real call shapes (the 24-byte WAL header,
the 32-byte checkpoint header, the 8-byte frame header, pages of 512 to
65,536 bytes) and random lengths up to 65,536 with random `aIn` and
offsets. Then `upstream`, `proto` and `count` each make 3000 commits on a
fixed PRNG seed, and the run fails unless all three write the same WAL and
database bytes. Built with one weight of `proto.h` broken (`walpW2`'s `c`
made `c + 1`), `--validate` stops at `cksum validate 1` with exit 2.

A timed run makes 12 rounds for `--pairs 7` (`bench/json-compare/rounds.mjs`'s
balanced order, every column once a round). A checksum run is calibrated to
about 200 ms. A commit run makes 200 warm-up commits, then times 3000 commits.
A column's figure is its median over the rounds, and its spread is max less
min over the median. Its change is the median of its per-round ratios to
`upstream`. The A-vs-A band is the range of `copy`'s ratios, and a change
inside it reads as no change.

## The figures

Produced by the bench code this PR adds (`bench/sqlite-wal/` at its squash
commit on `main`) on `Intel(R) Xeon(R) Processor @ 2.10GHz` (4 vCPUs, a cloud
container), `-march=x86-64-v3`, `--pairs 7`: 12 rounds. Two runs: the
databases under `build/` on the container's disk, and on `/dev/shm`. The
checksum columns do not touch the database, so the two runs time the same
thing there.

### The checksum, ns per call

| input | run | `upstream` | `proto` | change | spread (up / proto) | A-vs-A band |
| --- | --- | --- | --- | --- | --- | --- |
| 4096 B page | disk | 402.04 | 140.67 | −65.4% | 5.2% / 14.8% | −4.2% .. +4.9% |
| 4096 B page | tmpfs | 422.46 | 144.88 | −66.3% | 13.6% / 19.1% | −10.1% .. +6.5% |
| 8 B frame header | disk | 2.42 | 3.91 | +61.8% | 7.3% / 16.2% | −2.1% .. +4.2% |
| 8 B frame header | tmpfs | 2.43 | 3.94 | +62.0% | 5.4% / 12.4% | −4.4% .. +3.1% |

All four changes fall outside their bands. On a page, the prototype takes
about a third of upstream's time. On the 8-byte header, which is one word
pair and no vector work, it takes 1.5 ns more. The cause is not measured
here: a guess is the AVX function's entry and exit (`vzeroupper`) on a path
that uses no vectors. A frame is one call of each (`walEncodeFrame`,
`sqlite3.c:67889` and `:67890`), so a frame's checksum goes from 404.46 to
144.58 ns on disk and from 424.89 to 148.82 ns on tmpfs, a ratio of 0.357
and 0.350.

Both inputs are timed hot: one buffer, checksummed again and again. A frame
the pager has just written is likely still in cache on the target too, but
that is not measured here.

### A commit of 50 single-row inserts, ns per commit

| run | `upstream` | `proto` | change | spread (up / proto) | `copy` | A-vs-A band |
| --- | --- | --- | --- | --- | --- | --- |
| disk | 54,666.42 | 54,516.73 | +0.1% → no change | 23.8% / 32.7% | +0.3% | −24.4% .. +35.3% |
| tmpfs | 29,929.39 | 29,044.59 | −3.1% → no change | 19.9% / 11.8% | −0.2% | −12.5% .. +3.5% |

The change is the median of the per-round ratios, so on disk it is +0.1%
although the medians differ by −0.3%. Neither change clears its band.
The counts below give 2.54 frames a commit, so the per-frame saving
(259.88 ns on disk, 276.07 ns on tmpfs) predicts 661 ns a commit (1.2% of
the disk figure) and 702 ns (2.3% of the tmpfs figure). Both predictions
lie inside the bands they would have to clear. So this bench cannot show
the prototype's effect on a whole commit. The checksum is 1.9% (disk) and
3.6% (tmpfs) of a commit's time here; B-tree inserts and the pager's copies
take the rest.

### Checkpoint work, 3000 commits at the default `wal_autocheckpoint`

The `count` build runs first in a timed run, on the same fixed PRNG seed, and both runs printed these same figures:

| counter | count | per commit | per checkpoint |
| --- | --- | --- | --- |
| frames written (`walEncodeFrame`) | 7631 | 2.54 (max 8) | 1090 |
| checkpoints (`walCheckpoint`) | 7 | 1 in 429 | |
| commits that ran a checkpoint | 7 | | |
| `walIteratorInit` | 7 | | 1 |
| `walMergesort` calls / elements | 5 / 5008 | | 1002 elements a sort |
| `walMerge` calls / elements | 5003 / 24,364 | 1.67 / 8.12 | 715 / 3481 |
| most `walMerge` calls / elements in one commit | 1001 / 4920 | | |
| sort work in a commit with no checkpoint | 0 | | |

`walMerge` runs only inside a checkpoint: it is called only from
`walMergesort`, which only `walIteratorInit` calls, at checkpoint
(`sqlite3.c:68735`, `:68792`, `:68872`). The count agrees: no commit without
a checkpoint did any sorting. With autocheckpoint at 1000 pages, one commit
in about 430 pays for sorting the ~1000 frames in the WAL, about 715
`walMerge` calls in one go (1001 at most). Spread over every commit, that
is 1.67 calls and 8.1 elements merged each.

Two of the 7 checkpoints sorted nothing. `walIteratorInit` has a second
algorithm (`WALITER-2`, `sqlite3.c:68896`) that builds a map by page number
and does not sort. It runs when the WAL holds more than twice as many frames
as the database has pages, which happens early in this run, while the
database is small. The counters do not tell the two algorithms apart, so
this is read from the code and the counts (7 inits, 5 sorts), not counted.
On a large database, like the target's, every checkpoint takes the sorting
path.

The sort takes every frame since the last checkpoint, repeats of the same
page included, and the merge keeps each page's latest frame. That is the
checkpoint's own need: it must write each page's newest frame, in page
order. Nothing outside a checkpoint sorts. The counters do not say how many
of the ~1000 frames repeat a page.

## Projected machine share

The request's whole-machine profile: a Nish 0.66.0 HTTP and SQLite server on
one io_uring loop and one vCPU, about 29,000 req/s at 300,000 connections,
the kernel at about 75% of the machine and user code at about 21%, with
these WAL shares of the whole machine: `walChecksumBytes` 0.41%, `walMerge`
0.10%, `pagerWalFrames` 0.07%, `walEncodeFrame` 0.04%. About 17% of requests
write. Each projection is share × (1 − after/before), from a ratio measured
on this container, not the target box.

| item | share now | measured ratio | projected saving | share after |
| --- | --- | --- | --- | --- |
| `walChecksumBytes` (a frame: 8 B header + 4096 B page) | 0.41% | 0.357 (disk) / 0.350 (tmpfs) | 0.263 / 0.266 points | 0.147% / 0.144% |
| `walMerge` | 0.10% | no change proposed | 0 | 0.10% |
| `pagerWalFrames`, `walEncodeFrame` | 0.11% | no change proposed | 0 | 0.11% |
| the four together | 0.62% | | about 0.26 points (42%) | about 0.36% |

So the prototype would take about a quarter of a per cent of the target's
machine back: about 1.3% of the 21% user time. If throughput scaled with
the freed CPU, that would be about 75 req/s of 29,000. A commit bench on
this container cannot see it, since it lies inside the A-vs-A band of both
runs. A whole-commit gain would need a quieter machine, an instruction
count, or the server's own profile after the change. `perf` is not
installed in this container, so the run records no profile share of its
own.

## Knobs, not changes

Neither knob is changed here: the server's settings are the owner's call.

- **A larger `wal_autocheckpoint`** makes checkpoints rarer. Each one then
  sorts more frames, so the merge work per frame grows with the log of the
  WAL's length. The WAL file grows, a reader looks up more of the
  wal-index, and recovery after a crash reads more.
- **A checkpoint off the request path**, with `wal_autocheckpoint=0` and a
  `PRAGMA wal_checkpoint(PASSIVE)` from a timer or when the loop is idle,
  takes the one-in-430 slow commit out of a request. On one vCPU and one
  loop, the work still runs on the same core, so it moves the cost and does
  not remove it. A steady write load with no idle time lets the WAL grow
  until the timer runs.

## What this container cannot show

- **The target box**: its CPU, its caches and the server's real mix of
  reads, writes and kernel time. The projection uses this container's ratio.
- **io_uring and the event loop**: `commit.c` calls SQLite directly, single
  threaded, with no server around it.
- **fsync on the target's disk**: with `synchronous=NORMAL` a commit does not
  sync the WAL, and a checkpoint does. This container's disk scatter is the
  disk run's wide band, and tmpfs has no sync cost at all.
- **`nish-sqlite.c`'s page cache handle**: `commit.c` includes `sqlite3.c`
  alone, so SQLite runs on its default pcache1, not behind the adapter's
  bound (`runtime/sqlite/README.md`, "The page cache").
- **A profile share inside a commit**: `perf` is not available here.

## The route to a real change

`runtime/sqlite/README.md` says `sqlite3.c` and `sqlite3.h` are never edited,
and `node tests/run.js sqlite-link` pins their hashes. `walChecksumBytes` is
`static`, so no compile-time option or code in `nish-sqlite.c` can replace
it. A checksum change can land in one of two ways:

1. **Upstream, in SQLite.** Offer the closed form (and this bench's figures)
   to the SQLite project, then vendor the release that carries it. SQLite does
   not take outside patches as a rule, so the likely form is a report on
   its forum for the developers to write themselves.
2. **A vendoring-rule change.** The owner decides to carry a local patch to
   `sqlite3.c`, with its hash and the README's rule updated, and
   with the cost of re-applying it on every SQLite upgrade.

This PR takes neither. `runtime/sqlite/` is byte for byte as on `main`.
