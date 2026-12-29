---
name: Pull requests test only what they changed
overview: CI builds and runs a program only when its compiled output, its runtime or its test changed, instead of whenever a file it might read changed. Tests that do run share programs, and the SQLite test programs are built without optimisation. The same plan removes the shared files parallel runs keep colliding on, and measures whether that is enough for ten times as many agents.
priority: -90
issue: 4362
stages:
  - id: o1-unread-files
    title: A file no test reads runs no tests
    goal: A new reference file, an unread document or a new link program stops selecting all nine shards
    verification: node tests/run.js ci-scope
    issue: 4136
    todos:
      - id: o1-reference-dirs
        content: Give .refcache, rfcs, specs and tests/json-schema-suite a rule in scripts/ci-scope.mjs that selects only the sections reading them — see A file no test reads runs no tests
        status: pending
      - id: o1-unread-docs
        content: Answer "read by nothing" for a document no recorded section opens, with a check that fails once a section starts opening it — see A file no test reads runs no tests
        status: pending
      - id: o1-new-link-program
        content: Make a new tests/link directory select its own program and nothing else — see A file no test reads runs no tests
        status: pending
      - id: o1-declarations
        content: Make a tests/nish-cmp declaration select the nish-cmp job and the section that checks declarations, not nine shards — see A file no test reads runs no tests
        status: pending
      - id: o1-replay
        content: Replay the recorded pull requests before and after and put both shard totals in docs/wp10-ci.md — see A file no test reads runs no tests
        status: pending
  - id: o2-compare-with-base
    title: Compare compilers with the pull request's starting point
    goal: The nish-cmp job reports only the output this pull request moved, and the Release PR still compares with the last release
    verification: node tests/run.js ci-scope && node tests/run.js selfhost
    issue: 4363
    todos:
      - id: o2-base-compiler
        content: Build the base commit's compiler in its own tree in the nish-cmp job and pass it as --reference — see Compare compilers with the pull request's starting point
        status: pending
      - id: o2-release-path
        content: Keep the release comparison on release/next, with a case that fails if either path is lost — see Compare compilers with the pull request's starting point
        status: pending
      - id: o2-declaration-check
        content: Refuse a new declaration that no difference in this comparison matches — see Compare compilers with the pull request's starting point
        status: pending
      - id: o2-flush
        content: Make tests/nish-cmp.js write all its output before it exits, with a case over a pipe — see Compare compilers with the pull request's starting point
        status: pending
      - id: o2-docs
        content: Restate the rule in .claude/selfhost.md, tests/nish-cmp/README.md and docs/wp10-ci.md — see Compare compilers with the pull request's starting point
        status: pending
  - id: o3-output-key
    title: A key for what a link program tests
    goal: One function says whether a link program would build and behave the same as it did in another tree, and a replay shows it misses no known failure
    verification: node tests/run.js output-key
    issue: 4364
    todos:
      - id: o3-key
        content: Write tests/output-key.js, which compiles a program and hashes everything its result depends on — see A key for what a link program tests
        status: pending
      - id: o3-cases
        content: Add the output-key section, which moves each input alone and requires a different key — see A key for what a link program tests
        status: pending
      - id: o3-moved
        content: Write scripts/output-moved.mjs, which lists the programs whose key differs between two trees — see A key for what a link program tests
        status: pending
      - id: o3-replay
        content: Replay 30 merges and every link failure of the last month against it and commit the table to docs/ci-by-output.md — see A key for what a link program tests
        status: pending
  - id: o4-quick-checks
    title: Quick checks before the shards
    goal: A bookkeeping mistake fails in minutes, before any shard or nish-cmp job starts
    verification: node tests/run.js ci-scope
    issue: 4365
    todos:
      - id: o4-job
        content: Add the quick job to ci.yml and make test and nish-cmp need it — see Quick checks before the shards
        status: pending
      - id: o4-sections
        content: Move the quick sections out of the shard deal and into that job, with a case that fails if one runs in both or neither — see Quick checks before the shards
        status: pending
      - id: o4-gate
        content: Make ci-gate red when quick failed, was cancelled or was skipped — see Quick checks before the shards
        status: pending
  - id: o5-shared-programs
    title: A shared program for many tests
    goal: Many small link tests build as one program and each still runs in a process of its own
    verification: node tests/run.js link-groups
    issue: 4366
    todos:
      - id: o5-groups
        content: Write tests/link-groups.js and the committed tests/link-groups.json, which say which tests share a program — see A shared program for many tests
        status: pending
      - id: o5-run
        content: Build a group once and run it once per test behind a --share flag, off by default — see A shared program for many tests
        status: pending
      - id: o5-confirm
        content: Rebuild and rerun a failing test alone and report that result — see A shared program for many tests
        status: pending
      - id: o5-section
        content: Add the link-groups section, with a case for every kind of test that must stay alone — see A shared program for many tests
        status: pending
      - id: o5-measure
        content: Record build time and results for every shareable test, alone and shared, in docs/ci-by-output.md — see A shared program for many tests
        status: pending
  - id: o6-run-moved-programs
    title: Run only the link programs that moved
    goal: A pull request builds and runs the link programs whose compiled output or runtime it changed, and no others
    verification: node tests/run.js link-results && node tests/run.js ci-scope
    related: [3858]
    issue: 4367
    todos:
      - id: o6-select
        content: List the moved programs in the quick job, deal the shards from that list and pass the names in a file — see Run only the link programs that moved
        status: pending
      - id: o6-results
        content: Replace the input key in tests/link-results.js with the output key — see Run only the link programs that moved
        status: pending
      - id: o6-fail-open
        content: Run every selected program when the base compiler, the base tree or the list is missing, with a case for each — see Run only the link programs that moved
        status: pending
      - id: o6-summary
        content: Print how many programs were skipped and why in the job summary — see Run only the link programs that moved
        status: pending
  - id: o7-sqlite-helpers
    title: Build the SQLite test programs without optimisation
    goal: The ten test programs that each compile all of SQLite build in a fraction of the time and still catch what they catch today
    verification: node tests/run.js --sections sqliteObjects
    issue: 4368
    todos:
      - id: o7-level
        content: Build the ten programs in tests/suite/sqlite.js at -O0 through one named constant with its reason — see Build the SQLite test programs without optimisation
        status: pending
      - id: o7-planted
        content: Plant one bug per program, show the section fails on each, and list them in the pull request — see Build the SQLite test programs without optimisation
        status: pending
      - id: o7-measure
        content: Record the section's CPU time before and after in docs/ci-by-output.md — see Build the SQLite test programs without optimisation
        status: pending
  - id: o8-time-budget
    title: A time budget for the suite
    goal: A pull request that makes the suite slower says so by raising a number
    verification: node tests/run.js suite-budget
    issue: 4369
    todos:
      - id: o8-rows
        content: Fail a section or link program that runs far past its row in tests/shard-costs.json — see A time budget for the suite
        status: pending
      - id: o8-total
        content: Fail when the rows add up to more than the committed total — see A time budget for the suite
        status: pending
      - id: o8-docs
        content: Say in .claude/testing.md how to make a test cheaper and how to raise the budget — see A time budget for the suite
        status: pending
  - id: o9-two-shards
    title: Two shards on one machine
    goal: Issue 3978 is settled with a measurement, built or closed
    verification: node tests/run.js ci-scope
    issue: 3978
    todos:
      - id: o9-measure
        content: Measure two shards side by side against two machines on the current suite — see Two shards on one machine
        status: pending
      - id: o9-settle
        content: Build --beside if it meets the bar, or close the stage with the numbers — see Two shards on one machine
        status: pending
  - id: o10-cost-report
    title: A report of what CI costs
    goal: One command prints machine time per merge, queue wait and failures by job for any period
    verification: node tests/run.js ci-cost
    issue: 4370
    todos:
      - id: o10-script
        content: Write scripts/ci-cost.mjs with a --since flag and a --json mode — see A report of what CI costs
        status: pending
      - id: o10-section
        content: Add the ci-cost section, which runs it over a recorded set of runs — see A report of what CI costs
        status: pending
      - id: o10-baseline
        content: Commit the baseline for 21 to 28 December in docs/ci-by-output.md — see A report of what CI costs
        status: pending
  - id: o11-security-index
    title: A security index without running totals
    goal: Two pull requests that each add a security record no longer edit the same line
    verification: node tests/run.js security-counts && node scripts/security-scope.mjs
    issue: 4371
    todos:
      - id: o11-counts
        content: Write scripts/security-counts.mjs, which counts findings from the records and has a --check mode — see A security index without running totals
        status: pending
      - id: o11-index
        content: Remove the count columns, the Total row and their footnotes from docs/security/README.md — see A security index without running totals
        status: pending
      - id: o11-records
        content: Move each footnote that explains a record into that record — see A security index without running totals
        status: pending
  - id: o12-sync-everything
    title: One command regenerates every generated file
    goal: Merging main never leaves a stale generated file for CI to find
    verification: node tests/run.js sync-main
    issue: 4372
    todos:
      - id: o12-table
        content: Give scripts/sync-main.mjs one table of generated files, what makes each stale and the command that rewrites it — see One command regenerates every generated file
        status: pending
      - id: o12-conflicts
        content: Take a conflict in any file of that table out of the merge and regenerate it — see One command regenerates every generated file
        status: pending
      - id: o12-check
        content: Add the sync-main section, with a merge that stales each row — see One command regenerates every generated file
        status: pending
  - id: o13-reserved-codes
    title: Plans reserve their diagnostic codes
    goal: Two stages built at the same time are never given the same diagnostic code
    verification: node tests/run.js code-reservations
    issue: 4373
    todos:
      - id: o13-read
        content: Make scripts/gen-diagnostic-codes.mjs skip codes any plan in .claude/plans reserves and fail when two plans reserve one — see Plans reserve their diagnostic codes
        status: pending
      - id: o13-doc
        content: Document the Reserves codes line in .claude/plan-review.md — see Plans reserve their diagnostic codes
        status: pending
  - id: o14-close
    title: Measure, then decide on capacity
    goal: The owner has the before and after numbers and can decide on a merge queue and more machines
    verification: node scripts/ci-cost.mjs --since 7d
    issue: 4374
    todos:
      - id: o14-guidance
        content: Update CLAUDE.md and AGENTS.md for the new rules in one pull request that waits for the owner — see Measure, then decide on capacity
        status: pending
      - id: o14-measure
        content: Record the figures since o6 merged beside the baseline in docs/ci-by-output.md — see Measure, then decide on capacity
        status: pending
      - id: o14-decision
        content: Ask the owner about the merge queue and machine limit on a needs-decision issue — see Measure, then decide on capacity
        status: pending
