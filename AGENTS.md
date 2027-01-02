# AGENTS.md

Guidance for AI coding agents (Cursor, Copilot, Claude Code, …) working **on
this compiler**. If you are instead **writing a program in the language**, this
is the wrong file: read [`docs/AI.md`](./docs/AI.md), which is the whole
language stated as rules in one pass, with the TypeScript reflexes Nish rejects
listed first, or the [user guide](./docs/guide/index.md), which teaches it page
by page. [`llms.txt`](./llms.txt) indexes them.

For Claude Code the same rules live in
[`CLAUDE.md`](./CLAUDE.md); the detailed developer guidelines are in
[`.claude/`](./.claude/) — read the one that matches your task:

- [`.claude/orientation.md`](./.claude/orientation.md) — **start here**: the compiler and its seed, the code map, the commands, what is always true
- [`.claude/selfhost.md`](./.claude/selfhost.md) — working in `src/`: Nish-0, the seed, the module map, how it is tested
- [`.claude/architecture.md`](./.claude/architecture.md) — the pipeline, the rules that shape every change, where to read next
- [`.claude/typescript.md`](./.claude/typescript.md) — TypeScript style: the Nish rules for every program in the repo, the compiler included, and the static-friendly rules for the JavaScript tooling
- [`.claude/node.md`](./.claude/node.md) — Node runtime, npm scripts, the LLVM toolchain, Biome
- [`.claude/linting.md`](./.claude/linting.md) — what the linters enforce and why: kebab-case files, camelCase names, the Biome rule set, knip and the format hook
- [`.claude/testing.md`](./.claude/testing.md) — the golden-test harness, what every construct ships with
- [`.claude/comments.md`](./.claude/comments.md) — comment and JSDoc guidelines
- [`.claude/evidence.md`](./.claude/evidence.md) — quoting a measurement, moving an instruction baseline, writing a security record
- [`.claude/licensing.md`](./.claude/licensing.md) — third-party code: what counts as a copy, the notice it keeps, the licences allowed
- [`.claude/plan-review.md`](./.claude/plan-review.md) — the adversarial review every PR that adds or changes a plan file runs before it merges

## What this is

