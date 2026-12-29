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
