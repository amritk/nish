---
name: Test runner speed — use the cores, stop repeating work
overview: A CI test shard averages about 17 minutes and the longest takes 21 to 24, mostly because the suite uses one or two of the runner's four cores and verifies identical modules again and again. Three stages remove the repeated work, run two shards side by side per job, and switch CI to that, without dropping a test.
stages:
  - id: s1-repeated-work
    title: Test runner S1 — verify each distinct module once and stop running net_window_s4 on nine shards
    goal: A run spawns llvm-as and opt once per distinct module content in the link programs, net_window_s4 runs in one shard, and every check name the suite printed before is still printed.
    verification: node tests/run.js verify-memo && node tests/run.js net_http1 && node tests/run.js net_window_s4 && node tests/run.js crypto_hmac && node tests/run.js ci-scope && node tests/run.js link-results && npm run check && npm run lint
    todos:
      - id: s1-verify-memo
        content: Memoise the per-module llvm-as and opt runs in runLinkProgram by tool, flags and SHA-256 of the module, never its path, for the length of one run, keeping only successes
        status: pending
      - id: s1-memo-test
        content: Add checks that two programs sharing a module spawn each tool once and print both PASS lines, that one changed byte spawns again, and that a refused module is reported under every program that emits it
        status: pending
      - id: s1-deal-window-s4
        content: Give net_window_s4 a DEALT_SECTIONS key, a dealtHere gate, a cost and a recognizer
        status: pending
      - id: s1-deal-guard
        content: Extend dealProblems so a new undealt section before the irDelegated statement fails, with the cheap ones that stay on every shard named in a list with their cost
        status: pending
  - id: s2-lanes
    title: Test runner S2 — a flag that runs a second shard beside the first
    goal: node tests/run.js --shard A/N --beside B/N runs both shards at once, the second in its own copy of the checkout, and reports the same checks and exit status as running them one after another.
    verification: node tests/run.js beside && node tests/run.js --seed build/seed/bin/nish --shard 3/18 --beside 12/18 && npm run check && npm run lint && npm run lint:dead
    todos:
      - id: s2-flag
        content: Add --beside to tests/run.js, with the copy, the second process and its logs in tests/beside.js
        status: pending
      - id: s2-timed-work
        content: Run each timed section and net_relay_soak beside a busy shard, and hold back until both shards finish every one whose result moves
        status: pending
      - id: s2-failures
        content: Pin that a second shard that fails, is killed or prints no summary fails the run, with a check for each
        status: pending
      - id: s2-measure
        content: Measure --beside against the same shards run in turn, with wall time, mean cores, peak memory and disk
        status: pending
      - id: s2-docs
        content: Document the flag and the two-shard local full run in .claude/testing.md
        status: pending
  - id: s3-ci-lanes
    title: Test runner S3 — run two shards per CI test job
    goal: Each of the nine test jobs runs two of eighteen shards side by side, under the same job names, and the longest test job of a green run is 15 minutes or less.
    verification: node tests/run.js ci.yml && node tests/run.js link-results && node tests/run.js ci-test-summary && npm run lint && node docs/check-links.mjs
    todos:
      - id: s3-workflow
        content: Pass --shard i/18 --beside i+9/18 in the Test step of .github/workflows/ci.yml, keeping the job names, the pinned shards and the steps that read test.log
        status: pending
      - id: s3-readers
        content: Teach the job summary, the link-results files and scripts/shard-costs.mjs to read two shards per job
        status: pending
      - id: s3-parity
        content: Compare the check names of a nine-shard run and an eighteen-shard run and explain every difference in the PR body
        status: pending
      - id: s3-docs
        content: Record the measured job times in docs/wp10-ci.md and correct the shard times and counts in every file S3 owns
        status: pending
---

# Test runner speed

## Context

The owner asked why the tests take so long, whether they can be sped up, whether redundant ones can go, and whether the runner itself can be faster.