---

# Pull requests test only what they changed

## Context

From 21 to 28 December, 311 pull requests merged. Each cost about 12 hours of machine time and 3.7 CI runs, and 40% of pull-request CI hours went to runs that failed or were cancelled. Queues are mild at about 465 CI hours a day and severe from about 850. Ten times as many agents at today's cost cannot fit.

CI chooses tests by **input**: a section or program runs when a file it might read changed. That over-selects in two ways:

- **A stray file runs everything.** `scripts/ci-scope.mjs`, run on 28 December over the files of all 93 merges since the 26th, picks 6.1 of 9 shards on average, and the whole suite for 35 of them. In most of the 35 the cause was a document, a specification or a test-data file that no section is recorded as reading. Leaving such files out brings the average to 4.5 shards (o1).
- **A source file selects by what it might reach.** The golden cases and the compiler's core sections run for any change to `src/`. A change to `std/` or `runtime/` selects every link program that could reach it: 332 for `nish/png`, 210 for `builder()`. A change to `src/` alone selects almost no link program: they are left to `nish-cmp` and to the Release PR (o3 and o6).

The compiler is deterministic, so CI can ask a better question: **did this program's compiled output change?** If the new compiler writes the same bytes as the old one, and the runtime, link recipe and test files are the same, building and running the program again cannot tell us anything new.

