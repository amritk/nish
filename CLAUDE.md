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
| write a *program* in Nish | [`docs/AI.md`](docs/AI.md), then [`docs/guide/`](docs/guide/index.md) |
| add or change a plan file (`.claude/plans/*.plan.md`) | [`.claude/plan-review.md`](.claude/plan-review.md): run its review before the PR merges and put the findings in the PR body |
| pick up a work package ("pick up WP50", `/feature --next`) | its parent issue under the [Roadmap issue](https://github.com/amritk/nish/issues/1849), its plan `.claude/plans/<slug>.plan.md`, [`AGENTS.md`](AGENTS.md#picking-up-a-work-package) → "Picking up a work package", and the `pickup` skill; the PR `Fixes` the stage's issue |
| change a workflow skill or agent (`feature`, `plan-issues`, `pickup`, `decide`, the reviewers) | they are the `ai` plugin (`ai@amritk`, enabled in `.claude/settings.json`), from [`amritk/ai`](https://github.com/amritk/ai): change them there, not here |

**An untyped emit-ts walk knows nothing.** In `src/emit-ts/*.ts`, read
types only through `walk.typeAt`, and treat a null binding table
(`nodeCallees`, `nodeLocals`, ...) under `walk.untyped` as unknown:
call `walk.missType()`, never take the "not bound" branch.

## Definition of done

Locally, before pushing: `npm run check`, `npm run lint`, and
`node tests/run.js <filter>` for every section or program the change touches;
a change to `src/` adds `node tests/run.js performance` and
`WASI_SYSROOT=/usr node tests/run.js wasi`, because CI's performance ratchet
fails on any new index `src/analysis/bounds.ts` cannot prove (#3056, #3076). **The full-suite gate is CI**: every
`test (…, shard N/9)` row green on the current head, each shard's summary read
for its skip count like a local run (`AGENTS.md` → "Trusting a test run"). Run
the whole `npm test` locally only when the change is to the suite itself
(`tests/run.js`'s structure, `tests/pool.js`) or CI cannot answer (a fork PR),
and say so in the PR body.

**`npm run lint` is not CI's lint job.** Before pushing, also run
`npm run lint:dead` and `node docs/check-links.mjs` (the job's full list is in
`.github/workflows/ci.yml`). knip fails on an export your change leaves unused,
and the link check fails when a renamed heading breaks an anchor in a file you
never opened; `npm run lint` passes both.

A change to `std/` or `src/` that moves any nish-cmp corpus program's IR adds
narrow `DECLARED` entries to `tests/nish-cmp.js` (program + file, the PR's
release-note words) in the same PR; run nish-cmp before pushing.

**A PR that moves IR lists what it regenerated.** Its body names each pin
command it ran with its exit status: `node tests/nish-cmp.js --no-sidecars`
on the programs it moves, `NISH=build/nish bash docs/cookbook/regen.sh
--check` (a new `docs/cookbook/*.ts` snippet needs its `cookbook:begin`
marker, which `--check` does not enforce), and an `--emit-panics` run on each
new runtime check the emitter writes outside the panic-site path.

A change that makes a refused program compile (or a compiling one refuse)
adds `file: "exit"` `DECLARED` entries to `tests/nish-cmp.js` for each corpus
program it flips, and greps `docs/wp*.md`, `docs/MASTER_PLAN.md` and
`tests/**` comments for the old rule's wording and its test names, not only
`docs/LANGUAGE.md` and the guide.

**`std/` line moves and panic proofs are pinned.** An edit that adds or
removes lines in a `std/*.ts` file moves every `std/<file>.ts:LINE:COL` in
`tests/link/*/expected.caps.json`, `tests/wordings/*.err` and
`docs/reference/diagnostics/`, the layout and panic-message pins in
`tests/run.js` (`std/compress/deflate.ts:909:14: layout: ...`), and every
`"module":"std/<file>.ts"` site's `"line"` and `"column"` in
`tests/link/*/expected.panics`: grep `std/<file>.ts:[0-9]` and
`"module":"std/<file>.ts"` across `tests/` and `docs/`, and regenerate them
from the compiler's output in the same PR (`expected.panics` with
`node tests/run.js <name> --update-link-goldens`). A `nish:simd` access whose
lanes `bounds.ts` proves in range is recorded as a proven index site and an
unguarded one as unproven (`src/analysis/attributes.ts`), so `std/` code a
`--deny-panics` caller can reach uses only guarded ones.

**Removing a panic site raises no instruction count.** A change that removes
or proves a `std/` panic site may not raise any count in
`bench/instructions.json`. Where the proof needs a slower form, teach the
prover instead, as #2303 did for `new Array` lengths and slice ranges; only
where that cannot be done, record the raise in the file's `raises` with a
measured reason (`node bench/run.mjs --instructions --update --raise <row>
--why "..."`; `bench/README.md` → "Raising a baseline"). CI's `lint` job runs
`scripts/instruction-raises.mjs` against the merge-base's file and fails on a
raise `raises` does not record.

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

A new diagnostic code lands with a `tests/link` negative that provokes it
(an `expected.err`): inline `tests/run.js` checks do not count toward "every
registry code is provoked". A changed diagnostic message is grepped across
the whole repo (`expected.err`, `expected.json`, the pinned negative cases)
before pushing.

**A new error path lands with the check that provokes it.** A `std/` change
that adds an error code or a new failing return lands with a `tests/link`
case or `tests/run.js` check that reaches it and fails when its guard is
removed; one no test can reach is named as untested in the PR body and in
its area's `docs/security/` record.

**A test cited for a change fails without it.** A new accept, refuse or keep
branch in `src/` (a kept form, a guard, an exemption), and a `std/` change
that a `tests/link` case or `tests/run.js` check is cited for, land with a
case that fails when that branch or change is reverted: run it once with the
change reverted before citing it.

**A gfx check kills a mutant.** A behaviour a `tests/gfx/checks/*.js` check
is written for (an ease, a hysteresis, a pinned scale, a reached guard in
`runtime/page-gfx.mjs`) lands with a mutant entry in that check file that
removes it and expects the check to fail; a guard no mutant fails is recorded
as untested in `docs/security/gfx.md`, never cited as covered.

**A record states only what its code or its recorded run does.** In
`docs/security/*.md` and `docs/BENCHMARKS.md`, check each "only", "cannot"
and "never" against the code's real match (a seccomp row matches syscall
numbers, not descriptors), and each route, figure and command against what
was run. Every `docs/BENCHMARKS.md` table names the commit whose bench code
produced it, a commit `main` can reach (its own, or the PR's squash commit),
never a PR branch commit that a squash merge drops, and claims only the
fields that version prints. A per-second
maximum is quoted as a maximum, never as a typical cost. Each "up to",
"every" or "lower than" is checked against the table it summarises. A PR that
adds to those files or to a WP design note greps every `check(...)` string it
cites in `tests/run.js`, recomputes every figure from its source (the budget
constant, the script's printed output, the recorded run), and states in its
body how many it checked.

A `bench/*/README.md` that records a measurement follows the same rules as
`docs/BENCHMARKS.md`: each table names a commit `main` can reach, each "inside
the band" is checked against the band the run printed, and a mean over unlike
events (a checkpoint and a plain commit) is not quoted as a typical cost.

**A bound a record lists names the check that fails without it.** A new
row in `docs/security/*.md` that states a limit (a cap, a freed buffer, a
growth bound) cites the `tests/run.js` check or `tests/link` case that fails
when the limit is removed; a bound read only from the code goes under the
record's open findings as untested, not in its bounds table.

**Every property a security row states has its own failing check.** A
`Holds`, `Fixed` or `Decided` row in `docs/security/*.md` cites, for each
"never", "only", "none" or "as before" it states, the `tests/run.js` check
or `tests/link` case that fails when that property's guard is removed. A
claim that no other route reaches a resource lists the exported functions it
checked, and how many.

The citation rules above bind rows of `docs/security/*.md`. A limit a
`docs/guide/` page states needs no failing check of its own, and a row that
names a `tests/link` case and the `expected.out` line holding the value
already names its check.

**A record's counts and citations move together.** A PR that changes a
count, a `file:line` or a claim in a `docs/security/*.md` record greps the
same record, its `docs/security/README.md` row and the `tests/run.js`
comments that cite it for the old figure, and rereads the sentences on
either side of each edit for one the edit now contradicts.

**An "allocates nothing" claim names its cases and its pin.** A doc, comment
or record that says code allocates nothing states the types or paths it holds
for, names any that still allocate (a packed `Result`, a computed message), and
cites the `.ll` or `tests/run.js` check that fails when an allocation comes
back.

**A bench side is the code it names.** A side called an existing copy calls
the shipped function itself, with its callers' argument types and input
shapes, and the native kernel where one replaces it; a loop the bench wrote
says so. A claimed gain names its callers, found with `git grep` through
every wrapper, and a stage's gate names a bench that reaches the changed
function.

**A claimed gain can be rerun from `main`.** A bench a PR cites for a before/after figure takes `--base <compiler>` (as `bench/json-fields/run.mjs` does). The PR body names the CPU model and both sides by commits `main` can reach. A claim made for each change separately needs a switch for each change, because a squash merge drops the commits that separated them.

**A perf PR's body carries its own numbers.** For each claim, kept or
rejected, the body gives the interleaved table itself: the rounds (5 or
more), each side's median and spread, the A-vs-A band and the CPU target. A
one-round run is never the evidence, and a pointer to `docs/BENCHMARKS.md`
does not replace the table. The body also says "No API change" or links the
migration note.

**A gate is judged by the command it names.** When a plan or WP note gates a stage on a named script (`bench/techempower/run.sh`), the stage is met or missed by that script's unchanged output on `main`. A new harness, more rounds or a recounted metric may explain a miss, or propose a new gate for sign-off. It never turns the named gate into a pass.

**A measurement table states its own evidence.** A table a PR adds to
`docs/BENCHMARKS.md`, a `bench/*/README.md` or a WP note gives, in or under
the table, its rounds (5 or more, interleaved), each side's median and
spread, the A-vs-A band and the CPU model string, and the bench's default
`--rounds` is 5 or more: one cachegrind run is one round, not a table.

**A slower row past its band names its measured cause.** A perf PR whose
interleaved table leaves any workload slower than its A-vs-A band gives that
row's cachegrind per-call figure on both sides (or a layout check that moves
it back), never only "layout" or "noise", and names the `taskset` CPU it ran on.

**A settled follow-up links its answer.** A PR that settles a
`docs/BENCHMARKS.md` follow-up bullet edits that bullet to link the new
section.

**A `std/` resource owns its native handle and closes with `using`.** With
one owner it holds the object directly, a pointer natively and a `HostHandle`
on `wasm32`, as a [handle class](docs/LANGUAGE.md#a-handle-class-a-class-that-owns-a-cptr):
one field load and the direct call, and no use after close, proved with no
runtime check. It holds a table id only for an object that is shared, kept in a
collection or owned by the JS side, as `std/sqlite.ts` does (a use after
close answers `MISUSE`). A bare `close()` is not the standard for a new
module (`.claude/architecture.md` → "A `std/` resource").

**Only a rise fails the instructions check.** `node bench/run.mjs
--instructions --check` fails a row that rises past `bench/instructions.json`'s
tolerance; a fall only prints a note, and `--instructions --update` locks the
gain in. `--update` refuses a rise unless `--raise <row> --why <text>` names
it, which records a `raises` entry; `scripts/instruction-raises.mjs` fails a
raise with no entry.

In a cloud session, `node bench/run.mjs --instructions --check` is read
against the same check run at the base commit in the same container, never
against `bench/instructions.json` alone: the container's counts drift from the
committed baseline with no source change.

A `std/` change that makes a counted bench program reach a module listed in
`bench/instructions-exempt.txt` takes that line out and lowers `EXEMPT_LINES`
in `tests/run.js` in the same PR: the `instruction-coverage` check fails on an
exemption a counted program reaches.

A public declaration of `std/` or `runtime/nish.d.ts` lands with a doc
comment, a `@param` per parameter and a `@returns` for a non-`void` return:
`node scripts/gen-reference.mjs --check` fails on any gap
`scripts/undocumented.txt` does not list, and that list only shrinks.

A new construct ships with a golden `.ll`, an `llvm-as` pass, a native round
trip with expected stdout, at least one negative test, its
`docs/LANGUAGE.md` rule, cookbook entry and user-guide page — the checklist is
`docs/ARCHITECTURE.md` → "How to add a construct". Show the exact LLVM IR for
every TypeScript snippet a PR adds to the tests. Copied code keeps its upstream
notice and is listed in `THIRD_PARTY_NOTICES.md`.

**A `std/` module that implements an RFC lands spec-first**, its vector spec
before its code ([`contracts/README.md`](contracts/README.md)), and a change to
a module with a spec reruns vector's `check` and `mutate` on its contract.
`node scripts/rfc-specs.mjs` (in `npm run lint`) fails on an RFC a `std/` file
cites that no spec of that module covers (its contract, `specs/<n>.md`, and a
`test/spec/<n>.ts` pinning the contract's hash) and no line of
`scripts/rfc-unspecified.txt` lists. That list's lines
from before the rule are pinned by `PRE_RULE_SHA256` and only go, with
`--update-baseline`; a `cites:` line there, with its reason, is for an RFC the
file cites and does not implement.

A spec PR runs `vector spec mutate --base <a ref without the module's lines>`
on every contract it adds or changes and puts each allowed survivor in
`contracts/<n>.survivors.json` (never the generated contract), with a reason
that holds for every RFC-valid input; a survivor a valid input kills gets a
row instead.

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

**Read a check's exit status, never its piped tail.** `npm run lint | tail`
reports success when lint fails. Run it bare, or check `$?` / `PIPESTATUS`.

**There is one compiler, in `src/`, built by the seed** (the last release, in
`build/seed/`). `src/` may not *use* a new construct or builtin until the next
release ships it — the rolling freeze, checked by CI's `bootstrap` job. Run
`bash scripts/fetch-seed.sh --force` if the seed may be stale. A change to
`src/` also runs `node tests/run.js wasi` and `node tests/run.js performance`
before it is pushed (read the `wasi` skip line; it needs
`WASI_SYSROOT=/usr`): a new index in `src/` the prover cannot discharge is an
NL9007 warning, and that run's ratchet fails on it. A change to `runtime/*.c`
runs `node tests/run.js c-symbols`, which fails on a new libc call until
`src/capabilities/c-symbols.ts` reserves it (`.claude/selfhost.md` →
["Changing the runtime"](.claude/selfhost.md#changing-the-runtime)). One
that grows a unit's `.text` moves its ceiling in `tests/runtime-budgets.js`
(`node tests/run.js budget`) and its row in `docs/wp7-runtime.md` in the same
PR, with the measurement, so a plan stage that edits a runtime file owns both.
A change to `runtime/sqlite/nish-sqlite.c` also runs the `tests/run.js` check
"sqlite/nish-sqlite.c less sqlite3.c: .text* at -Oz fits the … byte budget"
before it is pushed: shrink the addition, or raise `RUNTIME_SQLITE_TEXT_BUDGET`
with its `docs/wp7-runtime.md` row.

**CI's runners are not this container.** A spawn or sandbox check in
`tests/run.js` runs on ubuntu with uutils coreutils and with descriptors the
runner hands node: it proves behaviour by the exit status of a helper it
builds, never by a tool's message text or the test process's own descriptor
count ([`.claude/testing.md`](.claude/testing.md#checks-that-spawn-a-process)).

**A check that starts a server, a browser or a child process bounds every wait.**
In `tests/run.js` and the harnesses it spawns, every `spawnSync` has a `timeout`
and every awaited connect, message or close has a deadline that fails the check
by name: a hang is a red check, never a stuck shard
([`.claude/testing.md`](.claude/testing.md#checks-that-spawn-a-process)).

**Generated goldens are regenerated, never edited or merged by hand.**
`tests/self/goldens/checked/` (one file per module) moves with any change to
`src/`, `std/`, a positive `tests/cases/*.ts`, a `bench/*.ts` or a
`bench/<dir>/main.ts` program (it pins those too; `tests/self/corpus.js` walks
one level, so a deeper program such as
`bench/web-frameworks/nish/http-server/` has no golden): rewrite it with
`node tests/self/goldens.js --update` (`--seed build/seed/bin/nish` without
`build/nish`) and read the diff. To take in `main`, run `npm run sync-main`: it
merges, regenerates the goldens and stages them without committing. Sync after
any `src/` or `std/` change lands on `main`, even with no textual conflict.
A sync can stale a fact the branch pins without a conflict: after it, run
`node scripts/gen-diagnostic-codes.mjs --check` (a code the branch adds may now
be taken). A
new positive `tests/cases/*` is registered with
`node tests/differential/goldens.js --update` in the same commit. Details:
`.claude/selfhost.md` → "The goldens". `docs/reference/` (and its routes in
`scalar.config.json`) moves with any change to `std/`, `runtime/nish.d.ts` or
`docs/LANGUAGE.md`: rewrite it with `node scripts/gen-reference.mjs`; CI's
`--check` fails on a stale, extra or hand-edited page
([`docs/README.md`](docs/README.md#the-library-reference)). A change to
`nish --help` text, `scripts/build.sh`, `runtime/runtime-wasm.c`,
`runtime/page*.mjs` or any `std/` module `examples/break-web/game.ts` reaches
through its imports (a doc comment counts: the manifest hashes the file), or a
merge of `main` that touches one, regenerates `examples/break-web/help.ts` and
`docs/site/break/` with `node examples/break-web/build.mjs` in the same PR:
run `node examples/break-web/build.mjs --check` before pushing any `std/` or
`runtime/` change. A conflict in those files is regenerated, never resolved by
hand.
`docs/IR_COOKBOOK.md` is generated too, by `docs/cookbook/regen.sh`, and
moves with any codegen change its entries show: run
`NISH=build/nish bash docs/cookbook/regen.sh --check` before pushing a `src/`
change. CI's `examples` job runs it after the smoke build, so a red `examples`
job with every example passing is usually this.

**The gfx demos gallery hashes its inputs.** A change to `runtime/nish.h`,
`runtime/runtime-wasm.c`, `runtime/runtime-parallel.c`,
`runtime/runtime-cross.c`, `runtime/page-gfx.mjs`, `runtime/page.mjs`,
`scripts/build.sh` or a demo's sources stales `demos/manifest.json`:
rebuild it with `node examples/gfx/demos/build.mjs` in the same PR (`--check`
exits 0), or the `gfx-demos` section of a `test` shard goes red
(`node tests/run.js gfx-demos`).

**nish-cmp hides a wasm32 program behind its sidecars.** A default run reports
a wasm32 program whose sidecar build both compilers refuse as "refused by
both", not as a difference. Before concluding that a wasm32 change needs no
`DECLARED` entry, run it again with `--no-sidecars`.

**The emit-ts known list is Node-version-specific.** Regenerate
`tests/differential/emit-ts-known.txt` only under the Node that
`.github/workflows/ci.yml` pins; another minor flipped a verdict
(`str_surrogate_pair`) and turned CI red.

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
whose counts change updates its row in `docs/security/README.md`.

**A fuzz declaration declares its rule, not its neighbourhood.** A
`DECLARED_CHECKS` predicate in `tests/differential/fuzz.js` accepts only the
drops its prover rule justifies. For each way it follows a value (a slot, a
loop-carried value, an overwrite, a call, an arithmetic chain), its self-checks
build a near miss the rule cannot justify and expect `false`, so a predicate
widened later fails its own self-check.

**A sweep of "every site" lands with a check that fails on a missed one.**
A change that must reach every compile of a program, every call of a helper
or every guide sentence about a behaviour proves it with a check that fails
on a missed site, not with a grep: multi-line calls, other variable names,
the Nish-written harnesses in `tests/nish/`, Dockerfiles and guide prose all
count.

## Spending tokens

Every call re-reads the whole context, so cost is context size × calls.

- **One deliverable per session.** Asked for a new, separate one after
  shipping, offer a short handoff for a fresh session instead.
- **CI runs the full suite, not the session.** Unsharded, `npm test` takes 40
  to 70 minutes in a 4-core cloud session; CI's `test` job runs all of it in
  nine cost-dealt shards on every push (about 10 minutes wall). Run the
  targeted sections in the [definition of done](#definition-of-done) and let
  the shards answer for the rest.
- **Wait for a long run without polling.** Commit first, start it once in the
  background with output to a file, and end the turn. No `sleep` loops, no
  scheduled check-ins, never two runs at once (they share `build/`).
- **Merge `main` only on a conflict or just before merging.**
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
- **A PR goes up finished and you squash-merge it yourself** once CI is green
  on the current head, nothing conflicts, and no human requests changes or
  holds an open thread. Until then, watch it and fix what is red. A PR that
  conflicts with `main` gets no CI at all — check mergeability first.
- **Picking up a work package, a stage or an issue (`/feature`, "pick up
  WP50") is the explicit request to open its PR.** Open it as soon as the
  stage is finished and its local checks pass; do not stop to ask first.
- **Never merge the Release PR** (`chore(release): <version>` on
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
- **A squash subject keeps the PR's release-note words.** `tests/nish-cmp.js`
  `DECLARED` entries match their `changelog` text against `CHANGELOG.md` and
  the pending notes, so the subject must contain every `changelog:` string
  the PR adds, verbatim: read them from the diff before writing it.
