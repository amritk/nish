---
name: Pull requests run only related checks
overview: Split tests/run.js by area, record which files each section reads, and use that record so a pull request runs only the checks its files can break. Checks an agent already ran in its session are not run again.
priority: -60
issue: 3964
stages:
  - id: s1-no-idle-jobs
    title: A skipped job takes no machine
    goal: Every CI job the change does not need is never created, instead of starting a machine to skip its steps
    verification: node tests/run.js ci-scope
    issue: 3965
    todos:
      - id: s1-scope-outputs
        content: Emit the shard list and one flag per job from scripts/ci-scope.mjs — see A skipped job takes no machine
        status: pending
      - id: s1-job-ifs
        content: Give each job in ci.yml an `if` on the scope output and make the test matrix the emitted list — see A skipped job takes no machine
        status: pending
      - id: s1-gate
        content: Make `gate` fail when a job was skipped that scope selected, with a case that fails without it — see A skipped job takes no machine
        status: pending
      - id: s1-wp10
        content: Update docs/wp10-ci.md with the new job graph — see A skipped job takes no machine
        status: pending
  - id: s2-prepare-split
    title: Prepare the suite to be split
    goal: Everything the split needs by hand is on main, so the split itself is only a script's output
    verification: node tests/run.js split-suite
    issue: 3966
    todos:
      - id: s2-suite-text
        content: Route every check that reads tests/run.js as text or as a syntax tree through tests/suite-source.js — see Prepare the suite to be split
        status: pending
      - id: s2-script
        content: Write scripts/split-suite.mjs with its area table and an --adopt mode for open branches — see Prepare the suite to be split
        status: pending
      - id: s2-script-check
        content: Add the split-suite section that splits a copy and compares its check names with the unsplit file — see Prepare the suite to be split
        status: pending
  - id: s3-split
    title: Split tests/run.js by area
    goal: Each area of the suite is its own file and every check still runs exactly once
    verification: node scripts/split-suite.mjs --check
    issue: 3967
    todos:
      - id: s3-run
        content: Run scripts/split-suite.mjs and commit exactly what it writes — see Split tests/run.js by area
        status: pending
      - id: s3-names
        content: Compare the check names of one full run before and after and put the result in the PR body — see Split tests/run.js by area
        status: pending
  - id: s4-section-reads
    title: Record what each section reads
    goal: The suite can run an exact list of sections and link programs, and a generated file says which repository files each one opens
    verification: node tests/run.js section-reads
    issue: 3968
    todos:
      - id: s4-adopt-note
        content: Comment the adopt command on each open pull request that edits tests/run.js — see Record what each section reads
        status: pending
      - id: s4-select
        content: Add --sections, --links and --cases exact lists to tests/run.js, refusing a name that does not exist — see Record what each section reads
        status: pending
      - id: s4-recorder
        content: Write scripts/section-reads.mjs, which records tests/section-reads.json under strace — see Record what each section reads
        status: pending
      - id: s4-check
        content: Add the section-reads section, failing on a section with no row or a stale one — see Record what each section reads
        status: pending
      - id: s4-docs
        content: Document the three flags and the recorder in .claude/testing.md — see Record what each section reads
        status: pending
  - id: s5-related
    title: Run only the related checks
    goal: A pull request to docs, tests, examples or one std library runs the sections, cases and programs that read its files, on as few machines as they need
    verification: node tests/run.js ci-scope
    issue: 3969
    todos:
      - id: s5-select
        content: Replace suiteFor in scripts/ci-scope.mjs with relatedChecks over the recorded reads and the import graph — see Run only the related checks
        status: pending
      - id: s5-deal
        content: Deal the selection over one to nine shards by cost and pass each its lists in ci.yml — see Run only the related checks
        status: pending
      - id: s5-tools
        content: Replace the shard-number conditions in ci.yml with the tools a shard's sections need — see Run only the related checks
        status: pending
      - id: s5-lanes
        content: Turn the compiler jobs off for a change outside src and runtime — see Run only the related checks
        status: pending
      - id: s5-cases
        content: Pin one case per row of the table, each failing without its rule — see Run only the related checks
        status: pending
      - id: s5-replay
        content: Replay merged pull requests and record the misses and the minutes saved — see Run only the related checks
        status: pending
      - id: s5-rules
        content: Rewrite the merge gate wording in CLAUDE.md, AGENTS.md, .claude/testing.md and docs/wp10-ci.md — see Run only the related checks
        status: pending
  - id: s6-receipts
    title: Do not repeat checks the session ran
    goal: One command runs the related checks in the session and records them in the commit, and CI runs only what the record does not cover
    verification: node tests/run.js ci-receipt
    issue: 3970
    todos:
      - id: s6-command
        content: Write scripts/ci-local.mjs and its npm script — see Do not repeat checks the session ran
        status: pending
      - id: s6-verify
        content: Read and verify the receipt in scripts/ci-scope.mjs and subtract what it covers — see Do not repeat checks the session ran
        status: pending
      - id: s6-refuse
        content: Pin every way a receipt is refused, one case each — see Do not repeat checks the session ran
        status: pending
      - id: s6-retire
        content: Delete scripts/split-suite.mjs and its section once no open branch needs it — see Do not repeat checks the session ran
        status: pending
      - id: s6-rules
        content: Add the command to the definition of done in CLAUDE.md and AGENTS.md — see Do not repeat checks the session ran
        status: pending
