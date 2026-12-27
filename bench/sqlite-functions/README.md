# SQL function cost

What a row costs when its statement calls an SQL function written in Nish
([the guide](../../docs/guide/using-nish/sqlite.md#sql-functions)), and what
`stepWith` costs beside `step`.

```sh
node bench/sqlite-functions/run.mjs                  # the table
node bench/sqlite-functions/run.mjs --check          # fails when stepWith passes its recorded cost over step
node bench/sqlite-functions/run.mjs --base <tree>    # adds a checkout from before SQL functions, with its own build/nish
node bench/sqlite-functions/run.mjs --rounds <n>     # rounds (default 5)
```

It needs valgrind (cachegrind). Binaries go under
`build/bench/sqlite-functions/`.

| File | What it is |
| --- | --- |
| `main.ts` | Steps one `SELECT` over a recursive CTE, one row a step, in the mode its first argument names. It registers two functions in every mode. |
| `step.ts` | The `step` mode in a program that registers no function, so a checkout from before SQL functions builds it too. |

The rows:

- `step` selects the CTE's number and calls no function.
- `step-with` runs the same statement through `stepWith`.
- `builtin` calls SQLite's own `abs(x)`, with `step`; `builtin-with` with `stepWith`.
- `nish` calls `twice(x)`, which reads one integer and answers one.
- `nish-text` calls `same('1234567890')`, which reads one text and answers it.
- `none registered` is `step.ts`; `before` is `step.ts` built from `--base`.

Each binary runs under cachegrind at 100 and at 1,100 rows. The difference
over 1,000 is the instructions one row costs, so opening the database,
preparing the statement and starting the process cancel out. Every run must
print the checksum its rows have, or the bench fails. A run is 5 rounds. Each
round measures every row once and then `step` again. The table gives each
row's median over the rounds and its spread (largest less smallest). The band
is the A-vs-A noise: the largest difference between a round's two `step`
measurements.

## Result

The run of 2026-12-27:
`node bench/sqlite-functions/run.mjs --base <tree> --rounds 5 --check`, with
`<tree>` a checkout of `e2e0633`. Bench code: `bench/sqlite-functions/` as the
squash commit of the pull request that adds it lands on `main`, built by
`build/nish` from that commit's `src/`. Machine: an Intel Xeon at 2.80 GHz
under KVM, 4 cores, Linux 6.18, valgrind 3.22.0, the bundled SQLite.

Instructions a row, from 100 to 1,100 rows, 5 interleaved rounds:

| Row | Median | Spread | Less `step` |
| --- | ---: | ---: | ---: |
| `step` | 2,099.93 | 0.00 | 0.00 |
| `step-with` | 2,112.90 | 0.00 | 12.97 |
| `builtin` | 2,158.93 | 0.00 | 59.00 |
| `builtin-with` | 2,171.93 | 0.00 | 72.00 |
| `nish` | 2,304.93 | 0.00 | 205.00 |
| `nish-text` | 2,643.90 | 0.00 | 543.97 |
| `none registered` | 2,098.93 | 0.00 | -1.00 |
| `before` | 2,098.92 | 0.00 | -1.01 |
| `step again` | 2,099.93 | 0.00 | 0.00 |

Every spread and the band are 0.00: a cachegrind count of one binary repeats
exactly on this machine. The counts are not times: they say nothing of a cache
miss or a mispredicted branch.

`step` costs what it did before SQL functions: `none registered` and `before`
differ by 0.01 of an instruction a row. `step` reads one more than both. That
one was not traced: `main.ts` and `step.ts` are different programs.

`stepWith` costs 13 instructions a row over `step`, whether or not the
statement calls a function: it keeps the outer dispatcher, sets this one and
puts the outer one back. `run.mjs --check` fails when that passes
`STEP_WITH_OVER` (13) by more than `CHECK_SLACK` (2).

A function written in Nish costs 133 instructions a call more than SQLite's own
`abs` (`nish` less `builtin-with`). `nish-text` also makes the argument a Nish
string and has SQLite copy the result.