A replay on 28 December compiled a sample of the programs in `tests/link/` with the compiler from before and after each merge:

| Merge | What it touched | Compared | Moved |
| --- | --- | --- | --- |
| `5c55a4afc` | `i8` and `i16`, 37 `src/` and 2 `runtime/` files | 150 | 0 |
| `044efc416` | a checker fix, 4 `src/` files | 147 | 1 |
| `f5f394da8` | `builder()`, 24 `src/` and 7 `runtime/` files | 135 | 1, a program it added |
| `7510a403c` | a wasm32 lowering, 1 `src/` file | 138 | 0 |
| `ca6c76a39` | JSON Schema output, 4 `src/` files | 133 | 0 |
| `87b400e96` | `nish/png`, 4 `std/` files | 161 | 0 |
| `28d58d0cc` | `nish/host/device`, 3 `std/` and 3 `runtime/` files | 157 | 2, programs it added |
| `4442b4371` | sound effects, 3 `std/` files | 153 | 0 |

That is 4 of 1,174, and 3 of the 4 are programs the merge itself added. The figure has three limits, which o3 removes:

- The sample is one program in ten, and about 30% of it is left out: refusals, and programs that need flags the replay did not pass.
- It compiled for the native target only. The wasm32 merge shows 0 for that reason, not because it changed nothing.
- It does not count a program that must run because a runtime file it links changed.

The replay ignored the checkout's path, which the compiler puts in some module file names.

The present cache of link results, [tests/link-results.js](../../tests/link-results.js), keys on the compiler's own bytes. It reused 0 of 9,502 programs across 45 sampled shard summaries.

A program that does have to run can also cost less. Trials on 28 December measured three ways: many tests sharing one program (o5), building the SQLite test programs without optimisation (o7), and keeping compiled C between runs, which did not earn its place (see Decisions). A full suite is about 8,200 s of recorded test time. Sharing would save about 6 minutes of CPU in it, and o7 about 5. Both are small beside running fewer tests and failing sooner (o1, o2, o4 and o6).

Parallel runs also collide on files. 46% of pairs of pull requests open together shared a file, and [docs/security/README.md](../../docs/security/README.md) is one of the files most often in the way, mostly for its running totals.

## Approach

- **Compile everything, run what moved.** Over 66 random link programs in the profile the suite uses, writing the LLVM output took 20% of the time, building the program from it 37% and running it 42%. The run time is nearly all in a few network tests: the medians are 34, 182 and 1 ms. Comparing the output skips the other 80%.
- **Then make what runs cheaper.** Tests that must run only because the runtime moved share programs, and test programs that compile all of SQLite skip the optimiser.
- **The base commit is the reference.** Once o6 is in, every move is run on the pull request that makes it. A move merged before o6 is covered by the Release PR's full run. Two pull requests that are each fine and break together are not caught, exactly as today; the Release PR's full run is what catches them.
- **When in doubt, run.** A missing base, an unreadable list or an unknown file means the program runs.
- **Prove it before relying on it.** o3 replays real past failures and is not finished while one would have been missed.
- **Capacity comes last.** The target is about 2 machine-hours per merge. Ten times the merges at that cost is still about 900 hours a day, so more machines may be needed as well. That is the owner's decision in o14.

Order. A stage starts as soon as the ones before it have merged:

```mermaid
flowchart LR
  o1 --> o2 --> o4 --> o6 --> o9 --> o14
  o5 --> o4
  o3 --> o6
  o6 --> o8 --> o14
  o7 --> o8
  o7 --> o9
  o11 --> o14
  o10 --> o14
  o12 --> o14
  o1 --> o13 --> o14
```

**Shared (append-only):** `tests/run.js`, `DEALT_SECTIONS` in `tests/suite/harness.js`, `KEYED_SECTIONS` in `tests/suite/sections.js`, `RECOGNIZERS` in `scripts/shard-costs.mjs`, `tests/shard-costs.json`, `tests/section-reads.json`, `docs/ci-by-output.md`, the row for that note in `docs/README.md`. A stage adds only its own section's lines, or its own heading in `docs/ci-by-output.md`, and names them on a `Registered in:` line. o8 owns `tests/shard-costs.json` outright, because it rewrites the rows; it runs late enough that no other stage of this plan is adding one.

**Adding a section.** Without a row in `tests/section-reads.json` for it, `scripts/ci-scope.mjs` runs the whole suite for every change and the `ci-scope` section fails. Write the row with `node scripts/section-reads.mjs <key>`. A section in `DEALT_SECTIONS` also needs its entry in `RECOGNIZERS` and its row in `tests/shard-costs.json`; one in `KEYED_SECTIONS` needs neither.

**`docs/ci-by-output.md`.** o3, o5, o7 and o10 run at once and each may create it, so each starts it with the same lines: the title `# CI by output`, then the sentence "The measurements behind [the plan](../.claude/plans/ci-by-output.plan.md): one heading per stage." Its own `##` heading and text follow. A conflict keeps both sides. Until o1 has merged, no code file (a `.js`, `.mjs`, `.json` or `.yml`, comments aside) names this note: `SUITE_READ` in `scripts/ci-scope.mjs`, which o1 owns, would have to list it.

