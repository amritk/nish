# WP10: CI and diagnostics

**Status:** complete. The workflow below is what `.github/workflows/ci.yml`
runs today. The diagnostic format, multi-error reporting, `--json` with stable
codes, `--emit-ast` / `--emit-checked` and `-g` all shipped and are specified
normatively in [LANGUAGE.md](LANGUAGE.md#diagnostics-and-debugging-flags);
this page keeps the design notes, the code bands, and the CI facts the
workflow's comments point at.

## CI matrix

`.github/workflows/ci.yml` runs on every pull request, on the Release PR
(`release-lock.yml` dispatches it at `release/next`), and through
`workflow_call` from `release.yml` at the tag. It does not run on `main`.

### What runs when

| Run | What it runs |
| --- | --- |
| A draft pull request | [`scope`, `lint` and `quick`](#a-draft-runs-the-cheap-jobs), and a `ci-gate` that is red however they ended |
| A pull request that is ready | `lint`, the suite or the part of it [its files need](#scoped-lanes), and the side jobs that read what it changes. Windows, macOS, ARM, graphics, live-postgres, `bootstrap` and `nish-cmp elision` jobs run only when it changes their own code, and two macOS jobs, `gfx-macos` (Metal) and `cross-macos`, not even then. |
| A pull request with the `ci:full` label, draft or ready | everything, the `runner` job included. The macOS `runtime-net` job is off on every run |
| `main`, after a merge | no CI and no Interop. `release-pr.yml` still rebuilds the Release PR |
| The Release PR (`release/next`), once approved | everything: every lane, every platform row, the `runner` job and Interop, with no link result replayed and the crypto benchmarks timed |
| The release's tag | everything again, unless [the Release PR's run](#the-release-reuses-the-release-prs-run) tested the same tree |

`main` had a CI run and an Interop run after every merge until 2026-12-24. On
2026-12-23 the two were about 21% of the repository's runner time (113 of an
estimated 550 hours), and of the last hundred CI runs on `main` 80 had been
cancelled by the next merge before they answered.

**What that costs.** A pull request's own run tests its head merged with `main`
as `main` stood when the run began, so two pull requests each green that way can
be red together: the self-goldens and the `.ll` they share move without a
textual conflict (#549 after #547). Nothing tests `main` between the merges, so
the next pull request to run those checks finds it, or else the Release PR's run
does, and a failure there blocks the release rather than development. The same
holds for a deferred lane. Merging `main` in (`npm run sync-main`, which
regenerates `tests/self/goldens/`, the differential register and every other
generated file that moved, and stages them for review) is what keeps the pair
from landing, so a pull request that changes `src/`, `std/`, `tests/cases/` or a
golden does that before it merges when a `src/` or `std/` change has landed on
`main` since its run was created.

The second such pair is a section's row in `tests/section-reads.json`. Since
#4536 a section fails in CI on Linux when it reads a `std/` module its row does
not name, so a pull request that changes `std/`, or what a test section compiles,
merges `main` in as well when that file has changed there since its run was
created. #4494 and #4381 each read a module the rows on `main` did not name.

Until 2026-12-26 every pull request did, whatever it changed. That day 11 of
the first 20 commits to `main` changed `src/` or `std/`, and #4171, which
changed neither and moved no golden, went through CI two more times for them.
A pull request outside those paths can still break beside a compiler change
that lands during its run, such as a script that reads what the compiler
prints. That is accepted: the next pull request to run the check finds it, or
the Release PR's run does before anything is published.

`ci.yml` and `pr-title.yml` also have a `merge_group` trigger, a merge queue's
event. No queue is on for `main`; the trigger is what would let the required
check report on one.

A newer push to a pull request cancels the older push's run. The Release PR's
dispatched runs share the group `refs/heads/release/next`, so approving a
rebuilt Release PR cancels the older commit's run too. `release.yml`'s call
runs at the tag's ref and is never cancelled. `interop.yml` follows the same
rule.

#### A draft runs the cheap jobs

From 28 to 30 December 2026, 374 of the 546 machine hours `ci.yml` spent on pull
requests went to runs that were not the last of their branch: a merged pull
request had had 3.1 runs on average, and only the last one could merge it
(#4516). So a pull request is opened as a draft, and the shards and the side
lanes wait until it is made ready.

- **A draft's run** is `scope`, `lint`, and `quick` with the sections the ready
  run would give it. Nothing else takes a machine but `ci-gate`.
- **Making it ready** starts a run of all the change needs, on the head it has
  (`ready_for_review` in the `types:` of `ci.yml`), and so does every push after.
  It cancels the draft's run if that is still going.
- **Making it a draft again** starts nothing. The head keeps the verdict it has,
  which a full run gave, and the next push gets a draft's run.

**The gate of a draft is red, however its jobs ended.** GitHub looks the required
check up by name on the head commit, and takes a skipped or neutral one for a
pass; making a pull request ready does not change the head. A green gate from a
draft would therefore be the ready pull request's until its own run began.
`ci-gate` fails when `scope` says `draft=true`, and when `scope` does not say.
It says why in an annotation: "This is a draft and its cheap jobs are green", or
which job failed, and in both cases how to make the pull request ready.

`scripts/ci-scope.mjs` decides it (`isDraft`, `decide`), and a run counts as a
draft's only when its event **and** the API both say so. A re-run carries the
event of the first run, so the event of a draft's run still says "draft" after
the pull request is ready, and re-running all its jobs then runs everything the
change needs. Re-running only its failed jobs does not repeat `scope`, and the
gate stays red. An answer that is missing or cannot be read counts as ready.
What runs everything wins over a draft: the `ci:full` label, `NISH_CI_SCOPE`,
the Release PR and every event but `pull_request`.

**`ci:full` is the way out** for an agent that cannot make its pull request
ready. Adding the label starts no `ci.yml` run by itself. The next push, or
**Re-run all jobs**, then runs everything on the draft, and the gate is green
when all of it is. A cloud session may not re-run all jobs or dispatch the
workflow (HTTP 403, 30 December 2026), so without a push to make it asks a
person, and "Ready for review" is the button to ask for: it starts the full run
too, and no draft can merge.

### The jobs

| Job | Runner | What it does |
| --- | --- | --- |
| `test (ubuntu-latest, shard <i>/9)` | Ubuntu, LLVM 18 from apt (`clang-18 lld-18 llvm-18`, `valgrind`, `wasi-libc`, `libclang-rt-18-dev-wasm32`, `libc++-18-dev-wasm32`, `libc++abi-18-dev-wasm32`) | one row per shard in `scope`'s `shards` output, or `moved`'s when it wrote one: nine for the whole suite, fewer or none for a pull request that reads less ([the related checks](#the-related-checks)). `npm ci`, the seed (`scripts/fetch-seed.sh`), `npm test -- --seed build/seed/bin/nish --shard <i>/9` ([shards](#shards-and-time-limits)), or that shard's exact lists, with the `--delegate-…` flags `scope` gives: `--delegate-bench-timing` always, `--delegate-quick=<keys>` naming the sections `quick` ran, `--delegate-fixed-point` and `--delegate-sanitizers` only while `bootstrap` and `fuzz-smoke` run. Then the steps whose need `plan` gives the shard: the ones that read the `simd` group's drivers and kernel lines and, beside the `bench` section, the stage1 the suite built kept as `build/nish` and used for `bench/crc32.mjs --check` and `bench/adler32.mjs --check` |
| `quick` | Ubuntu, LLVM 18 from apt | the sections of the suite that catch bookkeeping, run before any `test` shard or `nish-cmp` job starts ([quick checks](#quick-checks-before-the-shards)). Not created when `scope` selects none of them |
| `link-keys` (base and head, two slices each) | Ubuntu, LLVM 18 from apt | beside `quick`: compiles every link program with the base commit's compiler and this one's, half of one side to a machine. Created with `moved` |
| `moved` | Ubuntu | after `link-keys`: compares the two sides and deals `test`'s shards again from the programs that differ ([only the link programs that moved](#only-the-link-programs-that-moved)). Created when a change selects a link program or touches `src/`, `std/`, `runtime/` or `tests/link/` |
| `examples` | Ubuntu, LLVM 18 from apt (`clang-18 lld-18 llvm-18`, `wasi-libc`, `libclang-rt-18-dev-wasm32`) | beside the shards, with the compiler from their cache key (linked here on a miss, saved only by shard 1): `scripts/smoke.sh` over every example with a `main`, `docs/cookbook/regen.sh --check`, and the size report in the job summary. They ran after the suite in shard 1 until #1797, about 80 s on the critical path of every run. Created when the whole suite runs, or a changed file is one it reads ([the related checks](#the-related-checks)) |
| `test (macos-latest)` | — | **commented out** of the matrix, on four named checks (below). `bootstrap` has had darwin rows since the 0.4.0 seeds, `runtime-net` runs the network runtime on a mac; `nish-cmp` is Linux-only |
| `seeds` | Ubuntu | runs `.github/seed-matrix.sh`: asks the newest release which seed assets it carries and emits the `bootstrap` and `nish-cmp` matrices. Red only when a seed that is due is missing. Created only when `bootstrap` or a `nish-cmp` job is selected |
| `bootstrap (<asset>)` | the row's `runner` from `.github/seed-targets.json` | `NISH_BOOTSTRAP=<seed> scripts/bootstrap.sh --verify` — WP19's rolling freeze on each platform with a seed — then `tests/nish/cli.ts` against the stage2 it built. Not created on a pull request that does not need it ([scoped lanes](#scoped-lanes)) |
| `nish-cmp (<asset>)` | the row's `runner` | WP19 G2.1: `tests/nish-cmp.js` compiles the corpus with a reference compiler and with HEAD and requires every byte to match ([which reference](#what-a-pull-request-is-compared-with)), then `tests/differential/fuzz.js --stage1` does the same for 200 random programs and `--emit-ts` holds them to the TypeScript round trip. Rows only for the Linux (`ubuntu-*`) seeds, and none until the newest release is at or after `cmpSince`. Not created on a pull request that does not need it ([scoped lanes](#scoped-lanes)) |
| `nish-cmp elision (<asset>)` | the row's `runner` | `tests/differential/soundness.js`: the same candidate, linked by the same seed, builds the corpus and 600 generated programs with and without every proof-backed elision, and both must print and exit alike (the generated ones under ASan too). It ran after the byte compare in `nish-cmp` until that job was among the last to finish (330 s of compare and 221 s of elision); beside it, each is about half. Same rows and gating as `nish-cmp`. Not created on a pull request that does not need it ([scoped lanes](#scoped-lanes)) |
| `runner (shard <i>/6)` | Ubuntu, LLVM 18 | **only when a run asks for everything**: on a pull request with the `ci:full` label, on the Release PR (`release/next`) and on the `v*` tag, where `release.yml`'s `ci` job calls this workflow and `release` needs it, unless the Release PR's dispatched run already tested the tag's tree ([The release reuses the Release PR's run](#the-release-reuses-the-release-prs-run)). It took about 36 runner-minutes a push ([run 44224030613](https://github.com/amritk/nish/actions/runs/44224030613)) for assertions the `test` job makes too; on a push the harness itself is held by the `nishRunner` section's `pop` and `host_import` runs. It builds the compiler from the seed and runs a sixth of the golden corpus through `tests/nish/run.ts`, the harness written in Nish, one process per core (`build/nish-runner --shard <i>/6`, whose `--jobs` defaults to the core count up to 8: four on a hosted runner), linking each `tests/link` program under the profile `tests/run.js` gives it (`tests/speed-link.txt`). A regression in the runner, or in `readdirSync` / `spawnSyncTo` / `monotonicNanos`, fails only here: on a `ci:full` run, on the Release PR's run, before the tag is cut (the run `release-lock.yml` dispatches at `release/next` once the Release PR is approved), and otherwise first at the tag |
| `runtime-net (macos-latest, shard <i>/3)` | macOS (AArch64), LLVM 18 from Homebrew (`llvm@18`) | #358: `runtime/runtime-net.c`'s Darwin branch (kqueue, `SO_NOSIGPIPE`, errno translated to Linux's numbers), run. In shard 1, `node tests/run.js runtime_test` compiles `tests/runtime-test.c` with every runtime source under `-std=c11 -Wall -Wextra -Werror -O2` and runs it, plain and with `-DNISH_THREADS=1 -pthread`; then, in every shard, `node tests/run.js net_ --shard <i>/3` ([shards](#shards-and-time-limits)), which links and runs each program. While `test` runs the whole suite, `scope` adds `--delegate-ir-checks` (`delegate_ir`), which delegates the checks of its compile (goldens, `llvm-as`, `opt`, declares, `--emit-panics`, rejections) to `test`, which makes them on Linux. Each run's summary line and every skip, with its reason, go to the job summary |
| `scope` | Ubuntu | `node scripts/ci-scope.mjs`: decides which jobs this run needs ([scoped lanes](#scoped-lanes)) and writes one `<lane>=true\|false` output per lane, `examples`, `rows`, the `quick` list of sections, `compare` (whether `moved` runs), the `shards` list, the `plan` of what each shard runs, and the flags `delegate` and `delegate_ir` pass on |
| `ci-gate` | Ubuntu | `if: always()`, needs every other job: `node scripts/ci-scope.mjs --gate` fails unless `scope` succeeded, each job it selected succeeded and every other one was skipped ([below](#scoped-lanes)) |
| `lint` | Ubuntu | `npm ls --package-lock-only`, `npm run check` (`tsc`, once a push: it ran in all eight `test` shards before), `npm run lint` (filenames and Biome), `npm run lint:dead` (knip), `shellcheck -S warning` over the repository's shell scripts, and `node docs/check-links.mjs` |

Every job that compiles anything compiles with `src/`, built from the seed:
there is no other compiler in the repository. The jobs that compared two
implementations — `batch-parity`, `parity-select`, `parity-changed`, the
nightly `parity.yml` and `release.yml`'s `ddc` job — were deleted with stage0's
`src/` in WP19 R6 ([below](#the-parity-run-retired)). Diverse
double-compiling came back as a monthly job in `rebuild.yml`, which builds the
line of releases from the `ddc-0.6.0` tag
([security/supply-chain.md](security/supply-chain.md), SC-29).

The other workflows: `rebuild.yml`, which builds the latest release again
from its tag every week and compares it with what was published (SC-28);
`release.yml`, `release-pr.yml` and `release-lock.yml`
([wp12-release.md](wp12-release.md#release-procedure)); `pr-title.yml`, which
checks a pull request title with `changelog-gen.mjs --check-subject`;
`ct-timing.yml`, a weekly dudect-style timing test of the constant-time crypto
code that files an issue rather than failing a pull request;
`llvm-next.yml`, the whole suite on the LLVM release this project moves to
next, weekly and on demand, which blocks nothing
([wp94-llvm21.md](wp94-llvm21.md)); and
`nish-cmp-main.yml`, which compares `main` with a release that was just
published ([below](#main-against-a-new-release)).

### What a pull request is compared with

On a pull request, `nish-cmp` compares HEAD with the commit the pull request
starts from, so it reports only the output this change moves, and is never red
for output an earlier merge moved. The checkout is the merge commit, and its
first parent is that base. The job fetches it into a worktree of its own and
builds its compiler there with the attested seed, through the base's own
`tests/self/compiler-cache.js` and a cache of its own. The compiler reads the
`std/` beside it, so it has to run from a whole tree. A HEAD that is not a merge
of two commits fails the step: falling back to the seed would report other
changes' output as this one's.

`tests/nish-cmp.js --reference <base>/build/nish --base <base>` then puts only
the declarations the base does not have in force. What a pull request declares,
and why it still has to, is in
[`tests/nish-cmp/README.md`](../tests/nish-cmp/README.md). The job's third
comparison, `tests/differential/fuzz.js --stage1 --base <base>`, does the same
with the two lists in that file: an entry the base has is neither used nor
reported as stale.

**A declaration may come late.** What an earlier merge moved without declaring
it is red on the Release PR and invisible in every later pull request, so a pull
request may add the entry afterwards. An added entry that matches no difference
from the base is looked for in a comparison with the last release, which is the
seed the job already has. If it matches there, the run accepts it and prints a
`declared late:` line. It is an error only when it matches neither. Only the
programs such entries name are compared with the release; an entry of the fuzz
lists names none, so those are looked for in the run's own generated programs.
An `undo` names no program either, so an added one has to match a difference
from the base: declare a late difference with a `program` and a `file`.

**A declaration may be about one row.** Output can move on one architecture and
not on the other, and an entry in `tests/nish-cmp/` may then name its row in
`arch`: `x86_64-linux` or `aarch64-linux`. That row judges it like any other
entry. The other excuses nothing by it, does not fail when nothing matches it,
and prints `not looked at here:` with its place. A pull request runs
`x86_64-linux` alone, so an `aarch64-linux` entry is first judged on the Release
PR, unless the pull request carries the `ci:full` label (added, then **Re-run
all jobs**), which has both rows judge it. The fuzz lists have no such field: a
generated program's IR differs between the rows in its `target` lines alone.

Every other run compares with the released seed, as before: the Release PR
(`release/next`), the run it is dispatched with, a merge queue's run
(`merge_group`), and the release itself. The seed builds the candidate in both
cases.

### `main` against a new release

Publishing a release moves the reference that the Release PR is compared with.
What merged after the release was cut, and every program the release before it
did not have, is undeclared from that moment. While pull requests were compared
with the release too, every up-to-date one went red for a reason none of them
caused; after 0.75.0 that lasted about eight hours (#3995).

`nish-cmp-main.yml` says so instead. It takes the rows `seed-matrix.sh` gives
`nish-cmp`, runs the same two passes (with sidecars, then `--no-sidecars` over
the programs both compilers refuse) with `tests/nish-cmp.js --report`, which
writes every undeclared file where the text prints the first 20, and gives the
reports to `scripts/nish-cmp-main.mjs`. That keeps one open issue, labelled
`nish-cmp-main`: every undeclared file with the rows that saw it, the commits on
`main` after the release's tag, and any pass that left no result. A rerun
rewrites the issue and comments on it; a run that agrees closes it. The run is
red while they differ. It declares, pushes and merges nothing: the fix is a pull
request that adds the declarations, which its own `nish-cmp` accepts as late
([above](#what-a-pull-request-is-compared-with)).

`release.yml`'s `nish-cmp-main` job dispatches it on `main` once `release` has
published. The dispatch is what makes it run: the release is made with
`GITHUB_TOKEN`, and an event that token causes starts no workflow, except
`workflow_dispatch` and `repository_dispatch`, so `on: release` would never
fire. No job waits for that one, so it holds up nothing in the release. After
the fix merges, or to look at any other time:

```bash
gh workflow run nish-cmp-main.yml --ref main
```

`node tests/run.js nish-cmp-main` holds the workflow to `ci.yml`'s rows, tools
and passes, and the script to the issue it keeps.

`--delegate-fixed-point` makes `tests/run.js` record its own copy of the
bootstrap fixed point (`IR(stage1) == IR(stage2)`, `stage3 == stage2`, about
80 s of the critical path) as **delegated** to the `bootstrap (x86_64-linux)`
row. `scope` passes it only when that lane runs. The row asserts the same equalities with the same seed in the same run. A delegation
is a third count beside passed and skipped, honoured only under GitHub Actions
on a host with a seed target, and a check fails if `test` asks for it while
`bootstrap` has stopped running `--verify`, or while the `bootstrap` lane would
skip a pull request that changes a file the fixed point reads. A local
`npm test` always runs the fixed point.

`--delegate-sanitizers` does the same for the `sanitizers` section while the
`fuzz` lane runs: its
`runtime_sanitize` rows and each target's `fuzz: <target> builds and replays…`
row are delegated to `fuzz-smoke`, whose `scripts/fuzz.sh --smoke` builds and
replays every target's corpus and regressions and which then runs
`node tests/run.js runtime_sanitize`, failing on a skip. A target with no
corpus is still replayed by the suite, since `fuzz.sh` accepts one with only
regressions, and the `fuzz.sh links the runtime units` check always runs. A
check fails if `test` asks for the delegation while `fuzz-smoke` stops running
either command, or while the `fuzz` lane would skip a pull request that changes
`src/`, `std/`, `runtime/`, `scripts/fuzz.sh` or any file under `tests/` but
`tests/ci-scope/` and `tests/claims/` (`runtime_sanitize` compiles `tests/runtime/range-test.c`, a
file the hand-picked list this replaced missed). Another check holds the `runtime_sanitize` step to
`set -o pipefail`, a non-zero `passed, 0 failed` line and no `SKIP` line, with
no `|| true` or `continue-on-error` (#1724).

### Scoped lanes

A pull request that touches only the docs used to pay for every side job:
about 42 of a run's ~119 runner-minutes go to seven jobs that read only the
compiler and some test trees. Those jobs are now **lanes**. The `scope` job runs
`scripts/ci-scope.mjs`, which reads the pull request's changed files and labels
from the API and writes `<lane>=true|false` and a one-line `why=`: the reason
every lane runs (a `ci:full` label, a deleted file, a path that changes what CI
runs, ...), else `lanes off: <names>; ...` naming each lane that is off, else
`every lane reads a changed path`. The same line is in that job's summary.

**A job a run does not need is never created.** Every job but `lint`,
`runtime-net` and `ci-gate` has `needs: scope` and an `if:` on what `scope`
wrote, so GitHub skips it before it takes a machine:

| Job | Its `if:` reads |
| --- | --- |
| a lane's job | `needs.scope.outputs.<lane> != 'false'` |
| `quick` | `quick != '[]'` |
| `link-keys`, `moved` | `compare != 'false'` |
| `test` | `shards != '[]'` of `scope` and of `moved`, since GitHub refuses an empty matrix, that `quick` succeeded or was skipped, and that `moved` succeeded or `compare` is `false`: a comparison that gave no answer starts no shard. Its matrix is `fromJSON(needs.scope.outputs.shards)`, with `moved`'s `drop` as `exclude` and its `more` as `include` |
| `examples` | `examples != 'false'` |
| `runner` | `runner != 'false'`; `scope` writes `false` on a pull request without `ci:full` |
| `seeds` | that `bootstrap`, `nish_cmp` or `elision` is on |
| `bootstrap`, `nish-cmp`, `nish-cmp-elision` | their lane, and that `seeds` found a row for them; `nish-cmp` also that `quick` succeeded or was skipped |
| `windows-native` | the `windows` lane, which `scope` writes as `false` unless the whole suite runs: the job runs the programs one of its shards linked |

A lane's empty or missing output runs it, and a missing `shards` fails the
run. If `scope` itself fails, GitHub skips the jobs that need it, and
`ci-gate` fails on that. No step and no `runs-on` asks again whether its job
was selected; the steps of `test` read only what their shard is to run
(`plan`, `rest`, `delegate` and `shards`). The lists of `plan` and the count in
`shards` come from `moved` when it wrote them; a step's `if:` reads the needs in
`scope`'s, which `moved` leaves on the same shard. `node tests/run.js ci-scope`
evaluates every one of those `if:`s with each output off in turn and requires
the jobs they skip to be the ones `unselected`, which the gate reads, names.

Until 2026-12-24 each of these jobs started a machine, wrote why it had
nothing to do and reported green, and the shards decided for themselves with
no `needs: scope`. A job that needs another is created only once that one
ends, so on a full queue the shards now wait for `scope`'s own runner first:
in run 46097423926 that wait was 12 minutes. Most pull requests need few of
the machines, and a job that is never created leaves its machine to one that
is, which is the better trade.

| Lane | Jobs | Runs when a changed path is under |
| --- | --- | --- |
| `nish_cmp` | `nish-cmp` | the compiler (`src/`, `std/`, `runtime/`, `scripts/`, `bin/`, `nish-capabilities.lock.json`) or the corpus (`tests/cases`, `examples`, `docs/cookbook`, `bench`, `tests/parser`, `tests/differential`, `tests/link`, `tests/self`, `tests/nish-cmp.js`, `tests/nish-cmp-declared.js`, `tests/nish-cmp/`, `tests/pool.js`, `tests/driver.c`, `CHANGELOG.md`, `changelog/`) |
| `elision` | `nish-cmp-elision` | the same as `nish_cmp`; deferred on a pull request (below) |
| `bootstrap` | `bootstrap` | the compiler, `tests/nish/`, `tests/self/`, and `tests/cases/` and `tests/link/` (the built `nish-cli` compiles fixtures from both); deferred on a pull request (below) |
| `sha256_macos`, `fuzz` | `sha256-macos`, `fuzz-smoke` | the compiler, any file under `tests/` but `tests/ci-scope/` and `tests/claims/` (a `tests/run.js` section can open any fixture there), `bench/`, `examples/` |
| `simd` | `simd-arm64` | the same as `sha256_macos`, and `docs/LANGUAGE.md` (the `crc32 kernel` section gzips it) |
| `postgres` | `postgres-live` | the compiler, `tests/self/` (the compiler-cache action), `tests/postgres/`, `bench/techempower/` |
| `rust` | `rust` | the same as `sha256_macos` (its `tests/run.js rust` section compiles and links the Rust hosts of `tests/rust/`, which every shard skips for want of a toolchain, so a pull request that reaches it runs it); its 4 runner-minutes is an estimate, not a measured run |
| `gfx` | `gfx` | the same as `sha256_macos` (its `tests/run.js gfx` section, `scripts/fetch-gfx.sh` under the compiler's `scripts/`, and the `bench/` and `examples/` programs it builds); about 3.2 runner-minutes a run, from [run 45857452100](https://github.com/amritk/nish/actions/runs/45857452100) |
| `gfx_macos` | `gfx-macos` | the same as `gfx`; a release check; 4.5 runner-minutes on that run, and more since (below) |
| `gfx_windows` | `gfx-windows-link`, `gfx-windows` | the same as `gfx` (the first job cross-links on ubuntu, the second reads the frames back on `windows-latest`); `minutes: 8` is an estimate until a run records the pair |
| `windows` | `windows-native` | the same as `sha256_macos`: the `test` shard that runs the `tests/run.js windows` section uploads the `.exe` files it links and a manifest of them, and this job runs each on `windows-latest` by its exit status, building nothing and checking nothing out there, since Git for Windows refuses the tree's reserved name `tests/link/ffi_nul_guarded/nul.ts`: the artifact carries `tests/cases` and the fixtures the programs read (`tests/windows/run-manifest.mjs`); its 4 runner-minutes is an estimate, not a measured run |
| `macos_keychain` | `macos-keychain` | the same as `sha256_macos` (the `tests/run.js credential-keychain` section builds `tests/link/std_credential_keychain` and drives it against a keychain file it makes, through `/usr/bin/security`; the `tests/run.js keychain-roots` section builds `tests/link/crypto_pki_roots_keychain` and, as it trusts and denies roots of its own in the machine's admin trust settings, fetches with it from a server under each and merges a file holding each, which it does only with `NISH_TRUST_SETTINGS_TEST=1`, and may leave one deny there ([why](security/crypto-pki.md)); a SKIP of either fails the job); the compiler files that choose the macOS twin and the runtime's units are in its paths; its 8 runner-minutes are from [run 52063869378](https://github.com/amritk/nish/actions/runs/52063869378), before the narrowed settings were added |
| `ref32_macos` | `ref32-macos` | the same as `sha256_macos`, and `tools/lldb/`, `tools/gdb/` (the `tests/run.js compact debugger` section links `tests/cases/compact_list.ts` with `-g` for `aarch64-apple-darwin`, whose compact links are based, and walks them in Xcode's lldb with `tools/lldb/ref32.py`; a second run with `NISH_REF32_SHAPE=zero` must fail that walk); its 3 runner-minutes is an estimate, not a measured run |
| `cross_macos` | `cross-macos` | the same as `sha256_macos`, and `docs/guide/using-nish/releasing-binaries.md` (its `tests/run.js cross_link` section links one SQLite program for each macOS architecture and asks `lipo -verify_arch` what the binary holds, then runs that page's macOS `Build` and `Archive` steps, its checksum line and its `lipo -create` line on `examples/release-binaries`; a SKIP fails the job. The `linux` job's steps run in the `test` shard that takes the section); its 4 runner-minutes is an estimate, not a measured run |
| `claims` | `claims` | the compiler, `tests/self/` (the compiler-cache action), `claims/`, `tests/claims/`, `contracts/`, `.vector-version`, `ci.yml`, which holds the job, and the `pr-*.yml` workflows, for tests of them in `tests/claims/` that are still to come. It proves every claim of `claims/` with vector and z3, then breaks the functions they cover ([`claims/README.md`](../claims/README.md)): on a pull request those the change touches, on any other run all of them. No other job opens `claims/` or `tests/claims/`, so a change to those alone starts no test shard; its 4.3 runner-minutes is the median of 22 runs that broke almost nothing, and a run that broke every claimed function took 15.9 |

**Deferred lanes.** Twelve of those lanes are deferred. Ten run code no other job runs:
`simd` is the one run of the NEON, ARMv8 AES/PMULL, SHA-256 and CRC32 paths
and of `std/crypto` under Valgrind on aarch64 (`tests/ct-memcheck.js`),
`sha256_macos` of runtime-sha256.c's Apple detection, `gfx` of the native
graphics runtime on Linux, `gfx_macos` of the Cocoa and Metal link,
`gfx_windows` of the mingw-w64 link and DX12, `windows` of the linked `.exe`
files on Windows itself (the `test` shards still link them and run them under
Wine), `macos_keychain` of `nish/credential`'s Keychain backend and of the roots
`nish/crypto/pki-roots` takes from the Keychain's trust settings,
`ref32_macos` of the based ref32 decode in a debugger, `cross_macos` of the
link for the other macOS architecture, and `postgres` of a live server, which a
recorded exchange can disagree with. The other two are `bootstrap` and
`elision`, compiler checks that no pull request failed by themselves
([below](#what-a-change-to-the-compiler-runs)). Each is `pullRequests: false` in
`scripts/ci-scope.mjs`, and each but `gfx_macos` and `cross_macos` has a list of `pullRequestPaths`: the kernels and
their lowerings, `std/crypto` and its Valgrind check, the gfx runtime, the postgres client and its tests, the
credential store with its base64 and `runtime-os.c`, which starts its process,
the debugger formatters and the ref32 layout, `scripts/build.sh`, the seed's
scripts and `tests/nish/` for `bootstrap`, and the bounds and range passes with
`tests/differential/soundness.js` for `elision`. A pull request runs the lane when it changes one of
those paths and its read set also reads the change, and otherwise defers it.
`gfx_macos` and `cross_macos` have no such list, because they are release
checks: a change to `scripts/build.sh` or `src/compile.ts` defers `cross_macos`
like any other, and one to `runtime/gfx/` or `std/gfx.ts` defers `gfx_macos`.
`gfx_macos` had a list until 2026-12-28. By then a run that passed took 20 to 23
minutes under a limit of 25, and four of the last five pull request runs that
reached the job were cut off (#2854), so it moved to the Release PR with a limit of 40.
`gfx` and `gfx_windows` still run on a pull request that changes one of their
own graphics paths, and a fault only Metal shows is met at the Release PR.
A pull request also defers the other platforms' rows of `bootstrap`, `nish-cmp` and
`nish-cmp-elision`: `scope` writes `rows=native`, and those three jobs take
only the `seeds` job's x86_64-linux row (`rows_native`, `cmp_native`), so
their aarch64-linux rows are not in the pull request's run at all. A
deferred lane's job is not created, and `scope`'s summary gives the reason.
`nish-cmp` kept every row until 2026-12-26, because its aarch64-linux row
failed alone on two early pull requests (#1658, #1714), each a difference that
pull request had to declare. It failed on 145 runs after 2026-11-28, and the
x86_64-linux row failed on every one of them too.

What a pull request defers runs on the Release PR's dispatched run and the
release, which run every lane and every row. `ci:full` and NISH_CI_SCOPE=full
run it on the pull request too, and so does each case the script fails closed
on: an edit to the lane's own job in `ci.yml`, to an action that job uses or to
a top-level key every job shares (`env`), a deleted file that is not one of
CI's own, a rename across any lane's read set, and a file list that is empty,
truncated or has a status the script does not know. The cost is when a failure in deferred code
shows: at the Release PR, where it blocks the release
([wp12](wp12-release.md#release-procedure)).
A change to the code a deferred lane exists for is what its
`pullRequestPaths`, where it has them, keep on the pull request. `byReadSet` is the read-set
rule alone, before the deferral; the command list below is checked against
it, so a deferred lane's read set is still proven for the runs that use it,
and the backtest counts a failure as deferred only where the read set ran
the lane, so one it skipped is still a miss.

The rule fails closed. A lane is off only when **every** changed path is on that
lane's allowlist of paths it does not read (`docs/`, `web/`, `skills/`,
`.claude/`, the top-level prose files and the other lanes' test trees), and
the read set wins over the allowlist. A path on neither list turns every lane
on. Each list was read from the code of every command the lane runs, composite
actions included (`node tests/run.js ci-scope` pins a file per command, 46
commands across the sixteen lanes, the compiler-cache action counted once for
each of the thirteen lanes that run it). That check proves only that a change to a
listed file turns its lane on: it cannot find a read nobody listed. Some were also traced with `strace -f` on
x86_64 Linux: the compiler-cache key, the `nish-cli` build and run,
`soundness.js`, the `simd`, `float-corpus`, `sha256_hw` and five kernel
sections of `tests/run.js`, and the four `bench/` checks; `fuzz.js --stage1`
and `scripts/fuzz.sh --smoke` only up to the build they need. The
`runtime_sanitize` trace ran on a host with no sanitizer runtime, so its five
ASan and UBSan checks were skipped and the files they compile, such as
`tests/runtime/range-test.c`, were never opened: that trace shows nothing about
them. The lanes that run `tests/run.js` therefore read all of `tests/` rather
than a traced list, and `node tests/run.js ci-scope` fails if one of them would
skip any file there but `tests/ci-scope/` and `tests/claims/`.
`bootstrap.sh --verify`, `tests/nish-cmp.js`, `fuzz.js --emit-ts` and the
postgres scripts were not traced, and no command was traced on AArch64 or
macOS. Every lane runs on:

- any event other than `pull_request`: `workflow_dispatch` (the Release PR),
  `workflow_call` (the release) and `merge_group`;
- a pull request from `release/next`, the Release PR itself;
- the `ci:full` label (add it, then use **Re-run all jobs**: `scope` reads the
  labels again from the API, and re-running only the failed jobs does not
  repeat `scope`; the next push reads it too, and it works on a draft), or the `NISH_CI_SCOPE` repository variable set
  to `full` (the kill switch for every pull request at once). Both match
  without regard to case;
- a changed-file list that is empty, truncated or cannot be read, a deleted
  file, an unknown status, or a rename that moves a file into or out of a
  lane's read set;
- a change to `ci.yml`, or to an action it uses, whose jobs the script cannot
  work out. Only the lanes and rows run then: the suite is still the part
  [the files need](#the-related-checks).

**A change to CI's own files does not run the suite.** Those are `CONTROL` in
`scripts/ci-scope.mjs`: `.github/**`, the root `package.json` and
`package-lock.json`, `scripts/ci-scope.mjs` and `scripts/ci-verdict.mjs`. Until
2026-12-24 any of them turned every lane and the whole suite on (16 of 150
recorded pull requests). A pull request that changes only those, files the
suite never reads and this page now runs:

- `lint`, as every pull request does;
- the lanes whose own job it edits. `changedJobs` compares `ci.yml` on both
  sides of the pull request job by job, and an edit to a composite action counts
  for every job that uses it. An edit to the `seeds` job, or to a
  `.github/seed-*` file, runs the jobs that take their rows from it, every row;
- the sections of `tests/run.js` that read these files (`FOCUS`: `ci.yml`,
  `wp12`, `wp19` and `third-party-licence`), on one machine, less the sections
  the [`quick` job](#quick-checks-before-the-shards) ran. The other shards
  are not created, and `examples` only when the edit is to that job.

Two things that leaves to the Release PR, or to `ci:full`. An edit to the
`test` or `windows-native` job alone runs the focused sections and
not that job's real work. And four checks that read these files sit in sections
too long to run here: the version pin and `release.yml`'s gate list in
`selfHosting`, the lint-script pin in `wp95-gates`, the `package.json` exports
in `page-frame` and `game-page`, and the `skills` section's.

The `test` shards, `examples` and `lint` are not lanes. `lint` runs on every
run and does not wait for `scope`; what the other two run is
[the related checks](#the-related-checks).

**`ci-gate`** needs every other job, runs `if: always()`, and compares each
one's result with what `scope` selected, read from that job's outputs. It
fails when:

- `scope` did not succeed, since what the run needed is then unknown;
- a selected job did not succeed, one that was skipped included (its `needs`
  failed, or its `if:` is wrong);
- a job that was not selected did anything but skip.

A job whose `if:` reads something `scope` does not decide is listed in the
step's `EXPECT_SKIP`: `runtime-net`, and `bootstrap` and the `nish-cmp` jobs when their matrix is
empty. `release.yml`'s call and
`release-lock.yml`'s dispatch select every job, and `node tests/run.js
ci-scope` pins that.

**The gate to merge on is `ci-gate`, green on the current head.** On a
[draft](#a-draft-runs-the-cheap-jobs) it is red. A pull
request creates as many `test` rows as its files need, from none to nine, so
counting nine is wrong and the rows alone prove nothing: the gate is what fails
when a selected row is missing. That is one check that is red whenever any
selected job is. The `ci:full` label asks for everything. To make it the only
required check, edit `main`'s ruleset under "Require status checks to pass":
add `ci-gate`, then remove the per-job checks. Keep the title and body checks
from `pr-title.yml`. Branch protection is not changed by this workflow.

`node scripts/ci-scope.mjs --backtest` replays the merged pull requests in
`tests/ci-scope/backtest-prs.json` (60 of them, each with the jobs that failed
on its runs) and fails on a **miss**: a lane it would have skipped whose job
failed on that pull request. A failure recorded as an infrastructure flake, with
its log line, is printed as excused. #1687 is there twice: two of its runs
failed on heads that also edited `src/` and `runtime/runtime.c`, so those are
replayed against the files those heads changed and not against the documents it
merged. On those 61 entries it skips 63.9 of the lanes' 76.8 runner-minutes per
pull request run, with no miss and one excused flake (#1666's `fuzz-smoke`).
That no-miss result is
evidence only for `nish_cmp`, `fuzz` and the jobs that always run: the 60 hold
no failure of `bootstrap`, `nish-cmp-elision`, `simd-arm64`, `sha256-macos` or
`postgres-live`, so for those five lanes the replay shows what they skip, not
that skipping is safe. `node tests/run.js ci-scope` runs the replay and
pins every case that must run everything, and `node tests/run.js ci.yml` pins
the lanes the `test` job delegates to.

`interop.yml` runs on a pull request only with the `ci:interop` or `ci:full`
label (adding either starts it: the trigger takes `labeled`), and then only
when a changed file matches its `pull_request.paths`. Another label's
`labeled` event runs nothing, in a concurrency group of its own, so it never
cancels a labelled run in flight. A re-run reads the labels its event
carried, so adding the label, not re-running an older run, is what starts it. Its fourteen jobs took
16 to 20 minutes, longer than `ci.yml` (run 46080094444: 16.4 minutes; its
`arena` soak is ten minutes by design), on every pull request that touched
one of those paths. It does not run on `main`. `release-lock.yml`
dispatches it at `release/next` beside `ci.yml`, and the release's tag runs
it with the compiler just published. The paths are the labelled run's scope,
and GitHub's, not this script's. Those paths are its
read set, so the same rule applies to them. `ci-scope.mjs`'s `workflowPaths`
reads the list, and `node tests/run.js ci-scope` fails when a file the `grpc`
job opens is not on it (WP72 S4). That covers the workflow,
`server.dockerfile` itself, `run-endpoint.sh`, `tests/interop/grpc/`, and the
server's sources, followed through every relative and `nish/` import. The
`build` job's own reads (`scripts/`, `src/`, `runtime/`, `install.sh`,
`package.json`) are shared with every interop job and are not checked.

Those paths leave most of `src/` and `scripts/` off on purpose, so a compiler
change that breaks a live peer is met on the Release PR's dispatched run, which
runs every interop job.

`playground.yml` is scoped by its `pull_request.paths` too, with no label: a
pull request that changes a file the site's build opens builds the site, and
no other does. The build links the whole compiler and copies `std/`, so `src/`,
`std/`, `runtime/`, `web/` and `playground/` are listed whole, and
`node tests/run.js ci-scope` fails when a file that script or `build.mjs` opens is
not on the list. It runs on no push to `main` and deploys nothing: its one step is
`playground/cloudflare.sh`, the command Cloudflare builds and deploys the site
with ([playground/README.md](../playground/README.md#deploying)).

Each `quic-interop-runner` client deals its cases into rows that run side
by side: ten tests, the two rebindings, goodput and crosstraffic. In one
row per client they took 21 to 28 minutes of the runner step
([run 45866563974](https://github.com/amritk/nish/actions/runs/45866563974)),
the longest job of the workflow. A row reaches its first case some 4.5
minutes into the run (the image's build, then the row's setup). There,
ngtcp2's cases took 2.2 minutes for the ten tests, 3.9 for the rebindings, 4.7
for goodput's five transfers and 17.2 for crosstraffic's five. Most of a
measurement's time is the runner reading the trace through pyshark after the
transfer, 43 of goodput's 56 s. crosstraffic's row ends some 22 minutes in,
so it runs only on a release's tag, where release.yml passes
`crosstraffic: true`. A labelled pull request's run ends near 10 minutes
with goodput's row, whose five transfers must every one complete as well.

### The related checks

A pull request runs the sections and golden cases that read a file it changes,
on as few machines as they need, and of the link programs that do, the
[ones that moved](#only-the-link-programs-that-moved). Until 2026-12-25 it ran the
whole suite, nine machines and some 140 runner-minutes, unless every file was
one the suite never reads.

`relatedChecks` in `scripts/ci-scope.mjs` takes the union over the changed
files. A link program the table selects runs only if it moved, if it has no key
to compare, or if it is in the sample a change to `tests/suite/link.js` takes.
When the `moved` job is off, every one selected runs; when it was asked for and
gave no list, no shard starts and `ci-gate` is red:

| The changed file | What it selects |
| --- | --- |
| `docs/`, `.claude/`, any other Markdown | the sections whose row in `tests/section-reads.json` names it, or none. A new one outside `DOCUMENT_DIRS` (the plans, the guides of `.claude/`, `docs/reference/`) also runs the four sections that scan every file (`SCANNERS`) and those that list its directory; a new one inside them selects as an edited one does. A new one that a row names, there or elsewhere, runs every section that lists every file or its directory, as any new file does: a page of `docs/reference/diagnostics/` runs ten |
| `.refcache/`, `rfcs/`, `specs/`, `tests/json-schema-suite/` | the sections whose row names it, else those that read its directory, or none. A new one also runs the sections that list its directory, and those that list every file when a row names it, `SCANNERS` when none does |
| a file of a new `tests/link/<name>/` | that program, and `arrowCorpus` and `licences`, which check the text of every test file (a function no arrow spells, a copied notice); a section that reads every such program, as `selfHosting` and `jsonCoerceCorpus` do, meets it on the Release PR |
| `tests/nish-cmp/*.js`, a declared difference | `selfHosting`, which checks the declarations, `ciScope`, which looks in every code file for the name of a document, and `arrowCorpus` and `licences`, which check its text, beside the `nish-cmp` job |
| a golden case, a link program | that case or program, whatever imports it, and the sections whose row names it |
| `tests/suite/<area>.js` | that area's sections, and every case for `cases.js` |
| `tests/suite/link.js` | its own sections, and one link program in ten (`LINK_SAMPLE`) |
| a file the suite's areas import | the sections of each area that imports it |
| the harness (`SUITE_WIDE`) and what it imports, or a file read before the first section that only a text scan reads | everything |
| `tests/run.js` with a file of sections beside it | that file's sections and `ciScope`, which fails on a section nothing calls; alone, everything |
| `examples/`, `bench/` | the sections whose row names it, and the `examples` job for a file that job reads |
| `std/`, a module the compiler does not import | every case, link program and example that imports it, directly or not, and the sections whose row names it or a module of `std/` that imports it ([why](#which-modules-of-std)) |
| `std/`, a module the compiler imports | the same, and `selfHosting` |
| `std/`, a module the compiler adds to programs that do not import it | the same, and what `src/` selects |
| `tests/self/`, `tests/lexer/`, `tests/parser/`, `nish-cmp`'s scripts | `selfHosting`, and the sections whose row names it |
| CI's own files | the sections [above](#scoped-lanes), beside what the other files select |
| `src/` | every golden case, the 14 sections of `COMPILER_CORE`, the sections whose row names the file itself, and `examples` ([why](#what-a-change-to-the-compiler-runs)) |
| `runtime/` | what `RUNTIME_AREAS` gives the file: for a C unit, every golden case, the sections of `RUNTIME_CORE`, and the sections and link programs of its own area. A C unit the table lacks runs every link program |
| any other file nothing names, a deleted or renamed file but for an unread one of `DOCUMENT_DIRS`, a list GitHub cut short | everything |

**The two sources.** `tests/section-reads.json` holds what each section
opened when `scripts/section-reads.mjs` recorded it, and `readsFile` from that
script does the matching, so the recorder and the reader cannot disagree. The
imports are read from the checkout on each run (`importGraph`): an import the
script cannot parse or find makes it an importer of nothing known, and the
whole suite runs.

<a id="which-modules-of-std"></a>
**Which modules of `std/`.** A row names the modules its section compiles, not
`std/**`, unless the section really reads the whole directory. A change to a module
starts each section whose row names it or a module that imports it, through others
too, so a new import inside `std/` needs no change to a row, and a row by hand may
name only the modules its programs import.

Every run on Linux holds those rows to what it does. When a section starts, the suite sets
the access time of each file under `std/` to 1980, and when it ends, a file with a
later one was read (`tests/suite/std-reads.js`). A file read and not covered by the
row fails a run in CI, with the section, the file and what to add; elsewhere it is a
`NOTE`, since an editor or a `git status` may have read it instead. A section starts to
reach another module only when a file it already reads changes, and that change
starts the section, so the gap is red in the pull request that makes it. On a CI
machine whose disk keeps no access times the run fails too, rather than check
nothing.

Setting an access time also moves the time a file's entry last changed, and by default
git reads a file again when that has moved. Two benches ask `git status` whether the
tree has local changes, and would seem to read all of `std/`. So the suite sets
`core.trustctime=false` for the git it starts (`steadyGit`): that git goes by the time
a file was written and its size.

The check sees one direction: a row that names too much is not reported. It also
misses what a section compiles from a copy of `std/`, so a section that makes one
keeps `std/**`; so does one that reads or compiles every module. It is off while
`scripts/section-reads.mjs` records a row and, outside CI, on a disk that keeps no
access times.

It is also off on every system but Linux, in CI too, where a run touches no access time
and ends with one `NOTE` that says so. The rows are recorded on Linux, so they do not
hold what a check that runs only on a Mac reads. And in the macOS Keychain job nearly
every file of `std/` was read during one section, `LICENSE` files included, which no
check there opens (#4544). What read them is not known.

**Resolving a path is not a read.** A row's `resolves` lists the files a section
only asked the real path of. `nish` does that to `docs/AI.md` whenever an agent
runs it, to print where the document is. Of the 129 rows that named it as a read,
five did read it: `releaseChecks` compiles its examples and packs it, `unsafeGetSet`
looks for a sentence in it, `gfx` and `wasmPages` packed it, and `cliChecks` looks
whether it is there. Those two packs are now `releaseChecks`' own, so `wasmPages` has
let it go; the row of `gfx`, kept by hand, still names it. The other 124 list it
under `resolves`, so an edit to it starts
one shard, not six (#4469).

These rows were sorted without recording them again. A kernel watch for opens of the
file, over a run of every section, found the first four; the checks that machine had
to skip (Windows, graphics, the playground pipeline) were read instead. The watch does
not see a `stat` or an `access`, so the fifth was found by reading the code that names
the file. `node tests/run.js ci-scope` pins the four left, and the code files that name the
document. It does not see a new section that packs the whole repository with `npm
pack` and never names the file: whoever adds one records its row.

The recorder puts a file in `resolves` only when every call on it was a `readlink`
that answered "not a link". Any other call, a `stat` included, makes it a read, and
so does a call the trace did not see end. An edit selects by `files` alone; a
deleted or renamed file runs everything, as before.

**Nor is a copy of its directory.** The documents under `src/`, `std/` and
`runtime/` sit among sources, so sections that copy, pack, list or compile a whole
directory open them too, and look at the code there alone. `COPIED` in
`scripts/ci-scope.mjs` names each document with its directory's glob, the sections
that have the glob and only copy, and the sections that do read the document. The
glob then does not select the first list, and an edit to the document alone runs the
second. No link program is compiled from a document, so such an edit starts neither
the comparison nor the programs with no key:

| Document | Runs |
| --- | --- |
| `src/README.md`, `std/README.md`, `std/molecules/README.md`, `runtime/gfx/README.md` | no section |
| `runtime/sqlite/README.md` | `sqliteObjects`, which holds its hashes to the vendored files |
| `runtime/sqlite/LICENSE.md` | `licences`, in `quick` |

`node tests/run.js ci-scope` fails when one more section has the glob, when a row
names the document and is not listed as a reader, and when code names a document
nobody reads. It does not see a listed section start to open the document through
its own copy or listing, so whoever widens one that way moves it to the readers. A
document there that `COPIED` does not name is treated as the source beside it is.

**A listing is not a read.** Several rows name a directory because the section
lists it. Such a row is selected when a file is added to that directory and not
when one in it is edited, since an edit does not change the listing. A listing
alone never counts as naming a file: `selfHosting`'s row reads everything, so it
would otherwise answer for a file no section opens. That section is chosen by
its own globs instead (`SELF_HOSTED`).

**What it cannot place, it runs in full.** Whatever the script cannot read, parse,
find or match runs the whole suite, and an error in the dealing fails `scope`, which
turns `ci-gate` red. Two kinds of file may select nothing, and a pull request of
such files alone has no `test` row and runs `lint`, which reads every Markdown
file:

- a document (`DOCUMENTS`) that no row names. The answer is computed from
  `tests/section-reads.json` (`documentReaders`) and kept in no list, so a
  section that starts to open a note is chosen for it by its row alone. A row
  that is untraced, or that names everything, does not count;
- a file of `REFERENCE_DIRS` in a directory no row reads, which today is
  `.refcache/` and `rfcs/`.

A new document outside `DOCUMENT_DIRS` (the plans, the guides of `.claude/` and
`docs/reference/`) runs `ciScope` among the scanners, because its name has not
been checked against the code yet.

`node tests/run.js ci-scope` holds the rows to the code. It collects every
document that any code file names outside a comment (`CODE_FILE`: scripts,
workflows, C, JSON and the rest), and fails when no row names it and the text is
not one of the check's recorded mentions (a message, a file the script writes).
A mention exempts its own text and not the file, so a read added beside one
fails. It fails too when any code file lists
`docs/` or walks the whole tree without being on its list of listings. It cannot
see a path built at run time: a section that builds one has to be recorded as
naming everything.

**The deal.** `planTests` deals the selection by its cost in seconds
([below](#what-a-shard-is-dealt-by)) over one to nine machines and writes `plan`,
one entry a shard: `args` (`--sections`, `--links` and `--cases` with exact names),
`words` (filters for a second run) and `needs`. A shard with lists gets no
`--shard`, so a section that runs only in shard 1 of a whole run still runs
wherever it is dealt; the check proves that every selected name is on one shard
and no more, or in the [quick job](#quick-checks-before-the-shards) and on no
shard. The whole suite keeps `--shard <i>/9`, unless `moved` deals it again as
exact lists ([below](#only-the-link-programs-that-moved)). A plan too long for a
job output runs the whole suite.

**The steps beside a shard** (Wine, the AVX2 kernels' lines, the browser, the
`landlock` probe and the rest) ask `plan` whether the shard has the need
(`NEEDS` in the script), and no longer for a shard number. A need follows its
section to whichever machine that landed on.
The step that fetches the Android NDK is one of them, for the `android` section.

**The compiler jobs.** `nish-cmp`, `nish-cmp-elision`, `fuzz-smoke` and
`bootstrap` compile the tree's programs with the compiler, and a change that
cannot move the compiler cannot make them differ except by a program of its own.
They stay off when every changed path is outside `src/`, `runtime/`, the
compiler's own `std/` modules and each job's harness (`COMPILER_FREE` and the
lane's `harness`, which the suite checks against every file the job's commands
open). What a new program shows there is met by the Release PR's run. A
declaration in `tests/nish-cmp/` is in `nish-cmp`'s harness, so it starts that job.

`fuzz-smoke` is the one with a cost to know. Its targets in
`tests/fuzz/targets/` import `std/` parsers, so a pull request to one of those
modules runs the `sanitizers` section over the stored inputs, and new inputs are
generated only by the weekly `fuzz.yml`, the Release PR, a compiler change or
the `ci:full` label.

**Why this ran.** The `scope` job's summary has a line for each changed file
and what it selected, or the one reason everything runs. To see it before a
push:

```bash
git diff --name-only origin/main...HEAD | node scripts/ci-scope.mjs --files /dev/stdin
```

#### What a change to the compiler runs

Nearly every section and link program compiles something, so "whatever reads
it" is the whole suite for a file of `src/`, and it was until 2026-12-26: nine
machines for a one-line fix. A pull request now runs the part that has caught
what such changes broke, and the Release PR's run, about one a day, runs the
rest before anything is published.

The part was chosen from the 420 pull request runs that failed between
2026-11-28 and 2026-12-26:

| Job | Runs it failed | As the only job |
| --- | --- | --- |
| `test` | 302 | 198 |
| `nish-cmp (x86_64-linux)` | 146 | 1 |
| `nish-cmp (aarch64-linux)` | 145 | 0 |
| `fuzz-smoke` | 14 | 7 |
| `nish-cmp elision` | 6 | 0 |
| `bootstrap` | 0 | 0 |

- **Within `test`**, the failures of the pull requests that changed `src/` were
  in the golden cases and the sections `COMPILER_CORE` lists, but for the checks
  named under "What it misses".
- **`nish-cmp`** stays, on one row. It compiles every link program with the
  compiler of the pull request's base commit and with this one and compares the
  two. The `moved` job makes a like comparison to choose what runs, and this one
  fails on a difference nobody declared.
- **`bootstrap`** is deferred. The `test` job builds `src/` with the seed, so a
  construct the seed lacks still fails there, and for a change to `src/` or
  `std/` the self-hosting section proves the fixed point itself while the row is
  off. A change to a unit of `runtime/` alone does not select that section, so
  the Release PR is the first to prove the fixed point with it.
- **`nish-cmp elision`** is deferred, and runs for a change to the passes whose
  elisions it checks.

A C unit of `runtime/` is in nearly every section's row for the same reason, so
`RUNTIME_AREAS` says by hand what each one is the code of.

**A sample of the link programs.** A pull request that adds a section to
`tests/suite/link.js` used to run all of that file's programs, most of an hour of
one machine. It runs the file's sections and every tenth program, enough to fail
on a loop that is broken. A program the change adds or edits runs whatever the
sample holds.

**What it misses.** From the same runs, these failures on a change to `src/` or
`runtime/` would now show on the Release PR instead: two of the `emit-ts` corpus
(from a change outside `src/emit-ts/`), the playground's browser checks,
`realtime-bench` and a gfx page check. A link program such a change breaks runs
on the pull request when its compiled output or link inputs moved. One without
an output key runs only when a changed path selects it. More of the Release PR's
runs will be red than before, and the fix is then found from a day's merges and
not from one. Ask for everything with the `ci:full` label when a change is one
to be careful with.

**The size.** Replayed over the 49 pull requests on `main` before 2026-12-26
whose files the API still lists in full, the shards go from 384 to 326, and a
change to `src/` that ran nine runs three to seven. Ten of them change the
`tests/run.js` that held every section before #4016 split it into files, so they
still run all nine; the same change today is to one file of sections. Most of the
others that ran all nine named a file no row knows (a design note, a
`.refcache/` file).

On 2026-12-29 those stopped running the suite (#4136). Both rules, replayed
against one tree, its reads and its costs:

| Pull requests | Shards before | Shards after | Run everything |
| --- | --- | --- | --- |
| the last 47 merged before #4175 | 292 | 226 | 23 → 10 |
| the last 46 merged before 2026-12-26 | 300 | 265 | 28 → 20 |
| the 97 merged from #4175 to 2026-12-28 | 581 | 510 | 38 → 20 |
| the 60 of `tests/ci-scope/backtest-prs.json`, as first recorded | 397 | 288 | 39 → 25 |
| the same with #1687 there twice, as the file is now | 406 | 293 | 40 → 25 |

The files come from git and not from the API, and commits of 300 files or more
are left out, so none of these is the set of 49 above. The first is the nearest
to the 219 that was expected of it. What still runs all nine changes the harness or
deletes a file, but for a handful of files no row names that are not documents.

**The replay.** The rule before this one was run over the 120 pull requests merged between
2026-12-23 and 2026-12-25, against the reads and costs of the tree that
introduced it. The 61 merged before `tests/run.js` was split into
`tests/suite/` are counted apart: they name files that have moved since, which
sends more of them to the whole suite than the same change would today.

| | Merged after the split | Merged before it |
| --- | --- | --- |
| Pull requests | 59 | 61 |
| Run everything (because a file was unknown, deleted or renamed) | 34 (13) | 53 (15) |
| Jobs | 1,399 → 804 | 1,493 → 1,191 |
| `test` machine minutes | 7,591 → 5,389 | 9,206 → 8,182 |
| Side-job machine minutes | 2,419 → 1,736 | 3,658 → 3,160 |
| Failed checks in their runs | 28 | 253 |
| Failed checks the selection leaves out | 1 | 0 |
| Failed checks matched to no section | 0 | 0 |

The minutes before are what the runs took; a narrowed run's `test` minutes after
are an estimate, 4.3 minutes of set-up a shard and its share of
`tests/shard-costs.json`. All the `test` saving is in the 25 and 8 pull requests
that run less: the 25 go from 2,515 `test` minutes to 314, and from 491 side-job
minutes to 82. The other 274 side-job minutes saved after the split are in the
34 that still run the whole suite, and come from side jobs their files do not
select.

The one check left out is `realtime-bench: a page still opening when its row
ends leaves no server behind`, on #3770, which changed a hook, its test and
four Markdown files. The check times a browser page and reads none of them, so
the pull request did not cause the failure, and it stays a miss of this rule by
design: a flaky check shows on the pull requests that run it.

A job the rule turns off also failed eight times: both rows of `nish-cmp` on
#3945, #3994, #4005 and #4006. None of the four changes a file that job's
output comes from. The programs its log names (`crypto_base64url_range`,
`net_http3_file_date`, `schema_presence`) are ones they did not touch either,
so the difference came with `main`; one run of #4005 names no program, and its
reason is not known. A pull request is now compared with
[its base](#what-a-pull-request-is-compared-with), which removes that cause.
What stays open is a new link program whose output differs from the last
release's: the Release PR's run of `nish-cmp` is the first to compare it.

**The wait for `scope`.** Every other job now waits for it. Over the 20 latest
finished pull request runs on 2026-12-25 it waited 5 to 22 seconds for a
machine, 7 at the median, and ran for 5 to 12.

**A branch from before the suite was split.** `tests/run.js` was one file until
`5b82cc4d`; the script that moved a branch's edits into `tests/suite/` is gone
from the tree. A branch that adopts the split late takes it from that commit:

```bash
git fetch origin main
git show 5b82cc4d8a42cdef7f66a76032c1b0e5732bfa00:scripts/split-suite.mjs > /tmp/split-suite.mjs
node /tmp/split-suite.mjs --adopt 5b82cc4d8a42cdef7f66a76032c1b0e5732bfa00   # from the branch's clean checkout
```

### Link-program results across runs

The `tests/link` programs are about two fifths of a `test` shard's suite:
in [run 46080094445](https://github.com/amritk/nish/actions/runs/46080094445)
in the eight shards whose logs are whole they took 155 to 287 s of the 419
to 591 s from the first check to the summary (1668 of 4148 s together),
against 10 to 48 s for the golden cases and the rest for the sections. A pull
request's later push does not build a program again when nothing its result
depends on has changed since a run in which it passed.

`node tests/run.js --link-results <file>` reads and rewrites a file of records,
one per program: the checks it printed and the key they were printed under
(`tests/link-results.js`). A program whose key matches replays its record under
a `REPLAY link/<name>: ... (key <12 hex>)` line, and the run's summary counts
them. The key covers:

- the program's **output key** (`outputKey` in `tests/output-key.js`): what the
  compiler wrote for it, and everything its link and its run read. A new
  compiler, or an edit in `std/`, that leaves a program's output alone leaves
  its record good. The comment at the head of that file lists the inputs;
- what the output key cannot see (`baseKey`): the toolchain and the tools a run
  drives, by `--version`; Node, the platform, the kernel release, glibc, the CPU
  and the core count; and the variables a build or a run reads (`ENV_KEYS`, and
  every `NISH_*`);
- the files that decide how a program is run and when a record is kept
  (`JUDGES`), the two package files and `nish-capabilities.lock.json`, and the
  suite's flags other than the ones that only place work (`PLACING_FLAGS`).

**Never kept**, so built by every run that selects it: a program with a failed check, no check or a log
line, one whose output a later section reads (`LINK_READ_LATER`), and one with
no output key. A record replays for a week (`MAX_AGE_MS`) from the run that
built it. A replay carries that time forward, so the clock (a certificate's
validity, a date) is checked at least weekly.

**A program that passed in a shared one** (`--share`) is kept as `shared`, and
replays only where the run would share it again. When a check of a shared build,
or of one test in it, fails, none of its tests is kept: the failure may need the
others beside it, and a replay of the rest would hide it. A test with no output
key is left out alone.

In CI, each `test` shard restores its file from the Actions cache on a **pull
request only**, and only a pull request's run saves one: a cache is scoped to
the ref that saved it, so a pull request reads its own earlier pushes and no
other's. The file is saved after red and cancelled runs too, since only passing
records are in it and the suite writes it whole by a rename. The shard does not
compute the keys: the `moved` job did, and hands them over with `--link-keys`.
A shard with no keys from it neither replays nor keeps a record: a key is a
compile of the whole program, which every run would then pay for once more.

The Release PR's dispatched run and the release never restore a file, so they
build every program: a key that missed a read fails there.

`node tests/run.js link-results` moves the inputs of the key one at a time,
pins what is never kept, and holds the `test` job's restore, flag and save to
the above.

**Refitting the costs.** `scripts/shard-costs.mjs` refuses a log with a
`REPLAY` line, whose programs cost nothing, and one with a shared program, whose
members' seconds are not their own. So refit `tests/shard-costs.json` from the
Release PR's dispatched runs, which run every program alone. Unzip the whole log
archive: the seconds of a section every shard leaves to `quick` come from that
job's log.

### Only the link programs that moved

A pull request runs the link programs whose compiled output, or whose link
inputs, it changed. `scope` picks programs by the paths a change touches, which
for `src/`, `std/` and `runtime/` is nearly all of them, though most come out
the same. The `moved` job finds the ones that do not.

`link-keys` asks for the output key of every program in both checkouts
(`node tests/output-key.js`), on four machines: the base commit's side and this
one's, each in two halves (`--side`, `--slice`). A machine builds or restores the
one compiler its side needs. `moved` then compares the halves (`--merge`), which
takes seconds, and its last step, `node scripts/ci-scope.mjs --moved <file>`,
deals the shards again (`dealMoved`). `test` waits for it.

Both sides were made on one machine until this split. The comparison took 699 s
in run 52585400192 and 960 s in run 52596784739, two more compilers and the
set-up came on top, and `moved` ended 10 and 13 minutes after `quick`. The time
is the compiler's: four jobs kept the machine's cores busy, and no program was
compiled twice. Two machines, one a side, would still take half of that each, or
up to 8 minutes. In run 52671991607 the four took 160 to 235 s each, and `moved`
ended 7 min 48 s after `scope`, before `quick` did. The keys of the base side
are not kept between runs of a pull request: a kept key would be one more cache
that decides which tests run, and the base side runs beside the other, so it
would not start a shard sooner.

| The program | Runs |
| --- | --- |
| compiles to something else, or has a key on one side only | alone |
| compiles to the same, and what it links or reads moved | in a shared program where its group has five such, else alone |
| has no key, and the pull request changes `src/`, `std/` or `runtime/` | alone |
| has no key, and it changes none of them | alone if a changed path selects it, else no |
| has the base's key | no |

A program has no key when nothing can say that its result is the base's: the
compiler refuses it, or it reads something the key does not hash. So a change to
what every program is built with runs them all (`BUILT_WITH` in
`scripts/ci-scope.mjs`), whether or not a path selects them. `scope` decides it
from the changed paths and hands it on as `unkeyed`, and only the word `false`
leaves a program out.

`moved` deals the sections, golden cases and filters `scope` chose again,
together with those programs, over as few machines as they need. Its plan takes
the place of `scope`'s: the shards are numbered from 1, a number `scope` had and
the new deal does not is dropped (`drop`), one only the new deal has is added
(`more`), and every step of `test` reads the new plan. When `scope` chose the
whole suite, this plan has exact lists too, since `--shard <i>/9` would run every
program. The item that names every golden case checks the floor on how
many functions the `--emit-panics` oracle read (`tests/suite/cases.js`), and an
item that names some of them does not. The names travel as files in the
`moved-programs` artifact, which `--links @<file>` and `--share @<file>` read,
because a job's outputs cannot hold them.

**What ignores the keys**, so that every program `scope` selected runs:

- the Release PR and the `ci:full` label, which run the whole suite;
- a change to what builds, runs, keys or lists a link program (`KEY_JUDGES` in
  `scripts/ci-scope.mjs`), such as `ci.yml`, `scripts/build.sh` or
  `tests/output-key.js`. It selects every program, and `moved` is not created.
  `tests/suite/link.js` is not one: its change is compared like any other, and
  one link program in ten (`LINK_SAMPLE`) runs beside the ones that moved.

**No answer is a failure.** When a side does not compile, runs out of time, leaves
a slice out or gives a list `moved` cannot deal, `link-keys` or `moved` fails, no
shard starts, and `ci-gate` is red and says that the link programs were not
compared. Until December 2026 that step could fail and leave the job green, and
`test` ran what `scope` had chosen, which for a change to `src/` is almost no link
program. The other safe answer is to run every link program. It fits a shard's 40
minutes (the slowest of nine took 28), but it answers a lost machine with the
longest run there is, and hides that the comparison is broken. A red
gate costs a re-run of the failed job. A base commit whose compiler does not build
fails the same way each time: the `ci:full` label runs everything without the
comparison.

The job's summary counts the programs to run, those skipped because their key is
the base's, and those with no key. Each shard's summary counts the programs it
ran, those an earlier run of the pull request passed, and those given no key,
with the reasons.

### Quick checks before the shards

By hand count, about 29 of 45 sampled `test` failures were bookkeeping: a pinned
value, a count or a list nobody updated. Each was found after a shard of 15 to
20 minutes. The `quick` job runs most of the sections that find them, and `test`
and `nish-cmp` wait for it. No other job does.

| Section | Seconds in `tests/shard-costs.json` | Where it runs |
| --- | --- | --- |
| `licences` | 60 | `quick` |
| `ciScope` | not dealt; about 50 measured | `quick` |
| `performance` | 40 | `quick` |
| `cSymbols` | 25 | `quick` |
| `diagnostics` | 21 | `quick` |
| `sectionReads` | not dealt; 8 measured | `quick` |
| `stdPanics` | 221 | a shard: dropped first |
| `sizeBudgets` | 80 | a shard: dropped second |

**The limit is 8 minutes, set-up included.** The job's first run
([52515701668](https://github.com/amritk/nish/actions/runs/52515701668)) took
7 min 56 s with all six sections: 182 s to reach the Test step, 134 s of it the
compiler's build, and 288 s of tests. As the sections grew it reached 9 min 18 s
([52690197800](https://github.com/amritk/nish/actions/runs/52690197800)). With
their child processes run side by side it took 4 min 47 s
([52722165105](https://github.com/amritk/nish/actions/runs/52722165105)), 231 s
of it tests. That run found the compiler in the cache. One that does not builds
it first, which took 80 to 140 s in a sample of 30 runs. A section added to the
job has to fit, or the slowest one goes back to the shards.
`timeout-minutes` is 15, which ends a hung job and is not the limit.

**In the job or in a shard, never both and never neither.** `QUICK` in
`scripts/ci-scope.mjs` names the sections. `planTests` takes the ones a change
selects out of the shards' deal and writes them as the output `quick`. When the
whole suite runs by shard number, the shards have no list to leave them out
of, so they are passed `--delegate-quick=<keys>`: the suite then skips those
sections and prints a `DELEGATED` line for each. The step that runs the `FOCUS`
filters gets the same flag, because `ci.yml` and `third-party-licence` select
`ciScope` and `licences` as well. The flag counts only in CI. `node tests/run.js
ci-scope` asks the suite itself which sections all nine shards and the filters
run, and fails on one that runs in both places or in neither.

**A skipped `quick`.** The job is skipped when a change selects none of its
sections. GitHub skips a job whose need was skipped, so the `if:` of the two
jobs that wait says to run when `scope` succeeded and `quick` succeeded or was
skipped. `ci-gate` accepts a skipped `quick` only when `scope` selected none of
its sections. Failed, cancelled, or skipped with sections selected, it is red.

### Shards and time limits

Every job in `ci.yml` and `interop.yml` has a `timeout-minutes`, and the
workflow holds each job's number: from 5 (`scope`, `ci-gate`) to 40 (`test`,
`gfx-macos`) in `ci.yml`, and from 15 to 30 in `interop.yml`, where `arena` has
25 because its Chromium soak of examples/wasm-arena runs ten minutes by design
(docs/wp50-wasm-host.md §10). Every LLVM install step stops at 5 (10 for
Homebrew). Without them a job that hangs runs to GitHub's six-hour
limit: on #502 three jobs waited on one `apt-get update` fetch from
archive.ubuntu.com from 19:22 to 01:22 and no test ran. apt has no timeout of
its own, so every `apt-get` is also handed `$APT_OPTS` (30 s per connection,
three retries) from the workflow's `env`. That bounds an idle mirror, not a
slow one: the Azure mirror serving `test`'s ~23 MB of valgrind, libc6-dbg and
wasi packages at a trickle ran the install step into its five minutes on one
shard of most main runs in October 2026. So every Ubuntu install goes through
`.github/actions/apt-install`. It runs `.github/apt-mirror.sh` first, which
points apt at a mirror list of our own (mirrors.edge.kernel.org, then
archive.ubuntu.com, then security.ubuntu.com) in place of the Azure mirror,
and apt moves down the list when a mirror fails. It keeps the `.deb`s in the
Actions cache, keyed by package list, runner image and architecture, so a job
normally downloads nothing, and on a miss it cuts each download attempt at a
minute and retries twice. Every Homebrew install goes through
`.github/actions/brew-install`, which keeps the bottles in the cache the same
way.

`test`'s limit was 25 until shard 1 was cancelled at it on slow runners with no
check failed (issue #4003). 40 lets a slow run finish and makes nothing faster.

The interop server image (`tests/interop/server.dockerfile`) installs LLVM
inside `docker build`, where `.github/actions/apt-install` does not run, and
points both of its sources at that list plus mirrors.ocf.berkeley.edu and
mirrors.mit.edu. On runs 47782466528 and 48004098618 its `apt-get update`
timed out on mirrors.edge.kernel.org, got the InRelease files from
archive.ubuntu.com, and then printed nothing until the build step's 10
minutes ran out: the 30 s idle timeout in `$APT_OPTS` did not end it. So each
of its `apt-get` calls runs under `timeout -k 5 60`; the update and the
download are tried three times, each retry with the list rotated to start
past the host of apt's last `Get:` line, and the install that follows reads
no network. The worst case, every call cut, is 3 × 65 + 3 × 65 + 65 = 455 s;
the rest of the build took 118 s of passing run 47960117174's 143 s step, so
that is about 573 s of the step's 600, little margin. A build that no mirror
serves still fails.

Three jobs took longer than 15 minutes unsplit, so each is split. For `test`
this is the whole suite's deal; a pull request that needs less of it gets its
lists dealt by `scripts/ci-scope.mjs` ([the related checks](#the-related-checks)).

- **`test`**, nine ways. `node tests/run.js --shard <i>/<n>` splits the suite.
  Every shard builds stage1 and runs everything before the `tests/link/`
  programs but the sections there that are dealt (`term-io`, `--emit-ts`
  and the fifteen small sections between the golden cases and the link
  programs, from `os_host` to `tests/fix`): the setup and stage1 per shard
  (measured in the paragraph on the eight-way split, below, from before the
  small sections were dealt). The golden cases are dealt whole: `caseShard` in `tests/run.js` deals them round-robin within
  each kind (rejections, stdout programs, linked, compiled), and a shard
  compiles, checks the IR of, assembles and runs only its own, printing each
  other case as delegated to the shard that owns it. A later section that
  reads a case's IR takes the path from `caseLl`, which compiles a case this
  shard does not own on demand, so a section reads the same `.ll` whichever
  shard runs it; a check fails on any reader that names a case's `.ll` by
  hand instead. Those sections skip a case with no `.ll`, so `caseLl` compiles
  a selected case again when its file has gone and fails by name when it still
  has none; the windows section, which clears a case's state before its Wine
  run, leaves the `.ll`. The two linked specimens, with and without `--threads`, stay
  on shard 1. Shard 1 runs every section after them
  that is not dealt, together with the link programs whose output a later
  check reads (`LINK_READ_LATER`). The dealt sections (`DEALT_SECTIONS` in
  `tests/run.js`: term-io, `--emit-ts`, the small pre-link sections (`os_host`,
  `nish:term` and its wasi build, the `net_` and TLS socket sections, the
  `file_` wasi builds, fnref, diagnostics, performance, `mem_awfy` and
  `tests/fix`), WP14 self-hosting, crypto-bench, the
  sanitizer and fuzz replays, the Nish runner's `pop` and `host_import` runs, WP9 bench, the
  runtime cache, the SQLite objects, `cross_link`, the windows section, the
  WP13 differential, and the `tail` groups of the sections after the link
  programs) and the remaining link
  programs are dealt by cost: `tests/shard-costs.json` holds the seconds
  each took in a CI shard, and `linkShard` in `tests/run.js` gives each,
  largest first, to the shard with the least so far, shard 1 starting from its
  own sections' cost. A link program costs at least half a second (a rejection
  a twentieth), whatever the table says or whether it names the program at
  all. The deal is deterministic, so every shard computes the same one. Every
  shard but 1 stops once its share is done. What a shard leaves to another is
  counted as **delegated** and names the shard that proves it, so no shard's
  summary claims checks it did not make. A dealt section works in a directory
  of its own and reads nothing another section writes, since the shard that
  runs it runs none of the others it used to run beside.
  The `android` section is a dealt section too, pinned to the shard that has
  the NDK.

  On a pull request, crypto-bench's timing leaves the shard
  (`--delegate-bench-timing`, honoured on a `pull_request` event only). The
  section still builds every twin, checks every checksum against
  `bench/crypto/expected.txt` and asserts which kernel path ran; the timed
  portability proofs (`bench/crypto/run.mjs` without `--no-proofs`, and the
  paired portable-rounds runs) print as `DELEGATED` to the Release PR's
  dispatched run of the same `test` job, so the proofs time the code as the
  release will ship it. A check in `tests/run.js` fails if `release-lock.yml`
  stops dispatching `ci.yml` or `ci.yml` stops accepting it. The builds are most of the section (about 184 s of 273 s locally);
  the timed proofs are the paired runs (49 s and 30 s) and the portable
  proofs. WP9 bench stays whole on every push: its checks are all asserts.

  Regenerate the table when a shard drifts more than about a fifth from the
  others, with `scripts/shard-costs.mjs` over at least three green dispatched
  `ci.yml` runs of `release/next`, never a pull request's
  ([why](#link-program-results-across-runs)). Unzip each from its run page's
  "Download log archive":
  `node scripts/shard-costs.mjs --write <dir> <dir> <dir>` takes each piece's
  median, so one slow runner does not set it, and fails rather than guess at
  a section it cannot find by its first check (`RECOGNIZERS`, one per
  `DEALT_SECTIONS` key) or a shard whose link programs do not number what
  shard 1 says it dealt it. It reads the same spans this paragraph names: the
  costs are the gaps between consecutive programs' last lines in a
  CI shard's log, `shardOne` the span of shard 1's sections after the link
  programs that are not dealt, plus its steps after the suite (less the
  smoke, cookbook and size-report steps, which a log from before the
  `examples` job still holds: `MOVED_STEPS`), and each dealt
  section's entry the span of its lines in the shard that ran it. Runners
  differ in speed by nearly a factor of two (one built stage1 in 34 s where
  its siblings took 57-61 s), so read a span only from a shard whose stage1
  build and pre-link sections took as long as the other shards': a shard on a
  fast runner finishes early on any table. The link programs run
  `defaultJobs()` at a time and print in order, each once it and every program
  before it are done, so a gap is a program's share of its shard's pooled wall
  clock rather than its own run time: one that finished behind a slower
  predecessor reads near 0, which is why the deal puts a floor under it. A
  shard's gaps still add up to its link wall clock, which is what the deal
  balances.

  The table is measured from
  [run 40820090678](https://github.com/amritk/nish/actions/runs/40820090678)
  (`b290fe2`). On the table before it, its `test` shards took 20.0, 14.8, 11.6
  and 7.8 minutes. Two things made shard 1 the longest by six minutes. Every
  shard ran `term-io` (56 s) and the `--emit-ts` corpus (110 s) before its link
  programs, so each spent about five minutes there rather than two. And shard
  1's own sections had grown from 475 s to 791 s, a floor no deal moved; six
  of them, 344 s together, now are dealt instead (`sanitizers` 80 s,
  `nishRunner` 31 s, `bench` 84 s, `runtimeCache` 36 s, `sqliteLink` 66 s,
  `differential` 48 s), which leaves `shardOne` at 484 s. Shards 2-4 were
  uneven for a third reason: 632 of the 806 link programs read 0 in the old
  table or were not in it, every one of them was dealt to shard 2 (634
  programs, against 69 and 79), and those that link cost about half a second
  each there. Dealt again on the regenerated table, with the floor, every
  shard carries 570 s after its pre-link sections.

  That left shard 1 the longest by six to ten minutes again as its own
  sections grew: in
  [run 41882940444](https://github.com/amritk/nish/actions/runs/41882940444)
  (`46f3dad`) its job took 20.6 minutes against 14.4, 11.6 and 14.3, twelve
  of them the 706 s of sections after the link programs. Eleven blocks of
  those sections, 550 s together, moved whole to before the point where the
  other shards stop, each with every name it declares and every directory it
  writes, and are dealt as `tail` groups; `shardOne` is the 156 s left plus
  shard 1's 62 s of steps after the suite, 218 s. The link costs and the
  groups' costs are read from that run's four logs. With 946 link programs
  now, the job is split eight ways: about 390 s of the table each, after
  about 200 s of setup, stage1 and pre-link sections that every shard ran
  then (job start to its first link program in three shards of `main`'s runs
  at `2d10118`, `ea8b601` and `2f4f8e3`: 152 to 223 s, of which 28 to 45 s
  are the steps before Test; a shard dealt a slow pre-link section, as
  shard 5 at `ea8b601` was, takes longer). That was before the golden cases
  and the small pre-link sections were dealt, at the end of this section.
  A filtered run sends every `tail` group to shard 1, as it sent all of
  that, and counts none of them in its deal.

  Hand-written from one run, that table drifted until shard 8 was the
  longest job of every run: in
  [run 43116599932](https://github.com/amritk/nish/actions/runs/43116599932)
  its four sections took 333 s against the 221 s the table gave them
  (`sanitizers` alone 152 s against 80 s), and the shards took 7.2 to 12.5
  minutes. `scripts/shard-costs.mjs` regenerated it from the median of that
  run and runs 43109728024 and 43114281714; dealt on it, the old deal's
  pieces measure 5.0 to 8.4 minutes a shard after the setup every shard
  runs, and the new deal's 6.5 minutes each.

  With the smoke, cookbook and size-report steps moved to the `examples`
  job and shard 1's sections dealt as `tail` groups (#1797), shard 1 was no
  longer the long pole, but the interim table mis-dealt the rest: in
  [run 44569577732](https://github.com/amritk/nish/actions/runs/44569577732)
  (`4614df6`) the shards reached their summaries at 8.2, 10.8, 12.0, 7.2,
  7.2, 8.2, 9.9 and 8.0 minutes, 12.5 minutes wall. The table was refitted
  from the median of that run, run 44565722776 and `main`'s run
  44489604733. Dealt on it eight ways, each shard carries about 511 s of the
  Test step after its 40 s of setup, about 9.2 minutes a job, above the
  8.5 minutes that leaves room under ten for a slow runner; nine ways it
  carries about 454 s, about 8.3 minutes. So the job is split nine ways.
  One deal runs from 542 to 684 s on the same shard across runs, so a
  single run's slowest shard says more about its runner than about the
  table.

  The first nine-way run,
  [run 44573014763](https://github.com/amritk/nish/actions/runs/44573014763)
  (`8334dc9`), was dealt 453 s a shard but took 336 to 600 s, 11.7 minutes
  wall. Its own measure of each piece, summed over that deal, gives 358 to
  600 s, so the script reads the log right and the eight-way runs had
  costed the pieces differently. The script also mistook shard 9's golden
  case `arr_range_call_generic` for the `arrayChecks` section, and now looks
  for sections only after the golden cases. The table is refitted from the
  median of that run and runs 44569577732 and 44565722776. Its deal comes to
  455 s a shard, and summed under each of those three runs' own costs its
  slowest shard is 1.07 to 1.18 times its median one. The test shards need
  no other job, but a run's 26 jobs queue for runners, and in that run
  shard 5 started 1.6 minutes after the first.

  Dealt on that table,
  [run 44576694180](https://github.com/amritk/nish/actions/runs/44576694180)
  (`2df949d`) took 9.1 minutes wall, its test jobs 355 to 537 s, the
  slowest 1.14 times the median. The table was refitted again from the
  median of the two nine-way runs and run 44569577732.

  By November the table had drifted again: in
  [run 44844198696](https://github.com/amritk/nish/actions/runs/44844198696)
  (`29b227f`) the shards reached their summaries at 5.5 to 11.2 minutes, and
  shard 6 took 9.9 to 12.2 minutes in each of the six runs sampled. The
  table gave `cryptoBench` 143 s where the median run measures 282 s,
  `cliChecks` 137 s against 218 s, and shard 1's own stretch 137 s against
  185 s. The script had also stopped reading shard 1: its `netStartup`
  recognizer matched any `net_` check, and the `net_tcp_connect` checks that
  now print before the link programs ended them before they began. It now
  matches that section's own first check. The table is refitted from the
  median of `main`'s runs 44854582983, 44844198696, 44827024001 and
  44822891907; runs 44846716586 and 44839975519 were left out because their
  shard 8 log ends before its summary. Summed under the new median costs,
  the old deal's shards carry 6.4 to 9.4 minutes of the Test step and the
  new deal's 8.1 minutes each. Twelve ways the same table deals 6.1 minutes
  a shard, but each of the three added jobs repeats the setup and the
  compiler build, so the job stays nine ways.

  The table was refitted again from `main`'s runs 45857452100, 45751157072
  and 45742983720, whose slowest shards reached their summaries at 13.4,
  14.0 and 12.5 minutes. The 151 `link` programs added since the last refit
  had no cost and were dealt at their floor, and the `stdPanics` section at
  the 1 s a missing section is given; it had no recognizer either, so
  `scripts/shard-costs.mjs` stopped with "DEALT_SECTIONS.stdPanics has no
  recognizer" until one was added. The
  same shard took 8.4 to 14 minutes across those runs, so a refit's gain is
  read off later runs, not predicted.

  By December the slowest shard of a pull request's run took 16 to 18
  minutes and the fastest 9 to 10. The table was refitted from `main`'s
  runs 48689436617, 48684618321 and 48667334694, whose `test` jobs took
  9.3 to 16.3, 10.3 to 19.3 and 9.6 to 15.1 minutes. Four costs had grown
  past the deal: `gfxDemos` 92 s to 359 s, `stdPanics` 8 s to 144 s,
  `selfHosting` 293 s to 413 s and `cryptoBench` 149 s to 310 s, and 285 of
  the 1,760 link programs had no cost. Summed under the new median costs,
  the old deal's shards carry 546 to 917 s of the table and the new deal's
  742 s each.

  Four days later the shards again reached their summaries at 8.3 to 17.2,
  7.8 to 17.6 and 10.7 to 22.4 minutes on `main`'s runs 49589267826,
  49578092711 and 49545381032, and the table was refitted from them.
  `shardOne` had grown from 260 s to 364 s, `netLimits` 125 s to 232 s,
  `stdPanics` 144 s to 190 s and `selfHosting` 413 s to 444 s, while
  `gfxDemos` fell from 359 s to 127 s and `wasiLinks` 138 s to 52 s, and 61
  link programs had no cost. Under the new median costs the old deal's shards
  carry 457 to 996 s and the new deal's 754 s each. The same runs showed
  four checks starting one child at a time on a 4-core runner: on 49589267826
  the checked goldens took 279 s, the `bench/crypto/run.mjs --validate`
  check 223 s, the instruction counts 156 s and the reject oracle 62 s. Each
  now runs its children through `tests/pool.js` and reads their results in
  input order, so its output is unchanged: `tests/self/goldens.js` and
  `tests/self/reject-oracle.js` (`--jobs N`, 1 for the old serial run), the
  builds and valgrind runs of `bench/run.mjs --instructions`, and the family
  builds of `bench/crypto/run.mjs --validate`, whose timing mode still builds
  serially. In a 4-core cloud container the goldens took 157 s against 396 s
  serial, the instruction counts 74 s against 191 s, the crypto validation
  120 s against 213 s and the reject oracle 91 s against 102 s. On CI, run
  49620949473 at this change's first head measured `selfHosting` at 263 s,
  `cryptoBench` at 101 s and `bench` at 91 s, but the table still priced them
  at 444 s, 322 s and 166 s, so their shards finished early while others ran
  long: the test steps took 455 to 1,000 s, against 462 to 949 s on `main`.
  The table was refitted again in the same change, each piece the median of
  that run and the three above, except those three sections, which only that
  run measured in their pooled form and which take its figures. Dealt by
  each table and timed by each of the four runs' own costs (the three
  sections at their pooled figures in all four), the longest shard carries
  848, 750, 919 and 1,018 s under the earlier table and 776, 702, 838 and
  874 s under the new one.

  Later in December the critical path had grown again. The last five green
  `main` runs before this change, by the jobs API's start and end times
  (queueing excluded, minutes, one attempt of each run):

  | Run | Commit | Longest job | Longest `test` | Shortest `test` | Mean `test` | Spread | `nish-cmp` aarch64 | `nish-cmp` x86_64 |
  | --- | --- | --- | --- | --- | --- | --- | --- | --- |
  | 50901874405 | `67fab246` | `test` 9/9 | 17.8 | 13.3 | 15.3 | 4.5 | 17.4 | 16.0 |
  | 50892948655 | `4ef964cc` | `nish-cmp (x86_64-linux)` | 19.9 | 11.7 | 14.5 | 8.2 | 12.2 | 20.8 |
  | 50860116681 | `825f2acb` | `test` 7/9 | 19.1 | 11.6 | 15.5 | 7.5 | 16.9 | 16.1 |
  | 50852382949 | `e260129a` | `test` 1/9 | 20.6 | 12.3 | 15.0 | 8.3 | 17.8 | 17.8 |
  | 50796581558 | `7db16926` | `test` 3/9 | 24.4 | 12.0 | 16.2 | 12.4 | 16.4 | 16.6 |

  The longest job is a `test` shard in four runs and `nish-cmp` in one, and
  the shard is a different one each time (9, 7, 1, 3), so no single piece
  sets the critical path: the nine shards' mean is over 14 minutes in every
  run.

  `tests/shard-costs.json` was refitted from those five runs' logs, each piece
  the median of the runs. The suite had grown from 5,783 s of priced work to
  7,006 s: link programs 2,019 to 2,369 s, dealt sections 3,369 to 4,134 s,
  and `shardOne`, what shard 1 runs before any of its share, 395 to 503 s. The
  sections that moved most are `sqliteLink` (388 to 587 s), `cryptoBench` (101
  to 249 s), `bench` (91 to 237 s) and `emitTs` (153 to 242 s). `shardOne`
  excludes the workflow steps only shard 1 runs after the suite, and those the
  workflow could give to another shard, the CRC-32 and Adler-32 bench checks,
  take 3 to 5 s together, so they stay where they are.

  A refit evens the shards and shortens none of the work: 7,006 s nine ways is
  778 s a shard before setup, 13 minutes, so nine shards cannot reach 11. Nor
  could shards alone go far below it then, because `sqliteLink` was one pinned
  piece of 587 s.

  Two pieces of fixed work were then split. `sqliteLink` held three sections
  and only the windows one needs its shard, which installs Wine for it, so
  that section keeps the key and the pin (191 s), and the SQLite objects
  (`sqliteObjects`, 357 s) and `cross_link` (`crossLink`, 40 s) are dealt.
  Five sections only shard 1 ran are `tail` groups: `faultEval` (145 s),
  `hostSocket` (48 s, `host-socket` with `game-net-chat`), `gfx` (46 s),
  `netReadSplit` (34 s) and `sqliteWalFull` (22 s). What is left to shard 1
  is 382 s, the median in the same five logs. Its largest parts are the
  playground (110 s), whose toolchain and Chromium the job installs in shard 1
  only, `sandbox` (43 s) and `cpu-level` (27 s), whose
  `PASS` lines the job's later steps grep, and the runtime objects (31 s),
  which read the linked specimens.

  The costs are the medians of runs 50941826168, 50901874405, 50892948655,
  50860116681 and 50852382949. Each shard's projected seconds, before setup
  and the sections every shard runs, with both deals priced from those
  medians:

  | Shard | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 |
  | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
  | Before | 1,001 | 831 | 830 | 838 | 803 | 835 | 838 | 709 | 830 |
  | After | 835 | 835 | 835 | 835 | 835 | 835 | 835 | 835 | 835 |

  The old table priced its own deal at an even 831 s, mostly because it charged
  `fault-eval`, which shard 1 ran, to `sanitizers`, another shard's group:
  shard 1 was 170 s longer than the deal knew. The work is the same 7,514 s
  either way, so 835 s, 14 minutes before setup, is as short as nine shards
  get, and they are still expected to miss 11 minutes.

  Two `wasm-memories` blocks and the runner's deal asked `dealtHere` after the
  point where every shard but 1 stops, so they ran in no shard unless the deal
  gave them to shard 1, and the even split of a grain-capped region asked
  nothing before it, so it ran in all nine. Every shard was green throughout.
  `dealProblems` in `tests/run.js` now reads the file's own top-level blocks
  and fails `ci-scope` on a section that would run in no shard or in two. It
  does not see a check a named helper makes between the split and the stop, nor
  a shard condition read through another name for `SHARD`.

  `json-coerce-corpus` was another: pinned to shard 3 after that point, it ran
  in no shard of a sharded run. It is dealt now (`jsonCoerceCorpus`). None of
  the five runs above has it, so the table they made had no entry for it and
  the deal charged it the default 1 s. The refit below prices it at 16 s.

  The refit for #3831 came after shard 1 was cancelled at its 25 minutes on
  slow runners with no check failed (`0ddf8bd1`, `fbdbc8bf`, `b799229c`). The
  costs are the medians of the main-push runs 51272892610 (`53bdd76f`),
  51252458331 (`00fd8c6f`) and 51206893146 (`87923f3d`), whose shard 1 `Test`
  steps took 917, 1,370 and 1,070 s. A pull request's run passes
  `--delegate-bench-timing`, so none is among them. Each shard's projected
  seconds, with both deals priced from those medians:

  | Shard | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 |
  | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
  | Before | 1,059 | 786 | 1,189 | 850 | 1,071 | 815 | 773 | 926 | 788 |
  | After | 918 | 917 | 918 | 917 | 917 | 917 | 917 | 917 | 918 |

  The work is 8,255 s, where the old table counted 7,524 s for the same tree,
  so nine even shards are 15.3 minutes each before setup. Most of the change
  to shard 1 is fixed work: `shardOne` went from 382 to 594 s, nearly all of it
  in the last stretch, from the `json_tok_lanes` checks to the summary. There,
  the constant-time readings of the `std/crypto` modules
  (`ct_asm: std/crypto/...`, 68 to 121 s), which run 50901874405 of the last
  refit did not have, run in shard 1 only, as do a third playground build and
  the `net_relay` and `realtime-bench` checks. Other large moves are
  `cryptoChecks` (58 to 174 s, new constant-time checks), `sqliteLink` (191 to
  299 s, mostly its Windows spawn check under Wine, which took 189 to 274 s),
  `selfHosting` (315 to 393 s) and `stdPanics` (167 to 221 s).

  Shard 1's 918 s is 594 s of `shardOne`, 45 s of the link programs
  `LINK_READ_LATER` holds there and 279 s of dealt work, so a refit can move
  at most that 279 s off it. The projection is also a median: priced from each
  run's own log instead, shard 1 goes from 929 to 857 s, 1,356 to 1,114 s and
  1,060 to 979 s, and on the second of those runners it is still the longest.

  The `std/ui` programs (`ui_app_*`, `ui_bind_*`, `ui_layout_*` and
  `ui_scenario_*`) ran in shard 1 only, and the ones for `std/ui/layout` took
  them to 139 and 155 s in two runs of one pull request. Shard 1 of the second,
  51438772599, was cancelled at its 25 minutes with no check failed. They are a
  `tail` group now (`uiPrograms`), priced by hand at 150 s from those two logs.
  The `ui_paint_*`, `ui_atlas_*`, `ui_text_*` and `font_*` programs came later and are in
  the group too, not priced yet.
  `shardOne` stays at 594 s until the next refit, though it still counts the
  `std/ui` programs its three runs had, so shard 1 is dealt less than its even
  share rather than more.

  `nish-cmp` ran two programs at a time, the harness's default of one per two
  cores, and now runs four (`--jobs 4`). On a sample of 66 of the corpus's
  3,955 programs in a 4-core, 15 GB container (Intel Xeon at 2.30 GHz, both
  sides the compiler at `67fab246`, five interleaved rounds):

  | `--jobs` | Median | Spread | Peak memory of all compiles |
  | --- | --- | --- | --- |
  | 2 | 15.7 s | 15.6 to 15.9 s | 3.5 GB |
  | 4 | 8.0 s | 7.5 to 8.8 s | 4.9 GB |

  The compiler's own 158 modules, the heaviest programs in the corpus, peaked
  at 11.1 GB together at `--jobs 4`, on a runner with 16 GB. That is the
  highest of one run over them in three groups (9.6, 9.7 and 11.1 GB), not a
  repeated measurement. An explicit `--jobs` also skips the memory cap the
  harness puts on its default, so a corpus whose programs grow has to be
  measured again.

  The steps after the suite that require a `PASS` line or a driver the suite
  built (`cpu-level`, `hardening`, `sandbox`) grep the Test step's log for it
  rather than running their section again, so each runs on the shard that
  holds its section: shard 1 of a whole run. The `simd` group's seven steps (the AVX2, AES-NI, SHA-NI, ChaCha20,
  CRC-32 and SSSE3 Adler-32 paths, the lowered AES kernels) run beside that
  group: in shard 2 of a whole run, where `DEALT_SECTIONS.simd.pinned` keeps
  it, and in whichever shard has the `simd` need otherwise. The group measured
  173 s when it had eight: the eighth, SHA-256 throughput, printed figures and asserted
  only that the driver printed something, which the `simd` section's
  `sha256-calls` check already holds, so it was removed; `simd-arm64` and
  `sha256-macos` keep their platforms' figures.
- **`runner`**, six ways, and one process per core in each. Three ways
  outgrew the job's 20 minutes on the Release PR for 0.56.0 (shards 1 and 3
  cancelled with no check failed; in the green run 47415225712 shard 1's
  processes took 975 to 1,089 s). Each golden case with a `.out` then
  compiled the eighteen runtime units and `tests/driver.c` on its own clang
  line; a process now compiles them once per variant and links every case
  against the objects, which took a third of the corpus from 13m13s to 6m08s
  with four jobs on four cores, every check passing both times. And the
  cases and link programs are dealt by the runner's own seconds,
  `tests/runner-costs.json`, which `node scripts/shard-costs.mjs --runner
  --write <log> ...` takes as the median of the `TIME  case/<name> <ms> ms`
  and `TIME  link/<name> <ms> ms` lines it prints. A link program that table
  does not name falls back to `tests/shard-costs.json`, whose gaps in a pooled
  log priced `net_handler` at 6.7 s and `httparena_entry` at 0 where they take
  55 and 97 s here.
  `build/nish-runner --shard <i>/<n>` starts itself `--jobs` times (the core
  count up to 8 by default) as `--shard <i>/<n> --part <k>/<p>`, so job `i`
  runs exactly the programs `--shard <i>/<n>` names. Cases and
  link programs are dealt together by their cost, dearest first to the
  lightest piece, first among the shards and then among a shard's parts.
  Only the link programs used to be: the cases, dealt
  round-robin by position, left the six shards 463.1 to 481.0 s on this
  table, and dealing them by cost leaves 471.0 to 472.1 s. The cases are
  196 s of the table's 2,830 s, so the links decide a shard's time. The table
  is the median of three local runs of the whole corpus, 792, 788 and 731 s
  with four jobs on an Intel Xeon at 2.30 GHz, every check passing each time. By
  position, shard 3 drew `net_handler`, `crypto_p384` and
  `std_postgres_carrier` (about 50 s each) and was the longest of every run:
  351, 398 and 504 s of link programs on the table's costs, the median of
  the three runs above, against 417.9 s each dealt by cost. The CI step runs
  `node scripts/shard-costs.mjs --check-runner build/nish-runner 6 $(nproc)`
  before the corpus: it reads the deal through the runner's `--list`, which
  prints what the flags would run, and fails when a piece misses or repeats
  a case or program or carries more than its siblings' mean plus the dearest
  one. Each process keeps its
  work under `build/nish-runner-jobs/<slice>-of-<total>/`; `build/test`,
  which cases write into by literal path, is shared, and `io_nish_import` and
  `io_nish_import_global`, which write the same file there by design, are
  dealt as one item so one process runs both, which `--check-runner` also holds. One runner at a time left
  three of a runner's four cores idle: in run 40820090678 the four jobs took
  13.1, 13.0, 8.8 and 8.3 minutes, and the split was even -- 212 cases each,
  290 s of them on shards 1 and 2 and 160 s on 3 and 4, which were faster
  machines. Two ways of four processes, the corpus took 8.1 minutes on one
  job and passed the 15-minute limit on the other in run 40997535378: the
  four slices of each job finished within seconds of one another, so the
  split was even again and the machines were not. Every `tests/link` program
  then linked at -O3 with LTO, about 20 of `net_loopback`'s 26 s; the runner
  now links them under the profile `tests/run.js` gives them
  (`tests/speed-link.txt`), and the corpus is dealt three ways.
- **`runtime-net`**, three ways. `node tests/run.js net_ --shard <i>/3` is a
  filtered run, which deals only the link programs its filter selects and
  starts shard 1 at nothing, so each mac shard gets about a third of the 188
  `net_` programs. Unsplit they took from 11 to over 28 minutes on one runner
  image, and a run past 30 was cancelled. Three, because an account runs at
  most five macOS jobs at once and the `bootstrap` darwin rows are two.

A check in `tests/run.js` holds each job's `shard:` list to the `n` its
`--shard` names. A list shorter than `n` would be a green run in which one
shard's programs ran nowhere.

### What a shard is dealt by

`planTests` and `dealMoved` price each piece with `costsOf`
(`scripts/ci-scope.mjs`) and deal the dearest first, each to the machine with the
least (`spread`). They add machines, up to nine, until none has more than a shard
of the whole suite, unless one piece alone is dearer.

- **A section** costs its row in `tests/shard-costs.json`, or in `OWN_ROWS` of
  `tests/suite-budget.js`. The sections with neither share what is left of
  `shardOne`.
- **A link program** costs 1.1 times its own seconds in
  `tests/runner-costs.json`, and at least half a second. One the compiler refuses
  costs a twentieth.
- **Programs that share one link** are one piece.

The whole suite's `--shard <i>/9` keeps `linkShard`, which prices a program by its
row in `tests/shard-costs.json`. That row is the gap before the program's last
line in a log where several ran at once: over a whole shard the gaps add up to the
time it took, but for a few programs out of 948 they say little.

**Why.** Until December 2026 the test shards of one pull request ended far apart:
the longest and the shortest `Test` step of run 52693731734 took 1,223 and 372 s.
Seven green runs that dealt shards from the moved list gave three causes:

1. `scope` dealt the sections first, and `moved` left them where they were. A
   machine that only link programs needed stayed short beside them.
2. A section outside `tests/shard-costs.json` cost 13.8 s whatever it was.
   `playground`, 298 s, was on the longest shard of four of the seven runs.
3. The gaps mispriced the programs. Over the 22 shards with more than 90
   programs, the estimate was off by a factor of 2.0 at the median, and by 1.2
   with their own seconds.

The deal below is an estimate: each shard's measured seconds are split over its
pieces by the new costs and dealt again. Golden cases and filters are left out.

| Run | Machines | Longest `Test` step, s | Dealt again: machines | Longest, s |
| --- | --- | --- | --- | --- |
| 52690197800 | 7 | 1,513 | 7 | 1,244 |
| 52693731734 | 4 | 1,223 | 3 | 1,130 |
| 52694518489 | 5 | 1,249 | 5 | 905 |
| 52700979252 | 5 | 1,210 | 5 | 917 |
| 52689728244 | 5 | 1,915 | 5 | 1,352 |
| 52688265096 | 5 | 1,447 | 5 | 1,119 |
| 52676516241 | 7 | 1,567 | 7 | 1,302 |

What stays uneven is the runners, one of which can take nearly twice as long as
another.

### Two shards on one machine

**Each `test` job runs one shard, and that stays (#3978).** A flag that runs a
second shard beside the first, so that nine jobs run 18 shards, would be built
only if both of these held: the total machine time falls by at least 15%, and
the longest job stays within 20 minutes. The first probably holds. The second
does not, so neither the flag nor the workflow change was built.

**The time saved.** Shards 10 and 11 of 18 ran one after the other, then at the
same time, for three rounds. Round 2 ran them at the same time first. The commit
is `d1fd1fcc`, and the machine was a cloud session with 4 cores (Intel Xeon at
2.30 GHz) and nothing else running:

| Round | 10 alone | 11 alone | One after the other | 10 beside 11 | 11 beside 10 | Both at once | Saved |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | 566 s | 927 s | 1,493 s | 624 s | 1,031 s | 1,031 s | 31% |
| 2 | 567 s | 906 s | 1,473 s | 621 s | 1,049 s | 1,049 s | 29% |
| 3 | 587 s | 921 s | 1,508 s | 577 s | 962 s | 962 s | 36% |
| Median | 567 s | 921 s | 1,493 s | 621 s | 1,031 s | 1,031 s | 31% |

One after the other took 1,473 to 1,508 s, and both at once 962 to 1,049 s. Alone,
shard 10 keeps about 2.1 of the 4 cores busy and shard 11 about 1.1, which is why
there is room for both. Every run passed, with the same counts of passed and
skipped checks each time. This is one pair of shards on one machine that is not a
GitHub runner, so it shows that 15% is within reach and does not promise 31% for
a whole run.

**The longest job.** Shard 1 also runs everything that cannot be dealt to another
shard. In 32 whole runs that passed, all started on 2026-12-29 (52415115978 the
first, 52557970532 the last), its job took this long:

| Shard 1's job | Shortest | Median | Longest | Over 20 minutes |
| --- | --- | --- | --- | --- |
| As it is | 15 min | 29 min | 40 min | 31 of 32 |
| Without any link program | 13 min | 24 min | 34 min | 26 of 32 |

The second row takes the link programs' time out of each job. It still counts
set-up and a few short sections that could move too. It also leaves out the
programs only shard 1 can run, at least 28 of them and about 70 s in run
52537417298, so what would really be left is about a minute more. So the limit is
missed before a second shard starts.

**Both tables are from before a pull request ran only the link programs that
moved** (#4420). The decision stands after it: in run 52589207587, with almost no
link program in shard 1, its job still took 24.7 minutes.

**Shard 1 beside another shard was not measured.** That does not change the
answer: a second shard on the same machine can only take cores from shard 1, and
shard 1 is already over the limit without one.

**What would reopen it.** The work only shard 1 can run has to be split first, so
that its job without link programs is well under 20 minutes. Then measure shard
1 beside another shard before building anything.

### The macOS `test` row

`npm test` on `macos-latest` was run on 2026-09-13 (five failures) and on
2026-09-21 (`2125 passed, 6 failed, 4 skipped`,
[run 606](https://github.com/amritk/nish/actions/runs/35652075129)). None of
the failures is a compiler bug: each check read an ELF fact out of a linked
binary instead of the property it tests. Three were ported (`lineTableOf` in
`tests/run.js` reads the `.dSYM` the Darwin driver writes; the `--threads`
runtime mismatch is caught as a segfault on Darwin rather than as a link
error). The two `runtime objects:` byte comparisons were the next two: they
linked their two binaries at different output paths, and `LC_UUID` (next
section) varies with the path. They now link at one path and move each binary
aside, and the `runtime-net` job measures the default runtime's green on
a mac (#358). The four that still hold the row out, listed with the run in the
comment beside `os:` in `ci.yml`, are three causes and one simulation:

- the `--threads` mismatch again, in the prebuilt runtime-object gate;
- the Mach-O debug map, read through `.debug_info` in the self-hosting `-g`
  check;
- `LC_UUID` in `tests/self/bootstrap.js`'s `stage3 == stage2`, which links its
  two stages at different output paths;
- plus one check that simulates Darwin from Linux through `NISH_UNAME_S` and
  has nothing to report on a real mac.

The macOS row also skips two more checks than Linux (the runtime `.text`
budgets are measured on `linux-x64`; `verify-binaries`'s debug-map arms need a
toolchain this one is not). Restoring the row is the one commented line plus
those four ports; the macOS LLVM install step is already written and guarded by
`runner.os`. Two bash 3.2 defects that used to stop the row first — empty
arrays under `set -u` in `scripts/build.sh`, and `mapfile` in
`scripts/smoke.sh` — are fixed.

#### What ld64 varies, measured

A throwaway workflow ran `release.yml`'s `binaries` steps on both darwin rows
on 2026-09-19 and attributed every byte by which stage3 and stage2 differed:

| Row | Runner | Size, both | Differing | Where |
| --- | --- | --- | --- | --- |
| `x86_64-darwin` | `macos-15-intel` | 649,808 | 16 bytes | `0x468`–`0x478`: `LC_UUID`, and nothing else |
| `aarch64-darwin` | `macos-latest` | 646,696 | 48 bytes | the same sixteen, plus 33 in the `LC_CODE_SIGNATURE` blob: the page hash of the page `LC_UUID` sits on, because ld64 ad-hoc signs arm64 |

`-Wl,-no_uuid` makes the binaries identical but is not available: dyld on
arm64 refuses an image with no `LC_UUID` (`missing LC_UUID load command`,
then `Abort trap: 6`). A further probe found the UUID stable across two links
to one output path and different on a link to another. The output path is the
leading explanation, not a finding — the probe's same-path links also ran
first, so path and invocation order are confounded, and the fourth link that
would separate them was not run. The remedy holds either way:
`scripts/bootstrap.sh` links stage2 and stage3 at one path and moves each into
place, `stage3 == stage2` is still a raw `cmp`, and both darwin rows came out
byte-identical end to end:

| Run | `aarch64-linux` | `aarch64-darwin` | `x86_64-darwin` |
| --- | --- | --- | --- |
| [1, as things stood](https://github.com/amritk/nish/actions/runs/35431909673) | green | red, *unattributed* | red, *unattributed* |
| [2, `-Wl,-no_uuid`](https://github.com/amritk/nish/actions/runs/35432446491) | green | red in dyld | green |
| [3, the UUID probe](https://github.com/amritk/nish/actions/runs/35432749109) | green | red, *unattributed* | red, *unattributed* |
| [4, one link path](https://github.com/amritk/nish/actions/runs/35433181271) | green | **green** | **green** |

The Darwin narrowing in `scripts/verify-binaries.sh` stays as a net under a
comparison that now holds, and `tests/run.js` pins its `LC_UUID` case as a
known limitation of that script. `scripts/verify-binaries.sh`'s header carries
the offsets.

### The release reuses the Release PR's run

`release-lock.yml` dispatches `ci.yml` at `release/next`, and that run selects
the same jobs a tag's run does: every lane and the `runner` job (it is not a
`pull_request`), and so the gate's expectations. Merging the Release PR then
tags the commit that run tested, and `release.yml` used to run the whole of `ci.yml` again on it before building
anything. Its `verdict` job now runs `scripts/ci-verdict.mjs` first, with a
token that adds `actions: read` to `contents: read`. The script takes the newest
twenty green runs of `ci.yml` dispatched on `release/next` and names the
newest one whose commit has the tag commit's git tree. The tag is on the
Release PR's head ([wp12](wp12-release.md#release-procedure)), so the bytes
tested are the bytes released, whatever merged to `main` meanwhile. When no
tree matches, for a tag a person pushed elsewhere, the `ci` job runs as before. The rule fails closed: a run of any other
event, branch, repository or workflow, or not completed with `success`, is
passed over, and any API error names no run, so `ci` runs.

`release` needs `ci` to have passed, or to have been skipped because
`verdict` succeeded and named a run. `binaries` no longer waits for `ci`:
it needs only `targets`, so the four platforms build while CI runs, and
`release`, which publishes, still waits for both. `node tests/run.js
release.yml` pins all of it: the eligibility rule against each kind of run
it refuses, the newest-matching pick, that `verdict` reads actions and
contents only, that `ci` grants what `ci.yml` asks for, and each job's
`needs` and `if`.

Merging the Release PR makes a push to `main`, and until 2026-12-24 that push
had a run of its own, which skipped its lanes and suite when the Release PR's
run had tested the tree. `ci.yml` no longer runs on `main`
([What runs when](#what-runs-when)), so `release.yml` is the only caller of
`ci-verdict.mjs` left.

### The seeded build, and what a missing seed reports

`bootstrap` builds `src/` with the **last released** binary, the only compiler
that exists to build it with. The `test` job builds from the same seed, so it
fails first on a pull request; `bootstrap` checks the freeze on every platform
([wp12-release.md](wp12-release.md#the-bootstrap-seed)). There are three
answers and two colours, so it is a pair of jobs: `seeds` answers in seconds,
before any toolchain, and `bootstrap` is a matrix over that answer, one row per
seed the release actually carries.

| The checks list says | It means |
| --- | --- |
| `seeds` green, a `bootstrap (<seed>)` row green | the freeze was checked with that seed on its own platform, and held |
| `seeds` green, no row for a platform | the freeze was *not* checked there, and nothing is wrong: no release carries that seed yet. The `seeds` summary names every platform in both states |
| `seeds` green, `bootstrap` **skipped** | the run is a pull request's that defers the lane, or there is no release at all |
| `seeds` **red** | a release is missing a seed it was due to attach |
| a `bootstrap` row **red** | `src/` does not build with the last release: the rolling freeze broken |

The gate has been wrong both ways. It first warned and exited 0 when it had
checked nothing; then it went red for every missing seed, which deadlocks a
repository with no release (the 0.1.0 base case, and every fresh fork),
because `release.yml`'s `release` job is `needs: ci`. Which missing seed is red
is now data: `.github/seed-targets.json` gives each platform its triple, its
asset name, its runner, and `attachedSince`, the first version that carries
it, and `.github/seed-due.sh` is the one place that compares versions. The
targets are attached from these releases: `x86_64-linux` from 0.1.1 and the
other three from 0.4.0. A platform not yet due has no row and is listed as
unchecked.

`.github/seed-matrix.sh` is a file rather than inline shell so that
`tests/run.js` can drive it against a stand-in for `gh` through every state;
inline shell nothing could run is how the logic was got wrong twice. The same
block checks each row's `triple` against `src/codegen/target.ts` and that each `asset`
is the triple with vendor and ABI dropped.

G3 is checked on both operating systems: the darwin pair's `attachedSince` is
0.4.0, so `bootstrap (aarch64-darwin)` and `bootstrap (x86_64-darwin)` have
run since that release. Because *presence* of an asset, not `attachedSince`,
creates a row, a platform's rows are exercised once before its version
arrives — a red row there would be red CI repo-wide, and only deleting the
published asset clears it. `release.yml` cannot be dispatched at a branch, so
that is done with a throwaway branch workflow running the `binaries` steps
without uploading; it needs a `push:` trigger, since `workflow_dispatch` needs
`actions: write`. The note under BEFORE ADDING A PLATFORM in
`seed-targets.json` has the recipe, and the four runs above are its record.

### The parity run, retired

`parity.yml` ran the whole corpus nightly through both compilers under sixteen
flag variations, and `parity-select` / `parity-changed` did the same per pull
request; it was WP19 G1's corpus half. All three compared stage0 with stage1
and went with stage0's `src/` in R6. The corpus is held now to its goldens
(`tests/cases/*.ll`, `.err`, `.stdout`) and to `nish-cmp`, which compares HEAD
with a pull request's base commit, and the Release PR with the last release.

### The toolchain on each runner

`tests/run.js` and the scripts probe for the plain names `clang`, `llc`,
`llvm-as`, `opt`, `ld.lld` and `wasm-ld`. Ubuntu symlinks Debian's versioned
binaries into `$RUNNER_TEMP/llvm-bin` ahead of `/usr/bin`; macOS prepends
`$(brew --prefix llvm@18)/bin` and installs the standalone `lld` formula only
if `llvm@18` ever stops bundling `wasm-ld`. The `Test` step sets
`WASI_SYSROOT=/usr`, because Debian's wasi-libc lives under
`/usr/lib/wasm32-wasi`; with it the wasi checks run instead of being counted as
skips, and a sysroot that is found and cannot link is a failure (the guard
that #396 lacked). `node tests/run.js wasi` runs those checks alone.
`NODE_COMPILE_CACHE` is set for every job; it can only save Node start-up time,
never change an answer.

## Where the wall clock goes

The last full measurement predates R6 (run 474 on `main`, `a89bee7`,
2026-09-18): `batch-parity` 18 m 21 s, `test` 15 m 42 s (`npm test` 14 m 44 s),
`runner` 6 m 08 s, `bootstrap` 1 m 11 s, `lint` 10 s, `seeds` 8 s. Most of
`test` then was comparisons with stage0, each paying about 634 ms of Node and
`typescript` start-up per spawned compiler for 1.5 ms of compiling; R6 removed
both the comparisons and that cost. These numbers describe that tree, not this
one, and want re-measuring before anyone cites them. The five costliest checks
of that run were:

| Check (`a89bee7`, local run of 660.5 s) | Cost |
| --- | --- |
| `src/emit.ts emits the IR stage0 emits` | 90.1 s |
| `codes: every registry code is provoked by a program or explained` | 80.0 s |
| `src/checker.ts agrees with stage0 on what it accepts` | 70.5 s |
| `differential` | 51.1 s |
| `src/ compiles src/: the bootstrap reaches a fixed point` | 46.1 s |

`scripts/ci-profile.mjs` produced that table. It spawns a suite command,
timestamps each output line and attributes every gap to the check that closed
it:

```bash
node scripts/ci-profile.mjs                    # node tests/run.js
node scripts/ci-profile.mjs --top 60 --json    # machine-readable
node scripts/ci-profile.mjs -- npm run test:nish
```

Profile the **unfiltered** run: `node tests/run.js <substring>` measures
nothing until `rm -rf build/test`, and `fs.existsSync` guards drop checks with
no `SKIP` line (`.claude/testing.md`). A shard is not a filter, which is why
`--shard` cuts at a section boundary and delegates rather than filtering
([shards](#shards-and-time-limits)).

A newer measurement, per section rather than per check, on `e1449d5` (an
unsharded local run, before the link pool and the eight-way split described
under [Shards](#shards-and-time-limits)): one
unsharded local run of 2014 s spent 1305 s on the `tests/link/` programs, 344 s
on WP14 self-hosting (its fixed point included, which CI delegates), 96 s on the
WP13 differential and 56 s building stage1. Every other section took under
35 s, and they came to 213 s together. CI's `test` step took 24 min 29 s on the
same commit. That is why the link programs were the first thing dealt out, and WP14 the
one section then large enough to deal with them.

The link programs have since moved to a worker pool (`defaultJobs()`, four on a
hosted runner), so in a shard they are no longer most of the time. These
figures are from the four-shard era, before the split into eight. In
[run 40093958447](https://github.com/amritk/nish/actions/runs/40093958447),
with #909's cheaper link profile as well, the 719 programs took 431 s of wall
clock across the four `test` shards, 16 to 254 s per shard, against 123-192 s
per shard for the sections before them and 39-55 s for stage1. The largest
single spans were shard 1's sections after the link programs (475 s, with 21 s
of steps after the suite), crypto-bench (268 s, shard 2) and WP14
self-hosting (137 s, shard 3). The longest `test` job took 11 min 59 s, on
shard 1.

Six weeks later, still on four shards, in
[run 40820090678](https://github.com/amritk/nish/actions/runs/40820090678),
the longest `test` job took 20 min 0 s, again shard 1: 5.6 minutes before the
link programs, which every shard repeated, and 13.2 after them, which shard 1
alone ran. [Shards](#shards-and-time-limits) says what moved where. The
`runner` job was the next longest at 13 min 6 s, on one core of four.

On eight shards, in
[run 43369900293](https://github.com/amritk/nish/actions/runs/43369900293)
(`ac813b5`), the run took 11 min 31 s and the longest `test` job was shard 2's
at 11 min 29 s. Each shard's Test step spent 43-75 s linking stage1, 109-249 s
on the sections before the link programs (59 s of shard 2's in section A, the
golden cases, which every shard ran in full) and 185-395 s after them. The stage1 link is the
seed's front end (2 s) and then the speed profile's full LTO on one core (about
69 s): a target with landing pads links in one partition. The NEON job, the
second longest at 10 min 45 s, linked stage1 seven times, once per
`node tests/run.js` step. Since then `tests/self/compiler-cache.js` keeps the
linked binary under a hash of everything the link reads, and the
`.github/actions/compiler-cache` step restores it through the Actions cache:
a run whose compiler sources (the modules the seed's front end names: `src/`
and the nine `std/` modules it imports), seed and toolchain match an earlier
one copies stage1 instead of linking it, and a job that runs the suite more than once
links it at most once. A shard that still spends 70-80 s on the step is a
miss, not a broken cache:
[run 44241824047](https://github.com/amritk/nish/actions/runs/44241824047),
a push to `main` whose `src/` change made a new key, linked and saved on
every row (63-83 s a test shard), and
[run 44243579767](https://github.com/amritk/nish/actions/runs/44243579767),
the next push, which changed tests only, restored it in 4-6 s a shard. In
the first, `fuzz-smoke` and `postgres-live` spent 96 s and 113 s on
`npm run build`, which links stage1 and then stage2 from it; they now take
the `test` job's stage1 through the same action under the same key (stage2
is the same compiler, which `bootstrap (x86_64-linux)` asserts), and
`nish-cmp elision`'s candidate, the same `--link` with its row's seed, comes
through it too. Dealing the golden cases' work after the compile
(each shard still compiled all of them then) took section A from 59 s to
30 s of shard 2 in
[run 43375907084](https://github.com/amritk/nish/actions/runs/43375907084),
where every job restored stage1 from the cache; a shard now compiles and
checks only its own eighth too, as [Shards](#shards-and-time-limits) says. The longest `test` job there
took 10 min 49 s and the NEON job 4 min 38 s. What every shard still ran
before the link programs then was about 90 s of small sections, the largest
`fnref`'s `--profile debug` runs and lldb check (15 s), the performance
section (14 s), the diagnostics section (14 s) and `--fix` (10 s). Those
fifteen sections are now dealt as well (`osHost` to `fix` in
`DEALT_SECTIONS`), so a shard runs only its share of them. Their costs in
`tests/shard-costs.json` are per-section maxima from that run: for each, the
largest span from its first check to its last that one of shards 1 to 4 paid.
In [run 43402907927](https://github.com/amritk/nish/actions/runs/43402907927),
the first with that deal, the span from the native run limit to the first link
program fell from 65–219 s a shard (825 s summed) to 7–121 s (272 s summed).
What remains on shards 6 and 8 is `emitTs` and `termIo` with the `nish break`
check, dealt before. The longest `test` job went from 10 min 49 s to
8 min 32 s.

## Running the same steps locally

```bash
# Ubuntu / Debian
sudo apt-get install -y clang-18 lld-18 llvm-18
mkdir -p ~/.local/llvm-bin
for t in clang clang++ llc llvm-as opt ld.lld wasm-ld; do ln -sf /usr/bin/$t-18 ~/.local/llvm-bin/$t; done
export PATH=~/.local/llvm-bin:$PATH

# macOS
brew install llvm@18
export PATH="$(brew --prefix llvm@18)/bin:$PATH"

npm ci
bash scripts/fetch-seed.sh   # the last release's nish into build/seed/ (or set NISH_BOOTSTRAP)
npm run check           # tsc over src/, std/ and tests/nish/, emitting nothing
npm run build           # the seeded bootstrap: build/nish
npm test                # stage1 from the seed + tests/run.js
npm run lint
npm run size-report

# the wasi checks, as CI runs them (Ubuntu / Debian)
sudo apt-get install -y wasi-libc libclang-rt-18-dev-wasm32
WASI_SYSROOT=/usr node tests/run.js wasi
```

`npm run test:update` writes a missing case golden but not the per-module
goldens of `tests/link/` programs; `node tests/run.js <name>
--update-link-goldens` rewrites those (all of them without `<name>`). Read
the diff before committing any regenerated golden.

`scripts/build.sh` and `scripts/size-report.sh` branch on `uname`: on macOS
they use ld64's `-dead_strip` / `-x` instead of `--gc-sections` / `-s` and skip
`-fuse-ld=lld` and `-fno-plt`. The `wasm` profile finds the linker with
`clang -print-prog-name=wasm-ld`; with no `wasm-ld` the size report omits the
row and `build.sh --profile wasm` exits 2.

## Diagnostic format

Every error is a `Diagnostic` (`src/diagnostics/diagnostics.ts`), printed to stderr as:

```
tests/cases/reject_type_mismatch.ts:1:43: error: Operator `+` requires two operands of the same numeric type or two strings, got i32 and boolean
  1 | const f = (a: number): number => { return a + true; };
    |                                           ^~~~~~~~
```

- Line 1 is `<file>:<line>:<col>: error: <message>`, 1-based, at the start of
  the offending node. Tests match substrings of this line.
- Line 2 is the source line, prefixed with its number and ` | `.
- Line 3 puts `^` under the start column and `~` to the end of the node on
  that line; tabs are reproduced so the markers stay aligned.

Parser errors use the same layout with `syntax error:` in place of `error:`.
A tool that wants the parts reads `--json` instead of parsing this text. The
format's tests are the `// ---- WP10: diagnostics` block of `tests/run.js`.

## Multi-error reporting

Every phase that can recover reports into one `DiagnosticSink` owned by the
`Compilation` (`src/driver/compilation.ts`):

| Phase | Recovery unit | Where |
| --- | --- | --- |
| Parser | every parse diagnostic of the file | `parse` (`src/syntax/parser.ts`) |
| Phase 0 validator | every forbidden construct (a rejected node's subtree is skipped) | `validate` (`src/checker/validator.ts`) |
| Pass 1 (signatures) | per declaration; a broken class is marked `poisoned` | `Checker.collectSignatures`, `Compilation.load` |
| Pass 1b/1c | per import binding; every symbol clash | `Checker.bindImports`, `Compilation.rejectSymbolClashes` |
| Pass 2 (bodies) | per statement; the enclosing function is `poisoned` | `checkStatements` (`src/checker/statements.ts`) |

The language has no exceptions, so a phase returns a sentinel and the sink is
asked at the end of the phase whether to stop: pass 2 never runs over broken
signatures and the emitter never sees a poisoned function. `sorted()` orders
the errors by file load order, then line and column, stably. The driver prints
at most 20 (`MAX_REPORTED_ERRORS`), then `...and N more errors`, then
`N errors`; a lone error prints exactly its message. `let x: T = <rejected>`
still declares `x` as `T`, and unreachable code is reported once per statement
list, to limit cascades. Tests: `tests/cases/reject_multi_*`.

## `--json`

`nish --json file.ts` prints one JSON object per diagnostic on stdout, nothing
on stderr, with the same exit code:

```
{"file":"tests/cases/reject_multi_error.ts","line":2,"column":10,"endLine":2,"endColumn":18,"severity":"error","code":"NL2231","message":"Operator `+` requires two operands of the same numeric type or two strings, got i32 and boolean"}
```

`line`/`column` are 1-based, `endLine`/`endColumn` exclusive. `severity` is
`"error"`, `"performance"` (WP15 §8), `"portability"` (WP33,
`--warn-portability`) or `"deprecation"`. Syntax errors keep the
`syntax error: ` prefix in `message`.

### `code`

`code` is the stable identifier of the broken rule and the field to key on:
`message` may improve between releases, the code may not. The registry is
`src/diagnostics/codes.ts`, **kept by hand**: a new diagnostic takes the number
its plan reserves, or else the next free number in its band that no plan
reserves (`node scripts/gen-diagnostic-codes.mjs` with no flag prints them), a
number is never moved or reused, and a retired rule keeps its entry so its
number stays reserved. `--check`, run by `npm test` and by CI, validates the
format, the bands, the longest-fragment-first order, the pairing, that the
`NL7xxx`, `NL8xxx` and `NL9xxx` runs have no gaps, that every code is unique,
and that no plan reserves a code another one does. The script generated the
registry from stage0's sources until R6 and is frozen now.
`tests/diagnostic-coverage.js` requires every code to be provoked by a program
in `tests/wordings/` or explained in `tests/wordings/unreachable.txt`.

The band says which phase refused the program:

| Band | Meaning |
| --- | --- |
| `NL0000` | no rule matched this message |
| `NL0001` | a syntax error; every one shares this code |
| `NL0002` | the C toolchain `--link` needs, or the prebuilt compiler itself, could not be run (exit 3) |
| `NL0003` | an internal compiler error (exit 70) |
| `NL1xxx` | Phase 0, the forbidden-syntax sweep (`src/checker/validator.ts`) |
| `NL2xxx` | the checker: signatures, bodies, types |
| `NL3xxx` | the driver and module loading |
| `NL4xxx` | the interop sidecar generators |
| `NL7xxx` | a deprecation warning: a form that still compiles, and that a later breaking release removes or that is kept only for ported code ([LANGUAGE.md](LANGUAGE.md#diagnostics-and-debugging-flags)) |
| `NL8xxx` | a WP33 portability warning, under `--warn-portability` ([wp33-round-trip.md](wp33-round-trip.md) §5.2) |
| `NL9xxx` | a WP15 §8 performance warning |

A code is matched against the longest literal run of the message's template,
with interpolated names, types and counts removed. A message built entirely of
interpolations has no such run and reports `NL0000`; `tests/run.js` pins that
backlog (`UNCODED_BACKLOG`, zero today) so it can shrink but not grow. Codes
appear in `--json` only: the human summary line is byte-for-byte what the
`.err` goldens match.

### Failures without a source position

Every failure is a parseable line under `--json`, so a wrapper is never left
with an empty stdout:

```
{"severity":"error","code":"NL0002","message":"--link: no usable C compiler found (...)"}
{"severity":"error","code":"NL0003","message":"internal compiler error while compiling a.ts: ..."}
```

A driver error (a bad `-o` layout, an unreadable input) has the same shape and
takes whatever code its text resolves to. An internal error is also reported
on stderr, because a crash is worth seeing twice.

## Performance warnings in CI

A performance warning never changes the exit code, so the gate is checks in
`tests/run.js` rather than a flag or a workflow step:

| What | Held to | Read from |
| --- | --- | --- |
| every `std/*.ts`, `examples/*.ts` and `examples/*/main.ts`, discovered from the directory | **zero** performance warnings, in both number modes where the program compiles | `--json`, `severity` `"performance"` (`NL9xxx`) |
| the same programs | **zero** deprecation warnings | `--json`, `severity` `"deprecation"` (`NL7xxx`) |
| the compiler, `src/` | `tests/perf-baseline.json`, per file and per code | the `--json` of the self-hosting compile |

The baseline only moves down. A count above it fails and prints the warnings;
a count below it fails with the line to edit (`set it to N in
tests/perf-baseline.json`), which is made in the same change, deleting an
entry that reaches zero. `.claude/testing.md`, "The performance gate", has the
rest.

## `--emit-ast` and `--emit-checked`

Both write to stdout instead of IR (`src/syntax/ast-text.ts`, `src/dump/dump.ts`), with
file names relative to the working directory.

- `--emit-ast`: the tree of every module after Phase 0, one node per line,
  `<SyntaxKind> <line:col>-<line:col>` (end exclusive) plus identifier and
  literal text.
- `--emit-checked`: after every checker pass and the attribute analysis,
  per module: `struct` lines (layout, fields with index and byte offset),
  `import` lines, and `function` lines (signature, `@symbol`, flags), each with
  its `facts:`, `pointer <param>:` facts and `local` / `callee` lines.
  `tests/self/goldens/checked/` holds this dump, one file per module.

Goldens: `tests/cases/dump_*.stdout`.

## `-g` debug info

`src/codegen/debug.ts` builds the DWARF metadata; `IRFunction` (`src/codegen/ir.ts`) carries
the `subprogram` and the current location the emitter sets around every
statement and expression. Emitted: `!llvm.dbg.cu`, the `Dwarf Version` and
`Debug Info Version` module flags, a `DICompileUnit` (`DW_LANG_C99`, producer
`nish <version>`), a `DIFile` per source file (directory `.`), one `distinct
DISubprogram` per function (methods are `Owner.method`), `DILocation`s,
`llvm.dbg.value` for parameters and `llvm.dbg.declare` for locals and
`for...of` slots, with struct and array types described from the checker's
layouts.

- The directory is `.`, as with clang's `-fdebug-compilation-dir=.`, so a
  `-g` build depends only on the command line. An imported class is described
  against its own `DIFile`.
- A function's position is where its **declaration** starts (`export`,
  `const` or `function`), not its arrow (`tests/cases/dbg_arrow`).
- A `DILocation` column is a **byte** offset plus one, as `clang -g` writes
  (`tests/cases/dbg_utf8`); diagnostic columns are UTF-16 code units for an
  editor (`columnOf` and `byteColumnOf` in `src/diagnostics/diagnostics.ts`).

Without `-g` the IR is byte-identical. `--link -g` passes `-g` to
`scripts/build.sh`, which builds every input with it and drops the strip flag.
The `dbg_*` goldens pin the metadata, and the `-g` block of `tests/run.js`
verifies it with `opt -passes=verify`, links with two profiles, and checks the
line table names the `.ts` file, printing a visible `SKIP` when no DWARF tool
exists.