A run is about 8,800 s of suite time, the median of three runs, dealt over nine jobs. The average test job takes about 17 minutes and the longest 21 to 24. Evening out the deal cannot get below the average, so either the total work or the use of the cores has to change. Measured on 2026-12-23 at 809e7150, in a 4-core, 15 GB container unless a CI log is named:

- **Most of the suite uses one core of four.** Sections call `spawnSync`, one check at a time. `net_window_s4` kept 1.06 cores busy over a complete run. Partial runs of `ct_asm`, `sqlite-link`, `emit-ts` and `wp95-gates` kept 1.04 to 1.19 busy. Link programs run two at a time (`defaultJobs()` in `tests/pool.js`) and kept 1.93 busy.
- **Separate slices overlap well.** `net_http1`, part of `emit-ts` and part of `ct_asm`, run at once in three checkouts, kept 2.7 to 3.7 cores busy with 8.7 GB in use at peak and no failure. `net_http1` took 133 s against 124 s alone. `net_window_s4` took 30.6 s beside `crypto_hmac` and 31.0 s alone.
- **Identical modules are verified again and again.** The 1,376 positive link programs emit 24,588 modules with 3,351 distinct contents. `llvm-as` and `opt -passes=verify` cost about 48 ms a pair. With one CI run's deal, 73% of the pairs repeat inside their own shard, about 850 core-seconds a run. Dealt over eighteen shards it is 65%, about 760. An unsharded local run repeats 86%.
- **One expensive section runs on all nine shards.** `net_window_s4` has no shard gate, so its 22 checks cost 151 to 169 s a run and need about a ninth of that. `dealProblems` misses it because it only looks after the `irDelegated` statement. About a dozen other blocks before that statement are ungated too (`net_tcp_connect`, `misuse`, `net_udp` and others), but together they cost only about 22 to 25 s a run.
- **Results are rarely replayed on a pull request.** In one shard of four pull request runs, none of 218 to 224 programs replayed. The cache key covers all of `std/`, `runtime/`, the compiler and `tests/run.js`, and 23 of the last 50 commits on `main` touched one of those.

**No test was found that adds nothing.** The obvious candidates, the 111 `_f64` twins (about 405 s together), check the `std/` modules under `--number-mode f64`, as `docs/wp26-stdlib.md` §4 asks. What is redundant is repeated work, and S1 removes that.

## Approach

Rewriting each serial section to use a pool would touch thousands of lines of a file that many open pull requests edit. The deal already splits the suite into independent shards, so the cheaper lever is to run two shards on one machine, each in its own checkout, because runs share `build/`. The second shard is a flag on the runner, not a separate driver: five checks in `tests/run.js` find or run CI's Test step by its `npm test -- … | tee` line, and that line and the shape of `test.log` stay as they are. Eighteen shards on nine jobs keeps the runner count and the job names.

Job `i` runs shard `i` in the workflow's own checkout and shard `i + 9` in a copy. The pinned shards (1, 2 and 3) therefore stay in the checkout whose binaries and log later steps read.

S1, then S2, then S3: S1 and S2 both edit `tests/run.js`, and S3 uses S2's flag.

## S1 — Verify each distinct module once and stop running net_window_s4 on nine shards

**Owns:** `tests/run.js`, `tests/shard-costs.json`, `scripts/shard-costs.mjs`, `tests/verify-memo.js`

- In `runLinkProgram`, the `verified` pool runs `llvm-as` and `opt -passes=verify` on each module. Put a memo in front of it, keyed by tool, flags and the SHA-256 of the file's bytes. The file's path stays out of the key, because each program writes its own copy. Store the promise, so two programs that reach one module together share a run. Drop an entry that fails, so each failing program gets its own message with its own path.
- The memo lives in memory for one run. It is not saved, so there is no key to go stale.
- Every PASS line stays, and each still means that this module's bytes passed.
- `net_window_s4` gets a `DEALT_SECTIONS` key. Take its cost from the CI logs, about 17 s. `scripts/shard-costs.mjs` refuses a section with no recognizer, so it needs one.
- The other ungated blocks before `irDelegated` cost about 1 to 2 s each and stay on every shard. List them by name with that reason, so that only a new one fails.
- The memo's checks live in a section selected by `verify-memo`.
- The new `dealProblems` rule needs its own failing specimen, as its other rules have.

