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
    goal: Three green main runs show the longest job, test shards and nish-cmp included, at 11 minutes or less, test spread at 3.5 or less, and five green PR runs each show a longest job of 20 minutes or less.
    verification: node tests/run.js ci-scope && node tests/run.js link-results && npm run lint
    status: pending
    issue: 1466
    todos:
      - id: s2-measure-now
        content: Read the job times of the last five green main runs, name the job that sets the critical path in each, and record them in docs/wp10-ci.md and the PR body before changing any cost — see CI S2 — bring the critical path back under 11 minutes
        status: pending
      - id: s2-shardone-cost
        content: Measure shardOne in tests/shard-costs.json including the shard-1-only tail steps of .github/workflows/ci.yml, refit with node scripts/shard-costs.mjs, or move some of those steps to other shards — see CI S2 — bring the critical path back under 11 minutes
        status: pending
      - id: s2-golden-deal
        content: "Done in #3662 (d7ec2ffb7): tests/nish/run.ts deals the golden cases with dealByCost and tests/runner-costs.json — see CI S2 — bring the critical path back under 11 minutes"
        status: done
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
    goal: The guide says a grandchild survives a deadline kill, and RT-49 names what a Nish caller can do about it (exec in the shell command, or run the program directly), with no runtime change.
    verification: node tests/run.js io_spawn_piped_within && node scripts/security-scope.mjs && npm run lint && node docs/check-links.mjs
    status: pending
    issue: 1401
    todos:
      - id: s4-decide
        content: Record the owner's decision on the issue and act on it — see CI S4 — decide whether spawnPipedWithin kills descendants
        status: completed
      - id: s4-docs
        content: "Option 1: add a line on the surviving grandchild to the guide page that names spawnPipedWithin, keep the runtime/nish.d.ts doc comment, and replace RT-49's advice to run the child in its own group (Nish has no call for that) with the rewrites a caller can make: exec in the shell command, or run the program directly — see CI S4 — decide whether spawnPipedWithin kills descendants"
        status: pending
  - id: s5-prefork-reaped
    title: CI S5 — make net_prefork step 7's reaped check able to fail
    goal: The reaped assertion in tests/link/net_prefork/main.ts fails on every run in which std/net/prefork.ts leaves a child unreaped, shown by a mutant of reap that waits only for the supervisor's own workers.
    verification: node tests/run.js net_prefork
    status: pending
    issue: 1333
    todos:
      - id: s5-decide
        content: Record the owner's choice among the options in CI S5's decision block — see CI S5 — make net_prefork step 7's reaped check able to fail
        status: completed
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
    status: done
    issue: 1822
    todos:
      - id: s8-measure
        content: Repeat the design note's link-cost measurement of the same program on current main for debug and speed, cold and cached, in 5 or more interleaved rounds — see CI S8 — re-measure the nish/sqlite link cost
        status: done
      - id: s8-row
        content: Add the row naming the commit and CPU model to "The build decision" in docs/sqlite-cursor.md with the medians, spreads and A-vs-A band, and say if the cold link left the recorded spread — see CI S8 — re-measure the nish/sqlite link cost
        status: done
  - id: s9-link-lto-record
    title: CI S9 — decide what the speed-link-lto record still owes
    goal: The native-runtime-objects option has performance, size-report and instruction figures (alone, +thin, +partitions) in docs/BENCHMARKS.md, both READMEs name lld's --lto-partitions, and the record lists what is untested.
    verification: node docs/check-links.mjs && npm run lint
    status: pending
    issue: 915
    todos:
      - id: s9-native-objects
        content: "Option 1: measure the native-runtime-objects option, alone and with lld partitions, on the performance section, the instruction counts and the size report, and add the figures to docs/BENCHMARKS.md with the untested list (macOS ld64, the GNU ld fallback, core counts other than 4, the getconf and sysctl fallbacks), and name --lto-partitions in README.md (the clang and lld line) and std/README.md (the speed and size link flags; only speed under lld gets partitions) — see CI S9 — decide what the speed-link-lto record still owes"
        status: pending
  - id: s10-bench-reporting
    title: CI S10 — close the stdlib-microbench reporting gaps
    goal: sha256-block has an instruction-count mode like the other benches, and the jwt-verify and sha256-block READMEs each keep a ranked list of next candidates.
    verification: node bench/sha256-block/run.mjs --instructions --rounds 1 && npm run lint
    status: done
    issue: 1195
    todos:
      - id: s10-sha-instructions
        content: Add a cachegrind --instructions mode to bench/sha256-block/run.mjs matching bench/http1-request/run.mjs; the verification command fails today with "unknown option --instructions" and must pass after — see CI S10 — close the stdlib-microbench reporting gaps
        status: done
      - id: s10-ranked-lists
        content: Add a ranked next-candidates section to bench/jwt-verify/README.md and bench/sha256-block/README.md — see CI S10 — close the stdlib-microbench reporting gaps
        status: done
  - id: s11-console-log-write
    title: CI S11 — stop console.log interleaving between prefork workers
    goal: Two workers printing one line each on a shared pipe never interleave, because console.log emits its text and newline in one write(2) or writev(2).
    verification: node tests/run.js c-symbols && node tests/run.js budget && node tests/run.js performance && node tests/run.js instructions && node tests/nish-cmp.js --no-sidecars
    status: pending
    issue: 1904
    todos:
      - id: s11-decide
        content: Record the owner's choice among the options in CI S11's decision block — see CI S11 — stop console.log interleaving between prefork workers
        status: completed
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
  - id: s13-split-fixed-shards
    title: CI S13 — split the fixed work inside single shards
    goal: "No single dealt piece of tests/run.js holds a shard up: the sqlite-link and cross_link sections are dealt on their own, and what shard 1 always runs is cut to what cannot be dealt, with the shard count still nine."
    verification: node tests/run.js ci-scope && node tests/run.js link-results && npm run lint
    status: pending
    issue: 3683
    todos:
      - id: s13-decide
        content: "Done: the owner chose \"Split both, keep nine\" on #3683. Split the sqliteLink section and shard 1's fixed work, with no extra runners — see CI S13 — split the fixed work inside single shards"
        status: completed
      - id: s13-sqlite-link
        content: "Make sqlite-link and cross_link dealt groups of their own, and leave only the windows section pinned to shard 3. Keep the key sqliteLink on whichever group stays pinned, so the .github/workflows/ci.yml comment that names it stays true and ci.yml needs no edit — see CI S13 — split the fixed work inside single shards"
        status: pending
      - id: s13-shard-one
        content: "Name from CI job logs which of shard 1's undealt sections and LINK_READ_LATER programs cost the most of shardOne, and move the costly ones into dealt groups, each with the link programs whose output it reads. A dealt group writes only under a directory of its own — see CI S13 — split the fixed work inside single shards"
        status: pending
      - id: s13-costs
        content: "Give every new group a recognizer in scripts/shard-costs.mjs and a cost in tests/shard-costs.json taken from CI job logs, and lower the costs of the groups that shrank — see CI S13 — split the fixed work inside single shards"
        status: pending
      - id: s13-guard
        content: "Land a check that fails when a section is in no shard or in two, for the new groups and for what is left in shard 1, and see it fail once with a group dropped and once with a group repeated — see CI S13 — split the fixed work inside single shards"
        status: pending
      - id: s13-docs
        content: "Update the shards text in docs/wp10-ci.md: the new groups, the projected cost of each shard before and after, and that nine shards are still expected to miss 11 minutes — see CI S13 — split the fixed work inside single shards"
        status: pending
  - id: s14-guide-deadline-children
    title: "CI S14 — say in the guide that a killed program's own children keep running"
    goal: "The standard-library guide says that processes the killed program itself started can keep running after a deadline, also with exec or a direct run."
    verification: npm run lint && node docs/check-links.mjs
    status: pending
    issue: 3686
    todos:
      - id: s14-decide
        content: "Done: the owner chose \"Add the sentence\" on #3686 — see CI S14 — say in the guide that a killed program's own children keep running"
        status: completed
      - id: s14-sentence
        content: "Add one sentence to the deadline paragraph after spawnPipedWithin in docs/guide/using-nish/standard-library.md, true of what RT-49 in docs/security/runtime.md records — see CI S14 — say in the guide that a killed program's own children keep running"
        status: pending
