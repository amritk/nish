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
