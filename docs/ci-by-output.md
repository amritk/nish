# CI by output

The measurements behind [the plan](../.claude/plans/ci-by-output.plan.md): one heading per stage.

## What CI cost from 21 to 28 December 2026

The baseline: what CI cost before any stage of the plan, over eight whole UTC
days. The command prints it, and a later period is compared by changing the
dates and the file:

```sh
node scripts/ci-cost.mjs --since 2026-12-21 --until 2026-12-29 --record ci-baseline.jsonl
```

These eight days take more than 5,867 requests, one or more for each run, and
GitHub takes 5,000 an hour from an ordinary token. The command stops when they
are spent, prints no figure and exits 1. Run the same command again an hour
later: it goes on from the file, and it is done when it exits 0.

It was read from the Actions API on 29 December at 01:12 UTC, with no page
missing and no run still going. The figures are counts over every run of the
period, not samples. The comment at the head of the script says what each one
counts, the shares in failed and cancelled runs and the 90th percentile (p90)
among them.

| Per merged pull request | Figure |
| --- | ---: |
| merged pull requests | 353 |
| machine minutes of its own runs, median | 475 |
| machine minutes of its own runs, mean | 692 |
| all machine minutes, divided by merges | 769 |
| runs, mean | 14.3 |
| runs of `ci.yml`, mean | 3.8 |

A pull request's own runs are those on its branch from the moment it was opened
to its merge, and the two run counts are of those too. "All machine minutes" is
everything CI ran in the period, for unmerged pull requests, releases and
schedules as well.

| Runs | Count | Machine hours | In failed | In cancelled | In either |
| --- | ---: | ---: | ---: | ---: | ---: |
| every workflow | 5867 | 4526 | 19.3% | 20.4% | 39.7% |
| `ci.yml` on pull requests | 1251 | 3787 | 21.2% | 15.5% | 36.7% |

Most machines in use at once: 41, at 2026-12-21T09:05:52Z.
Jobs cancelled before a machine took them, so with no wait below: 3539.

The plan was written from an earlier count: 311 merges, about 12 machine hours
and 3.7 CI runs each, and 40% of pull-request CI hours in failed or cancelled
runs. This table finds 353 merges, 3.8 CI runs each, and 36.7%, with a mean of
11.5 machine hours a merge and a median of 7.9. The plan does not say whether its
12 hours are a mean or a median, or how it counted its merges.
Compare a later report with this table, because the same script made both.

The jobs that failed five times or more, or took 50 machine hours or more. The
command lists all 112. `ci-gate` fails whenever a job it waits for fails or is cancelled, so
its failures are not faults of its own.

| Job | Ran | Failed | Cancelled | Machine hours | Queue median (s) | Queue p90 (s) |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| ci-gate | 1487 | 683 | 0 | 2.4 | 18 | 598 |
| test (ubuntu-latest, shard *) | 11629 | 258 | 1713 | 3051.3 | 87 | 1670 |
| nish-cmp (x86_64-linux) | 1225 | 118 | 125 | 284.4 | 126 | 1792 |
| nish-cmp (aarch64-linux) | 1015 | 92 | 104 | 168.7 | 75 | 761 |
| the golden cases, in Nish (shard *) | 429 | 34 | 73 | 30.2 | 176 | 940 |
| lint | 1417 | 19 | 14 | 26.7 | 22 | 985 |
| conventional title | 1497 | 13 | 57 | 8.2 | 18 | 530 |
| gfx (macos-latest, Metal) | 841 | 9 | 97 | 106.0 | 121 | 1746 |
| windows (windows-latest, native) | 621 | 8 | 4 | 8.4 | 22 | 601 |
| gfx (ubuntu-latest, lavapipe) | 806 | 7 | 61 | 91.4 | 184 | 1945 |
| credentials in the macOS Keychain (macos-latest) | 149 | 6 | 3 | 13.0 | 4 | 297 |
| nish-cmp elision (x86_64-linux) | 962 | 2 | 44 | 77.1 | 227 | 1950 |
| examples | 1370 | 2 | 41 | 72.2 | 24 | 1030 |
| fuzz-smoke | 1244 | 1 | 50 | 114.9 | 56 | 1701 |
| bootstrap (x86_64-linux) | 961 | 0 | 49 | 74.0 | 241 | 1895 |

The wait of every job, by the hour it began to queue in:

| Queued in hour (UTC) | Jobs | Queue median (s) | Queue p90 (s) |
| --- | ---: | ---: | ---: |
| 00 | 1738 | 235 | 1733 |
| 01 | 1674 | 68 | 2331 |
| 02 | 1036 | 74 | 1450 |
| 03 | 1323 | 45 | 1196 |
| 04 | 1353 | 112 | 1301 |
| 05 | 1363 | 61 | 1499 |
| 06 | 1778 | 18 | 1207 |
| 07 | 2428 | 85 | 1306 |
| 08 | 2269 | 86 | 1379 |
| 09 | 2304 | 131 | 1569 |
| 10 | 1610 | 129 | 1816 |
| 11 | 1646 | 50 | 631 |
| 12 | 1519 | 47 | 1257 |
| 13 | 940 | 8 | 257 |
| 14 | 1026 | 8 | 196 |
| 15 | 896 | 7 | 393 |
| 16 | 1465 | 18 | 424 |
| 17 | 1363 | 14 | 652 |
| 18 | 1396 | 21 | 586 |
| 19 | 1773 | 67 | 831 |
| 20 | 1839 | 168 | 1605 |
| 21 | 1786 | 318 | 2130 |
| 22 | 1671 | 98 | 1925 |
| 23 | 1774 | 258 | 1602 |