---

# CI and test-suite health — flakes, gaps and the critical path

## Context
No roadmap page. These are the open issues from closed feature runs about CI, flaky tests and measurement gaps. Where an issue's own text is already partly done on main, the stage says what is left.

**Shared (append-only):** `tests/run.js`

**Generated, regenerated by whichever stage moves them:** `tests/self/goldens/checked/**`, `docs/reference/**`, `docs/IR_COOKBOOK.md`, `examples/break-web/help.ts`, `docs/site/break/**`, `demos/manifest.json`

## CI S1 — keep shard 8's test summary when the job log is truncated
**Done.** #1836 is closed. The cause was a non-blocking stdout: `process.exit` dropped the queued tail of the suite's output. #2835 (`037ded0c5`, "write every line of the suite's output before it exits") fixed it in `tests/stdio.js`, which `tests/run.js` imports, and the `stdio:` checks pin it. #2005 (`a69e2391a`) keeps each shard's results in the step summary: the Test step of `.github/workflows/ci.yml` tees into `$RUNNER_TEMP/test.log` and fails when the summary line is missing, and `scripts/ci-test-summary.mjs` writes `GITHUB_STEP_SUMMARY`.

## CI S2 — bring the critical path back under 11 minutes
#1466 was written when shard 1 was the longest job (12.0 to 12.4 min, target 11). That is stale. The three most recent green main runs checked (50708601977, 50700269519, 50660716694) had a longest job of 21.3 min (test shard 7/9), 23.0 min (test shard 3/9) and 20.1 min (nish-cmp x86_64). The test job now has nine shards dealt by cost (`tests/shard-costs.json`, `scripts/shard-costs.mjs`). The golden cases are dealt by cost too, since #3662 (`dealByCost` in `tests/nish/run.ts`). So the first step is to measure again and name the job that sets the path; shard 1 may no longer be it.
The issue's finding about cancelled main runs is settled: `ci.yml`'s concurrency group cancels a superseded plain main push on purpose, since the merge queue tests it. Criteria 1 to 3 (file-server and crypto-bench ten runs under load) were never exercised on merged main.
The ci-under-10 run (tracker #1791) left its first criterion unmet: five or more green PR runs, each under 10 minutes. This stage owns that goal, with the owner's new figure: on #3684 the owner set at most 20 minutes for a passing pull request run's longest job, in place of 10. The 11-minute target for `main` was not changed by that answer. CLAUDE.md's "about 10 minutes wall" for the shards does not match the runs above.

**Measured on 2026-12-23**, over 26 green runs since the rebalance in #3862: the longest shard's median is 21.4 min, and 5 of the 26 runs were at 20 or less. The mean shard of a run is 17.0 min (15.2 to 19.7). Medians for shards 1 to 9 are 19.4, 18.4, 16.2, 15.6, 15.2, 18.5, 15.1, 15.4 and 17.2 min, so shards 1, 2 and 6 are dealt too much. A simulation with the residual noise seen (sd 12.8%) puts the longest shard at 20 or less in half of runs after a perfect refit, and in 92% if each shard also loses 2 minutes of work. So the refit comes with cheaper tests: setup is about a minute of a shard, and the rest is the suite. The largest costs are `shardOne` (594 s), the link programs (2506 s over 1993 entries), `selfHosting` (393), `sqliteObjects` (372) and `sqliteLink` (299). No simulated run came near 11 minutes with nine shards.

Make expensive checks cheaper without weakening one: no check is dropped, skipped or given a shorter soak than it needs. Do not move or restructure sections of `tests/run.js`, which every other run appends to. Update CLAUDE.md's stale wall time only in the PR body's notes, since that file is not owned here.

**Owns:** `tests/shard-costs.json`, `tests/runner-costs.json`, `scripts/shard-costs.mjs`, `tests/nish/run.ts`, `docs/wp10-ci.md`

**Held** until #3964 is closed (the owner's decision on #1466, 2026-12-24). The stage is then planned again, for the pull request target only; nothing here is built before that.

The PR says `Part of #1466` and `Part of #3684`: it cannot claim the `main` target.

The PR's own CI run is this stage's done signal: longest job and shard spread read from it go in the PR body. The three-main-run and five-PR-run figures can only be read after the merge, so the run's acceptance checks them. `scripts/shard-costs.mjs` is checked by printing its table from the unzipped logs of three or more green runs. PR #3597 also edits `tests/run.js`.

## CI S3 — find why net_relay and net_relay_f64 identity checks fail intermittently on CI
#1689: `link/net_relay_f64` failed on two spec-only PRs. The sweep's comment lists five failing runs, all in `identityChecks` (`tests/link/net_relay/setup.ts`) through `relayLoadPem` or `RelayWatch`. Ruled out: shared build paths, threads, short I/O, P-256 randomness, CPU dispatch. 200 serial runs under load gave 0 failures here. Next step in the comment: capture the real `id.error` text and file bytes in CI. `identityChecks` still prints only booleans. Fix the race, no retry. Shards are now dealt by cost, so the failure is no longer tied to shard 3.
**Owns:** `tests/link/net_relay/**`, `tests/link/net_relay_f64/**`, `examples/relay/identity.ts`, `docs/wp48-layout-survey.txt`, `scripts/old-idioms.txt`

If the captured evidence puts the race in `std/net/**` or `runtime/**`, that is outside this stage: land the capture, name the cause, and open the PR body with `Blocked:` and the file it needs. The `examples-strict` plan's S9 (#2495, not started; branch `feature/examples-strict/s9-relay`, no PR) owns the same relay files. This stage goes first and that one rebases onto it.

## CI S4 — decide whether spawnPipedWithin kills a timed-out child's descendants
#1401: `spawnPipedWithin(["sh","-c","sleep 1000"], ...)` answers -3 and kills `sh`, but dash's forked `sleep` survives. By design only the child's pid is killed (RT-19, RT-49). `runtime/nish.d.ts` already says a grandchild is not killed; no guide page says so. RT-49 tells a caller that needs the tree gone to "run the child in its own group and kill it there", but Nish has no `setsid`, `setpgid` or subreaper call, and `kill` refuses a pid of 0 or below (RT-19). A Nish caller cannot follow that advice.
**Owns:** `docs/guide/using-nish/standard-library.md`, `docs/security/runtime.md`, `docs/security/README.md`

**Model:** sonnet

### Decided — the deadline kill stays pid-only

The owner's answer on #1401. The deadline kill stays pid-only. Add the guide line saying a grandchild survives the kill, and replace RT-49's advice with what a caller can do: `exec` in the shell command (`sh -c 'exec sleep 1000'`), or run the program directly. No runtime change; #1401 closes once that lands.

The guide claims no more than this gives: the killed pid is then the program itself, and any children that program starts still survive. PRs #3609, #3608 and #3544 also edit the guide page.

## CI S5 — make net_prefork step 7's reaped check able to fail
#1333: `let reaped = !signal(foreign, 0)` in `tests/link/net_prefork/main.ts` cannot fail when the driver reaps the supervisor before it reads `"d"`, because the orphans then go to init. The comment above that line says so ("Once the wait has reaped the supervisor instead, its orphans went to init, and this check cannot fail"). The supervisor sends `"d"` after `preforkWith` returns and then holds only for a fixed 1000 ms. The reap the check covers is `waitPid(-1, 1)` in `reap` in `std/net/prefork.ts`.

**Owns:** `tests/link/net_prefork/**`

### Decided — the test closes the gap

The owner's answer on #1333. In step 7 the stubborn supervisor waits, bounded, for the driver's ack that it has run the `signal(pid, 0)` probes, instead of sleeping a fixed second after `"d"`. A driver whose wait ended by reaping the supervisor before it read `"d"` prints false (check not performed), never a vacuous true. It lands with a mutant that stops the supervisor reaping orphans and turns the check red. Test-only: no subreaper builtin.

The mutant: `reap` waits only for the supervisor's own workers instead of `waitPid(-1, 1)`, so orphans stay unreaped. Removing the `reap` calls outright is not usable, because `reap` also lowers `this.running`, which ends the supervisor's loops. `std/net/prefork.ts` is not owned: apply the mutant to a scratch copy of the tree, record the red output in the PR body, and commit no change to that file.

## CI S6 — pin the refusal of shift and bitwise operators in a constant table
**Retired.** The refusal this stage would pin is gone. #2911 (`5869a18c`) made shifts and bitwise operators fold in constants and in table elements; `tests/cases/const_bitwise` and `tests/cases/const_table_narrow_shift` pin the accepted form. #1640 was closed on 2026-12-14 on the owner's decision in #2917. #1837 still lists the gap and should drop it.

## CI S7 — drop the no-turbo-fast-api-calls flag once Node fixes WASI fast calls
#732: `examples/wasi-host.mjs` sets `--no-turbo-fast-api-calls` because Node 22's WASI segfaults inside a fast API call (nodejs/node#46777, #53087, both closed stale, no fix). Node 24 only stops crashing. `ci.yml` and the other workflows now pin Node 26.13.1; only `rebuild.yml` pins 22.23.4. So the recheck can run on CI's Node today. Deferred until a Node release stops reporting uvwasi allocations from inside a fast call; the issue recommends keeping the flag even on Node 24.
Likely files: `examples/wasi-host.mjs`.

## CI S8 — re-measure the nish/sqlite link cost after the adapter change
#1822: `docs/sqlite-cursor.md` "The build decision" has rows at `4d0faa4b` and `3765b270`; #1801 (`9996c9b1`) changed `runtime/sqlite/nish-sqlite.c` afterwards. Repeat the measurement with the same program, both profiles, cold and cached, and add a row. The existing rows are one cold sample per profile. The new row follows CLAUDE.md's rules for a measurement table: 5 or more interleaved rounds, each side's median and spread, the A-vs-A band, the CPU model string, and a commit main can reach.
Method: link `tests/link/sqlite_link/main.ts` with `--link`, debug and speed, once with an empty SQLite cache entry and once cached, alternating two compilers and runtimes: before is the parent of `9996c9b1`, after is the commit measured on main. A second copy of the before side gives the A-vs-A band. Put it in a new script, `scripts/sqlite-link-cost.mjs`, taking `--base <rev>` and `--rounds <n>`, so the figure can be rerun from main; `bench/` is held by other runs (#3621's s17 owns `bench/**`, #3865's sqlite-build owns `bench/sqlite/run.mjs`), so read its `--base` worktree code but do not edit it. The before commit is `abadc9f9c205866485abab7fae5cd6e7bbd087dc`. The compare API shows `4d0faa4b` and `9996c9b1` are ancestors of main and `3765b270`, which the existing "after" rows name, is not: say so beside the table and name the squash commit that landed it. This container's clone is shallow, so check ancestry with `gh api repos/amritk/nish/compare/<sha>...main`, not `git merge-base`.
**Owns:** `docs/sqlite-cursor.md`, `scripts/sqlite-link-cost.mjs`

## CI S9 — decide what the speed-link-lto record still owes
#915. Criterion 1: ThinLTO and native runtime objects lack performance and size-report figures. In #907's body (there is no design note in the repo), native runtime objects linked in 9.61 s cold and gave a 738400 B executable, against 8.16 s and 931576 B for the partitions option that was taken.
Criterion 4 is settled on main. `README.md` no longer has the old line about link flags. `std/README.md` (now line 434) says "link with `-flto -Wl,--gc-sections`", which is still true. `docs/ARCHITECTURE.md` names `-Wl,--lto-partitions=<cores>` in the speed profile row.
Criterion 6 asks for a merged `Measured:` trailer. That cannot be edited in history, as #1195 item 2, so it is dropped. Also unexercised: macOS ld64, the GNU ld fallback, core counts other than 4.

**Owns:** `docs/BENCHMARKS.md`, `README.md`, `std/README.md`

### Decided — measure it once and record it

The owner's answer on #915. Run the performance, size-report and instruction gates once on the native-runtime-objects option (alone, +thin, +partitions) and record the table. Name lld's `--lto-partitions` in `README.md` and `std/README.md`. The merged `Measured:` trailer meets criterion 6. List macOS ld64, the GNU ld fallback, core counts other than 4 and the `getconf`/`sysctl` fallbacks as untested in the record. The table lands in `docs/BENCHMARKS.md`, because #907's body is not a file in the repo.

"Once" means one pass of each gate per option. Each table still has 5 or more interleaved rounds, each side's median and spread, the A-vs-A band and the CPU model. `scripts/build.sh` has no switch for native runtime objects (only SQLite and gfx use `native_compile`), so the worker measures with an uncommitted edit of it and records that patch in the section. PRs #3544 and #3527 also edit `docs/BENCHMARKS.md`.

**Not held.** The owner decided on #915 on 2026-12-24 that this stage runs in the next run, without waiting for #3621, #3908 or #1466. The run adds its own section to each document. Conflicts with the open PRs on these files (#3527, #3544, #3836, #3857, #3670, #3758, #3763), and retaking the figures if other work changes the link options, are accepted. So the new `docs/BENCHMARKS.md` section goes at the end of the file and edits no other section, and each README edit is as small as the sentence it changes.

The three gates are `node tests/run.js performance`, `bench --instructions` and `npm run size-report`. Any figure copied from #907 is marked as from #907 and is not mixed into the new table. A gate that the experimental build cannot run is recorded as not run, with the reason, and never filled in from another option.

## CI S10 — close the stdlib-microbench reporting gaps
#1195 items 1 and 3. `bench/jwt-verify/run.mjs` now prints max and spread, so that part is done. Still open: `bench/sha256-block/run.mjs` has no instruction-count mode (it answers "unknown option" to anything but `--rounds`, `--binary`, `--cpu`, `--avx2`, `--validate` and `--variant`). The jwt-verify README has "Not pursued" and "Built and dropped" sections but no ranked list, and the sha256-block README has none. Item 2 (band figures in past `Measured:` trailers) cannot be edited in history and is dropped. Items 4 and 6 were done per the triage comment (std_cli_args timing, closed PR).
`bench/README.md` is not owned: PRs #3670, #3836 and #3857 edit it, and its entries for both benches stay true.

Merged in run 2 (#3921 and #3959 carry CI S8 and CI S10).

**Owns:** `bench/sha256-block/**`, `bench/jwt-verify/README.md`

## CI S11 — stop console.log interleaving between prefork workers
#1195 item 5: `console.log` writes text and newline as two `write(2)` calls, so two prefork workers on one pipe printed `listening 40413listening 40413` and failed `postgres-live` `tfb` on #1192. Reproduces from the 0.33.0 seed. The triage comment marks it as needing a decision. `postgres-live` is not a `tests/run.js` section; it is `node tests/postgres/live/run.mjs tfb`, which needs a live Postgres (CI's postgres-live job).

**Owns:** `runtime/runtime.c`, `tests/runtime-test.c`, `src/capabilities/c-symbols.ts`, `tests/runtime-budgets.js`, `docs/wp7-runtime.md`, `tests/nish-cmp.js`, `docs/security/runtime.md`, `docs/security/codegen.md`, `docs/security/crypto-k1.md`

**Depends on:** S4 (merged first)

### Decided — one write in the runtime

The owner's answer on #1904. `nish_write` in `runtime/runtime.c` emits a console.log's text and newline in one `write(2)` (a buffer or `writev`), which fixes every program. The tolerant `waitFor` in `tests/postgres/live/run.mjs` stays. The PR runs `c-symbols`, `budget`, `performance` and nish-cmp, and moves `tests/runtime-budgets.js` and its `docs/wp7-runtime.md` row if `.text` grows. A new libc call is reserved in `src/capabilities/c-symbols.ts`.

Merges after S4: both touch `docs/security/runtime.md`, where a line shift in `runtime/runtime.c` moves RT citations.

`tests/runtime-test.c` replaces `write` to test `EINTR` and short writes, and says "The newline is its own write"; it moves with the change, as does the comment above `nish_write_all`. `_WIN32` has no `writev` and needs its own path. A short write is still continued. The atomic guarantee holds for lines up to `PIPE_BUF` (4096 bytes, newline included), and the docs say so. No row of `bench/instructions.json` may rise: compare `node tests/run.js instructions` with the same run at the base commit. The two-writer check in `tests/run.js` fails when the write is split again. PRs #3609, #3608 (`tests/nish-cmp.js`) and #3544 (`tests/runtime-budgets.js`) touch the same files.

## CI S12 — find why bench/chacha20.ts stops at the link in the ECC-9 sweep

**Done.** The WP48 S3 rule run (tracker #1776) swept 1098 programs and 1097 built. ECC-9 in `docs/security/crypto-ecc.md` already records why `bench/chacha20.ts` did not: it needs the C kernel that `bench/chacha20.mjs` links in (`bench/chacha20/kernel.c`, through `scripts/build.sh`), and the sweep's plain `--link` does not pass it. Nothing in the compact rule or the toolchain is at fault. #2002 can close with that pointer.

## CI S13 — split the fixed work inside single shards

**Owns:** `tests/run.js`, `tests/shard-costs.json`, `tests/runner-costs.json`, `scripts/shard-costs.mjs`, `scripts/ci-test-summary.mjs`, `tests/link-results.js`, `tests/nish/run.ts`, `docs/wp10-ci.md`

Follow-up #3683, after CI S2 (#3662). The owner's choice is "Split both, keep nine": the longest shard gets shorter and probably stays above 11 minutes. The 11-minute target stays with #1466. The PR does not claim it.

- `sqliteLink` costs 587 s as one piece because three sections share one pin: sqlite-link, cross_link and windows. Only windows needs the pin, for the shard where `ci.yml` installs mingw-w64 and Wine.
- `shardOne` costs 503 s: everything after the stop in `tests/run.js` that is not dealt, plus the `LINK_READ_LATER` programs.
- Out of scope: a tenth shard, `.github/`, `CLAUDE.md`, `AGENTS.md`, and any change to what a check asserts. A split that needs one of these is reported in the PR body, not made.
- Other open PRs edit `tests/run.js`, so wrap or move whole blocks unchanged, and do not reindent or rewrite what is inside them.
- This changes the structure of the suite, so `CLAUDE.md` asks for one full local `npm test`. Its check count, and the nine CI shards' counts added up, are compared with `main`'s and stated in the PR body.
- Depends on CI S11 for merge order only: both edit `tests/run.js`, and S11 lands first.

## CI S14 — say in the guide that a killed program's own children keep running

**Owns:** `docs/guide/using-nish/standard-library.md`

Follow-up #3686. The owner's choice is "Add the sentence": one sentence in the guide, so readers know processes can be left running after a deadline.

- The paragraph after `spawnPipedWithin` already says that a shell's grandchild outlives the shell, and advises `exec` or running the program directly. It does not say that this only covers the program itself: processes that program started keep running after the deadline.
- Check the sentence against `runtime/` and RT-49 in `docs/security/runtime.md`. It covers the deadline kill only, and does not say that every such process survives.
- Out of scope: any change to the runtime, `std/`, a security record or another guide page.

## Acceptance criteria

1. After the merge, three consecutive green main CI runs each show their longest job, test shards and nish-cmp included, at 11 minutes or less, and a spread between test shards of 3.5 or less.
2. Five green pull request CI runs after the merge each show a longest job of 20 minutes or less.
3. A failing `net_relay` identity check prints the error text and the file bytes it read, and `net_relay` and `net_relay_f64` pass on main.
4. A reader of the standard library guide learns that a grandchild survives a `spawnPipedWithin` deadline kill and what to write instead; following it, the pid the deadline kills is the program itself, and the guide says that program's own children still survive.
5. With `reap` in `std/net/prefork.ts` changed to wait only for the supervisor's own workers, `node tests/run.js net_prefork` fails; unchanged, it passes.
6. `docs/sqlite-cursor.md` shows the link cost after `9996c9b1` for debug and speed, cold and cached, with rounds, median, spread, band and CPU model.
7. `docs/BENCHMARKS.md` shows performance, size and instruction figures for the native-runtime-objects option alone, with thin LTO and with partitions, and lists what was not tested; `README.md` and `std/README.md` name `--lto-partitions`.
8. `node bench/sha256-block/run.mjs --instructions --rounds 1` prints instruction counts, and the jwt-verify and sha256-block READMEs each show a ranked list of next candidates.
9. Two processes printing lines of at most 4096 bytes, newline included, with `console.log` to one pipe never produce a line that mixes the two, and one such `console.log` is one `write` or `writev` call under `strace`.
