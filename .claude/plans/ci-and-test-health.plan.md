---
name: CI and test-suite health — flakes, gaps and the critical path
overview: CI's critical path is now about 20 to 23 minutes on main, set by the slowest test shard or nish-cmp. There are also intermittent link test failures and several test and measurement gaps left by closed feature runs. Each is a small stage here so the suite is trustworthy and fast again.
priority: 70
issue: 1851
stages:
  - id: s1-shard8-log
    title: CI S1 — keep shard 8's test summary when the job log is truncated
    goal: Each test shard's skip count and any FAIL line survive a truncated job log, through the step summary or an uploaded artifact, and the cause of the truncation is identified or ruled out.
    verification: node tests/run.js stdio && node tests/run.js ci-scope && npm run lint
    status: done
    issue: 1836
    todos:
      - id: s1-find-cause
        content: "Done in #2835 (037ded0c5): tests/stdio.js makes stdout blocking, so process.exit no longer drops the queued tail; pinned by the tests/run.js \"stdio:\" checks — see CI S1 — keep shard 8's test summary"
        status: done
      - id: s1-summary
        content: "Done in #2005 (a69e2391a): the Test step tees into RUNNER_TEMP/test.log and scripts/ci-test-summary.mjs writes each shard's results to GITHUB_STEP_SUMMARY — see CI S1 — keep shard 8's test summary"
        status: done
      - id: s1-scope
        content: Done with #2005; no further change to scripts/ci-scope.mjs is owed by this stage — see CI S1 — keep shard 8's test summary
        status: done
  - id: s2-critical-path
    title: CI S2 — bring the critical path back under 11 minutes
    goal: Three green main runs show the longest job, test shards and nish-cmp included, at 11 minutes or less, test spread at 3.5 or less, and five green PR runs each under 10 minutes.
    verification: node tests/run.js ci-scope && node tests/run.js shard-costs && npm run lint
    status: pending
    issue: 1466
    todos:
      - id: s2-measure-now
        content: Read the job times of the last five green main runs, name the job that sets the critical path in each, and record them on the issue before changing any cost — see CI S2 — bring the critical path back under 11 minutes
        status: pending
      - id: s2-shardone-cost
        content: Measure shardOne in tests/shard-costs.json including the shard-1-only tail steps of .github/workflows/ci.yml, refit with node scripts/shard-costs.mjs, or move some of those steps to other shards — see CI S2 — bring the critical path back under 11 minutes
        status: pending
      - id: s2-golden-deal
        content: Deal the golden cases by cost instead of round-robin in casesHere in tests/nish/run.ts — see CI S2 — bring the critical path back under 11 minutes
        status: pending
      - id: s2-main-concurrency
        content: "Settled on main: ci.yml's concurrency comment and group (lines 156 to 189) now cancel a superseded plain main push on purpose, because the merge queue tests it, and pin Release PR merges and re-runs — see CI S2 — bring the critical path back under 11 minutes"
        status: done
      - id: s2-flake-reruns
        content: Run node tests/run.js file-server and crypto-bench ten times each under load in the foreground and record the counts, settling criteria 1 to 3 of the earlier run — see CI S2 — bring the critical path back under 11 minutes
        status: pending
  - id: s3-net-relay-flake
    title: CI S3 — find why net_relay and net_relay_f64 identity checks fail intermittently on CI
    goal: The failing runner state is identified from captured id.error text and file bytes, the race is fixed in the test or in examples/relay/identity.ts, and net_relay and net_relay_f64 stop failing on CI.
    verification: node tests/run.js net_relay && node tests/run.js net_relay_f64
    status: pending
    issue: 1689
    todos:
      - id: s3-capture
        content: Make identityChecks in tests/link/net_relay/setup.ts print the failing id.error text and the identity files' bytes instead of only expected true — see CI S3 — find why net_relay identity checks fail
        status: pending
      - id: s3-compare
        content: Compare the net_relay and net_relay_f64 identity directories on a failing runner, using the captured output, and name the shared state — see CI S3 — find why net_relay identity checks fail
        status: pending
      - id: s3-fix
        content: Fix the race in relayLoadPem or RelayWatch in examples/relay/identity.ts, or in the test, with no retry added, and land a reproducer that fails with the fix reverted, or say in the PR that none could be built — see CI S3 — find why net_relay identity checks fail
        status: pending
  - id: s4-spawn-grandchild
    title: CI S4 — decide whether spawnPipedWithin kills a timed-out child's descendants
    goal: The behaviour is documented as intended, with a guide line and an RT-49 sentence a Nish caller can follow, or an opt-in way to reach the whole tree exists with its security record.
    verification: node tests/run.js io_spawn_piped_within && node scripts/security-scope.mjs && npm run lint && node docs/check-links.mjs
    status: pending
    issue: 1401
    labels: [needs-decision]
    todos:
      - id: s4-decide
        content: Record the owner's decision on the issue and act on it — see CI S4 — decide whether spawnPipedWithin kills descendants
        status: pending
      - id: s4-docs
        content: "Option 1: add a line on the surviving grandchild to the guide page that names spawnPipedWithin, keep the runtime/nish.d.ts doc comment, and replace RT-49's advice to run the child in its own group (Nish has no call for that) with the rewrites a caller can make: exec in the shell command, or run the program directly — see CI S4 — decide whether spawnPipedWithin kills descendants"
        status: pending
  - id: s5-prefork-reaped
    title: CI S5 — make net_prefork step 7's reaped check able to fail
    goal: The reaped assertion in tests/link/net_prefork/main.ts fails on every path when std/net/prefork.ts leaves a child unreaped, or the gap is accepted and recorded.
    verification: node tests/run.js net_prefork
    status: pending
    issue: 1333
    labels: [needs-decision]
    todos:
      - id: s5-decide
        content: Record the owner's choice among the options in CI S5's decision block — see CI S5 — make net_prefork step 7's reaped check able to fail
        status: pending
      - id: s5-implement
        content: "Option 1: keep the supervisor alive until the driver has run the reaped check, and make the driver print false when it reaped the supervisor before reading \"d\"; then run the mutant that makes reap in std/net/prefork.ts wait only for its own workers instead of waitPid(-1, 1), and see the check fail — see CI S5 — make net_prefork step 7's reaped check able to fail"
        status: pending
  - id: s6-const-shift-negative
    title: CI S6 — pin the refusal of shift and bitwise operators in a constant table
    goal: Retired. The refusal this stage would pin no longer exists, because #2911 made shifts fold in constants, and #1640 was closed on the owner's decision.
    verification: node tests/run.js const_bitwise && node tests/run.js const_table_narrow_shift
    status: done
    issue: 1640
    todos:
      - id: s6-negative
        content: "Retired: #2911 (5869a18c) folds shifts in constants, pinned by tests/cases/const_bitwise and tests/cases/const_table_narrow_shift; #1640 closed 2026-12-14 per #2917 — see CI S6 — pin the refusal of shift operators in a constant table"
        status: done
  - id: s7-node-wasi-flag
    title: CI S7 — drop the no-turbo-fast-api-calls flag once Node fixes WASI fast calls
    goal: examples/wasi-host.mjs runs with no setFlagsFromString line and the repro table shows 0 crashes on CI's Node.
    verification: WASI_SYSROOT=/usr node tests/run.js wasi
    status: pending
    issue: 732
    labels: [deferred]
    todos:
      - id: s7-recheck
        content: Re-run the repro (tests/link/par_map_reclaim_escapes under examples/wasi-host.mjs) on the Node that ci.yml pins, now 26.13.1, with and without the flag — see CI S7 — drop the no-turbo-fast-api-calls flag
        status: pending
      - id: s7-remove
        content: Remove the setFlagsFromString call in examples/wasi-host.mjs and update the note beside it, citing the wasi section's par_map_reclaim_escapes run as the check that fails if the crash comes back — see CI S7 — drop the no-turbo-fast-api-calls flag
        status: pending
  - id: s8-sqlite-link-cost
    title: CI S8 — re-measure the nish/sqlite link cost after the adapter change
    goal: docs/sqlite-cursor.md has a row measured at a commit main can reach that contains 9996c9b1, for both profiles, cold and cached, with 5 or more interleaved rounds, each side's median and spread, the A-vs-A band and the CPU model string.
    verification: node scripts/gen-reference.mjs --check && node docs/check-links.mjs
    status: pending
    issue: 1822
    todos:
      - id: s8-measure
        content: Repeat the design note's link-cost measurement of the same program on current main for debug and speed, cold and cached, in 5 or more interleaved rounds — see CI S8 — re-measure the nish/sqlite link cost
        status: pending
      - id: s8-row
        content: Add the row naming the commit and CPU model to "The build decision" in docs/sqlite-cursor.md with the medians, spreads and A-vs-A band, and say if the cold link left the recorded spread — see CI S8 — re-measure the nish/sqlite link cost
        status: pending
  - id: s9-link-lto-record
    title: CI S9 — decide what the speed-link-lto record still owes
    goal: Criterion 1 is settled, either by performance and size-report figures for the native-runtime-objects option or by a recorded decision to accept the record.
    verification: node docs/check-links.mjs && npm run lint
    status: pending
    issue: 915
    labels: [needs-decision]
    todos:
      - id: s9-native-objects
        content: "Option 1: measure the native-runtime-objects option, alone and with lld partitions, on the performance section, the instruction counts and the size report, and add the figures beside the options table in #907's body, on the issue — see CI S9 — decide what the speed-link-lto record still owes"
        status: pending
  - id: s10-bench-reporting
    title: CI S10 — close the stdlib-microbench reporting gaps
    goal: sha256-block has an instruction-count mode like the other benches, and the jwt-verify and sha256-block READMEs each keep a ranked list of next candidates.
    verification: node bench/sha256-block/run.mjs --instructions --rounds 1 && npm run lint
    status: pending
    issue: 1195
    todos:
      - id: s10-sha-instructions
        content: Add a cachegrind --instructions mode to bench/sha256-block/run.mjs matching bench/http1-request/run.mjs; the verification command fails today with "unknown option --instructions" and must pass after — see CI S10 — close the stdlib-microbench reporting gaps
        status: pending
      - id: s10-ranked-lists
        content: Add a ranked next-candidates section to bench/jwt-verify/README.md and bench/sha256-block/README.md — see CI S10 — close the stdlib-microbench reporting gaps
        status: pending
  - id: s11-console-log-write
    title: CI S11 — stop console.log interleaving between prefork workers
    goal: Two workers printing one line each on a shared pipe never interleave, by one write per console.log or by a waitFor that accepts the token without a whole line.
    verification: node tests/run.js c-symbols && node tests/run.js budget && node tests/run.js performance && node tests/nish-cmp.js --no-sidecars
    status: pending
    labels: [needs-decision]
    issue: 1904
    todos:
      - id: s11-decide
        content: Record the owner's choice among the options in CI S11's decision block — see CI S11 — stop console.log interleaving between prefork workers
        status: pending
      - id: s11-implement
        content: "Option 1: make console.log one write in runtime/runtime.c, with a tests/run.js check whose two writers on one pipe fail when the write is split again, and move tests/runtime-budgets.js and docs/wp7-runtime.md if .text grows — see CI S11 — stop console.log interleaving between prefork workers"
        status: pending
  - id: s12-chacha20-link
    title: CI S12 — find why bench/chacha20.ts stops at the link in the ECC-9 sweep
    goal: bench/chacha20.ts builds and links in the sweep that ECC-9 runs, or the reason it cannot is recorded with an issue.
    verification: node docs/check-links.mjs
    status: done
    issue: 2002
    todos:
      - id: s12-reproduce
        content: "Done: ECC-9 in docs/security/crypto-ecc.md records the cause. bench/chacha20.ts needs the C kernel that bench/chacha20.mjs links in (bench/chacha20/kernel.c through scripts/build.sh), which the sweep's plain --link does not pass — see CI S12 — find why bench/chacha20.ts stops at the link in the ECC-9 sweep"
        status: done