---

# Pull requests run only related checks

## Context

Every pull request waits in one queue for GitHub machines, and most of what it waits for has nothing to do with the change. On 2026-12-23 pull request CI took about 425 of about 550 runner-hours (an estimate from a sample of that day's runs), about 70% of it in the nine `test` shards. Only 12 of 150 sampled pull requests skipped the suite, although 31% changed only docs or config and another 31% only tests, benches or examples.

[#3962](https://github.com/amritk/nish/pull/3962) was the first step and merged on 2026-12-24. It stops CI on `main`, keeps Windows, macOS and ARM jobs for changes to their own code, and runs four short filters for a change to `package.json` or a workflow. A pull request that touches one test or one library still runs all nine shards. Two things in the code force that:

- [`tests/run.js`](../../tests/run.js) is one file of about 72,300 lines. It takes one filter word and matches it as a substring, so CI cannot ask for an exact set, and any edit to it is an edit to every test.
- Nothing records which files a section reads, so [`scripts/ci-scope.mjs`](../../scripts/ci-scope.mjs) can only skip the suite for paths someone proved by hand that no test reads.

## Approach

- **Record the reads; do not hand-write them.** `strace` sees every file a section and the compilers it starts open. Tried on the `json-compare` section, it took 41.7 s against 34.7 s without it, one run each. Each section is recorded in a run of its own, so nothing another section cached or started is missed. A file no row names runs the full suite. A read the recorder missed inside a named section can still skip a check on a pull request, and the Release PR's full run is what finds it.
- **Split with a script, in one move.** The sections share 90 top-level names, 73 more are used by one section only, and none of the eight top-level `let`s is written from more than one place. That is regular enough for a script, and one move conflicts with each open pull request once instead of once per area. On 2026-12-24, 18 open pull requests besides #3962 edited the file, most of them only adding lines.
- **Decide in one job.** Today each shard starts a machine to learn it has nothing to do. That avoids waiting for `scope` first, which once took 12 minutes in the queue. With most pull requests needing few machines, fewer jobs is the better trade.
- **A receipt is a record, not a proof.** Anyone who can push to this repository can write one. It saves honest agents from paying twice. The random re-run and the Release PR's full run are what catch a wrong one.

The stages run one after another, because each changes what the next one reads.

## A skipped job takes no machine

**Owns:** `.github/workflows/ci.yml`, `scripts/ci-scope.mjs`, `tests/run.js`, `docs/wp10-ci.md`

**Pre-approved:** `.github/workflows/ci.yml` — job conditions and the shard list from `scope`

- `scope` emits `shards`, a JSON list (`[1..9]`, `[1]` or `[]`), and a flag for `examples` and for each lane that has none. `test` takes its matrix from `shards`, and every selectable job gets `needs: scope` and a job-level `if`. An empty matrix is an error in Actions, so `test` also has `if: needs.scope.outputs.shards != '[]'`.
- `lint` stays unconditional and does not wait for `scope`. `seeds` runs only when `bootstrap` or a `nish-cmp` job does.
- Job names do not change, `test (ubuntu-latest, shard N/9)` included.
- `gate` compares each job's result with what `scope` selected. A selected job that was skipped fails the gate, and so does a `scope` job that did not succeed. An unselected one must be `skipped`. Calls from `release.yml` and `release-lock.yml` select everything, and a check pins that.
- `scope` also emits `focus`, the four filter words #3962 runs for a workflow or `package.json` change. `shards` is then `[1]`, and shard 1's focus steps read `needs.scope.outputs.focus` in place of `steps.suite.outputs.focus`. The per-step `if`s on `suite` and the `--suite` first step go away with their checks. Conditions on a shard number stay as they are here. Every comment and doc that describes them moves in the same PR, and so do the pins in `tests/run.js` that read the `--suite` step, `steps.suite` and the shape of a lane's job (`laneJob`).
- After this stage a docs-only pull request has no `test` rows. "Every `test` shard green" in `CLAUDE.md` and `AGENTS.md` then means every `test` row the run created, together with a green `ci-gate`, which fails when a selected job is missing. This stage writes that in `docs/wp10-ci.md`; the fifth stage rewrites the rule itself, and until then the merge gate reads it this way.
- **Fallback:** if `scope` turns out to wait long for a machine after the merge, leave the design as it is, because the later stages need the list. The fifth stage measures that wait and records it.

## Prepare the suite to be split

**Owns:** `tests/run.js`, `tests/suite-source.js`, `scripts/split-suite.mjs`, `scripts/shard-costs.mjs`, `scripts/ci-scope.mjs`

- `tests/suite-source.js` exports `suiteSource()`: the text of `tests/run.js` and every `tests/suite/*.js` with its file name, and one ordered list of statements, made of the top level of `tests/run.js` with the body of each group function in the place where it is called. A check that needs a top-level block (`dealProblems`, `memoProblems`, the `DEALT_SECTIONS` reader in `scripts/shard-costs.mjs`) works on that list, so it gives the same answer before and after the split. Checks that search the text use the text: the by-hand `.ll` paths, the allow-panics compiles, the `ci-scope` section words and doc-read pins. A check that leaves out its own block, or keys a list on the name `tests/run.js`, finds the block by its section instead.
- `RUN_JS` in `scripts/ci-scope.mjs` is `tests/**` already, so it covers `tests/suite/`. Only its comments that say "`tests/run.js`" change.
- `scripts/split-suite.mjs` parses `tests/run.js` with the repo's `typescript` and an area table naming every top-level block. It writes `tests/suite/<area>.js` and `tests/suite/harness.js` with what two or more areas share. A declaration used by one area moves with it. State that is reassigned (`passes`, `failures` and the others) stays in the harness behind functions. A block the table does not name is an error, except under `--adopt`, where it goes to the area of the block before it and is printed. Comments move with the block they precede. `import.meta.dirname`, `import.meta.filename` and relative imports in moved code are rewritten, because the new files are one directory deeper (the differential section joins `import.meta.dirname` with `differential`). Text inside a string is left alone.
- `tests/run.js` keeps the arguments, the shard deal and the summary, and keeps today's order. An area's blocks are not next to each other today (`gfx` and `net` blocks each appear in several places), so an area file exports one async function per group of neighbouring blocks, named after its first section, and `tests/run.js` calls the groups one by one in the old order.
- Areas are `cases`, `link`, `cli`, `release`, `crypto`, `net`, `wasm`, `runtime`, `simd`, `sqlite`, `gfx`, `bench`, `selfhost`, `ci` and `docs`. The script's author may add an area when one would pass 10,000 lines.
- `--adopt <split-commit>` is for an open branch. It merges the commit before the split, runs the split on the branch's own `tests/run.js`, commits the result, then records the split commit as merged with `git merge -s ours`. This is correct only because the split commit holds nothing but the script's output. It refuses a dirty tree and stops on a conflict.
- The `split-suite` section runs the script on a small fixture: a block using shared state, an unnamed block with and without `--adopt`, and a stale area name. While `tests/suite/` does not exist, it also splits a copy of the real file, runs `dealProblems` and `memoProblems` on the result, and compares the blocks and `check(` calls before and after. Once the directory exists only the fixture part applies, so the split itself needs no hand edit.

## Split tests/run.js by area

**Owns:** `tests/run.js`, `tests/suite/**`

- The diff is the script's output and nothing else. `--check` re-runs the split on `tests/run.js` as it is at the merge base with `origin/main` and fails on any difference. When `main` changes `tests/run.js` before this merges, merge `main`, take its `tests/run.js`, and run the script again; the merge base has then moved with it. If something must be fixed by hand, fix the script in its own PR first.
- One full local `npm test` before and one after. The PR body gives the two pass, fail and skip counts and any check name that is in only one of them. The CI shards then confirm it.
- The shard deal must not change: `tests/shard-costs.json` keeps its keys.

## Record what each section reads

**Owns:** `tests/run.js`, `tests/suite/**`, `tests/section-reads.json`, `scripts/section-reads.mjs`, `package.json`, `.claude/testing.md`

**Pre-approved:** `package.json` — one script entry; `.claude/testing.md` — the three flags and the recorder

- First, comment the exact `--adopt` command once on each open pull request that edits `tests/run.js`. Push to none of them.
- `--sections a,b`, `--links x,y` and `--cases p,q` take exact names. An unknown name is an error, and so is a run that selects nothing. They combine with `--shard`. The one-word filter stays as it is. Every section gets a key, including the ones that only run in shard 1 today. `--cases` limits only the plain golden run of `tests/cases`; a section that walks the whole corpus still walks all of it.
- `node scripts/section-reads.mjs` runs each section on its own, as `--sections <key>`, under `strace -f --seccomp-bpf`, with a fresh scratch directory and no saved link results. A section run alone does all of its own reading, so shared pools and caches cannot hide any. It traces every call that opens, checks or lists a path (`open`, `openat`, `openat2`, `access`, `faccessat`, `faccessat2`, `stat`, `lstat`, `newfstatat`, `statx`, `readlink`, `execve`, `getdents64`).
- The harness marks the end of start-up by opening a path that does not exist, `/nish-section-start`. Reads before it (the compiler build, the imports) form one `startup` row. A row holds the repository files its section touched and the directories it listed. A directory collapses to a glob only when every file in it was read.
- A section that reads most of the tree, such as the one that checks every tracked file for names, is marked `"everything": true`. It runs on every pull request that runs any test, and it does not count as naming a file. Without that, one such section would make every file look known.
- `node scripts/section-reads.mjs <key>` refreshes one row, so a PR that adds a section does not trace the suite.
- `tests/section-reads.json` is exempt, by name, from the `ci-scope` check that reads code files for documents they name, because it is a list of such names. A case pins that nothing else is.
- Link programs and cases get no row. Their inputs are their own files and the import graph from them (the next stage builds it).
- The `section-reads` section fails on a section with no row, a row with no section, and a row that names a file that is gone. It cannot see a new read inside an old section. The Release PR's full run covers that, and the generator is re-run in full when a miss is found.
- `scripts/split-suite.mjs` stays until the last stage, for branches that adopt the split late.
- **Fallback:** if a full trace changes a check's result (a timing or sanitizer section), that section runs without `strace` and its row lists its directories by hand, marked `"traced": false`.

## Run only the related checks

**Owns:** `scripts/ci-scope.mjs`, `.github/workflows/ci.yml`, `tests/run.js`, `tests/suite/**`, `tests/section-reads.json`, `docs/wp10-ci.md`, `CLAUDE.md`, `AGENTS.md`, `CONTRIBUTING.md`, `.claude/testing.md`, `.claude/orientation.md`

**Pre-approved:** `.github/workflows/ci.yml` — pass the lists to each shard; `CLAUDE.md`, `AGENTS.md`, `.claude/testing.md`, `.claude/orientation.md` — what a pull request runs and what must be green to merge

`relatedChecks(files)` returns the sections, the link programs, whether `examples` runs, and the reason for each, plus the golden cases to run. What a pull request runs is the union over its files:

| Changed file | Runs |
| --- | --- |
| `docs/`, `.claude/`, top-level Markdown | the sections whose row reads it |
| `tests/cases/`, `tests/link/<name>/`, other test data | those cases or that link program, and the sections whose row reads the file or lists its directory |
| `tests/suite/<area>.js` | that area's sections |
| `tests/run.js`, `tests/suite/harness.js`, `tests/pool.js`, `tests/suite-source.js`, `tests/link-results.js` | everything |
| `examples/`, `bench/` | the sections whose row reads it, and the `examples` job for `examples/` |
| `std/` outside the compiler (153 of 186 files today) | the cases, link programs and examples that import it, directly or through another module, and the sections whose row reads it |
| `std/` the compiler imports (14 more) | the same, and the `selfHosting` section and the `bootstrap` job |
| `std/` a program can load without importing it (19, six of them also imported by the compiler) | every section, case and link program, the `examples` job and the `bootstrap` job |
| CI's own files (`CONTROL` in `scripts/ci-scope.mjs`: `.github/`, `package.json`, `package-lock.json`, `scripts/ci-scope.mjs`, `scripts/ci-verdict.mjs`) | as #3962 left it: the four filter words and the jobs the change edits, whatever the rows say |
| `src/`, `runtime/` | everything |
| a file no row names, a deleted file, more files than the API lists | everything |

- A change outside `src/` and `runtime/` turns off the compiler jobs (`nish-cmp`, its elision row and `fuzz-smoke`), and `bootstrap` too unless the table selects it. Today one `std` file or one link program starts all four. They compare compilers, and the Release PR still runs them.
- A shard hands a check to another job only when that job runs. `ci.yml` passes `--delegate-sanitizers` only when `fuzz-smoke` is on, and `--delegate-fixed-point` only when `bootstrap` is. Otherwise the shard runs those checks itself if their section is selected: the `test` job already installs the sanitizer runtimes. So a change to `std/net/url.ts` still replays the fuzz target that imports it, in a shard. The three pins on these flags in `tests/run.js` are rewritten to fail when a flag is passed while its job is off, in place of requiring the lane to read all of `std/` and `tests/`.
- The import graph is read from `import` and `export … from` statements at the start of a line. `scope` has no installed packages, so it cannot use TypeScript's parser; a check in the suite compares the graph with `ts.preProcessFile` over `std/`, `src/`, `examples/`, `tests/cases/` and `tests/link/` and fails on any difference. `nish/x` is `std/x.ts`, `nish:region` and `nish:secret` are `std/region.ts` and `std/secret.ts`, and a file also reaches its target variants (`socket.wasm32.ts`, `dns-host.windows.ts`). Under `--embed-tzdata` the compiler reads `std/temporal-tzdata-embedded.ts` and `std/temporal-tzdata.zones` in place of `std/temporal-tzdata.ts` (`src/driver/compilation.ts`), so that file reaches both; a case pins that a change to either selects `tests/link/std_temporal_tzdata_embedded`. `nish/page` is `runtime/page.mjs`, through `exports` in `package.json`, and `nish/gfx/page` names no file and is skipped by name; any other `nish/…` or relative import in `std/`, `src/` or `examples/` that finds no file fails the suite check. The compiler's own set is the closure from `src/`, computed on each run and never a list.
- Eight modules are loaded with no import line: naming `Map` loads `nish/collections`, and `array`, `date`, `failure`, `json-constraints`, `math`, `sort` and `temporal` work the same way (`src/checker/checker.ts`). They and what they reach are the 19 files above. Any program may use them, the compiler included, so nothing narrower than the whole suite is safe. The eight names are a list in `scripts/ci-scope.mjs`, and a check fails when `src/checker/checker.ts` adds an import from a specifier the list does not have.
- A generated golden under `tests/self/goldens/` selects the section that reads it and nothing more.
- `scope` needs a checkout of `std/`, `src/`, `examples/`, `tests/` (which holds `tests/section-reads.json` and `tests/shard-costs.json`) and `scripts/ci-scope.mjs`. It still installs nothing.
- The selection is dealt by `tests/shard-costs.json` over the fewest shards that keep each at or under the cost of a full-suite shard. Shard N of the list receives its own lists.
- `ci.yml` today installs Wine and uploads the Windows programs on shard 3, runs the SIMD steps on shard 2 and many single steps on shard 1. With a shorter list those numbers mean nothing. A table in `scripts/ci-scope.mjs` names what each section needs (`wine`, `simd`, `windows-exe`, …), `scope` emits the set for each shard, and every condition on a shard number reads that set instead. The single steps that belong to no section become a `once` need, given to the first shard. The check that pins these conditions (`tests/run.js` near "matrix.shard") is rewritten to fail when a section runs on a shard without its tool. A platform job that downloads what a shard uploads selects that section too.
- `ci:full` and the `NISH_CI_SCOPE` variable still force everything, and so do the Release PR, tags and dispatches.
- Each table row has a case in the `ci-scope` section that fails without the rule. The replay reports, over at least 60 merged pull requests, any failed check the selection would have missed and the shard-minutes saved. The failed checks come from the `FAIL` lines of the failed jobs' logs, matched to a section by the check's name in the suite; one that matches none is listed as unknown, not as a pass. The same stage records how long `scope` waited for a machine over the 20 latest pull request runs. A miss is fixed or listed in `docs/wp10-ci.md` with its reason.
- The rule text changes from "every `test` shard green" to "`ci-gate` green on the current head". `ci:full` is named as the way to ask for everything. The step summary of `scope` lists what was selected and why, so a reviewer can see what did not run.

## Do not repeat checks the session ran

**Owns:** `scripts/ci-local.mjs`, `scripts/ci-scope.mjs`, `scripts/changelog-gen.mjs`, `.github/workflows/ci.yml`, `package.json`, `tests/run.js`, `tests/suite/**`, `tests/section-reads.json`, `scripts/split-suite.mjs`, `docs/wp10-ci.md`, `CLAUDE.md`, `AGENTS.md`, `.claude/testing.md`

**Pre-approved:** `.github/workflows/ci.yml` — subtract what a receipt covers; `package.json` — the `ci:local` script; `CLAUDE.md`, `AGENTS.md`, `.claude/testing.md` — the command and when to use it

- `npm run ci:local` needs a clean tree and a last commit that is not pushed yet. It runs `relatedChecks` against the merge base with `main`, runs the selection, and on success amends that commit with one trailer. It never makes an empty commit and never rewrites a pushed one.

```
Checked-Locally: v1 tree=<git tree of the commit> node=22 sections=ciChecks,docs links=std_text,std_sort examples=no
```

- A section that failed writes no receipt. A section that skipped anything, for a missing tool or another Node version, is left out of the line, so CI runs it. `node=` is the major version that ran it. Any major that `engines` in `package.json` allows is accepted, although CI uses another one: the sections that depend on the version skip on the wrong one, so they are never in the line. An older major voids the receipt.
- `scope` reads the head commit's message and tree from the API, works out the selection again itself, and subtracts what the receipt covers. Nothing left means no `test` machine at all. `lint` always runs.
- The receipt is ignored, with the reason in the step summary, when any of these hold: the tree differs from the head commit's; the pull request is from a fork; the line does not parse or names an unknown section; the version is not `v1`; `node=` is older than `engines` allows; the change touches `src/`, `runtime/` or a platform job's files; or the change touches `scripts/ci-local.mjs`, `scripts/ci-scope.mjs`, `scripts/section-reads.mjs`, `tests/section-reads.json`, or a file from the "everything" row for the suite's own files. A changed `tests/suite/<area>.js` may carry a receipt, like any other test. Each has its own test case.
- **Spot check:** when the head's tree hash is divisible by ten, CI runs the whole selection anyway. The choice comes from the content, so neither re-running the job nor rewriting the commit message changes it.
- The receipt speaks for the branch, not for its merge with `main`. A push after it, a merge of `main` included, makes it void, and the agent runs the command again.
- `scripts/changelog-gen.mjs` drops the trailer, so a squash merge that carries it does not put it in the release notes.
- `scripts/split-suite.mjs` and the `split-suite` section are deleted here, with the section's row and shard cost. If an open pull request still edits the old `tests/run.js`, its branch runs the script from history: `git show <split commit>:scripts/split-suite.mjs`. `docs/wp10-ci.md` gives that command with the commit filled in.

## Decisions

- **The Release PR always runs everything.** The owner, 2026-12-23: "Release pr will always run full".
- **`main` runs no CI after a merge.** Two pull requests that pass alone and break together are found by the next pull request or the Release PR. The owner accepted this: "We don't want to block development."
- **Docs-only and test-only pull requests run only what reads their files.** Asked 2026-12-23: yes.
- **Editing `package.json` or a workflow does not run the full suite.** The owner asked for this.
- **One `std` library runs its own tests and the programs that import it.** Asked 2026-12-23: yes.
- **`tests/run.js` is split by area.** Asked 2026-12-23: yes.
- **Checks an agent ran are recorded in the commit and not repeated.** The owner's idea, 2026-12-23. A tenth are re-run as a spot check.
- **A change outside `src/` and `runtime/` does not run the compiler jobs.** The owner, 2026-12-23: "if we don't touch the src folder we don't need to run the full binary ci".
- **A `std` file that is also part of the compiler counts as a library,** plus the compiler's own self-build check. Asked 2026-12-24: that, or the full Linux suite. For the 19 files any program can load without importing them, "every program that imports it" is every program, so those do run the whole suite.
- **The two unstarted stages of the test runner plan ([#3929](https://github.com/amritk/nish/issues/3929), `--beside` and two shards per job) wait** until this plan is done, then are measured again. Asked 2026-12-24: hold them, or let them finish first. They edit the same files, and fewer pull requests will need nine shards.
- **Receipts are withdrawn.** The owner, 2026-12-27: they did not help. CI runs every related check itself, so the `s6-receipts` stage and acceptance 8 and 9 no longer hold; `docs/wp10-ci.md` says what runs.
- **Assumed:** the shard cost refit in [#1466](https://github.com/amritk/nish/issues/1466) also waits, because it relies on green runs on `main`, which no longer happen.
- **Assumed:** the split lands as one move, and each open branch adopts it with one command.
- **If the replay finds a missed failure that no rule can cover:** that file or section goes back to running everything.

**Approved:** by the owner, 2026-12-24, against main @ 659039a4e0942d95c7d90b3b9a211a3ad71de8d2
**Run:** merges on its own · report as a file · deadline 16h
**Before the run:** the test runner session told to stop before its second stage

## Acceptance

1. A pull request that changes only one file under `docs/guide/` creates `scope`, `lint`, at most one `test` job and `ci-gate`.
2. A pull request that changes only one `tests/link/<name>/` program runs that program, and its `test` jobs' logs show no other link program built.
3. A pull request that changes one `std` file outside the compiler, and not loaded without an import, runs every case and link program that imports it, and creates no `bootstrap`, `nish-cmp` or `fuzz-smoke` job.
4. A pull request that changes `src/` runs all nine shards.
5. The Release PR's run and a run with the `ci:full` label create every job.
6. The check names of a full run after the split are the names from before it, apart from checks the stages' PR bodies list as added.
7. No file under `tests/suite/` is longer than 15,000 lines, and `tests/run.js` is under 5,000.
8. A pull request whose head commit carries a valid receipt for its whole selection creates no `test` job, unless its tree hash makes it a spot check.
9. The same pull request with one more commit and no new receipt runs its `test` jobs.
10. `docs/wp10-ci.md` gives the replay's sample size, misses and shard-minutes saved.

## Out of scope

- The Release PR, the release workflows and Interop.
- A merge queue, paid or self-hosted machines, and lending a desktop.
- Deleting tests. Coverage in a full run does not change.
- Making the full suite itself faster.

## Tests

New sections `split-suite`, `section-reads` and `ci-receipt`, and cases in the existing `ci-scope` section. Each follows how `ci-scope` calls the script's exported functions with made-up file lists. Every rule has a case that fails when the rule is removed.

## Verification

```bash
npm run check
npm run lint
npm run lint:dead
node docs/check-links.mjs
node tests/run.js ci-scope
node tests/run.js ci.yml
node tests/run.js link-results
```