## S2 — A flag that runs a second shard beside the first

**Owns:** `tests/beside.js`, `tests/run.js`, `tests/link-results.js`, `.claude/testing.md`

**Depends on:** S1

- `node tests/run.js --shard 3/18 --beside 12/18` runs shard 3 in this process as today, and shard 12 as a second `node tests/run.js` in a copy. It takes exactly one shard, so a run never has more than two. A full local run is `--shard 1/2 --beside 2/2`.
- **The copy** is a recursive copy of the checkout, `.git` and uncommitted edits included, because some checks call `git ls-files`. It lives at one fixed path per checkout under the system's temporary directory, outside the checkout, so that the link-results key (which covers the suite's `XDG_CACHE_HOME`) is the same on the next run.
- The copy is made after this process has its compiler, and takes `build/seed` and the built compiler with its key file, but nothing else from `build/`. The second shard therefore uses the same binary and builds none.
- **Output:** the first shard's lines and summary go to stdout unchanged. The second shard's go to `build/beside/<shard>-of-<n>.log`, and to a second file with a timestamp per line. After its own summary the first process waits, then prints one line with the second shard's counts and log path.
- **Exit status:** non-zero if either shard fails, or the second is killed or ends without its summary line. Stopping the first stops the second. Only a copy this flag made is removed.
- `--link-results <file>` gives the second shard `shard-<its number>.json` beside that file, as an absolute path. `--beside` joins the flags that `tests/link-results.js` leaves out of the key, and the lists in `tests/run.js` of flags that take a value.
- Timed work needs evidence before it shares a machine: `crypto-bench`, `realtime-bench`, the `ct_asm` timing checks and `net_relay_soak`. Run each five times beside a busy shard. One that fails, or whose figure leaves its usual range, goes on a held list: under `--beside` its shard leaves it out, and the first process runs it by its filter once both shards are done. A check fails if a held section never ran.
- The ungated network blocks S1 lists run in both shards at once. Confirm that none uses a fixed port or a fixed path outside `build/`.
- The `beside` section tests the flag with a stub suite it writes to a temporary directory. `tests/beside.js` takes the command to run as a parameter for that.
- **Exit:** if `--beside` takes more than 65% of the time of the same two shards run in turn, stop and report the figures on the PR rather than starting S3. Above that, a 23-minute job does not reach 15.

## S3 — Run two shards per CI test job

**Owns:** `.github/workflows/ci.yml`, `tests/run.js`, `tests/link-results.js`, `scripts/ci-test-summary.mjs`, `scripts/shard-costs.mjs`, `docs/wp10-ci.md`, `CLAUDE.md`, `AGENTS.md`, `CONTRIBUTING.md`, `.claude/orientation.md`, `.claude/testing.md`

**Depends on:** S2

- `.github/workflows/ci.yml`, `CLAUDE.md`, `AGENTS.md` and `.claude/` are sensitive paths.
- Job names stay `test (ubuntu-latest, shard N/9)`, so branch rules and `ci-gate` do not change. The check in `tests/run.js` that ties the matrix to the `/9` in the Test step is updated to tie it to the pairs: every shard of 18 runs in exactly one job.
- `test.log` is still what the step tees, so it holds the first shard's log and the steps that grep it for pinned shards' lines do not change. The other checks that read the Test step keep passing; the one that lists its filters (`--delegate-ir-checks`) learns that `--beside` takes a value.
- After the tee closes, the step prints the second shard's log to the console and runs the tail check on it too. The step gets a 20-minute limit, below the job's 25, so that a hung shard still reaches the summary and upload steps.
- `scripts/ci-test-summary.mjs` takes the second log as well and writes one block per shard, each named by its shard of 18.
- The link-results cache steps restore and save both of the job's files.
- `scripts/shard-costs.mjs` reads GitHub's timestamps. The first shard's lines are timed from the job log as now, `afterSuite` included. The second shard's come from its timestamped file, uploaded as an artifact, and the copy printed on the console is ignored. The fixtures in the `link-results` section move with it.
- `docs/wp10-ci.md` records the job times before and after, with the run ids.