---

# CI and test-suite health — flakes, gaps and the critical path

## Context
No roadmap page. These are the open issues from closed feature runs about CI, flaky tests and measurement gaps. Where an issue's own text is already partly done on main, the stage says what is left.

## CI S1 — keep shard 8's test summary when the job log is truncated
**Done.** #1836 is closed. The cause was a non-blocking stdout: `process.exit` dropped the queued tail of the suite's output. #2835 (`037ded0c5`, "write every line of the suite's output before it exits") fixed it in `tests/stdio.js`, which `tests/run.js` imports, and the `stdio:` checks pin it. #2005 (`a69e2391a`) keeps each shard's results in the step summary: the Test step of `.github/workflows/ci.yml` tees into `$RUNNER_TEMP/test.log` and fails when the summary line is missing, and `scripts/ci-test-summary.mjs` writes `GITHUB_STEP_SUMMARY`.

## CI S2 — bring the critical path back under 11 minutes
#1466 was written when shard 1 was the longest job (12.0 to 12.4 min, target 11). That is stale. The three most recent green main runs checked (50708601977, 50700269519, 50660716694) had a longest job of 21.3 min (test shard 7/9), 23.0 min (test shard 3/9) and 20.1 min (nish-cmp x86_64). The test job now has nine shards dealt by cost (`tests/shard-costs.json`, `scripts/shard-costs.mjs`). The golden cases are still dealt round-robin (`tests/nish/run.ts` `casesHere`). So the first step is to measure again and name the job that sets the path; shard 1 may no longer be it.
The issue's finding about cancelled main runs is settled: `ci.yml`'s concurrency group cancels a superseded plain main push on purpose, since the merge queue tests it. Criteria 1 to 3 (file-server and crypto-bench ten runs under load) were never exercised on merged main.
The ci-under-10 run (tracker #1791) left its first criterion unmet: five or more green PR runs, each under 10 minutes. This stage owns that goal too. CLAUDE.md's "about 10 minutes wall" for the shards does not match the runs above.

Likely files: `tests/shard-costs.json`, `tests/nish/run.ts`, `.github/workflows/ci.yml`.

## CI S3 — find why net_relay and net_relay_f64 identity checks fail intermittently on CI
#1689: `link/net_relay_f64` failed on two spec-only PRs. The sweep's comment lists five failing runs, all in `identityChecks` (`tests/link/net_relay/setup.ts`) through `relayLoadPem` or `RelayWatch`. Ruled out: shared build paths, threads, short I/O, P-256 randomness, CPU dispatch. 200 serial runs under load gave 0 failures here. Next step in the comment: capture the real `id.error` text and file bytes in CI. `identityChecks` still prints only booleans. Fix the race, no retry. Shards are now dealt by cost, so the failure is no longer tied to shard 3.
Likely files: `tests/link/net_relay/setup.ts`, `examples/relay/identity.ts`.

## CI S4 — decide whether spawnPipedWithin kills a timed-out child's descendants
#1401: `spawnPipedWithin(["sh","-c","sleep 1000"], ...)` answers -3 and kills `sh`, but dash's forked `sleep` survives. By design only the child's pid is killed (RT-19, RT-49). `runtime/nish.d.ts` already says a grandchild is not killed; no guide page says so. RT-49 tells a caller that needs the tree gone to "run the child in its own group and kill it there", but Nish has no `setsid`, `setpgid` or subreaper call, and `kill` refuses a pid of 0 or below (RT-19). A Nish caller cannot follow that advice.
Likely files: `docs/guide/using-nish/standard-library.md`, `docs/security/runtime.md`, `runtime/nish.d.ts`.

### Decision needed — what a deadline kill reaches

1. **(Recommended)** Keep the pid-only kill. Add a guide line, and replace RT-49's group advice with what a caller can do: `exec` in the shell command (`sh -c 'exec sleep 1000'`) or run the program directly. No runtime change.
2. An opt-in process group for the child and a group kill on the deadline path. This needs new runtime code, a new record against RT-19 (a group kill reaches processes the program never started when the child shares the caller's group), and a Ctrl-C trade-off, since a child in its own group no longer gets the terminal's SIGINT.

If this is skipped, the stage takes option 1.

## CI S5 — make net_prefork step 7's reaped check able to fail
#1333: `let reaped = !signal(foreign, 0)` in `tests/link/net_prefork/main.ts` cannot fail when the driver reaps the supervisor before it reads `"d"`, because the orphans then go to init. The comment above that line says so ("Once the wait has reaped the supervisor instead, its orphans went to init, and this check cannot fail"). The supervisor sends `"d"` after `preforkWith` returns and then holds only for a fixed 1000 ms. The reap the check covers is `waitPid(-1, 1)` in `reap` in `std/net/prefork.ts`.

### Decision needed — how the reaped check is made to fail

1. **(Recommended)** Close it in the test, with no new builtin. Keep the supervisor alive until the driver has run the check, instead of a fixed pause, and have the driver print false when it reaped the supervisor before it read `"d"`. Then a child left unreaped is always a zombie that answers `kill(pid, 0)`. Untried. It holds only if the mutant that makes `reap` wait only for its own workers fails the check on every run.
2. Make the driver a child subreaper (`prctl(PR_SET_CHILD_SUBREAPER)`). This needs a new builtin, its capability, and its security record.
3. Accept the gap as recorded in the comment.

If this is skipped, the stage takes option 1. If it cannot be built, the stage records option 3 on the issue.

## CI S6 — pin the refusal of shift and bitwise operators in a constant table
**Retired.** The refusal this stage would pin is gone. #2911 (`5869a18c`) made shifts and bitwise operators fold in constants and in table elements; `tests/cases/const_bitwise` and `tests/cases/const_table_narrow_shift` pin the accepted form. #1640 was closed on 2026-12-14 on the owner's decision in #2917. #1837 still lists the gap and should drop it.

## CI S7 — drop the no-turbo-fast-api-calls flag once Node fixes WASI fast calls
#732: `examples/wasi-host.mjs` sets `--no-turbo-fast-api-calls` because Node 22's WASI segfaults inside a fast API call (nodejs/node#46777, #53087, both closed stale, no fix). Node 24 only stops crashing. `ci.yml` and the other workflows now pin Node 26.13.1; only `rebuild.yml` pins 22.23.4. So the recheck can run on CI's Node today. Deferred until a Node release stops reporting uvwasi allocations from inside a fast call; the issue recommends keeping the flag even on Node 24.
Likely files: `examples/wasi-host.mjs`.

## CI S8 — re-measure the nish/sqlite link cost after the adapter change
#1822: `docs/sqlite-cursor.md` "The build decision" has rows at `4d0faa4b` and `3765b270`; #1801 (`9996c9b1`) changed `runtime/sqlite/nish-sqlite.c` afterwards. Repeat the measurement with the same program, both profiles, cold and cached, and add a row. The existing rows are one cold sample per profile. The new row follows CLAUDE.md's rules for a measurement table: 5 or more interleaved rounds, each side's median and spread, the A-vs-A band, the CPU model string, and a commit main can reach.
Likely files: `docs/sqlite-cursor.md`, `bench/sqlite/run.mjs`.

## CI S9 — decide what the speed-link-lto record still owes
#915. Criterion 1: ThinLTO and native runtime objects lack performance and size-report figures. In #907's body (there is no design note in the repo), native runtime objects linked in 9.61 s cold and gave a 738400 B executable, against 8.16 s and 931576 B for the partitions option that was taken.
Criterion 4 is settled on main. `README.md` no longer has the old line about link flags. `std/README.md` (now line 422) says "link with `-flto -Wl,--gc-sections`", which is still true. `docs/ARCHITECTURE.md` names `-Wl,--lto-partitions=<cores>` in the speed profile row.
Criterion 6 asks for a merged `Measured:` trailer. That cannot be edited in history, as #1195 item 2, so it is dropped. Also unexercised: macOS ld64, the GNU ld fallback, core counts other than 4.

### Decision needed — the native-runtime-objects option

1. **(Recommended)** Measure the native-runtime-objects option, alone and with lld partitions, on the performance section, the instruction counts and the size report. Its executable is a fifth smaller. Measuring it is the only way to know whether it holds the gate.
2. Accept the record as it is, and close criterion 1 with a note on the issue.

If this is skipped, the stage takes option 1.

## CI S10 — close the stdlib-microbench reporting gaps
#1195 items 1 and 3. `bench/jwt-verify/run.mjs` now prints max and spread, so that part is done. Still open: `bench/sha256-block/run.mjs` has no instruction-count mode (it answers "unknown option" to anything but `--rounds`, `--binary`, `--cpu`, `--avx2`, `--validate` and `--variant`). The jwt-verify README has "Not pursued" and "Built and dropped" sections but no ranked list, and the sha256-block README has none. Item 2 (band figures in past `Measured:` trailers) cannot be edited in history and is dropped. Items 4 and 6 were done per the triage comment (std_cli_args timing, closed PR).
Likely files: `bench/sha256-block/run.mjs`, `bench/jwt-verify/README.md`, `bench/sha256-block/README.md`.

## CI S11 — stop console.log interleaving between prefork workers
#1195 item 5: `console.log` writes text and newline as two `write(2)` calls, so two prefork workers on one pipe printed `listening 40413listening 40413` and failed `postgres-live` `tfb` on #1192. Reproduces from the 0.33.0 seed. The triage comment marks it as needing a decision. `postgres-live` is not a `tests/run.js` section; it is `node tests/postgres/live/run.mjs tfb`, which needs a live Postgres (CI's postgres-live job).

### Decision needed — where the interleaving is fixed

1. **(Recommended)** One write per `console.log` in `runtime/runtime.c`. This fixes the root cause for every program, not only the test. It is a runtime change, so it runs `c-symbols`, `budget`, `performance` and nish-cmp, and it moves `tests/runtime-budgets.js` and `docs/wp7-runtime.md` if `.text` grows.
2. A `waitFor` in `tests/postgres/live/run.mjs` that accepts the token without a whole line. Test only; user programs still interleave.

If this is skipped, the stage takes option 1.

## CI S12 — find why bench/chacha20.ts stops at the link in the ECC-9 sweep

**Done.** The WP48 S3 rule run (tracker #1776) swept 1098 programs and 1097 built. ECC-9 in `docs/security/crypto-ecc.md` already records why `bench/chacha20.ts` did not: it needs the C kernel that `bench/chacha20.mjs` links in (`bench/chacha20/kernel.c`, through `scripts/build.sh`), and the sweep's plain `--link` does not pass it. Nothing in the compact rule or the toolchain is at fault. #2002 can close with that pointer.
