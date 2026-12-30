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

The acceptance check of this change measured it again on 2026-12-29, with
`/usr/bin/time -v` around the same command: `df5b21e7^` against `e1981641`, one
run at a time on a 4-core machine with nothing else running (its CPU model was
not noted), twice a side:

| | `-O1` | `-O0` |
| --- | --- | --- |
| CPU time, user and system | 499 s, 506 s | 217 s, 183 s |
| Checks passed | 68 of 68, twice | the same 68, twice |

That is 57% and 64% less CPU time. The first measurement ran both sides beside
each other on one machine, and this one did not, so compare within a table and
not between the two.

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

## Which link programs a change moves

`outputKey` in [`tests/output-key.js`](../tests/output-key.js) gives a program of
`tests/link` two hashes: `output`, what the compiler wrote for it, and `link`,
everything else its result depends on. The comment at the head of the file lists
the inputs. `scripts/output-moved.mjs` compares the two hashes in two checkouts
and prints the programs that have to run.

On a pull request that changes `src/`, `std/` or `runtime/`, every program without
a key runs. On any other, one runs when a changed path selects it
([the rule](wp10-ci.md#only-the-link-programs-that-moved)). On the tree of 28 December, 1,436 of the
2,369 programs have one, which is 61%:

| Programs | Count |
| --- | ---: |
| have a key | 1,436 |
| are refused by the compiler, so nothing is built | 794 |
| import a file outside their package | 61 |
| are built again by a later section | 36 |
| may read files from the working directory | 34 |
| are flaky ([below](#the-past-failures-it-would-have-caught)) | 6 |
| name a path outside the checkout | 2 |

Compiling all 2,369 for their keys took 303 s with four jobs on a 4-core
machine. The same tree checked out at two paths gave every program the same
`output`.

**A relative path in a string costs a program its key, however the string is
used.** The working directory of a link program is the checkout, so `"."` may
reach any file of it. Outside an import, a string that is `.` or `..`, or begins
with `./` or `../`, means no key unless it names a file the key can hash. The
rule cannot tell a path from data. An earlier rule looked for the calls that read
a directory, and it missed every call it did not list. The change took the key
from 30 programs, and nearly all of them hold `"."` as data.

**The key cannot see a path that no string of the program begins**: one made of
character codes (`String.fromCharCode(46)`), spelled with an escape (`"\x2e"`),
or taken from the environment (`getenv("F") ?? "x"`). Nor can it see the machine,
so a caller has to treat a toolchain change as moving everything.

### How much a merge moves

The plan stops here if fewer than half the programs can have a key, or if a
merge that changes `src/` moves more than half of them on the median. Neither
happened: the median `src/` merge moves 3.6%.

Both replays below, and the timing above, were made with the earlier rule for
relative paths, and before the flaky programs were taken out, when 1,472 programs
had a key. The 36 that have lost theirs since then run
on every pull request that changes `src/`, `std/` or `runtime/`.

Thirty merges of December were replayed, in five runs of six in a row. For each,
one program in four, chosen by its name, had its key made by that merge's own
compiler and by the one before it. "Compared" counts the programs with a key on
both sides.

| Merge | Date | `src/` | `std/` | `runtime/` | Compared | New `output` | New `link` | Moved |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| `5e3b7626a` | 2026-12-07 | 7 | 0 | 3 | 305 | 0 | 11 | 3.6% |
| `836b869af` | 2026-12-07 | 4 | 2 | 1 | 305 | 3 | 13 | 5.2% |
| `b55eda292` | 2026-12-07 | 8 | 0 | 7 | 305 | 0 | 305 | 100.0% |
| `719346af0` | 2026-12-07 | 1 | 0 | 0 | 305 | 0 | 4 | 1.3% |
| `9bded1b5c` | 2026-12-07 | 7 | 0 | 4 | 305 | 0 | 305 | 100.0% |
| `3e9cf0ca2` | 2026-12-07 | 0 | 0 | 0 | 305 | 0 | 1 | 0.3% |
| `5a372dee2` | 2026-12-19 | 2 | 0 | 0 | 319 | 113 | 8 | 37.9% |
| `b93d478d9` | 2026-12-19 | 7 | 3 | 0 | 319 | 5 | 9 | 4.4% |
| `3ed94224e` | 2026-12-19 | 2 | 0 | 2 | 319 | 3 | 316 | 100.0% |
| `d4ebca624` | 2026-12-20 | 4 | 1 | 0 | 319 | 4 | 7 | 3.4% |
| `529beaed6` | 2026-12-20 | 0 | 1 | 0 | 319 | 8 | 4 | 3.8% |
| `ccb655ee7` | 2026-12-20 | 0 | 0 | 2 | 319 | 0 | 319 | 100.0% |
| `af16522e1` | 2026-12-24 | 0 | 3 | 6 | 330 | 0 | 11 | 3.3% |
| `8ef3d9e55` | 2026-12-24 | 1 | 0 | 0 | 330 | 0 | 8 | 2.4% |
| `6e7f5f69e` | 2026-12-24 | 41 | 1 | 0 | 330 | 0 | 13 | 3.9% |
| `efa6a1325` | 2026-12-24 | 2 | 1 | 3 | 337 | 31 | 306 | 100.0% |
| `5787f15a5` | 2026-12-24 | 1 | 0 | 0 | 337 | 0 | 4 | 1.2% |
| `dc4319ba7` | 2026-12-24 | 1 | 0 | 0 | 337 | 0 | 337 | 100.0% |
| `979eab26c` | 2026-12-27 | 12 | 0 | 1 | 366 | 0 | 10 | 2.7% |
| `28d58d0cc` | 2026-12-27 | 1 | 3 | 3 | 368 | 0 | 13 | 3.5% |
| `5029e60f8` | 2026-12-27 | 6 | 0 | 0 | 369 | 9 | 12 | 5.7% |
| `9a6e5a022` | 2026-12-27 | 5 | 0 | 0 | 369 | 0 | 9 | 2.4% |
| `0d944ce02` | 2026-12-27 | 0 | 6 | 7 | 369 | 0 | 5 | 1.4% |
| `0c82e9d5f` | 2026-12-27 | 1 | 2 | 0 | 369 | 0 | 15 | 4.1% |
| `6f9df47e0` | 2026-12-28 | 11 | 0 | 1 | 377 | 0 | 13 | 3.4% |
| `7a052b739` | 2026-12-28 | 1 | 3 | 0 | 377 | 0 | 15 | 4.0% |
| `ae4d84474` | 2026-12-28 | 1 | 4 | 6 | 378 | 0 | 13 | 3.4% |
| `3d753d10a` | 2026-12-28 | 3 | 0 | 0 | 378 | 1 | 11 | 3.2% |
| `d4f45049f` | 2026-12-28 | 1 | 0 | 0 | 378 | 0 | 4 | 1.1% |
| `bc6615d0f` | 2026-12-28 | 3 | 0 | 1 | 378 | 0 | 9 | 2.4% |

| Merges that change | Count | Median moved | Mean moved | Moved more than half |
| --- | ---: | ---: | ---: | ---: |
| `src/` | 25 | 3.6% | 24.0% | 5 |
| `std/` | 12 | 3.9% | 11.7% | 1 |
| `runtime/` | 14 | 3.6% | 37.8% | 5 |
| any file | 30 | 3.6% | 23.6% | 6 |

- **A merge is cheap or it moves everything.** Six of the thirty moved every
  program, and each changed a file that all of them link: `runtime/nish.h` in
  four, `scripts/build.sh` in two. One more, a code generation change, moved
  37.9%, and none of the other 23 moved more than 5.7%.
- **The compiler's output seldom changes.** 177 of 10,221 comparisons had a new
  `output`, and one merge gave 113 of them.
- **Most of the small moves come from a name in a comment.** A program whose text
  names `src`, `tests` or a document has that path in its key, whether it reads
  the path or only mentions it. That costs a run and cannot miss one.
- **The programs without a key are the larger part of what is left.** Counting
  them, the median merge runs 38.5% of the sample. About nine in ten of them are
  refused programs, which stop at the compiler.

### The past failures it would have caught

The logs of the `test` jobs were read, in every failed CI run from 29 November to
28 December: 579 runs and 683 logs. In them, 65 commits failed a link
program, 59 on pull requests and 6 on `main` or a release, which makes 348 pairs
of a commit and a program. Each pair was replayed against the commit's base.

**337 of the 348 are listed, and the 11 that are not are flakes**, in four
programs. No input of the key was missing.

| Program | Not listed | Why it failed |
| --- | ---: | --- |
| `net_handler_bomb` | 6 | Its arena is not always flat after forty requests. One binary failed 21 of 1,500 runs on a loaded machine |
| `net_tls_client_tcp` | 2 | It expects a port it closed to refuse, and another process can take the port. One binary failed 11 of 6,000 runs |
| `net_proto_getsum` | 2 | It compared a date header with the clock. `cdc9db889` fixed that on 16 December |
| `net_http1_server_f64` | 1 | It compares the clock with a deadline, which a stalled machine passes. This is read from the source: 3,060 runs here did not fail |

The first, the second and the last are in `FLAKY`, so they have no key and
run on every pull request that changes `src/`, `std/` or `runtime/`. `net_http1_server` is there too, because it shares its checks with
`net_http1_server_f64`. `net_proto_getsum` is not, since its fault is fixed.

**One other job runs the link programs, and the replay did not read it.** "The
golden cases, in Nish" runs `tests/nish/run.ts`, only when CI runs everything, so
the key is never asked there. A further 270 pairs failed in it. In 259 the
compiler refuses the program, which has no key. The other 11 are four programs:

| Program | Pairs | Why it failed |
| --- | ---: | --- |
| `region_file_io` | 7 | A fault of that runner, fixed in `c4d339b20` |
| `net_relay_no_poll` | 2 | That runner ignored the program's `ulimit` file, fixed in `c0db29d0e` |
| `net_http_fetch` | 1 | It gives a name lookup 300 ms to fail, which a stalled machine passes |
| `net_grpc_interop` | 1 | It expects a call to be held until a 50 ms deadline, which a stalled machine passes. This is read from the source |

None of the 11 shows an input the key lacks. The last two can fail in a `test` job
as well, so they are in `FLAKY` too.

In the table below the commit is the one CI tested, and the version is the one in its
`package.json`. The four file counts are what it changed against its base. "No
key" counts 10 pairs whose program got no key when it was compiled, and 32 that
needed no compile to tell.

**The 42 were counted as caught because a program without a key was said to run
always, and that was not so.** The rule first merged ran one only when a changed
path selected it. On 30 December each of the 42 was put to `scripts/ci-scope.mjs`
again, by that rule and by today's, with the paths its commit changed. The
programs and the scripts were those of 30 December, not the commit's own, and
every program that failed was entered as having no key.

| Rule | Of the 42, run | Not run |
| --- | ---: | ---: |
| first merged: a changed path selects the program | 30 | 12 |
| today: a change to `src/`, `std/` or `runtime/` runs them all | 42 | 0 |

The 12 were `break_gfx` in `c6a6e2b6`, `reject_with_record_routes` in `42830396`,
`class_import_rename_unbound_type` in `a3329259` and `a431068e`,
`caller_contract_value_std` in `a317ab44`, four in `72ee7ae1` (`net_relay`,
`net_relay_f64`, `net_http1_parse_diff` and `std_compress`), two in `5382c2ee` and
one in `0ac78fbb`. Of the 42, 40 are in commits that changed one of the three
trees. The other two are `httparena_entry` in `76af6cbc` and `754b6264`, which
changed that program's own directory. So the 337 above holds by today's rule. It
does not depend on the `moved` job giving its list either: without one no shard
starts and the gate is red ([why](wp10-ci.md#only-the-link-programs-that-moved)).

| Commit | Version | `src/` | `std/` | `runtime/` | Other files | Failed | New `output` | New `link` | No key | Not listed |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| `a317ab44` | 0.50.0 | 1 | 0 | 0 | 28 | 3 | 2 | 0 | 1 | 0 |
| `060cdd5a` | 0.50.0 | 0 | 5 | 0 | 116 | 4 | 4 | 0 | 0 | 0 |
| `ab769c9e` | 0.50.0 | 3 | 0 | 0 | 133 | 1 | 1 | 0 | 0 | 0 |
| `19abd97c` | 0.50.0 | 2 | 0 | 0 | 31 | 6 | 6 | 0 | 0 | 0 |
| `103a226a` | 0.50.0 | 3 | 0 | 0 | 162 | 1 | 1 | 0 | 0 | 0 |
| `a29e6afa` | 0.50.0 | 0 | 9 | 0 | 140 | 1 | 0 | 0 | 1 | 0 |
| `fcac883f` | 0.50.0 | 2 | 0 | 0 | 39 | 7 | 7 | 0 | 0 | 0 |
| `5ef3e060` | 0.50.0 | 2 | 0 | 0 | 48 | 1 | 1 | 0 | 0 | 0 |
| `3b604050` | 0.50.0 | 0 | 2 | 0 | 74 | 1 | 1 | 0 | 0 | 0 |
| `9406cbfb` | 0.51.0 | 2 | 0 | 0 | 10 | 4 | 3 | 0 | 1 | 0 |
| `c9877e52` | 0.51.0 | 1 | 1 | 0 | 43 | 6 | 6 | 0 | 0 | 0 |
| `b9ffa933` | 0.51.0 | 0 | 1 | 0 | 10 | 1 | 0 | 0 | 1 | 0 |
| `76af6cbc` | 0.53.0 | 0 | 0 | 0 | 8 | 1 | 0 | 0 | 1 | 0 |
| `754b6264` | 0.53.0 | 0 | 0 | 0 | 8 | 1 | 0 | 0 | 1 | 0 |
| `af2f5386` | 0.54.0 | 0 | 1 | 0 | 28 | 6 | 0 | 0 | 6 | 0 |
| `3ecb1345` | 0.54.0 | 4 | 0 | 0 | 34 | 1 | 1 | 0 | 0 | 0 |
| `d7a895eb` | 0.54.0 | 0 | 2 | 0 | 66 | 1 | 1 | 0 | 0 | 0 |
| `97354f67` | 0.55.0 | 7 | 1 | 0 | 47 | 4 | 3 | 0 | 1 | 0 |
| `cf4ef84a` | 0.56.0 | 14 | 0 | 7 | 282 | 1 | 0 | 0 | 1 | 0 |
| `4de35190` | 0.57.0 | 0 | 1 | 0 | 22 | 1 | 1 | 0 | 0 | 0 |
| `ae4fc2fc` | 0.58.0 | 8 | 1 | 2 | 122 | 44 | 43 | 0 | 1 | 0 |
| `72ee7ae1` | 0.58.0 | 6 | 0 | 0 | 87 | 4 | 0 | 0 | 4 | 0 |
| `f98ed53f` | 0.59.0 | 19 | 2 | 7 | 153 | 2 | 1 | 0 | 1 | 0 |
| `c6a6e2b6` | 0.60.0 | 1 | 0 | 0 | 14 | 1 | 0 | 0 | 1 | 0 |
| `0cc3a6cb` | 0.61.0 | 1 | 1 | 0 | 75 | 4 | 4 | 0 | 0 | 0 |
| `4c2c4762` | 0.66.0 | 0 | 0 | 0 | 21 | 1 | 0 | 0 | 0 | 1 (`net_http1_server_f64`) |
| `520a58ea` | 0.66.0 | 0 | 1 | 0 | 0 | 1 | 0 | 0 | 1 | 0 |
| `2d44a754` | 0.66.0 | 15 | 7 | 5 | 285 | 1 | 1 | 0 | 0 | 0 |
| `90503fd1` | 0.66.0 | 3 | 0 | 0 | 267 | 65 | 63 | 0 | 2 | 0 |
| `d22b284c` | 0.69.0 | 0 | 0 | 1 | 6 | 1 | 0 | 1 | 0 | 0 |
| `3aa7d0af` | 0.70.0 | 0 | 0 | 0 | 4 | 1 | 0 | 0 | 0 | 1 (`net_proto_getsum`) |
| `5382c2ee` | 0.70.0 | 1 | 0 | 0 | 3 | 66 | 64 | 0 | 2 | 0 |
| `6e84e9a6` | 0.70.0 | 0 | 2 | 0 | 83 | 1 | 1 | 0 | 0 | 0 |
| `ad095abe` | 0.70.0 | 1 | 0 | 0 | 102 | 2 | 2 | 0 | 0 | 0 |
| `42830396` | 0.71.0 | 4 | 0 | 0 | 88 | 1 | 0 | 0 | 1 | 0 |
| `b9aa664c` | 0.71.0 | 5 | 0 | 0 | 89 | 1 | 0 | 0 | 1 | 0 |
| `bec81994` | 0.72.0 | 10 | 1 | 1 | 199 | 1 | 0 | 0 | 1 | 0 |
| `cd2630c3` | 0.72.0 | 1 | 0 | 0 | 1 | 2 | 2 | 0 | 0 | 0 |
| `df8b3b4b` | 0.72.0 | 20 | 0 | 8 | 78 | 1 | 0 | 1 | 0 | 0 |
| `58a21a65` | 0.72.0 | 1 | 0 | 0 | 3 | 1 | 1 | 0 | 0 | 0 |
| `276f7ffa` | 0.74.0 | 0 | 1 | 0 | 104 | 3 | 3 | 0 | 0 | 0 |
| `0ac78fbb` | 0.74.0 | 2 | 1 | 0 | 152 | 3 | 2 | 0 | 1 | 0 |
| `fcc8988d` | 0.74.0 | 5 | 24 | 0 | 145 | 1 | 1 | 0 | 0 | 0 |
| `91d50ccf` | 0.74.0 | 6 | 10 | 2 | 156 | 1 | 0 | 0 | 1 | 0 |
| `df43dad6` | 0.74.0 | 0 | 0 | 1 | 8 | 1 | 0 | 0 | 0 | 1 (`net_handler_bomb`) |
| `8eab1297` | 0.74.0 | 22 | 0 | 7 | 208 | 31 | 0 | 28 | 3 | 0 |
| `69cbac5a` | 0.74.0 | 1 | 2 | 0 | 26 | 1 | 0 | 0 | 0 | 1 (`net_handler_bomb`) |
| `0e08af74` | 0.74.0 | 22 | 0 | 7 | 210 | 36 | 0 | 33 | 3 | 0 |
| `94f0e231` | 0.74.0 | 0 | 2 | 0 | 38 | 1 | 1 | 0 | 0 | 0 |
| `551c2518` | 0.74.0 | 4 | 0 | 0 | 242 | 1 | 1 | 0 | 0 | 0 |
| `34cad721` | 0.74.0 | 4 | 0 | 0 | 254 | 1 | 1 | 0 | 0 | 0 |
| `e930c573` | 0.74.0 | 41 | 1 | 0 | 316 | 1 | 0 | 0 | 0 | 1 (`net_handler_bomb`) |
| `1199764a` | 0.75.0 | 0 | 1 | 0 | 20 | 1 | 0 | 0 | 0 | 1 (`net_handler_bomb`) |
| `a3329259` | 0.75.0 | 37 | 0 | 2 | 278 | 1 | 0 | 0 | 1 | 0 |
| `a431068e` | 0.75.0 | 37 | 0 | 2 | 297 | 1 | 0 | 0 | 1 | 0 |
| `44bfcc57` | 0.75.0 | 27 | 0 | 1 | 344 | 2 | 1 | 0 | 1 | 0 |
| `3de746f6` | 0.75.0 | 0 | 3 | 0 | 50 | 1 | 1 | 0 | 0 | 0 |
| `f854d6df` | 0.76.0 | 12 | 0 | 1 | 102 | 1 | 0 | 0 | 1 | 0 |
| `4909ef5d` | 0.76.0 | 0 | 3 | 0 | 35 | 1 | 0 | 0 | 1 | 0 |
| `91972939` | 0.56.0 | 0 | 0 | 2 | 10 | 1 | 0 | 1 | 0 | 0 |
| `c349f739` | 0.58.1 | 1 | 0 | 0 | 8 | 1 | 0 | 0 | 0 | 1 (`net_tls_client_tcp`) |
| `a919ef88` | 0.59.0 | 1 | 0 | 0 | 8 | 1 | 0 | 0 | 0 | 1 (`net_tls_client_tcp`) |
| `05f1e232` | 0.66.0 | 1 | 0 | 0 | 8 | 1 | 0 | 0 | 0 | 1 (`net_handler_bomb`) |
| `51c4167c` | 0.67.0 | 1 | 0 | 0 | 8 | 1 | 0 | 0 | 0 | 1 (`net_handler_bomb`) |
| `0fe73f9b` | 0.70.1 | 1 | 0 | 0 | 8 | 1 | 0 | 0 | 0 | 1 (`net_proto_getsum`) |
| **65 commits** | | | | | | **348** | **231** | **64** | **42** | **11** |

- **Most old trees kept the harness in `tests/run.js`**, which the key does not
  read. A failure caused by a change to the harness alone would not show there.
  None of the 11 is one.
- **`scripts/build.sh --link-depends` is younger than the oldest commits.** Where
  it is missing, a program's `link` holds all of `runtime/`, so those rows can
  list more than the key would today.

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
14 `std_sqlite` tests beside 4 that use threads, so those 14 run on a SQLite
built with `SQLITE_THREADSAFE=2`, where alone they run on one built with 0.

## Two shards on one machine

Each `test` job runs one shard on one machine with 4 cores. The question is
whether one machine should run two shards at the same time (issue #3978). It is
built only if total machine time falls by at least 15% and the longest job stays
within 20 minutes.

The start is what a whole run costs today. These are the nine `test` jobs of
[run 52537417298](https://github.com/amritk/nish/actions/runs/52537417298),
which passed on 2026-12-29:

| Shard | Job | The tests | Set-up |
| --- | --- | --- | --- |
| 1 | 1,991 s | 1,894 s | 97 s |
| 2 | 1,673 s | 1,603 s | 70 s |
| 3 | 843 s | 738 s | 105 s |
| 4 | 1,655 s | 1,581 s | 74 s |
| 5 | 989 s | 910 s | 79 s |
| 6 | 950 s | 887 s | 63 s |
| 7 | 828 s | 759 s | 69 s |
| 8 | 1,724 s | 1,656 s | 68 s |
| 9 | 1,178 s | 1,108 s | 70 s |
| All | 11,831 s | 11,136 s | 695 s |

Set-up is 5.9% of the total. Halving the number of machines saves half of it,
about 3%. The rest of the 15% has to come from two shards running at once taking
less time than the same two one after the other.

**It was not built.** Two shards at once took 31% less time than the same two one
after the other, but shard 1's job is already over 20 minutes in most runs. The
rounds and the reasons are in
[wp10-ci.md](wp10-ci.md#two-shards-on-one-machine).

## What CI cost in the first two hours after the output check

Two hours cannot show a trend, and these do not test the plan's target of 2
machine hours a merge. The section records what there was to see on the day the
output check merged, and gives the command that answers the question a week later.

The output check (o6, #4420) merged on 2026-12-29 at 18:11:47 UTC. This is the
report from 18:11:50 to 19:58:37, 1 hour 47 minutes, beside the
[baseline](#what-ci-cost-from-21-to-28-december-2026). It was read at 19:58:37, so the
same command now counts the runs that were still going then in full:

```sh
node scripts/ci-cost.mjs --since 2026-12-29T18:11:50Z --until 2026-12-29T19:58:37Z
```

| Figure | Eight days before | 1 h 47 min after |
| --- | ---: | ---: |
| merged pull requests | 353 | 1 |
| machine minutes of its own runs, median | 475 | 657 |
| machine minutes of its own runs, mean | 692 | 657 |
| all machine minutes, divided by merges | 769 | 558 |
| runs of `ci.yml` a merge, mean | 3.8 | 4.0 |
| runs of every workflow | 5867 | 18 |
| runs of `ci.yml` on pull requests | 1251 | 4 |
| their hours in failed runs | 21.2% | 33.2% |
| their hours in cancelled runs | 15.5% | 0.0% |
| most machines in use at once | 41 | 16 |
| jobs cancelled before a machine took them | 3539 | 1 |
| `test` shard queue, median | 87 s | 7 s |
| `test` shard queue, p90 | 1670 s | 19 s |

**No merge in the second column was tested by the new CI.** The one merge, #4415,
ran all its CI before 18:11, so its 657 minutes are the old cost. Two of the
four `ci.yml` runs were still going, and one failed run is the whole 33.2%. The
short queues are those of two quiet hours, with 16 machines in use at most.

What can be read is single runs. Machine minutes are the sum over a run's jobs:

| Run | Result | Shards | Shard minutes | `moved` | All jobs | Start to end |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| 52575093983, #4420 before it merged | passed | 9 | 178 | skipped | 215 | 43 min |
| 52585400192, #4421 | one shard failed | 7 | 123 | 15 | 179 | 43 min |
| 52589207587, #4422 | passed | 9 | 190 | skipped | 233 | 33 min |

These are three different changes, so the rows are not a before and an after.
Two things in them are worth watching over the week:

- **`moved` chose few programs.** In both runs of #4421 it compared 2,387 link
  programs with the base commit's and left 47 for the shards. It skipped 1,399
  because their output and link inputs were the base's, and 941 because
  they have no key and no changed path selects them.
- **`moved` is not free.** It took 15 minutes in the first of those runs and 21
  in the second, and the shards wait for it. Since then four machines share the
  work ([how](wp10-ci.md#only-the-link-programs-that-moved)).

Seven whole days from 30 December are the first fair comparison. Run this on or
after 6 January 2027:

```sh
node scripts/ci-cost.mjs --since 2026-12-30 --until 2027-01-06 --record ci-after.jsonl
```

Like the baseline it can need more requests than GitHub allows in an hour. If it
exits 1, run it again an hour later and it goes on from the file. The plan's own
pull requests opened on 29 December, which is in neither period. One that
merges after midnight UTC counts in the second, and the figures for each merge then
take in all its runs, those of 29 December too.