## Decisions

- **No test is deleted.** None was shown to add nothing. If a later measurement finds one, it gets its own issue.
- **Side-by-side shards, not section rewrites.** They use the idle cores without editing the sections. Assumption: CI's runners overlap as well as the container did. S2's exit rule and S3's own CI run test that.
- **Two shards per job, not three.** Three slices used 8.7 GB of 15 GB in one sample, but one compile of the compiler can peak at about 2.2 GB and the elision check reached 11.1 GB at four jobs.
- **`defaultJobs()` stays as it is.** `--jobs 4` made `net_http1` about 19% and `crypto_hmac` about 31% faster, but two shards of two jobs already ask for all four cores.
- **The cost refit stays with #1466.** S1 adds one key and S3 changes only how the logs are read.
- **Overlap with live runs.** #3846 and #3915 also claim `tests/shard-costs.json` and `scripts/shard-costs.mjs`, and #3621 and #3915 claim `docs/wp10-ci.md`. The edits here are small. Whichever pull request merges second syncs `main`. S1 and S3 leave a comment on those issues before they open.
- **Job 1 may set the floor.** With today's costs, shard 1 of 18 is about 620 s and every other shard about 450 s, because `shardOne` (594 s) cannot be split. If job 1 is the one over 15 minutes, the fix is to deal some of `shardOne`, which is #1466's work.
- **Run:** merge each PR when its gate passes · report as a file · deadline 9 hours.
- **Pre-approved:** S2's edit to `.claude/testing.md` (the `--beside` flag and the two-shard local full run), and S3's edits to `.github/workflows/ci.yml` (two shards per `test` job), `CLAUDE.md`, `AGENTS.md`, `.claude/orientation.md` and `.claude/testing.md` (shard times and counts, and how to run the suite). The owner was asked about these files by name at sign-off. No other sensitive path is covered.
- **Approved:** by the owner, 2026-12-23, against main @ 809e7150800f00aac9dfbc2f45a077dd376efe30.

## Acceptance

1. In the latest green CI run at the head of S3's PR, with no link program replayed, the longest `test` job takes 15 minutes or less. If every run at that head replays, one is run with the link-results cache empty. Four runs sampled before this work had 21 to 24.
2. The set of check names over all shards of that run contains every name from a green run of the commit it branched from, except those listed with a reason in S3's PR body.
3. No test case, link program or check is deleted by the three PRs.
4. In that run's logs, the `net_window_s4` checks appear in exactly one shard.
5. `node tests/run.js` has a check that fails when a repeated module is verified twice, and one that fails when a refused module is reported under only one of the programs that emit it.
6. A second shard that fails, is killed or prints no summary makes `node tests/run.js --beside` exit non-zero, each pinned by a check.
7. The nine `test (ubuntu-latest, shard N/9)` job names are unchanged.

## Out of scope

- Splitting `tests/run.js` into files. Many open pull requests edit it.
- Narrowing the link-results cache key so that more pull requests replay. It could save more than anything here on a small change, but a wrong key hides a failure, so it needs its own plan.
- The `nish-cmp`, `runtime-net` and other jobs, and the refit in #1466.

## Tests

- S1: the memo's three checks and the `dealProblems` specimen, each run once with the change reverted.
- S2: a `beside` section with a stub suite that passes, fails, is killed and stops without a summary.
- S3: the workflow checks in `tests/run.js`, updated and run with the old spelling to see them fail.

## Verification

Each stage's `verification`, then that PR's own CI run with every shard's skip count read. These stages change the suite itself, so `CLAUDE.md` asks for one full local `npm test` in each PR. From S2 on, that run is `--shard 1/2 --beside 2/2`.