**Other plans that touch the same files.** [ci-and-test-health](ci-and-test-health.plan.md) s2 (issue #1466), [wp79-windows-target](wp79-windows-target.plan.md) and [wp94-llvm21](wp94-llvm21.plan.md) also edit `ci.yml`, so do not run a stage of theirs that owns `ci.yml` beside o2, o4, o6 or o9. Pull requests open on 28 December touch these files too: #4257, #4279, #4351 and #4352 `scripts/ci-scope.mjs` (#4351 also `ci.yml`, #4352 also `tests/suite/link.js`), #4350 `tests/suite/harness.js`, and #4331 `tests/suite/runtime.js`. None blocks a stage: whichever merges second merges `main` and runs its section again.

**Waiting for the owner.** A pull request that needs the owner's yes and has not had it at the 24-hour deadline stays open with its checks green. The run closes out, names it in its report, and a later run resumes from it. Stages that depend on it wait; the others do not. A stage closed by its own stop rule counts as done, and the stages after it go ahead.

## A file no test reads runs no tests

**Depends on:** nothing.

**Owns:** `scripts/ci-scope.mjs`, `tests/suite/ci.js`, `tests/ci-scope/**`, `docs/wp10-ci.md`

**Pre-approved:** yes, for `scripts/ci-scope.mjs`, limited to no longer running the whole suite for files no test reads.

This is issue #4136. `scripts/ci-scope.mjs` falls back to all nine shards for a file no row of `tests/section-reads.json` names. The fallback stays for a path nothing covers. Four rules go in front of it:

1. A file under `.refcache/`, `rfcs/`, `specs/` or `tests/json-schema-suite/` selects the sections that read that directory, or none.
2. A document no recorded section opens is answered "read by nothing". The answer is computed from `tests/section-reads.json`, never kept as a hand-written list. A section whose row is untraced, or names everything, does not count as reading the document. A check in `tests/suite/ci.js` collects every tracked document named in a string in `tests/**/*.js` and `scripts/*.mjs`, and fails when no row names it. It cannot see a path built at run time, so a section that builds one counts as naming everything.
   The same answer covers `.claude/plans/`. Today `SUITE_UNREAD` says no section reads it, and a check in `tests/suite/ci.js` fails when any code file names it. The section o13 adds reads every plan file, so make that answer follow the table too: with no row naming a plan file, a plan-only pull request starts no shard, as now, and once a section's row names them it starts that section alone. A case holds both. o13 then needs no edit to `scripts/ci-scope.mjs`.
3. A new `tests/link/<name>/` directory selects that program.
4. A `tests/nish-cmp/*.js` declaration selects the `nish-cmp` job and the section that validates declarations.

Each rule has a case in `tests/suite/ci.js` that fails without it. Run `node scripts/ci-scope.mjs --backtest` before and after. `docs/wp10-ci.md` expects 326 shards to become 219, and the 28 December count above gives 6.1 to 4.5 a merge; record what it really is.

## Compare compilers with the pull request's starting point

**Depends on:** o1-unread-files.

**Owns:** `.github/workflows/ci.yml`, `scripts/ci-scope.mjs`, `tests/suite/ci.js`, `tests/ci-scope/**`, `docs/wp10-ci.md`, `tests/nish-cmp.js`, `tests/nish-cmp-checks.js`, `tests/nish-cmp-declared.js`, `tests/nish-cmp/README.md`, `.claude/selfhost.md`, `.claude/testing.md`, `.claude/orientation.md`, `docs/ARCHITECTURE.md`

**Pre-approved:** yes, for `.github/workflows/ci.yml` and `scripts/ci-scope.mjs`, limited to comparing with the pull request's starting point and keeping the release comparison on the Release PR.

Today every pull request is compared with the last release, so a gap left by one merge fails everyone else. After 0.75.0 that lasted about eight hours, and 13 of 45 sampled `nish-cmp` failures came from it.

- On a pull request the checkout is the merge commit, so its first parent is the base. Fetch that commit, put it in its own worktree, and build its compiler there with the attested seed. The compiler reads its own `std/`, so it must run from a full tree. The composite action `.github/actions/compiler-cache` always runs the checkout's own script, so it cannot build the base. Run the base tree's own `tests/self/compiler-cache.js` instead (`--key`, then `--link <exe>`, each with `--seed`), from inside that tree, with its own cache restore and save steps. If the base has no such script, link it with the seed directly.
- Pass it as `node tests/nish-cmp.js --reference <base compiler>`. The seed still builds the candidate. The fuzz pass and the closing notice use the same reference and name the base commit.
- On `release/next` nothing changes: the reference is the released seed.
- A pull request that moves output still adds its `DECLARED` entry, because the Release PR needs it. A declaration this pull request adds that matches no difference is an error on this path. Declarations already on the base are not reported at all.
- `.claude/testing.md`, `.claude/orientation.md` and `docs/ARCHITECTURE.md` each say `nish-cmp` compares with the last release; say what a pull request compares with now.
- Issue #3858 says the IR-only pass compares nothing, probably because `tests/nish-cmp.js` calls `process.exit` before its output is written. Fix that in `tests/nish-cmp.js` here, with a case that pipes more than 64 KB. The other half, failing the second step when the summary line is missing, edits `ci.yml` outside the line above, so o6 does it.

`scripts/nish-cmp-main.mjs` and issue #4019 are about `main` against a release and stay as they are.

## A key for what a link program tests

**Depends on:** nothing.

**Owns:** `tests/output-key.js` (new), `scripts/output-moved.mjs` (new), `tests/suite/output-key.js` (new)

`outputKey(tree, compiler, program)` answers two hashes. `output` covers the first item below, and `link` covers the rest. A program has moved when either differs:

- every file the compiler writes for the program, its diagnostics and its exit status, compiled with the program's own flags and **once for each target it is run on**;
- the program's own directory and every sibling `tests/link` directory it imports from (`linkDirsOf`);
- **the runtime it links.** Take the C sources from the link command the harness builds for the program, and hash each one with the headers `scripts/build.sh --link-depends <file>` lists for it (it takes one source at a time). For a program run as wasm, add `runtime/*.mjs`. If a source cannot be resolved, hash all of `runtime/`;
- **any checkout path the program names,** contents included. `namedOutsidePath` in `tests/link-results.js` treats `std/`, `runtime/`, `scripts/build.sh`, `package.json` and `nish-capabilities.lock.json` (`BASE_INPUTS`) as covered, because today's key hashes them whole. This key does not, so hash each such path the program names;
- `scripts/build.sh`, the flags and the `NISH_*` variables that script reads;
- the harness files that judge a link program (`harnessFiles`), read from the same tree.

**What the key cannot see.** Both sides are computed on one machine, so a change to the toolchain or to how CI sets it up moves no key. o6 handles that by running everything selected for such a change.

Rules:

- **Checkout paths are removed first.** The same tree compiled at two paths gave different module file names for 2 of 113 programs. A case compiles one tree at two paths and requires equal keys.
- **A program is never given a key** when it is a refusal, is in `LINK_READ_LATER`, reads a checkout file through a path built at run time, or is on the flaky list. No key means it runs. `openLinkResults` in `tests/link-results.js` applies most of these rules inside its `keep`. Reuse the parts it exports, `linkDirsOf` and `namedOutsidePath`, and do not copy them.
- **The flaky list is new.** The suite records no flaky programs today. Keep a short list in `tests/output-key.js`, one reason per name, filled from the replay below.
- `scripts/output-moved.mjs --base <tree> --base-compiler <path>` prints the programs whose key differs or is missing, as a list `tests/run.js --links` accepts. With `--json` it also says which of the two hashes moved.

**The proof.** Replay 30 merges from December, at least ten each touching `src/`, `std/` and `runtime/`. Then take every link-program failure in the failed CI runs of the last month, and check that the failing program is in the moved list of that commit. One miss is a missing input: add it and replay again. A failure caused by a flake goes on the flaky list, and one caused by the machine is listed as such. If a class of miss cannot be keyed, its programs get no key.

If fewer than half the programs can be given a key, or a replayed `src/` merge moves more than half on median, stop. Record that, and close o6, because the saving is not there.

## Quick checks before the shards

**Depends on:** o2-compare-with-base, o5-shared-programs.

**Owns:** `.github/workflows/ci.yml`, `scripts/ci-scope.mjs`, `tests/suite/ci.js`, `tests/ci-scope/**`, `docs/wp10-ci.md`, `tests/suite/harness.js`

**Pre-approved:** yes, for `.github/workflows/ci.yml` and `scripts/ci-scope.mjs`, limited to adding the quick-checks job.

By hand count, about 29 of 45 sampled `test` failures were bookkeeping or pinned values, found only after a 15 to 20 minute shard.

- Add a job named `quick` that needs `scope`. `test` and `nish-cmp` need `quick`. The other lanes do not wait for it.
- Candidate sections, by key: `performance`, `stdPanics`, `licences`, `cSymbols`, `diagnostics`, `sizeBudgets`, `ciScope` and `sectionReads`. Run them with `--sections`, only the ones `scope` selected.
- **The limit is 8 minutes**, set-up included. Drop the slowest section back to the shards until it fits. Name what was dropped in `docs/wp10-ci.md`.
- A section runs in `quick` or in a shard, never both and never neither, and a case holds that.
- `quick` is skipped when `scope` selected none of its sections. A job that needs a skipped job is skipped too, so the `if:` of `test` and `nish-cmp` says to run when `scope` succeeded and `quick` succeeded or was skipped. `ci-gate` treats a skipped `quick` as red in every other case.

## A shared program for many tests

**Depends on:** nothing.

**Owns:** `tests/link-groups.js` (new), `tests/link-groups.json` (new), `tests/suite/link-groups.js` (new), `tests/suite/link.js`, `tests/suite/harness.js`, `tests/suite/sections.js`

Every link test is built as its own program, and each build compiles and links its own copy of the library. A trial on 28 December built 740 of the 2,347 tests both ways, on 4 cores:

| | Alone | Shared, 54 programs |
| --- | --- | --- |
| CPU to build | about 540 s | 176 s with nothing cached, 113 s with nish's module cache |
| CPU to run | the same | 155 s |
| Right answer | 740 | 738 |

The two wrong ones must stay alone: `net_outbound` restarts itself, and `sqlite_link` reports a build setting that a threaded neighbour changes.

- **One process per test.** The shared program takes the test's name as its argument and runs that test alone. Calling the tests one after another in one process let them change each other's answers.
- **How a group is built.** Copy each member's directory, and every sibling directory it imports from, to `build/test/link-groups/<group>/`. The trial built groups inside `tests/link/`; a copy sits at another depth, so rewrite every relative import that leaves the copied directories (about 60 tests have one, such as `../../../std/testing` or `../../shared`). A case builds one of each. Rename each exported `main` to `case_<test>`, because only the entry module may export `main`. Write a `main.ts` that picks one by `process.argv[1]`. It is built with `--profile debug --allow-panics`, as a single test is.
- **What may share.** A plain synchronous `main`, and no side file but `expected.out`, `expected.code` and `expected.stderr`. These stay alone: a refusal, a test with flags, packages or its own pinned IR, one that names `process.exit`, `process.argv`, `setRawMode`, `readStdin` or `/proc/self/exe`, one in `LINK_READ_LATER`, `LINK_SERIAL` or `SPEED_LINK`, one with a `strict` file, and the two above. Exported names must be unique in a program, so two tests that export the same function or class, directly or through what they import, go in different groups.
- **Groups are fixed.** `tests/link-groups.json` lists them, at most 60 tests each, which is the size the trial used. `node tests/link-groups.js --propose` adds new tests to groups with room and never moves an old one, so a new test changes one group. A test in no group builds alone, so adding a test needs no edit here. A check fails when a listed test may no longer share.
- **Off unless asked.** `tests/run.js --share a,b,c` names the tests that may share in this run. Only the named members of a group are compiled into its program, and only when at least 5 are named; fewer build alone. Random sets of 5, 10, 25 and 60 tests took 13.6, 12.6, 16.7 and 66.1 s of CPU alone, and 8.0, 9.0, 9.0 and 27.7 s shared. Everything else, a local run included, builds alone.
- **A failure is confirmed alone.** Build that test by itself, run it, and report that result. If only the shared build fails, the test fails with both outputs shown, because one of the two builds is wrong.
- A test that passed in a shared program leaves no record in `tests/link-results.js`, which needs a build directory of the test's own. o6 changes that.
- `llvm-as`, `opt -passes=verify` and the `--emit-panics` compile run once per group, over the shared program's modules.

**What sharing does not test.** The compiler optimises across a whole program, so a library file can compile differently in a shared one. In a sample of 60 tests, 57 of 145 compiled library files existed only in the programs built alone. So sharing is only for tests whose own compiled output did not change (o6), and the Release PR and the `ci:full` label build every test alone.

If the full set gives more than 1% wrong answers, or saves less than half the build time, stop and close the stage with the numbers. o6 then runs without `--share`.

## Run only the link programs that moved

**Depends on:** o3-output-key, o4-quick-checks. o4 brings in o5.

**Owns:** `.github/workflows/ci.yml`, `scripts/ci-scope.mjs`, `tests/suite/ci.js`, `tests/ci-scope/**`, `docs/wp10-ci.md`, `tests/link-results.js`, `tests/suite/harness.js`, `tests/suite/link.js`, `tests/suite/sections.js`, `scripts/ci-test-summary.mjs`, `scripts/shard-costs.mjs`

**Pre-approved:** yes, for `.github/workflows/ci.yml` and `scripts/ci-scope.mjs`, limited to listing the moved programs in the quick job and splitting the shards from that list.

- `quick` builds the base compiler and the new one and runs `scripts/output-moved.mjs` over every link program. It now runs whenever `scope` selects a link program or the change touches `src/`, `std/`, `runtime/` or `tests/link/`.
- **`quick` deals the shards.** `scope` still chooses the lanes, the sections and the golden cases, and hands that choice on. The last step of `quick` runs `scripts/ci-scope.mjs --moved <file>`, which calls `planTests` with the moved list in place of the selected link programs and writes `shards`, `plan` and `delegate`. `test` reads those three from `quick`, and from `scope` when `quick` was skipped. When `scope` chose the whole suite for a reason not listed below, the plan is dealt as exact lists of every section, every golden case and the moved programs, because a plain `--shard n/9` would run every link program. `runtime-net` keeps reading `delegate_ir` from `scope`: a program `test` then skips has the same output as on the base, so its IR checks have nothing new to answer.
- **The names travel in a file.** Job outputs are limited to 90,000 characters (`PLAN_LIMIT`), and past that `planTests` runs the whole suite. The link names alone are about 56,000, and a `--share` list comes on top. So `quick` uploads one file per shard as an artifact, and `--links @<file>` and `--share @<file>` read it (`exactLists` in `tests/suite/sections.js`). A case plans all 2,347 programs and gets no whole-suite run.
- **The moved list replaces the link programs `scope` selects.** What runs is each program whose key differs from the base commit's, plus each program with no key that `scope` would have selected. Sections and golden cases are still chosen by `scope`.
- **Tests that moved only by their `link` hash may share a program.** They are passed to `tests/run.js --share` (o5). A test whose compiled output moved, or that has no key, is built alone, because its own output is what changed. `scripts/ci-scope.mjs` deals the members of one group to one shard.
- The size of that list, compared with the base only, decides how many shards start.
- **Earlier runs are a bonus inside a shard.** Their records are saved per shard (`link-results-2-…-shard<n>-…`), so `quick` cannot see them all. A shard skips a program whose key already passed in an earlier run of the same pull request. `tests/link-results.js` restores and saves those records now; its key becomes the output key, and its format number goes up. An entry then needs no build directory, so a test that passed in a shared program is kept too.
- The `llvm-as` and `opt -passes=verify` checks depend only on the output, so they are skipped with the program.
- These ignore the keys:
  - the Release PR and the `ci:full` label, which run the whole suite as now;
  - a run where the base compiler fails to build, or the list is missing: every program `scope` selects runs;
  - a change to what sets up or judges the comparison: `.github/workflows/ci.yml`, `.github/actions/**`, `scripts/fetch-seed.sh`, `scripts/build.sh`, `package-lock.json`, `tests/suite/harness.js`, `tests/link-results.js`, `tests/link-groups.js`, `tests/output-key.js` or `scripts/output-moved.mjs`: every link program runs.

  Each has a case that fails without it.
- In `ci.yml`, the second `nish-cmp` step fails when the first step's summary line is missing (the rest of #3858).
- The summary prints programs run, skipped for the base, skipped for an earlier run, and given no key.
- If compiling both sides pushes `quick` past 8 minutes, move the comparison and the dealing to their own job beside `quick`, and have `test` need both.

## Build the SQLite test programs without optimisation

**Depends on:** nothing.

**Owns:** `tests/suite/sqlite.js`

**Registered in:** `docs/ci-by-output.md`, its own heading.

`sqliteObjects` is the dearest section in `tests/shard-costs.json`. Ten small test programs in it each compile all of SQLite with `-O1`, so most of the section is the optimiser. No comment or document gives a reason for that level. A trial on 28 December changed only the level:

| | `-O1` | `-O0` |
| --- | --- | --- |
| The whole section, CPU | 528 s | 223 s |
| Building the ten programs, CPU | 396 s | 54 s |
| Running them, CPU | 13 s | 35 s |
| Checks passed | 68 of 68 | 68 of 68 |

The ten are `pcache-park`, `huge-pages`, `huge-pages-asan`, `rowid-cache`, `moved-row`, `seek-cold`, `leaf-seek`, `corrupt-record`, `cursor-reuse` and `feed-fetches`.

- Put the level in one constant beside the section, with a comment that says why: these programs check what the code does, not how fast it is. Use it at all ten calls and change nothing else in them.
- **What must not be lost.** The trial planted 17 bugs in `runtime/sqlite/nish-sqlite.c`. Both levels gave the same exit code every time: 14 caught, 3 missed. Every program had at least one that both caught. Plant one bug per program again, one at a time in a scratch copy, and list each with the check that failed. If one is caught at `-O1` and missed at `-O0`, that program keeps `-O1`.
- The programs that ship SQLite are not affected: `scripts/build.sh` compiles it as before, and the link programs test that build.
- Do not merge the ten into one program. They need different SQLite settings, and at `-O0` a plain one builds in under 2 s.
- If the section's CPU time does not fall by at least a third in CI, close the stage with the numbers.


## A time budget for the suite

**Depends on:** o6-run-moved-programs, o7-sqlite-helpers.

**Owns:** `tests/suite-budget.js` (new), `tests/suite/suite-budget.js` (new), `tests/suite/harness.js`, `scripts/shard-costs.mjs`, `tests/shard-costs.json`, `.claude/testing.md`

Minutes per shard rose from 16.0 to 19.7 in a week.

- Refresh `tests/shard-costs.json` from green runs first. `ci.yml`, `scripts/ci-scope.mjs`, `tests/nish/run.ts` and the `ci`, `cli` and `wasm` sections read this file or its script, so keep the shape of a row and add the total as a new key.
- A section or link program fails when it takes more than twice its row and more than 30 seconds over it. One with no row is held to 30 seconds. Machines vary, so check both numbers against ten green runs and widen them if any would have failed.
- The file gains a committed total, the sum of today's rows plus 5%. A check fails when the rows add up to more.
- The failure names the row and says there are two fixes: make the test cheaper, or raise the row in the same pull request and say why. No approval is needed.

## Two shards on one machine

**Depends on:** o6-run-moved-programs, o7-sqlite-helpers.

**Owns:** `tests/beside.js` (new), `.github/workflows/ci.yml`, `scripts/ci-scope.mjs`, `tests/suite/ci.js`, `tests/ci-scope/**`, `docs/wp10-ci.md`

This is issue #3978. Its file list is older than the split of `tests/run.js`, so use the one here.

Measure on the suite as it is after o6 and o7, with three runs of each kind. Build it only if total machine time falls by at least 15% and the longest job stays within 20 minutes. Otherwise close the stage with the numbers. If it is built, its `ci.yml` edits wait for the owner on the pull request.

## A report of what CI costs

**Depends on:** nothing.

**Owns:** `scripts/ci-cost.mjs` (new), `tests/suite/ci-cost.js` (new), `tests/ci-cost/**` (new)

`node scripts/ci-cost.mjs --since 7d` prints, from the Actions API through `gh api`:

- machine minutes per merged pull request, median and mean, and runs per merge;
- the share of minutes in failed and cancelled runs, and failures by job;
- queue wait per job, median and 90th percentile, by hour;
- the most machines in use at once.

Read page by page, because `--paginate` can stop early, and say so when a page is missing instead of printing a low number. The section runs it over a small recorded set in `tests/ci-cost/` and needs no network.

## A security index without running totals

**Depends on:** nothing.

**Owns:** `docs/security/**`, `scripts/security-counts.mjs` (new), `scripts/security-scope.mjs`, `tests/suite/security-counts.js` (new), `.claude/evidence.md`, `docs/wp61-json-typed-checks.md`

- The Areas table keeps `Area`, `Record` and `Scope`. The two count columns, the Total row and the footnotes that explain a count go. A footnote that explains a finding moves to that finding's record.
- `node scripts/security-counts.mjs` reads the findings tables (`Id`, `Severity`, …, last column the disposition) and prints fixed and open per severity, per record and in total. [scripts/security-scope.mjs](../../scripts/security-scope.mjs) reads the Areas table, and `tests/suite/gfx.js`, `net.js` and `selfhost.js` run it over temporary trees, so its answers must not change: run those checks too.
- About 1,000 rows start with some 20 different words, `Fixed`, `Open`, `Holds`, `Accepted`, `Decided` and `Closed` being most of them. `--check` accepts those six plus `Recorded`, `Mitigated`, `Narrowed` and `Superseded`, and fails on any other. Reword the few that fail without changing what they say.
- The new totals will not equal the present 485 fixed and 150 open, which were kept by hand. Put the difference and its reasons in the pull request. Do not change a record to make them agree.
- No finding's severity or disposition changes, and no record is deleted.
- `docs/wp61-json-typed-checks.md` cites a row of the index by its line number: cite the row by name.

[.claude/evidence.md](../evidence.md) ("A record's counts and citations move together") tells a pull request to update the index row for a count; drop the count from that rule here. The sentence in `CLAUDE.md` that says the same is changed in o14. Until then, a record whose counts change has no count to update.

## One command regenerates every generated file

**Depends on:** nothing.

**Owns:** `scripts/sync-main.mjs`, `tests/suite/sync-main.js` (new), `.claude/node.md`

`npm run sync-main` regenerates two golden directories. `CLAUDE.md` lists more: the library reference, `docs/site/break/`, the cookbook, and `demos/manifest.json`. Give the script one table with, for each, the paths that make it stale, the paths it writes, the command, and its `--check`.

- After the merge, run each row whose inputs moved on either side. Rows that share `build/` run one at a time.
- A conflict in a written path is taken out and regenerated, but only where the command rewrites the whole file. The frozen differential store keeps its present treatment.
- `tests/shard-costs.json` and `tests/section-reads.json` are measured, not generated from source, so they are not in the table.
- A case reads the table in `CLAUDE.md` and fails when it names a generator the script does not have.

`.claude/selfhost.md` and `.claude/testing.md` point here already and need no change unless a command's name changes.

## Plans reserve their diagnostic codes

**Depends on:** o1-unread-files, which lets a section read plan files.

**Owns:** `scripts/gen-diagnostic-codes.mjs`, `tests/suite/code-reservations.js` (new), `.claude/plan-review.md`

A plan that adds diagnostics carries a body line such as `**Reserves codes:** NL2956, NL2957 (stage id)`. Without `--check`, the script prints the next code per band that neither the registry nor a plan in `.claude/plans/` holds. With `--check`, it fails when two plans reserve one code. Every `**Reserves codes:**` line in `.claude/plans/` counts, whatever its plan's status, because a finished plan's codes are in the registry anyway. A reserved code that is in the registry has been used and is not an error. `scripts/codes-registry.js`, `tests/capabilities.js` and `tests/suite/selfhost.js` rely on what this script prints and exits with today, so the new output is added, never a change to the old. `src/diagnostics/codes.ts` stays the registry and is kept by hand.

## Measure, then decide on capacity

**Depends on:** o8-time-budget, o9-two-shards, o10-cost-report, o11-security-index, o12-sync-everything, o13-reserved-codes.

**Owns:** `CLAUDE.md`, `AGENTS.md`

1. One pull request updates `CLAUDE.md` and `AGENTS.md`: the security-count sentence, what `sync-main` covers, the `Reserves codes` line and the new CI order. It waits for the owner, as every change to those files does.
2. Run the report over the days since o6 merged and record the figures, with the number of days, beside the baseline in `docs/ci-by-output.md`.
3. File a `needs-decision` issue that says to answer it after seven days, gives the report command to run first, and asks two questions. Is a merge queue worth moving the repository to an organization, which GitHub requires for one? Is a higher machine limit worth paying for? Say which figures would argue for each. The stage is done when this issue is filed; the run does not wait out the week.

## Decisions

- **Full suite on `main`:** only on the Release PR. No scheduled run. Issue #4329 stays the owner's.
- **Merge queue and organization:** decided after CI is cheaper, in o14.
- **Security totals:** taken off the page.
- **Agent rules:** a separate plan in `amritk/ai`.
- **Quick checks:** the shards and `nish-cmp` wait for them, with a limit of about 8 minutes.
- **Shared test programs:** the owner asked for this to be tried. It was measured and is built as o5.
- **Keeping compiled C between runs:** tried and dropped. With a warm `ccache`, `runtimeChecks` fell from 239 s to 174 s, `sqliteObjects` from 475 s to 432 s, and `stdPanics` rose from 191 s to 199 s, because half or more of their clang calls are ones `ccache` cannot store. A small home-made cache saved more but gave stale answers for some directory names. A cache would also need a job on `main` and a security finding. o7 gets more from `sqliteObjects` with neither.
- **Two shards per machine:** measured first, with the bar above.
- **CI edits merged without a further yes:** only those on the `**Pre-approved:**` lines, and only after a separate reviewer confirms the diff holds nothing else.
- **Time budget:** fails unless the same pull request raises it. No approval needed.
- **Assumed:** nothing is paid for machines before o14.
- **Assumed:** the owner starts runs, as many at once as they choose. The report in o10 shows queue wait and limits nothing.
- **Run:** no limit on stages at once · deadline 24h

- **Refined at pickup, 2026-12-29, against `main` @ f80e1701.** The goal, scope, acceptance criteria and every decision above are unchanged. o13 now waits for o1. o2, o6 and o11 own the files that pin what they change, and the shared list names two more.

## Acceptance

1. A documentation-only pull request, and one that adds only a link program, start no shard they do not need.
2. A pull request that changes `std/` or `runtime/` builds and runs only the link programs that moved, plus those with no key.
3. A pull request that changes `src/` runs every link program it moved, where today it runs almost none.
4. `sqliteObjects` takes at most half the CPU time it does today, with every check still there.
5. A pull request is never red because of output an earlier merge moved.
6. The replay in `docs/ci-by-output.md` shows no past failure that the new selection would have missed.
7. The median machine time per merge is recorded beside the 12-hour baseline. The target is 2 hours; missing it is reported, not hidden.

## Out of scope

- Running CI on an agent's own machine. The owner removed that on 27 December.
- Skipping whole suite sections by comparing output. Building the SQLite test programs without optimisation (o7) gets much of it for the dearest C section, with less to go wrong.
- Sharing a program between the tests inside other sections, such as `stdPanics`. It has not been tried.
- Deleting tests, or lowering any coverage or lint bar.
- Changes to the workflow skills, which are in `amritk/ai`.
- Issues #4003 and #3742 (shard 1 near its limit) and #1466 (the critical path). o8 refreshes the numbers they need.

## Tests

New sections follow [tests/suite/fsm.js](../../tests/suite/fsm.js), which is small and complete. Cases for selection follow `controlCases` in [tests/suite/ci.js](../../tests/suite/ci.js), and key cases follow the `link-results` checks in the same file, which move one input at a time.

## Verification

```bash
npm run check
npm run lint
npm run lint:dead
node docs/check-links.mjs
node tests/run.js ci-scope
```

Each stage adds its own `verification` command. A stage that edits `ci.yml` also shows one green CI run of itself.