## The SQLite test programs build without optimisation

Ten test programs in `tests/suite/sqlite.js` each compile all of SQLite. They
check what the code does, not how fast it is, so they build at `-O0`
(`SQLITE_TEST_LEVEL`) where they used `-O1`. The SQLite that ships is compiled
by `scripts/build.sh` as before.

`node tests/run.js --sections sqliteObjects`, timed as a whole process tree on
2026-12-29. Both sides ran once, at the same time, in separate checkouts with
separate caches, on one 4-core Intel Xeon at 2.30 GHz:

| | `-O1` | `-O0` |
| --- | --- | --- |
| CPU time, user and system | 698 s | 361 s |
| Wall clock | 670 s | 332 s |
| Checks passed | 68 of 68 | 68 of 68 |

That is 48% less CPU time. Each side ran once, so there is no noise band.

What `-O0` must not lose is a bug that `-O1` catches. One bug per program,
planted in a scratch copy of `runtime/sqlite/nish-sqlite.c` with the program's
own flags, failed it at both levels with the same exit code. The unchanged
adapter passed all ten at both levels.

| Program | Planted bug | Exit code at `-O1` and `-O0` |
| --- | --- | --- |
| `pcache-park` | `nishsqlite_pcache_raise` never raises `bound`, so truncates are skipped | 26 |
| `huge-pages` | `nsh_give` leaves an emptied chunk advised as huge | 22 |
| `huge-pages-asan` | `nsh_free` drops memory the default allocator gave | 1, LeakSanitizer |
| `rowid-cache` | An index rowid read in place loses its sign | 10 |
| `moved-row` | `record` does not check that the row has moved | 21 |
| `seek-cold` | The step back takes any row for the one sought | 15 |
| `leaf-seek` | A key past the leaf answers without checking it is the last leaf | 10 |
| `corrupt-record` | `row_of` loses its `d <= sz` bound | 1, AddressSanitizer |
| `cursor-reuse` | `shape_empty` keeps the old generation | 74 |
| `feed-fetches` | A seek to the row before descends from the root | 11 |

The section itself, at `-O0`, fails on each of the ten bugs. That took three
runs: planted together, the `feed-fetches` bug removes the path the `seek-cold`
bug is in, and the `huge-pages` bug stops `huge-pages-asan` first.

## A shared program for many tests

`node tests/run.js --share a,b,c` lets the link tests it names share a program,
and `--share '*'` lets every one that may. `tests/link-groups.json` lists which
tests go together, and `tests/link-groups.js` holds the rules. A group is built
as one program when at least 5 of its members are named, and each test then runs
in a process of its own. Without the flag every test is built alone.

676 of the 2,369 link tests may share, in 12 groups of at most 60. All but
`region_file_io`, which joined after the measurement, were built and run both
ways:

| | Alone | Shared, 12 programs | Saved |
| --- | --- | --- | --- |
| CPU to build the 675 tests, module cache empty at the start | 500 s | 91 s | 82% |
| CPU of the whole suite run over them | 1,809 s | 390 s | 78% |
| Wall clock of that suite run | 1,317 s | 389 s | 70% |
| Tests with the right answer | 675 | 675 | |
| Checks passed | 39,612 | 4,878 | |

The suite run makes fewer checks when tests share, because `llvm-as`,
`opt -passes=verify` and `--emit-panics` read each module of a shared program
once, where a test built alone brings its own copy of every library module. That
is most of what the suite run saves beyond the builds. A suite run of one test
costs 7 s of CPU, which is in both columns.

The table is one run of each side. Its build row was repeated on one group,
`g06` with 60 tests, for 5 interleaved rounds, each side from an empty module
cache:

| CPU to build `g06` | Median | Spread |
| --- | --- | --- |
| Alone | 33.2 s | 30.9 to 34.9 s |
| Alone, again in the same round | 33.8 s | 29.7 to 35.6 s |
| Shared | 8.8 s | 8.2 to 9.4 s |

The two alone sides differ by up to 11% within a round, and sharing saves 74% of
the median.

The stage was to stop if more than 1% of the answers were wrong, or if sharing
saved less than half the build time. Neither happened. The two tests the trial
got wrong, `net_outbound` and `sqlite_link`, are listed as staying alone.

Measured on 4 cores of an Intel Xeon at 2.30 GHz, with 4 builds at a time, on
2026-12-29 with the compiler of `f80e1701`. The suite ran at its default number
of jobs.

**What sharing does not test.** The compiler optimises across a whole program,
so a library file can compile differently in a shared one. A test whose own
compiled output changed has to be built alone.

Some checks ask about a program rather than about a test, so for a shared
program they are made once, over all its members:

- **Declares that match.** Alone, a test with several modules has to have a
  function declared in one and defined in another. In a shared program one such
  function is enough, so a member that has none is not noticed.
- **A decode with its `expected.once`.** Alone, a test whose program decodes a
  union has to have that file. One without it may share, and then nothing asks
  for the file.
- **`--emit-panics` and the entry's own functions.** They have to be defined in
  the emitted IR. The entry of a shared program is the generated `main.ts`, so a
  member's own functions are not held to it.

SQLite is built for threads when any part of the program starts one. `g11` holds
14 `std_sqlite` tests beside 3 that use threads, so those 14 run on a SQLite
built with `SQLITE_THREADSAFE=2`, where alone they run on one built with 0.
