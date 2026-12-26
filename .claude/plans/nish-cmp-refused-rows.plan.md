---
name: nish-cmp keeps every row it writes
overview: >
  Make tests/nish-cmp.js deliver all of its output through a pipe, so CI's
  IR-only pass gets the programs both compilers refuse, and stop a full run
  from calling the declarations that pass uses stale. Fixes #3858.
stages:
  - id: s1-keep-rows
    title: Keep every nish-cmp row through a pipe
    goal: >
      The nish-cmp job's second step compares the IR of every program its first
      step refused, and is green on main.
    verification: >-
      node tests/run.js selfhost && node tests/run.js ci.yml && npm run check && npm run lint &&
      npm run lint:dead && node docs/check-links.mjs && set -o pipefail &&
      export NISH_BOOTSTRAP=$PWD/build/seed/bin/nish &&
      node tests/nish-cmp.js --jobs 4 --verbose | (head -c 1; sleep 1; cat) > build/nish-cmp.log &&
      mapfile -t refused < <(sed -n 's/^  refused \([^:]*\): both refuse it: .*/\1/p' build/nish-cmp.log) &&
      test "${#refused[@]}" -gt 0 && tail -n 1 build/nish-cmp.log | grep -q " ${#refused[@]} refused by both" &&
      node tests/nish-cmp.js --jobs 4 --no-sidecars --candidate build/self/compile "${refused[@]}"
    todos:
      - id: exit
        content: tests/nish-cmp.js sets process.exitCode instead of calling process.exit, so Node flushes a piped stdout before it ends
        status: pending
      - id: pipe-check
        content: >
          tests/nish-cmp-checks.js runs the tool with more output than a pipe
          holds, through a reader that takes the first bytes, stalls, then
          reads on. It fails when the summary is missing or the refused rows
          are fewer than its "N refused by both". Show it fails 5 times of 5
          with process.exit put back
        status: pending
      - id: sed-check
        content: >
          One check in tests/suite/ci.js's ci.yml section, which a CI-only PR
          runs, takes the sed expression from ci.yml and fails when it no
          longer reads the program out of a refused row as nish-cmp.js writes it
        status: pending
      - id: stale-note
        content: >
          For a .ll declaration of a program both compilers refused, a full run
          no longer says the declaration can go. It prints one line with the
          count of those and says only --no-sidecars compares them. Every other
          stale note stays, sidecars of refused programs included. A check
          covers a .ll and a sidecar entry, and tests/nish-cmp/README.md says so
        status: pending
      - id: declare
        content: >
          Before the PR opens and after each sync with main, run the IR-only
          pass and declare what it reports, one file under tests/nish-cmp/ per
          PR that moved it. None on d34466dfe. An unintended move is not
          declared: it is reported to the lead, who files it
        status: pending
---

# nish-cmp keeps every row it writes

**Run:** `/feature #3858`

## Context

CI's `nish-cmp` job pipes `tests/nish-cmp.js --verbose` into `tee`, then reads
the `refused` rows from that log and compiles those programs again without
sidecars. The tool ends with `process.exit(await main(…))`. Writes to a pipe
are asynchronous in Node, so whatever the reader has not taken yet is dropped,
and the refused rows are among the last lines. The second step then finds no
rows, says there is nothing to compare, and passes.

The exit status survives, so the job looks green.

Measured on d34466dfe against 0.75.0, x86_64:

- The full run writes 38,980 lines. Replayed into a pipe with `process.exit`,
  3,197 arrive, or 1,290 when the reader starts a second late, with none of the
  892 `refused` rows and no summary. With `process.exitCode` every line arrives.
- The IR-only pass over the 892 takes 20 s. 220 compile without sidecars, 672
  are still refused, and it reports 236 declared differences and none
  undeclared. #3948 declared the two moves known when this run began.
- The full run says "the declaration can go" of 186 declarations that the
  IR-only pass uses. Whoever follows that note breaks the pass.

## Decisions

- **`process.exitCode`, not a second mechanism.** Node then ends on its own
  after the last write. A throw ends with status 1, an await that never settles
  with 13, and a reader that closes early with an EPIPE and 1, so `pipefail`
  stops the job.
- **The second step still passes on a log with no summary.** The issue asks for
  it to fail. That guard is in `ci.yml`, so it is a follow-up issue unless the
  owner wants it here; until then `pipe-check` guards the cause.
- **`.github/workflows/ci.yml` is not edited.** #3977 has a pending row that
  owns it.
- **New declarations go under `tests/nish-cmp/`**, never in `DECLARED`.
- **Declarations are against 0.75.0.** When 0.76.0 ships they match nothing. A
  full run names their files for deletion, and counts those only the IR-only
  pass can use; it does not fail.

## Stages

### S1. Keep every nish-cmp row through a pipe

**Owns:** `tests/nish-cmp.js` (its last statement and the stale-declaration
note in `main`, nothing else), `tests/nish-cmp-checks.js`, `tests/suite/ci.js`
(one check), `tests/nish-cmp/README.md`, new files under `tests/nish-cmp/`
**Shared (append-only):** none

#4032 and #3763 are open and add entries to other parts of `tests/nish-cmp.js`.
Whichever merges second takes the other in.

### Decision needed

Not approved. The owner did not answer before the run was wrapped up on
2026-12-26, and nothing was built.

1. Approve this plan? Recommended: yes.
2. The issue also asks the second step to fail on a log with no summary line,
   which needs an edit to `ci.yml`. In this PR, or in a follow-up issue?
   Recommended: a follow-up once #3977 is done with `ci.yml`.

**Check again before building:** 0.76.0 was released after the figures above
were taken, so the reference compiler, the 892, 220, 236 and 186 counts and
"none undeclared" are out of date. `main` at 265e977ee still ends the tool with
`process.exit(await main(…))`, and `ci.yml` still reads the rows from the log.
#4032 has merged; #3763 is still open.

## Out of scope

- The same `process.exit(await main(…))` ending in the other test tools: CI
  does not read rows from their piped output.
- #4026, moving old declarations, the other notes a full run prints about
  declarations that match nothing, and #4019, comparing the release candidate.
- Editing `ci.yml`, `nish-cmp-main.yml` or `scripts/ci-scope.mjs`.

## Acceptance

1. `node tests/nish-cmp.js --jobs 4 --verbose` on `main`, read through a pipe
   whose reader stalls after the first byte, delivers its summary line and exactly as many
   `refused` rows as that line counts.
2. `node tests/nish-cmp.js --no-sidecars --candidate build/self/compile` over
   those programs exits 0 on `main` against 0.75.0, or against the release that
   is newest then.
3. Putting `process.exit` back makes `node tests/run.js selfhost` fail.
4. In the merged PR's `nish-cmp` jobs, the second step's log names a non-zero
   count of programs compared.
