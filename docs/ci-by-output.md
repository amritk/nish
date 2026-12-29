# CI by output

The measurements behind [the plan](../.claude/plans/ci-by-output.plan.md): one heading per stage.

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

675 of the 2,369 link tests may share, in 12 groups of at most 60. Each was
built and run both ways:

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

Measured on 4 cores of an Intel Xeon at 2.30 GHz, with 4 builds at a time, on 2026-12-29 with the
compiler of `f80e1701`. The suite ran at its default number of jobs.

**What sharing does not test.** The compiler optimises across a whole program,
so a library file can compile differently in a shared one. A test whose own
compiled output changed has to be built alone.
