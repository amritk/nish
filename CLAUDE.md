# Project rules

**New session? Read [`.claude/orientation.md`](.claude/orientation.md) first**
— the map of the repository, the compiler, the seed and the commands. Then read
only the guide your task touches; the rules there are authoritative:

| Before you… | Read |
| --- | --- |
| touch `src/` (the compiler) | [`.claude/selfhost.md`](.claude/selfhost.md) |
| write TypeScript anywhere | [`.claude/typescript.md`](.claude/typescript.md), [`.claude/comments.md`](.claude/comments.md) |
| add or change a test | [`.claude/testing.md`](.claude/testing.md) |
| touch scripts, tooling or lint config | [`.claude/node.md`](.claude/node.md), [`.claude/linting.md`](.claude/linting.md) |
| add a construct | [`.claude/architecture.md`](.claude/architecture.md) |
| copy or port code in | [`.claude/licensing.md`](.claude/licensing.md) |
| work in `std/crypto`, `std/net` or `docs/security/` | [`docs/security/README.md`](docs/security/README.md) |
| change what `src/` emits, accepts or refuses, or change any `std/*.ts` file | selfhost.md → ["The goldens"](.claude/selfhost.md#the-goldens): `DECLARED` entries in a file of its own under `tests/nish-cmp/`, the pins a PR lists, the `std/` line pins |
| edit a walk in `src/emit-ts/` | selfhost.md → ["Soundness rules that review keeps missing"](.claude/selfhost.md#soundness-rules-that-review-keeps-missing) |
| add a diagnostic code, an error path or a gfx check, or change a diagnostic message | testing.md → ["What every construct ships with"](.claude/testing.md#what-every-construct-ships-with) |
| write that code allocates nothing | testing.md → ["The performance gate"](.claude/testing.md#the-performance-gate) |
| write a check that starts a process, a server or a browser | testing.md → ["Checks that spawn a process"](.claude/testing.md#checks-that-spawn-a-process) |
| declare a fuzz drop, or regenerate `emit-ts-known.txt` | testing.md → ["Fuzzing"](.claude/testing.md#fuzzing) |
| write a bench, quote or tabulate a measurement, settle a `docs/BENCHMARKS.md` follow-up, or open a performance PR | [`.claude/evidence.md`](.claude/evidence.md#measurements) |
| remove or prove a `std/` panic site, move an instruction count, add an import in `std/`, or touch `bench/instructions-exempt.txt` | evidence.md → ["Instruction counts"](.claude/evidence.md#instruction-counts) |
| write or change a security record, `docs/BENCHMARKS.md` or a WP design note | evidence.md → ["Security records"](.claude/evidence.md#security-records) |
| add, change or document a declaration in `std/` or `runtime/nish.d.ts` | comments.md → ["Comments this repo relies on"](.claude/comments.md#comments-this-repo-relies-on) |
| give a `std/` module a native handle | architecture.md → ["A `std/` resource"](.claude/architecture.md#a-std-resource) |
| write or change a `std/` module that implements an RFC, or its contract | architecture.md → ["A `std/` module that implements an RFC"](.claude/architecture.md#a-std-module-that-implements-an-rfc) |
| write a *program* in Nish | [`docs/AI.md`](docs/AI.md), then [`docs/guide/`](docs/guide/index.md) |
| add or change a plan file (`.claude/plans/*.plan.md`) | [`.claude/plan-review.md`](.claude/plan-review.md): run its review before the PR merges and put the findings in the PR body |
| pick up a work package ("pick up WP50", `/feature --next`) | its parent issue under the [Roadmap issue](https://github.com/amritk/nish/issues/1849), its plan `.claude/plans/<slug>.plan.md`, [`AGENTS.md`](AGENTS.md#picking-up-a-work-package) → "Picking up a work package", and the `pickup` skill; the PR `Fixes` the stage's issue |
| change a workflow skill or agent (`feature`, `plan-issues`, `pickup`, `decide`, the reviewers) | they are the `ai` plugin (`ai@amritk`, enabled in `.claude/settings.json`), from [`amritk/ai`](https://github.com/amritk/ai): change them there, not here |

## Definition of done

Locally, before pushing: `npm run check`, `npm run lint`, and
`node tests/run.js <filter>` for every section or program the change touches;
a change to `src/` adds `node tests/run.js selfhost` (the performance ratchet
is in it, not in `performance`) and
`WASI_SYSROOT=/usr node tests/run.js wasi`, because CI's performance ratchet
fails on any new index `src/analysis/bounds.ts` cannot prove (#3056, #3076). **The gate is CI**: `ci-gate`
is green on the current head of a pull request that is ready (a draft runs only the cheap
jobs, and its `ci-gate` is red, unless it has `ci:full`), with the summary of `quick` and of each
`test (…, shard N/9)` row read for its skip count like a local run (`AGENTS.md` →
"Trusting a test run"). CI runs a `quick` job, then the sections and cases a changed
file needs and the link programs whose output or link inputs moved (one with no output
key: if the PR changes `src/`, `std/` or `runtime/`, or a changed path selects it), on one
to nine shards or none; the step summary of `scope` says what each changed file runs, and
that of `moved` counts the programs without naming them. That leans to less: the Release PR's run holds the rest,
and the `ci:full` label asks for everything. Run the whole `npm test` locally only when
the change is to the suite itself (`tests/run.js`, `tests/pool.js`, the harness in
`tests/suite/`) or CI cannot answer (a fork PR), and say so in the PR body.

**`npm run lint` is not CI's lint job.** Before pushing, also run
`npm run lint:dead` and `node docs/check-links.mjs` (the job's full list is in
`.github/workflows/ci.yml`). knip fails on an export your change leaves unused,
and the link check fails when a renamed heading breaks an anchor in a file you
never opened; `npm run lint` passes both.

**A new `std/*.ts` module is compiled in both number modes before it is
pushed**: `build/nish std/<module>.ts --number-mode f64 -o build/f64/` exits 0,
and so does the same command with `i32`.

**A wrap is spelled, never cast.** Nish code here (`std/`, `src/`,
`examples/`) never makes `i32` or `i64` arithmetic wrap by casting it through
`u32` or `u64` (`toI32(toU32(a) + toU32(b))`). Where the wrap would hide an
overflow, the site gets a bound `src/analysis/bounds.ts` proves or a `Result`: a wrap
never stands in for a panic. Where wrapping is the algorithm's answer (a hash
multiply, a counter mod 2^32), it is `wrappingAdd`, `wrappingSub` or
`wrappingMul` from `nish:unsafe`, so every deliberate wrap is greppable and
reads as one. A value that is `u32` or `u64` all the way through wraps by its
type and needs neither. `scripts/wrap-casts.mjs` (in `npm run lint`) fails on
any cast wrap.

**A change to `std/gfx` storage, or to the calls a frame makes, is timed on a
page with two memories.** That is the default build, and there every call
between page and module copies all module storage without a hull, out and back.
So a few large calls beat many small ones, and a longer array costs every call.
Time `draw-data` and `encoding` against `main` and a second, identical build of
`main` (`docs/wp59-wasm-arena-memory.md`, section 4.1).

**A test cited for a change fails without it.** A new accept, refuse or keep
branch in `src/` (a kept form, a guard, an exemption), and a `std/` change that
a `tests/link` case or `tests/run.js` check is cited for, land with a case that
fails when that branch or change is reverted: run it once with the change
reverted before citing it. **A sweep of "every site"** (a change that must reach
every compile of a program, every call of a helper or every guide sentence about
a behaviour) lands with a check that fails on a missed site, not with
a grep: multi-line calls, other variable names, the Nish-written harnesses in
`tests/nish/`, Dockerfiles and guide prose all count.

**A change to a check that reads shell or Markdown with a regular expression is
run old against new on generated inputs before review**, and the PR lists every
answer that moved.

A new construct ships with a golden `.ll`, an `llvm-as` pass, a native round
trip with expected stdout, at least one negative test, its
`docs/LANGUAGE.md` rule, cookbook entry and user-guide page — the checklist is
`docs/ARCHITECTURE.md` → "How to add a construct". Show the exact LLVM IR for
every TypeScript snippet a PR adds to the tests. Copied code keeps its upstream
notice and is listed in `THIRD_PARTY_NOTICES.md`.

**Attacker-facing code ships with its security record.** A new `std/net` or
`std/crypto` module, `runtime/*.c` file, or builtin or `nish:` module that reads
the network, the terminal or another process lands with its `docs/security/`
record (scope, findings fixed with a before/after test or recorded open) and
its index row, in the same PR. `node scripts/security-scope.mjs` refuses a file
no record's scope names; its "Not yet audited" list only shrinks.

**The user guide moves with the language.** A change a user of Nish sees — a
construct, a builtin or `nish:` module, a `std/` module, a CLI flag or exit
code, an install step, a diagnostic a guide page shows — updates its
`docs/guide/` page in the same PR (a new topic gets a page and a route in
`scalar.config.json`). Internal changes do not. Page rules:
[`docs/README.md`](docs/README.md#writing-a-guide-page).
Any change under `docs/guide/` runs `node tests/run.js guide` and
`npm run lint` before it is pushed: they hold the length limits of paragraphs
(120 words) and list items (100).

**A condition in a guide is tried before it is written.** A `docs/guide/` page
or a public doc comment that says when something holds ("only when", "does
not", a list of conditions) is checked against a program built to break it, and
the PR body names that program. When a second counter-example turns up, drop the
promise and state the plain limit instead of narrowing it again.

**A reason for leaving out planned work is tried before it is recorded.** A PR
body or design note that says a todo's change cannot be made ("the seed
cannot", "the compiler finds it by name") names the command that shows it, run
on that change, and its output.

**Read a check's exit status, never its piped tail.** `npm run lint | tail`
reports success when lint fails. Run it bare, or check `$?` / `PIPESTATUS`.

**There is one compiler, in `src/`, built by the seed** (the last release, in
`build/seed/`). `src/` may not *use* a new construct or builtin until the next
release ships it — the rolling freeze: CI's `test` job builds `src/` with the
seed, and so does its `bootstrap` job on the Release PR. Run
`bash scripts/fetch-seed.sh --force` if the seed may be stale. A change to
`src/` also runs `node tests/run.js wasi` and `node tests/run.js selfhost`
before it is pushed (read the `wasi` skip line; it needs
`WASI_SYSROOT=/usr`): a new index in `src/` the prover cannot discharge is an
NL9007 warning, and the performance ratchet in `selfhost` fails on it. A change to `runtime/*.c`
runs `node tests/run.js c-symbols`, which fails on a new libc call until
`src/capabilities/c-symbols.ts` reserves it (`.claude/selfhost.md` →
["Changing the runtime"](.claude/selfhost.md#changing-the-runtime)). Each
unit's `.text` has a ceiling. When an addition does not fit, split the unit
when the addition is a separate area; otherwise raise its ceiling with a
measurement. An addition that grows a unit's `.text` records the measurement
in its `docs/wp7-runtime.md` row in the same PR, and moves the ceiling in
`tests/runtime-budgets.js` (`node tests/run.js budget`) only when the growth
no longer fits, so a plan stage that edits a runtime file owns both files.

A change to `runtime/sqlite/nish-sqlite.c` also runs the `tests/run.js` check
"sqlite/nish-sqlite.c less sqlite3.c: .text* at -Oz fits the … byte budget"
before it is pushed: shrink the addition, or raise `RUNTIME_SQLITE_TEXT_BUDGET`
with its `docs/wp7-runtime.md` row.

**Generated files are regenerated in the same PR, never edited, merged or
conflict-resolved by hand.** Read the diff.

| What changed | Run | Otherwise |
| --- | --- | --- |
| `src/`, `std/`, a positive `tests/cases/*.ts`, a `bench/*.ts` or a `bench/<dir>/main.ts` (`tests/self/corpus.js` walks one level: a deeper program has no golden) | `node tests/self/goldens.js --update` (`--seed build/seed/bin/nish` without `build/nish`), which rewrites `tests/self/goldens/checked/`, one file per module | stale goldens fail the suite |
| a new positive `tests/cases/*` | also `node tests/differential/goldens.js --update`, in the same commit | `differential: the frozen rewrites` fails |
| `std/`, `runtime/nish.d.ts` or `docs/LANGUAGE.md` | `node scripts/gen-reference.mjs`, for `docs/reference/` and its routes in `scalar.config.json` | CI's `--check` fails on a stale, extra or hand-edited page ([`docs/README.md`](docs/README.md#the-library-reference)) |
| `nish --help` text, `scripts/build.sh`, `runtime/runtime-wasm.c`, `runtime/page*.mjs`, or a `std/` module `examples/break-web/game.ts` reaches through its imports (a doc comment counts: the manifest hashes the file), or a merge of `main` that touches one | `node examples/break-web/build.mjs`, for `docs/site/break/`; its `--check` before pushing any `std/` or `runtime/` change | `--check` fails |
| codegen that `docs/IR_COOKBOOK.md` shows | `NISH=build/nish bash docs/cookbook/regen.sh`; its `--check` before pushing a `src/` change | CI's `examples` job is red with every example passing |
| `runtime/nish.h`, `runtime/runtime-wasm.c`, `runtime/runtime-parallel.c`, `runtime/runtime-cross.c`, `runtime/page-gfx.mjs`, `runtime/page.mjs`, `scripts/build.sh` or a demo's sources | `node examples/gfx/demos/build.mjs`, for `demos/manifest.json` (`--check` exits 0) | the `gfx-demos` section of a `test` shard is red (`node tests/run.js gfx-demos`) |

A plan stage's `Owns` names the files that pin what it changes: `tests/cases/ui_app_events/**` for a `std/gfx` layout, `tests/wordings/unreachable.txt` and `tests/section-reads.json` for a retired diagnostic.

**Merge `main` on a conflict, and otherwise only when one of these rows holds**,
just before merging the PR:

| The PR changes | and since its green CI run was created, `main` has gained a change to |
| --- | --- |
| `src/`, `std/`, `tests/cases/` or a golden (`tests/self/goldens/`, `tests/differential/goldens/`) | `src/` or `std/` |
| `std/`, or what a test section compiles | `tests/section-reads.json` |

To check, after a `git fetch`: `git log --since=<the run's created_at> origin/main
-- src std` (or `-- tests/section-reads.json`) prints a commit. In the first row, two
such changes can move one golden without a textual conflict. In the second, a
section fails in CI on Linux when it reads a `std/` module its row does not name,
so a PR that was green against the old rows can break `main`. Every other PR
merges on green, however far `main` has moved
([why](docs/wp10-ci.md#what-runs-when)). Use `npm run sync-main`: it merges,
regenerates the generated files that moved and stages them without committing. A
sync can stale a fact the branch pins: after it, run
`node scripts/gen-diagnostic-codes.mjs --check` (a code the branch adds may now
be taken). Details: selfhost.md → ["The goldens"](.claude/selfhost.md#the-goldens).

**A CI lane reads what its commands read.** Before `scripts/ci-scope.mjs`
lets a side job skip, trace every step of that job, composite actions
included, to the files it opens; a job that runs `node tests/run.js` reads
all of `tests/`. The backtest only evidences lanes whose jobs failed in its
sample, so a narrowed read set needs a per-command test in
`node tests/run.js ci-scope`, not a replay (`docs/wp10-ci.md`, "Scoped
lanes").

**Moving where a fact lives moves every pointer to it in the same PR.** Grep
the docs, `.claude/`, `CLAUDE.md` and source comments for the old location.
A builtin whose answer changes greps its old answer across
`docs/LANGUAGE.md`, `docs/guide/` and `runtime/nish.d.ts`. A security record
whose scope changes, or that opens or closes a finding, updates its row or the
"Open findings" table in `docs/security/README.md`.

**A change to which tests CI runs re-checks the evidence for the old rule.** Grep
`docs/ci-by-output.md`, `docs/wp10-ci.md`, `CLAUDE.md` and `AGENTS.md` for each rule
the PR changes, and redo any replay or count that assumed it, in the same PR.

## Spending tokens

Every call re-reads the whole context, so cost is context size × calls.

- **One deliverable per session.** Asked for a new, separate one after
  shipping, offer a short handoff for a fresh session instead.
- **CI runs the suite, not the session.** Run the targeted sections in the
  [definition of done](#definition-of-done) and let CI's shards answer for the
  rest. Unsharded, `npm test` takes 40 to 70 minutes in a 4-core cloud session.
- **Wait for a long run without polling.** Commit first, start it once in the
  background with output to a file, and end the turn. No `sleep` loops, no
  scheduled check-ins on a local run (an open PR does get one: `AGENTS.md` →
  "Shipping a change"), never two runs at once (they share `build/`).
- **Wide reads go to a subagent** (`Explore`, `model: "sonnet"`). Read files
  by range and never re-read one already in context.

## Security

Report vulnerabilities privately ([`SECURITY.md`](SECURITY.md)). **Secret
material in `std/crypto` is a `Secret` and is wiped**: a function holding a
private key or secret intermediate takes and gives it as `Secret<T>`
(`nish:secret`), computes inside `expose`, and `wipe`s every intermediate
before it returns — a volatile store `tests/run.js` pins under `-O2`
("nish:secret: the wipe survives opt -O2"). What a wipe cannot reach is
recorded in its area's record.
**Code that decides what a package may grant fails closed.** Anything that
reads package-controlled input to decide whether to ask (skill frontmatter,
names, file trees) uses an allowlist of what is inert and treats everything
else, including whatever it cannot parse, as a grant. No length cap may drop
a distinct grant from what the user is asked about (`scripts/link-skills.mjs`,
SC-35 in [`docs/security/supply-chain.md`](docs/security/supply-chain.md)).
Record format and review scope: [`docs/security/README.md`](docs/security/README.md#writing-a-record).

## Git & PR Guidelines

NEVER include session links, tracking IDs, model names or platform
attributions in commits, code or PR text.

- Before starting on an issue, search open PRs for it; put `Fixes #N` in the
  first push.
- **A PR goes up finished, as a draft**: CI runs only `scope`, `lint` and `quick`
  on one, and its `ci-gate` is red whatever they did, unless it has the `ci:full`
  label. When those two are green and
  the review has converged, make it ready with
  `gh api -X POST repos/amritk/nish/pulls/<n>/ccr/ready_for_review`, which starts
  the full run. If that is refused, ask a person to; `ci:full` is read at the next push
  ([`AGENTS.md`](AGENTS.md#open-it-as-a-draft-then-make-it-ready)).
- **You squash-merge it yourself** once the ready run's CI is green
  on the current head, nothing conflicts, and no human requests changes or
  holds an open thread. Until then, watch it and fix what is red. A PR that
  conflicts with `main` gets no CI at all — check mergeability first.
- **Picking up a work package, a stage or an issue (`/feature`, "pick up
  WP50") is the explicit request to open its PR.** Open it as soon as the
  stage is finished and its local checks pass; do not stop to ask first.
- **Never approve, lock or merge the Release PR** (`chore(release): <version>` on
  `release/next`): merging it publishes to npm.
- The five conditions in full:
  [`AGENTS.md`](AGENTS.md#shipping-a-change-what-a-pull-request-must-be-and-who-merges-it).

**Commit messages are the changelog** (`scripts/changelog-gen.mjs`): the
subject is the `CHANGELOG.md` line, the body its prose in the release notes.

```
type(scope): imperative subject

What changed, and why this way, for a reader of the release notes.

Measured: 1.58x on an element loop
Refs: docs/IR_COOKBOOK.md#arrays
Tests: tests/cases/arr_alias_domains
```

- **type**: `feat` (minor bump) or `fix` `perf` `refactor` `docs` `test`
  `build` `ci` `chore` (patch). **scope**: `checker`, `codegen`, `runtime`,
  `self`, `cli`, `interop`.
- `type!` or `BREAKING CHANGE:` marks a break, which moves the minor: **the
  project stays on 0.x** — never propose or cut 1.0.0, never add
  `Release-As:`.
- `Measured:` states the figures and their noise band
  (`.claude/testing.md` → "A `Measured:` trailer"). `Release-Note:` replaces
  the body in public notes.
- Only conventional subjects become entries; `pr-title.yml` checks the PR
  title, which a squash merge lands.
- **A squash subject keeps the PR's release-note words.** `tests/nish-cmp/`
  `DECLARED` entries match their `changelog` text against `CHANGELOG.md` and
  the pending notes, so the subject must contain every `changelog:` string
  the PR adds, verbatim: read them from the diff before writing it.