`nish` (**Nish**) is an ahead-of-time compiler from a strictly static
subset of TypeScript to LLVM IR. The compiler is written in Nish itself, in
`src/`, and built by the previous released `nish` — the seed — the way rustc
and Go build themselves. The repository is a **Node.js + npm**
project for its tooling: the test harness, the scripts and the installer are
JavaScript, `typescript` is a development dependency for `npm run check`, and
the published package has no runtime dependency at all — it hands over to a
prebuilt native compiler. The sibling repos' Bun rules do not apply here. The
reference documents are [`docs/LANGUAGE.md`](./docs/LANGUAGE.md) (what the language is) and
[`docs/ARCHITECTURE.md`](./docs/ARCHITECTURE.md) (how the compiler is put
together); [`docs/MASTER_PLAN.md`](./docs/MASTER_PLAN.md) is the work-package
plan, with the conventions every agent follows in §7 and a brief template in §8,
and the [Roadmap issue](https://github.com/amritk/nish/issues/1849) holds the open work, a parent issue per package
and a sub-issue per stage.

## Picking up a work package

The open work is GitHub issues. The [Roadmap issue](https://github.com/amritk/nish/issues/1849)
lists one parent issue per work package (or theme) in pickup order, and each
parent's sub-issues are its stages, one pull request each. A plan file,
`.claude/plans/<slug>.plan.md`, specifies each parent, the design note in
`docs/` holds the reasons, and the issues hold the state.

The labels, and how an agent claims, checkpoints, hands off and takes over an
issue, are the `pickup` skill's
([`pickup`](https://github.com/amritk/ai/blob/main/.claude/skills/pickup/SKILL.md)):

- To build a whole package, run `/feature #<parent issue>` or `/feature --next`.
- To work one stage by hand, run `/pickup #<stage issue>` or `/pickup next`.
- For questions only the owner can answer, use `/decide`.
- For new work, add a stage to the plan file in a PR, then run `/plan-issues`.

What nish adds to the skill:

- **There is no limit on stages at once, and open pull requests pause
  nothing.** `/feature`'s default of four sessions (`--max-slices`) does not
  apply here: start every stage that is ready to build, whose dependencies
  have merged and whose `Owns` no live stage shares, however many pull
  requests are open. A stage labelled `needs-decision` or `deferred`, or whose
  "Waits on" line still holds, is not ready. A limit the owner sets for one
  run, with `--max-slices` or in words, still caps that run.
- **When a package's last stage closes**, the PR that lands that stage also
  sets the status line at the head of its design note to landed, with a
  summary of what shipped. Nothing else under `docs/` records a package's state.
- **A stage that adds a diagnostic uses the codes its own plan's
  `Reserves codes` line gives it**, not the next free ones
  ([the form](./.claude/plan-review.md)).
- **A new package** gets its design note and plan file (with a `priority`) in
  one PR, then `/plan-issues`.
- **A PR that adds or changes a plan file runs the plan review before it
  merges** ([`.claude/plan-review.md`](./.claude/plan-review.md)): every
  claim probed against the seed and Node, every stage checked for hidden
  allocation, quadratic forms, second spellings and UTF-16 assumptions, and
  every open question a decision block whose recommendation is the strict
  option. The PR body's **Plan review** section lists each finding and what
  was done about it, or says "no findings" and the checks run. A todo status
  flip alone needs no review.
- **A stage that implements an RFC** in a `std/` module lands spec-first: one
  PR for its vector spec, contract and emitted test, then the PR that adds the
  code ([`contracts/README.md`](contracts/README.md)). A plan with such a stage
  puts the spec stage before it. A stage that changes a module with a spec
  reruns vector's `check` and `mutate` on its contract and records what they
  printed in the PR body. `npm run lint` fails on an RFC a module cites with
  no spec of that module and no `scripts/rfc-unspecified.txt` line.

The workflow skills and agents (`feature`, `plan-issues`, `pickup`, `decide`,
the review agents) are not in this repo. They come from the `ai` plugin in the
`amritk` marketplace, which is the [`amritk/ai`](https://github.com/amritk/ai)
repository. `.claude/settings.json` enables it for local sessions, and the
owner's claude.ai account syncs it. A skill is named `/ai:<name>`, or `/<name>`
where no other skill takes that name. Change a skill in `amritk/ai`, never here.
This repo keeps only what is nish's own: the plans, the hooks and these rules.

## Workflow

```bash
npm install                 # install (npm ci in CI)
bash scripts/fetch-seed.sh  # the last release into build/seed/, once (or set NISH_BOOTSTRAP)
npm run build               # build/nish to keep; npm test builds its own
npm run check               # ambient tsc --noEmit over src/, std/, tests/nish
npm test                    # the full suite: goldens, llvm-as, native, runtime, differential; CI runs what a change needs of it, on up to nine shards
node tests/run.js <sub>     # only cases whose name contains <sub>
npm run test:update         # write missing .ll goldens for new cases
npm run lint                # file names, install scripts, RFC specs, cast wraps, old idioms, then biome (formatting included); any error fails CI
npm run lint:dead           # knip: unused files, exports and dependencies
npm run smoke               # build and run every example with a main
```

Most of `npm test` needs LLVM 18 on `PATH` (`clang`, `llc`, `llvm-as`, `opt`,
`ld.lld`, `wasm-ld`); without it the toolchain-dependent checks are skipped,
not failed, so a green run without LLVM proves less than it looks. Install
steps per OS are in [`docs/INSTALL.md`](./docs/INSTALL.md).

## Machine-readable surfaces

Read these rather than scraping prose; they are contracts with tests behind
them — the WP12 block of `tests/run.js`, and
[`tests/nish/cli.ts`](./tests/nish/cli.ts), which asks the same questions from a
program written in Nish that reads the answers the way a wrapper does
(`npm run test:cli`, or `build/nish-cli <compiler>` against any other build).
[`docs/AI.md`](./docs/AI.md) documents the same surfaces for an agent *using*
the compiler, and ships in the npm tarball so an install describes
itself.

| Ask | Command | Answer |
| --- | --- | --- |
| what the CLI accepts | `nish --help` | usage text on **stdout**, exit **0**. A usage *error* is on stderr with exit 2: the same text for no inputs, one line naming the flag and `nish --help` for an unknown flag. The stream and the code tell a request apart from a refusal |
| what is wrong with a program | `nish --json <files>` | one JSON object per line on **stdout**, which carries nothing else — the `wrote <file>` progress line and the human report are on stderr — exit unchanged |
| fix what can be fixed mechanically | `nish --fix <files>` | the named files rewritten in place, then the remaining diagnostics as a plain run reports them, and its exit code |
| the version | `nish --version` | `nish <semver>` on stdout, exit 0 |
| what the compiler parsed | `nish --emit-ast <file>` | the syntax tree, one node per line |
| what the checker recorded | `nish --emit-checked <file>` | the side tables the emitter reads |
| where the program can panic | `nish --emit-panics <file.json> <files>` | one JSON object in the file, every function with its panic sites, each with its kind and whether the checker proved it away ([LANGUAGE.md](./docs/LANGUAGE.md#panic-sites)); the IR is unchanged |
| that a module cannot panic | nothing: every module of the root package is held to it by default (`--allow-panics` relaxes it to `"nish": { "noPanic": [...] }` in the root `package.json`; fix a refusal rather than relaxing it; no example under `examples/` opts out, and the suite fails on one that does) | every unproven panic site in scope is an error (NL2457, or NL2458 at a call out of the scope) naming its kind and the guard that proves it; out of memory is allowed; the IR is unchanged ([LANGUAGE.md](./docs/LANGUAGE.md#the-no-panic-scope)) |
| that a program keeps no unreachable memory | `nish --deny-retention <files>` | each arena-retention warning in the root package (NL9002, NL9003, NL9011, NL9016, NL9018, NL9019) is an error (NL2462) that keeps the warning's code and text; a dependency's stay warnings; the IR is unchanged ([LANGUAGE.md](./docs/LANGUAGE.md#retention-as-an-error)) |
| where each allocation's memory goes | `nish --emit-arena <file.json> <files>` | one JSON object in the file, every function with its allocation sites, each with its kind, its placement (`stack`, `pass`, `block`, `function`, `returned`, `caller`, `kept`, `unscoped`) and whether it accumulates pass after pass; the IR is unchanged ([LANGUAGE.md](./docs/LANGUAGE.md#arena-placement)) |
| which loops and functions keep their memory, and why | `nish --explain-memory <files>` | one stderr line per loop whose passes keep what they allocate and per function with a scalar result that keeps it, each with the reason and where the memory goes back, then a summary count; the IR is unchanged ([LANGUAGE.md](./docs/LANGUAGE.md#explaining-kept-memory)) |
| what the program can reach | `nish <files> --emit-capabilities <file.json>` | the capabilities every function, module and package can reach (files, processes, the network, the environment, the clock, entropy, signals, `exit`, C calls), each with a witness call chain, and each function's panic sites, as byte-stable JSON; `nish run --capabilities` prints the one-line summary on stderr before the program runs ([LANGUAGE.md](./docs/LANGUAGE.md#capabilities)) |
| that the program reaches only what it may | `nish <files> --allow <cap>[,<cap>...]` and `--deny <cap>[,<cap>...]`, or `"nish": { "capabilities": { "allow": [...], "deny": [...] } }` in the root `package.json` | a program is refused (NL2459) when a function outside code can call — `main` in a closed `--link` build, every host-visible function in an open one — reaches a capability the policy does not grant: one error per capability, spanned at the first call of the witness chain and naming every hop; an unknown name, `--allow unsafe`, a capability both allowed and denied, or a `=<dir>` scope is a usage error (exit 2) — except `--allow fs.read=<dir>` and `--allow fs.write=<dir>` with `--sandbox`, which enforces them with Landlock ([LANGUAGE.md](./docs/LANGUAGE.md#the-sandbox)), and a malformed manifest policy is NL3032–NL3035, and a `"nish"` field that is not one object of `noPanic` and `capabilities`, each written once, is NL3036; the IR is unchanged ([LANGUAGE.md](./docs/LANGUAGE.md#the-capability-policy)) |
| that the binary can reach no more than that, at run time | `nish <files> --sandbox --link <exe>` (or `nish run --sandbox`), `--sandbox=best-effort` on an older kernel | the Linux binary confines itself before any constructor runs to the capabilities `main` reaches: no_new_privs, no capabilities, Landlock for files and a seccomp filter; a call outside them ends the process with SIGSYS (exit 159 through `nish run`) or fails with `EACCES`/`EPERM`, and a kernel that cannot confine it exits 126 with one `nish: --sandbox:` line. A darwin build is NL3044; `--emit-napi`, `--emit-napi-async`, `--emit-ts`, `--emit-ast`, `--emit-checked`, `--fix`, both modes on one command line and an entry with no `main` are usage errors (exit 2); a wasm build emits no call ([LANGUAGE.md](./docs/LANGUAGE.md#the-sandbox)) |

Every `--json` object is flat:
`{"file","line","column","endLine","endColumn","severity","code","message"}`,
1-based, `endLine`/`endColumn` exclusive, a `"package"` after `"message"` when the
diagnostic is in a dependency's source, and a trailing `"fix"` and then `"review"`
when there is one.

- **`severity`** is `"error"`, `"performance"`, `"portability"` or
  `"deprecation"`. A warning never changes the exit code, a portability warning
  prints only under `--warn-portability`, and a deprecation warning always
  prints.
- **`code`** is the stable rule identifier — `NL1013`, `NL2231` — and is the
  field to key on. The prose in `message` may improve between releases; the
  code may not. `NL0000` means the message has no rule yet. The bands
  (`NL1xxx` Phase 0, `NL2xxx` checker, `NL3xxx` driver, `NL4xxx` interop,
  `NL7xxx` deprecation, `NL8xxx` portability, `NL9xxx` performance, `NL0001`–`NL0003` syntax / toolchain / internal) and
  the registry are documented in
  [`docs/wp10-ci.md`](./docs/wp10-ci.md#code). The registry is
  `src/diagnostics/codes.ts`, and it is **kept by hand**: a new diagnostic gets the
  number its plan reserves, or else the next free number in its band that no plan
  reserves, and a number is never moved or handed out twice.
  `node scripts/gen-diagnostic-codes.mjs` prints those free numbers; its `--check`
  validates the format and that no code is used twice or reserved twice, and
  `npm test` runs it. The driver's whole-program
  refusals carry codes like any other: a function two modules both define is
  NL3024–NL3027 (exported or private; each across the program or within one
  package), a class or interface name two modules of one package both declare
  is NL3028 (#193; it and NL3013, its generic spelling, preempt NL3022–NL3023,
  the shared constructor or method such classes used to be refused for), and `tests/nish/cli.ts` checks them
  from the `tests/link/` programs that provoke them.
- **`fix`** is the one optional key, and it comes last, after `message`: a
  list of edits that make the diagnostic go away,
  `[{"line","column","endLine","endColumn","text"}]`. Each edit is placed as
  the diagnostic is — 1-based, columns in UTF-16 code units, the end
  exclusive — and replaces that span of the diagnostic's own file with `text`;
  a span whose start equals its end is an insertion. The key is **absent**,
  never an empty list, when the compiler knows no safe rewrite, so every line
  without one is byte-identical to what it was before the key existed. A fix
  is **behaviour-preserving**: it is attached only when the rewrite means what
  the author plainly meant and the TypeScript reading is unchanged, and in
  doubt there is none. A site reports one through `DiagnosticSink.reportFix`
  (or `reportPerformanceFix`, `reportPortabilityFix`) and, in the checker,
  `ctx.errorFix` / `ctx.performanceFix` with edits built by `ctx.edit`, and
  every fix and every shape refused one has a case in
  [`tests/fix/`](./tests/fix/README.md). A warning can carry one too. NL9007,
  an index not proven in range inside a loop, inserts
  `if (!(i >= 0 && i < toI32(xs.length))) { panic("index out of range") }`
  before the statement, which the bounds analysis credits, and only where the
  index is an `i32`, the access is not behind a branch or in a loop's
  header, nothing else the statement runs before its branches calls,
  allocates or assigns, and `panic` and `toI32` are the builtins.
- **`review`** (WP33 R5) comes after `fix`, on a portability warning, in the
  same edit shape and on the same terms (absent, never empty): a rewrite that
  makes the site read the same under Node and compiles to byte-identical IR,
  but changes what the source says, so it is left to the reader.
  `nish --fix` never applies one. A site reports it through
  `DiagnosticSink.reportPortabilityReview`; NL8006 is the one row that has
  one (`src/portability/numbers.ts`, `divisionReview`), and every case is a
  `port-` case in [`tests/fix/`](./tests/fix/README.md).
- **`nish --fix <files> [flags]`** applies them (`src/diagnostics/fix.ts`): it compiles,
  takes every fix in a file named on the command line (never one under
  `node_modules`, the standard library or a `nish:` module), drops a fix that
  overlaps one earlier in report order — the next round reports it again —
  rewrites only a file that has an edit, and recompiles, until a round applies
  nothing or five have. Then it reports the last compile exactly as a run
  without `--fix` would, human or `--json`, and exits with its code; it writes
  no IR, so `-o`, `--link` and the other product flags are a usage error
  (exit 2). Each rewrite prints `fixed <file> (N edits)` on stderr. It
  rewrites files **in place**, with no backup and no atomic swap, so run it on
  a committed or backed-up tree.
- A failure with no source position — an unusable C toolchain, an internal
  compiler error, a bad `-o` layout — is still one JSON line,
  `{"severity","code","message"}`. Under `--json` you never have to read stderr
  to find out why a run failed.

Exit codes (`docs/wp12-release.md`): **0** ok, **1** the program was rejected,
**2** usage, **3** toolchain (clang, `scripts/build.sh`, or the prebuilt
compiler the `nish` command hands over to), **70** internal compiler error — a
bug in `nish`, not in the input. All three of 3's causes are one `NL0002`
object under `--json`; the `message` is what tells them apart. `nish run
<file.ts> [args ...]` uses the same bands up to the moment the program starts,
and answers the program's own exit status after that. It keeps each program's
binary in `$XDG_CACHE_HOME/nish/run` (or `~/.cache/nish/run`), and it and
`--link` keep the compiled C runtime beside that in `nish/runtime`, one entry
per profile, `-g`, `--threads` and C compiler
([docs/security/cli.md](./docs/security/cli.md), CLI-11).

## Trusting a test run

`npm test` ends with `N passed, M failed, K skipped`. **The skip count is the
number that decides what a green run is worth**: without LLVM 18 the
toolchain-dependent checks — assembly, native round trips, linking, the interop
addons, building the compiler at all, the differential suite — skip rather than
fail, and the run prints a `DEGRADED:` banner naming the tools it could not
find. A run that skipped anything has not proved what it looks like it proved.
`.claude/hooks/session-start.sh` installs the toolchain in a fresh container so
this does not happen silently.

**`ci-gate`, green on the current head, is what a pull request is judged by**
([definition of done](./CLAUDE.md#definition-of-done)). It waits for the
`test (…, shard N/9)` rows CI created: as many as the sections and cases a
changed file selects need, with the link programs whose output or link inputs
moved (one with no output key: if the pull request changes `src/`, `std/` or
`runtime/`, or a changed path selects it), so nine, fewer or none. The
step summaries of `scope` and `moved` say why
([the related checks](docs/wp10-ci.md#the-related-checks),
[the programs that moved](docs/wp10-ci.md#only-the-link-programs-that-moved)).
The shards start after the `quick` job, which runs the cheap sections, so a red
`quick` leaves the shards skipped, not proved. Read the summary
of `quick` and of each shard as you would a local one, with no `DEGRADED:` banner,
because green rows with skips in them have proved no
more than one degraded local run. A skip that `tests/suite/ci-skips.js` does not
list for its job fails the job, so the skips left in a green row are the ones
written down there, each with its reason: read that list to learn what CI never
runs. The `bootstrap` rows run `tests/nish/cli.ts` outside the suite, so their
skips are counted in their summary and held to no list. A shard's summary also
ends `…, K delegated.`: the checks dealt to the other shards or to `quick`, and the
bootstrap's fixed point, which the job hands to the `bootstrap (x86_64-linux)`
row while the same run has one, rather than proving it twice. A delegation is not a skip;
it is named with the job that proves it, and the shard is only as green as
that job. A local `npm test` delegates nothing (`.claude/testing.md`).
On a pull request a shard can also print `Replayed: N tests/link program(s)`
after its summary: programs whose compiled output, link inputs, harness
and toolchain all match an earlier run of the same pull request in which every
one of their checks passed, even under a changed compiler. They print that run's
checks under a `REPLAY link/<name>` line instead of being built again
(`--link-results`, `tests/link-results.js`). The
Release PR's dispatched run never replays, so it is the run that answers for
every program built from scratch ([`docs/wp10-ci.md`](docs/wp10-ci.md#link-program-results-across-runs)).
A green pull request has also not run the deferred lanes (`simd-arm64`,
`sha256-macos`, `ref32-macos`, `gfx`, `gfx-macos`, the two `gfx-windows` jobs,
`windows-native` and `postgres-live`, reporting green with their steps skipped) unless it changed
one of their own paths, nor the aarch64 rows of `bootstrap` and
`nish-cmp-elision`, nor any compiler job for a change outside `src/`,
`runtime/`, the compiler's own `std/` modules and that job's own harness; add `ci:full` before merging a change to NEON, Apple,
Metal, DX12, ref32-layout or postgres code those paths do not name
([`docs/wp10-ci.md`](docs/wp10-ci.md#scoped-lanes), "Deferred lanes").
Nothing runs on `main` after a merge: what a pull request left is met by the
Release PR's run ([What runs when](docs/wp10-ci.md#what-runs-when)).
Each shard's summary line, FAIL lines and SKIP lines are also copied into the
job's step summary (the "Test summary" step, `scripts/ci-test-summary.mjs`),
which is uploaded separately from the console log. Read them there when the
console log stops before its summary, as shard 8's has in green runs (#1836).

## Shipping a change: what a pull request must be, and who merges it

**A pull request that goes up is finished work: fully tested, and clear of
conflicts.** Opening one before that is not "early feedback" here, because
nobody is waiting to give it — it is a red pull request somebody else has to
read. It goes up [as a draft](#open-it-as-a-draft-then-make-it-ready), which is
about what CI runs and not about how finished it is.

*Fully tested* means the [definition of done](./CLAUDE.md#definition-of-done) was **run**, not
assumed:

- `npm run check` green, and `node tests/run.js <filter>` green for every
  section or program the change touches (a `src/` change adds the `wasi` and
  `selfhost` sections and regenerated goldens; [`CLAUDE.md`](./CLAUDE.md)).
- `ci-gate` green on the current head, from the run that making the pull request
  ready started or a later one, and no CI `test` row **degraded**. Read each shard's skip count, per *Trusting a
  test run* above: a `DEGRADED:`
  banner means the run did not prove what a green summary looks like it proved,
  and the change is therefore untested whatever the exit code said. So does a
  skip of a check that covers the change, though CI's list allows it. On a local
  machine no list is applied: a skip there is fine only when it is
  environmental (no WASI sysroot, `NISH_BOOTSTRAP` unset, no `jq` for the WP19
  seed-matrix states). A change to the
  suite itself, or a fork PR whose CI does not run, runs the whole `npm test`
  locally instead and says so in the PR body.
- `npm run lint` and `npm run lint:dead` clean: every rule is an error.
- `node docs/check-links.mjs` when the change touches Markdown.
- The title is a conventional commit subject, because a squash merge lands it
  as the release-note heading. `node scripts/changelog-gen.mjs --check-subject`
  is the same rule `pr-title.yml` enforces. A break (`type!` or a
  `BREAKING CHANGE:` trailer) moves the minor, because the project stays on
  0.x: do not propose or cut 1.0.0, and do not
  add a `Release-As:` trailer. The stability rule at the head of
  [LANGUAGE.md](./docs/LANGUAGE.md) says what counts as a break in the
  language.

*Clear of conflicts* means the branch merges into `main` as it stands. Resolve
a conflict **before** pushing, rather than leaving it for a reviewer to
discover. With no conflict, `main` goes in only just before merging, and only in
two cases: the pull request changes `src/`, `std/`, `tests/cases/` or a golden,
and a `src/` or `std/` change has landed on `main` since its CI run was created;
or it changes `std/` or what a test section compiles, and a
`tests/section-reads.json` change has. Any other pull request merges on green as
it stands
([`CLAUDE.md`](./CLAUDE.md#definition-of-done)).

### Open it as a draft, then make it ready

A run of what a pull request needs costs machine hours, and a review usually
moves the head a few times. So CI runs only the cheap jobs on a draft: `scope`,
`lint` and `quick` ([why](./docs/wp10-ci.md#a-draft-runs-the-cheap-jobs)).

1. **Open the pull request as a draft** (`-F draft=true` with
   `gh api repos/amritk/nish/pulls`), finished as above.
2. **Get `lint` and `quick` green, and have the review converge**, while it is a
   draft. `ci-gate` is red on every draft without `ci:full`. That is not a
   failure to fix: its annotation says "This is a draft", and names the jobs
   that did fail, if any.
3. **Make it ready.** From a cloud session,
   `gh api -X POST repos/amritk/nish/pulls/<n>/ccr/ready_for_review`; elsewhere
   `gh pr ready <n>`, or "Ready for review" on its page. Plain REST has no call
   for it. That starts the full run on the head it has.
4. **Merge on that run's green `ci-gate`**, under the conditions below. Every
   push to a ready pull request runs all it needs again, so when review reopens
   and several pushes will follow, make it a draft again
   (`.../ccr/convert_to_draft`, `gh pr ready --undo <n>`).

**When making it ready is refused**, ask a person to press "Ready for review":
GitHub merges no draft, and that press starts the full run. To have the full
answer before then, add the `ci:full` label. Adding it starts no `ci.yml` run by
itself: the next push runs everything on the draft, and so does **Re-run all
jobs**, which a person can press and a cloud session may not (HTTP 403). The
gate of such a run is green when all of it is.

### Merging it yourself

**When those things are true and CI is green, an agent merges its own pull
request — with squash — rather than waiting to be told to.** Waiting is not
caution when nobody is coming; it is just a finished change sitting unmerged.
All five conditions, every one of them checked against the pull request as it
is now:

1. **Every required check is green on the *current head*, and the pull request
   is not a draft.** A run from three pushes ago proves nothing about this
   commit.
2. **No conflict with `main`** (`mergeable_state` is clean).
3. **The related checks were actually run** on this change, undegraded:
   `ci-gate` green on the current head and each `test` row's summary read per
   above (or the local full run in the two exception cases, stated in the PR
   body).
4. **No human is objecting**: no changes-requested review, no unresolved review
   thread. Answer or implement first, then merge.
5. **It is not the Release PR.** `chore(release): <version>` on `release/next`
   is opened by `release-pr.yml`, and merging it *is* the act of releasing — it
   tags, which dispatches `release.yml`, which publishes to npm. It is the
   review step for the release notes before anyone can read them
   ([wp12-release.md](./docs/wp12-release.md)), so it stays a human's decision
   no matter how green it is. An agent never merges it.

Squash, always: GitHub uses the pull request title as the subject of the single
commit that lands, and that subject is what the changelog generator reads.

> **The Release PR is never an agent's to merge on its own initiative.** Not
> because CI is green, not because it is the only thing left open, not because a
> release looks due. Merging it *publishes* — the tag it creates dispatches
> `release.yml`, which builds the artifacts and pushes the tarball to npm, and
> nothing downstream of that is undoable. An agent may prepare it, check it and
> say it is ready; a human clicks merge. The same goes for what starts one:
> an agent never approves the Release PR's waiting run, and never adds or
> removes its `release: locked` label unless a person asks for that in so many
> words. `release-pr.yml` writes the same
> warning into the pull request body it generates, so the rule is on the pull
> request itself and not only in this file.

### When it is not ready

**Do not stop, and do not ask — watch and work.** Subscribe to the pull request
and, on every event, drive it toward the state above rather than reporting that
it is not there yet:

- **A test over its time budget** → make it cheaper, or raise its number in the
  same pull request; that needs no approval (`.claude/testing.md`, "The time
  budget").
- **A red `ci-gate` on a draft whose `lint` and `quick` are green** → nothing to
  fix: finish the review, then make it ready.
- **Red CI** → root-cause it and push the fix. "Flake" is not a root cause; a
  failing test is a failing test. Never skip, disable or quarantine one to get
  green, and never push an empty commit to kick CI.
- **A conflict** → merge `main` in and resolve it, regenerating lockfiles and
  generated files with the repo's own tooling rather than by hand. **Expect it
  on the self-goldens:** `tests/self/goldens/checked/` holds one dump per
  module, so a `src/` commit on `main` conflicts with an open pull request that
  changes the same module, and `main` can move faster than one CI run. Merge `main` in (never rebase) and regenerate with
  `npm run sync-main`, which merges, regenerates every generated file the merge
  moved and stages them without committing, then read the staged diff, re-check
  with `node scripts/gen-diagnostic-codes.mjs --check` that no code of yours is
  now in the registry twice (it does not see one a plan has since reserved), run
  `npm run check` and `node tests/run.js self` plus your change's own prefix, and push; CI is the full gate. A pure merge of `main` carries nothing else.
- **A review** → implement the small, local asks and push; reply with a proposal
  for the large ones. Resolve the threads you addressed.

Then merge, the moment all five conditions hold. Webhooks do not cover
everything — CI success and merge-state transitions arrive late or not at all —
so re-check the open pull request on a schedule rather than trusting events
alone, and keep going until it is merged or closed. A local run gets no
scheduled check-ins.

The one thing that ends this without a merge is a blocker you cannot clear
alone: a failure that is not this change's and has no fix to port, or a design
question only the author can settle. Say so once, on the pull request, naming
what is blocking and what you need — and keep watching.

### Reviewing a pull request

- **Read the diff from a checkout, not the API.** The GitHub API truncates the
  diff and the file list of a large pull request; one review here saw 33 of
  126 files and reported tests "missing" that were in the PR (#295). Review
  `git diff origin/main...<head>` in a local checkout, and confirm any "file X
  is missing" claim with `git ls-tree <head>` before raising it.
- **A runtime race or leak needs a reproduction in Nish.** A defect shown only
  by a C harness calling the runtime directly is not confirmed until a program
  the checker accepts reaches it. The checker already refuses every runtime
  call that writes shared state inside a `scope()` task or a parallel region,
  so a thread-interleaving scenario is often unreachable from the language
  (#312 had two such findings, which were fixed and later found unreachable).
  Compile the program and show it failing before calling the finding
  confirmed.

## House rules

- **Every `test` row CI created must be green and undegraded**, and every new
  construct ships with a golden `.ll`, an `llvm-as` pass, a native round trip
  with expected stdout, at least one negative test, its `docs/LANGUAGE.md`
  rule, cookbook entry and user-guide page, and a conventional commit message.
  There is no changesets flow here: the commit subject and body are the
  changelog entry, and `scripts/changelog-gen.mjs` writes `CHANGELOG.md` from
  them when a release is cut, so the file is never edited by hand.
- **The [user guide](./docs/guide/index.md) moves with the language.** A
  change a user of Nish sees — a construct, a builtin or `nish:` module, a
  `std/` module, a CLI flag or exit code, an install step, a diagnostic a
  guide page shows — updates the guide page describing it in the same pull
  request: a new topic gets a page and a route in
  [`scalar.config.json`](./scalar.config.json), a removed or renamed feature
  leaves the guide. Internal changes (the IR, the
  structure of `src/`, CI) do not touch it. The page rules are in
  [`docs/README.md`](./docs/README.md#writing-a-guide-page), and
  `node tests/run.js guide` compiles every marked example.
- **A `std/` resource owns its native handle and closes with `using`**, with
  a table id only for a shared, collected or JS-owned object
  ([`architecture.md`](./.claude/architecture.md#a-std-resource)).
- **A construct is implemented once, in `src/`.** There is no second
  implementation to compare it with, so its golden `.ll`, its native
  round trip and `tests/nish-cmp.js` — the commit a pull request starts from
  against this tree, and on the Release PR the last release — are what prove
  the lowering. **The rolling freeze** still holds: `src/` may
  not use the construct in its own source until the seed compiles it, which is
  the next release, and CI's `test` job, which builds `src/` with the seed,
  fails the pull request that tries.
- **Never emit an LLVM attribute you cannot cite a checker proof for.** Write
  the reason in `src/analysis/attributes.ts` beside the code.
- **A struct layout change touches `src/codegen/runtime.ts` and `runtime.c` in the same
  commit** and extends a layout test. The C runtime is a set of translation units;
  [`tests/runtime-budgets.js`](./tests/runtime-budgets.js) lists each one that has
  a size budget. Keep each inside its own (`node tests/run.js budget`) and report
  the size of whichever you changed in the PR. When an addition does not fit,
  split the unit when the addition is a separate area; otherwise raise its
  ceiling with a measurement. A new unit is named in each place
  [`.claude/architecture.md`](./.claude/architecture.md) lists,
  `scripts/build.sh` first.
- **Third-party code keeps its licence.** A file ported, translated or
  adapted from elsewhere carries the upstream copyright and licence notice, its
  licence text is in the repository (and in the package if the file ships), it
  is listed in [`THIRD_PARTY_NOTICES.md`](./THIRD_PARTY_NOTICES.md), and the PR
  body names its origin. Only MIT-compatible licences; never GPL-family,
  Rosetta Code, Stack Overflow, Project Euler or unlicensed code.
  [`.claude/licensing.md`](./.claude/licensing.md) has the rule and
  `node tests/run.js third-party-licence` checks it.
- **Do not widen scope into another work package's files**; leave a
  `TODO(WP<n>)` instead.
- **Never** put Claude/session links, tracking IDs, model names or platform
  attributions in commits, code, or PR text. Commit messages: imperative
  subject, body explaining the lowering.
- **Declare a function as an arrow bound to a `const`**, in the compiler
  (`src/`, an Nish program) and in the JavaScript tooling alike: the language
  has arrow functions ([wp22](./docs/wp22-arrow-functions.md)), so a function
  is `const f = (a: i32): i32 => ...` and the `function` keyword is the legacy
  spelling, and the lint rule is an error. Class methods stay methods. A struct is a `class` or an `interface`: a `type` alias only renames
  a type that already exists.
- Match the surrounding code's style, comment density, and naming. Biome
  (`biome.json`) is the formatter and linter, and `npm run lint` checks both,
  so run `npm run format` before committing (an agent's edits are formatted by
  the `PostToolUse` hook). File and directory names are kebab-case, values
  camelCase, types PascalCase, and the code has no semicolons except where
  JavaScript's insertion rule needs one;
  [`.claude/linting.md`](./.claude/linting.md) has the rule set.
- Show the exact LLVM IR for every TypeScript snippet a PR adds to the tests.
