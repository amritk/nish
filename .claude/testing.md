# Writing Tests

You write tests that are clear, maintainable, and thorough. You optimize for
readability and reliability. Tests should be easy to understand and cover both
typical use cases and edge cases.

## Setup

There is no unit-test framework here — no Vitest, no `bun test`, no Jest. The
suite is `tests/run.js`, a plain Node script that `npm test` runs. It first
builds the compiler under test from `src/` with the seed and links it at
`build/nish-test`, then prints one `PASS` / `FAIL` line per check. The link is
a minute of one core, so a binary linked once is kept in
`build/cache/compiler-under-test/` under a hash of everything the link reads
(the seed and its package, the source files the seed's front end names as the
compiler's modules, the toolchain: `tests/self/compiler-cache.js`), and a later
run with the same inputs copies it after a three-second front-end run instead
of a minute's link; its first check says which it did. Almost every
test is **data, not code**: a source file next to the output it must produce.

- **Golden cases live in `tests/cases/`**, one `<name>.ts` per case, discovered
  automatically. The sidecar files decide what the case asserts:
  - `<name>.ll` — the expected IR with the module header stripped. A missing
    golden is written by `npm run test:update`; a wrong one is a failure.
  - `<name>.err` — one expected message fragment per line; the compile must
    fail with exit 1 and every fragment must appear. No `.ll` is needed.
  - `<name>.out` — expected stdout once the case is linked with `<name>.c`
    (or `tests/driver.c`, which prints `test()`) and every runtime `.c` file
    (`RUNTIME_C` in `tests/run.js`) and run. A source with
    `export const main` (or the legacy `export function main`) is linked without
    the driver.
  - `<name>.args` — extra CLI flags, whitespace separated.
  - `<name>.env` — the environment the run is given, one `NAME=value` per line,
    layered over the inherited one (blank lines and `#` comments ignored;
    `NAME=` sets an empty value, which is *set*, and a bare `NAME` unsets the
    variable). A case that calls `getenv`
    has no other way to pin its answer, because the language has no `setenv`.
    `tests/differential/lib.js` reads the same file, so the native binary and
    the Node rewrite are handed the same environment.
  - `<name>.argv` — the arguments the native run is given, whitespace
    separated.
  - `<name>.rerun.env` — a second native run under this environment, which must
    print the same `.out`.
  - `<name>.stdout` — for dump flags (`--emit-ast`, `--emit-checked`): the
    compiler's stdout is the golden and no IR is written.
  - `<name>.caps.json`, `<name>.panics`, `<name>.arena` — the goldens of
    `--emit-capabilities`, `--emit-panics` and `--emit-arena`, and
    `<name>.memory` the `--explain-memory` lines from stderr. Each is a second
    compile that must write the same IR. An `acc_*` case's `.panics` is instead
    its panicking runs, one argv per line, for the overflow differential.
  - `<name>.portability` — the WP33 portability warnings: the case is compiled
    a second time with `--warn-portability --json`, and the objects whose
    `severity` is `"portability"` must equal the file line for line (paths
    relative to the repository). An empty file is the quiet case's golden:
    nothing may be reported. The flag is not written into `.args`, because
    the tools that compile `tests/cases/` with the last release would refuse
    it; `tests/diagnostic-coverage.js` adds it to every `port_*` case and
    `nl8xxx_*` wording itself. That the second compile writes the same IR
    bytes as the first is checked right there, beside the golden, for every
    `port_*` case. The class's own checks (off by default, nothing for a
    program with an error, independence from `--no-warn-performance`, the
    human line and the cap) are the WP33 block of `tests/run.js`.

- **Naming is by family prefix**, matching the module that owns the construct:
  `cf_*` control flow, `cls_*` classes, `str_*` strings, `arr_*` arrays,
  `mem_*` memory, `math_*` / `div_*` / `i64_*` / `f64_*` numerics, `io_*` and
  `process_*` builtins, `entry_*` / `export_*` modules and the `main` wrapper,
  `opt_*` optimisation flags, `dbg_*` debug info, `dump_*` the dump flags,
  `perf_*` the performance warnings, `port_*` the portability warnings, and
  `reject_*` for a validator or checker rejection (over half the suite). Pick
  the prefix the neighbours use.
- **Whole programs go under `tests/link/<name>/`** when the point is the
  `--link` path, linkage, or `--strict-exports`: expected exit code, stdout,
  and `expected.ir` fragments.
- **The pipeline checks are code**, in `tests/run.js` itself and
  `tests/runtime-test.c`, `tests/layout/`, `tests/ir/`: runtime unit tests,
  the inline allocator against the C arena layout, size and wasm profiles,
  interop, exit codes, packaging. Add one there only when a golden cannot
  express the property (a byte budget, a vectorisation check, an ABI
  agreement).
- **Differential tests** (`tests/differential/`) compile every whole program
  natively and run the JavaScript rewrite of it under Node, then compare stdout,
  exit status and signal byte for byte. The rewrite was typed by stage0's
  checker, so it is **frozen** — `tests/differential/goldens/rewrites.txt` — and
  nothing can regenerate it: a program whose source has changed since its
  rewrite was frozen fails as `STALE` rather than being compared against the old
  one, `known-failures.txt` cannot excuse that, and a corpus program with no
  frozen rewrite is named in a register rather than silently skipped. `npm run
  test:diff` runs the full set. `node tests/differential/fuzz.js --stage1
  --count 200` compares the last release's IR with this tree's over a random
  batch, printing the seed so a failure reproduces with `--seed <s> --count 1`.
  A discrepancy that is a deliberate semantic difference (documented in
  `docs/wp13-differential.md`) goes in `known-failures.txt`; anything else is a
  bug.
- **An intended change to emitted IR is declared wherever HEAD is compared with
  another compiler**, and there are two such places: a file of the change's
  own under [`tests/nish-cmp/`](../tests/nish-cmp/README.md) for the corpus
  (`tests/nish-cmp.js` reads it beside its older `DECLARED` list), and
  `DECLARED` in `tests/differential/fuzz.js` for generated programs, which
  names the function and its attribute group's text on each side. Each entry
  carries a `why` and the `changelog` words the release notes carry for the
  change, which both lists check against `CHANGELOG.md` and the pending notes;
  a declared difference is reported, an undeclared one fails, and nish-cmp's
  full run names each entry that matches nothing, which the reseed after the
  release retires: delete the change's file. A nish-cmp entry names a program,
  a file or an `undo`: one naming none excuses every difference, and the tool
  refuses it before compiling. The PR that moves the IR declares it
  ([`selfhost.md`](./selfhost.md#the-goldens)). Declare only what the
  comparison reaches: CI's `nish-cmp` job runs both against the pull request's
  base commit, where only the entries that commit lacks are in force, and against
  the released seed on the Release PR. An entry a pull request adds that matches
  no difference from the base is a late declaration if it matches one from the
  last release, and an error if it matches neither. An added `undo` has no late
  form: one that only the release matches is an error. An entry for output that
  moves on one architecture only names it in `arch`
  ([`docs/wp10-ci.md`](../docs/wp10-ci.md#what-a-pull-request-is-compared-with)).
- **Minimize mocking.** There is nothing to mock: the compiler is a pure
  function from source to IR, and the runtime is exercised by running real
  binaries. Prefer a smaller golden to a stub.
- **The golden cases run one process per case, many cases at a time.**
  `build/nish-test` is a native binary with no start-up worth batching, so
  section A spawns it per case through `tests/pool.js`, as many at once as cores
  and memory allow (`defaultJobs`; `--jobs N` sets the width of the link
  programs, not of section A). Each job carries its case the whole way:
  compile, golden, `llvm-as`, link and run. What a case finds is kept and
  printed in corpus order, so the output is the same at any width. The native
  programs are the exception and run one at a time, because they share the
  files they write (`io_nish_import` and `io_nish_import_global` write the same
  one). The input path is handed over exactly as written: `source_filename`
  records it and `-g` puts it in a `DIFile`, so resolving or relativising it
  would move every golden (`docs/wp19-stage0-retirement.md` §A3). The binary
  has to live under the repository (`build/`), because `src/compile.ts` finds
  `scripts/build.sh` and `std/` by climbing from its own path.
- **The C a case links against is built once per run, not once per case.**
  The runtime's `.c` files and `tests/driver.c` become object
  files on their first use and every `.out` case links against those: measured,
  470 ms a link became 91 ms, with 362 ms paid once. `runtimeObjects(defines)`
  owns them and `linkNative` is the one place a case is linked.
  - **`defines` is the cache key and the whole of what can vary.** Today that is
    `-DNISH_THREADS=1` alone, which puts `nish_arena` in thread-local storage. A
    case that needs a differently built runtime therefore cannot be handed this
    one — and that is checked, not trusted: `runtime objects: a --threads module
    refuses to link against the default runtime` fails if the key ever stops
    mattering. A wrong-but-fast link is worse than a slow one.
  - **The objects are what clang would have produced inline, byte for byte.**
    The other `runtime objects:` check relinks a case from the sources with the
    exact command line this suite used before and compares the binaries.
  - **Three links still name the sources on purpose**: the two runtime unit
    tests, whose subject *is* that the translation units compile warning-free
    together, and the layout link, whose `-Wall -Wextra -Werror` covers the
    runtime as well as `structs.c`. Caching those would remove a check, not an
    overhead.
  - Nothing survives a run: the objects are rebuilt on first use in each
    process, so an edited `runtime.c` can never be linked against a stale one.
- **Toolchain-dependent checks skip, never fail, without LLVM.** `run.js` probes
  for `llvm-as` / `clang` and skips assembly, linking and native runs when they
  are missing. Do not write a check that assumes a tool is present; gate it the
  way the existing ones are — and report the skip through `skip(reason)`, not
  `console.log`, so it is counted. The run ends `N passed, M failed, K skipped`
  and prints a `DEGRADED:` banner when the toolchain is what was missing;
  that count is how a reader knows what a green run was worth.
- **A skip in CI is on a list.** `CI_SKIPS` in `tests/suite/ci-skips.js` names
  each skip a CI job may print, with the job and the reason it cannot run the
  check, and a run of `tests/run.js` in CI fails for any other. A new check that
  skips there either gets what it needs from the job (a package is a workflow
  change, which the owner approves) or gets an entry in the same pull request.
  A reason that holds a version or a path is a pattern, kept as narrow as the
  wording lets it be. Never list a missing tool that the job installs: that skip
  is the failure the list is for. When a check runs again or goes, take its
  entry out; nothing finds a stale one for you. `llvm-next.yml` calls its job
  `test` too, so it is held to the same entries. A local run is held to none.
- **A delegated check is neither a pass nor a skip.** `delegate(name, job)`
  records a check that another job of the same CI run proves with the same
  inputs on the same platform; the summary then ends `…, K delegated.` and
  names the job, and the run is only as green as that job is. CI's `test`
  job passes two, each only while the job it names runs: `--delegate-fixed-point` leaves the bootstrap's fixed
  point to the `bootstrap (x86_64-linux)` row, which asserts the same two
  equalities with the same seed, and `--delegate-sanitizers` leaves the
  `runtime_sanitize` rows and the fuzz replays to `fuzz-smoke`. A third,
  `--delegate-bench-timing`, is honoured on a `pull_request` event only: it
  keeps crypto-bench's builds and checksum asserts and leaves its timed
  portability proofs to the Release PR's dispatched run of the same job, a
  later run rather than the same one, which a check holds to
  `release-lock.yml` dispatching `ci.yml`. The flags are honoured only inside GitHub
  Actions, so a local `npm test` still runs it, and a check reads `ci.yml` so
  each delegation cannot outlive the job it names. Do not delegate anything
  that is not already proved elsewhere in the same workflow run; the one
  named exception is `--delegate-bench-timing`, whose timed proofs only
  measure and assert no output, and whose lane is the Release PR's run.
- **A delegated-to job is a scoped lane, so its read set is part of the
  claim.** `bootstrap` and `fuzz-smoke` skip their steps on a pull request
  that changes nothing `scripts/ci-scope.mjs` says they read
  ([docs/wp10-ci.md](../docs/wp10-ci.md#scoped-lanes)), and a shard delegates
  to a job only while that job runs. A check that opens a
  new file or tree, and is delegated, needs that path in its lane's `reads`;
  `node tests/run.js ci.yml` fails when the `bootstrap` or `fuzz` lane would
  skip a change to a file its check reads. A new top-level tree a lane reads
  needs no edit: a path on no allowlist runs every lane. Run
  `node tests/run.js ci-scope` after changing `scripts/ci-scope.mjs`.

## What every construct ships with

From `docs/MASTER_PLAN.md` §7 and the checklist in `docs/ARCHITECTURE.md`; a
PR adding a construct is not finished without all of them:

1. A golden `.ll` that passes `llvm-as` (the runner assembles every compiled
   case).
2. A native round trip: a `.out` file, driven by `tests/driver.c` or an
   `export const main`.
3. At least one negative test: a `reject_*.ts` + `.err` naming the exact
   message.
4. `.args` for any flag the case depends on.
5. Its `docs/LANGUAGE.md` rule, citing the case by name, a cookbook entry
   (`docs/cookbook/regen.sh`), and the user-guide page that teaches it
   (`docs/README.md` → "Writing a guide page"). The guide rule is not
   limited to constructs: any other change a user of Nish sees — a builtin
   or `nish:` module, a `std/` module, a CLI flag or exit code, an install
   step, a diagnostic a guide page shows — updates its guide page in the
   same PR too, as [`CLAUDE.md`](../CLAUDE.md) states.
6. One implementation, in `src/`. There is no second compiler to compare it
   with, so the golden and the native round trip are the proof, and
   `tests/nish-cmp.js` — in CI the pull request's base commit, and on the
   Release PR the last release, against this tree — reports every
   corpus program whose output the change moves, and fails unless a
   file under `tests/nish-cmp/` names the difference (its `README.md` says what
   an entry carries). `src/` may not use the construct in its own source until the
   next release (the rolling freeze, `.claude/selfhost.md`).
7. A case that *reaches* each new wording, not only a code for it.
   `tests/diagnostic-coverage.js` compiles the negatives, the `perf_*`
   positives and `tests/wordings/`, reads the code out of every `--json`
   object, and requires each registry code to be provoked or named in
   `tests/wordings/unreachable.txt` with a reason. A wording no case reaches is
   proved by nothing at all (`docs/wp19-stage0-retirement.md` §2B).
8. A diagnostic code, if the construct can be refused: add the message's
   fragment to `src/diagnostics/codes.ts` by hand with the number its plan
   reserves, or else the next free number in its band that no plan reserves
   (`node scripts/gen-diagnostic-codes.mjs` prints those). A number is never
   moved or reused, and `node scripts/gen-diagnostic-codes.mjs --check`, which
   `npm test` runs, fails on a duplicate, a malformed entry or a code two plans
   reserve. A message built entirely out of interpolations gets `NL0000`; giving
   it a code means giving it words of its own.

A golden is only worth what a human can read in it: keep each case small and
about one thing, and hand-check the IR before committing it rather than
accepting whatever `test:update` wrote. A golden that changes for an unrelated
construct is a regression until proven otherwise.

Structural guards (the runtime's `.text*` budgets — every `.text*` section of
`clang -Oz -c` on each runtime translation unit, summed per unit, which is
neither the file's source size nor `size`'s text column; they are separate so
that a new syscall wrapper cannot move the core's ceiling — the runtime symbol
table agreeing across
`src/codegen/runtime.ts`, `runtime.c` and `nish.h`, and `opt -O2` vectorising
`cf_sum_loop`) pin properties that have been broken before. When one fails, the
change is what is wrong, not the test. Never delete a guard, and never move a
number to turn a red line green; a budget is raised only deliberately, by a
commit that carries the fresh measurement and the reason for it
(`docs/wp7-runtime.md` §"Runtime additions and budget").

A new diagnostic code lands with a `tests/link` negative that provokes it
(an `expected.err`): inline `tests/run.js` checks do not count toward "every
registry code is provoked". A changed diagnostic message is grepped across
the whole repo (`expected.err`, `expected.json`, the pinned negative cases)
before pushing.

**A shortened rule is compiled before it lands.** An edit that shortens or
restates a language or library rule in `docs/AI.md`, `docs/guide/` or
`skills/` compiles two programs for each sentence it changes, the accepted
form and the refused one, and the PR body names the diagnostic the compiler
prints for the refused one. A cut exception is named in the PR body with the
page that still states it.

**A new error path lands with the check that provokes it.** A `std/` change
that adds an error code or a new failing return lands with a `tests/link`
case or `tests/run.js` check that reaches it and fails when its guard is
removed; one no test can reach is named as untested in the PR body and in
its area's `docs/security/` record.

**A gfx check kills a mutant.** A behaviour a `tests/gfx/checks/*.js` check
is written for (an ease, a hysteresis, a pinned scale, a reached guard in
`runtime/page-gfx.mjs`) lands with a mutant entry in that check file that
removes it and expects the check to fail; a guard no mutant fails is recorded
as untested in `docs/security/gfx.md`, never cited as covered.

## The performance gate

What ships is held to **no performance warning at all**. `tests/run.js`
discovers every `std/*.ts` module and every `examples/*.ts` program (and the
`main.ts` of each directory under `examples/`) from the directory, compiles
each with `--json` under `--number-mode i32` and again under `f64`, and fails
on any object whose `severity` is `"performance"`, naming its
`file:line:col`, its `NL9xxx` code and its message. A new module or example is
gated the day it lands, with no list to edit.

- **Prove the check away; never silence it.** The gate passes no
  `--no-warn-performance`, and neither may a gated source. The warnings are
  true — the check or the clamp is really in the IR — so what clears one is a
  guard the prover reads (`if (at < 0 || at >= length)` before the loop, a loop
  bounded by each length it indexes rather than by their minimum, a hoisted
  `const n: i32 = toI32(xs.length)`), or reading an element into a local once
  before a call can drop the length fact. `std/json.ts` and
  `examples/arrays.ts` carry worked examples, each with the reason in a
  comment. A guard that is always true in practice still says what the proof
  needs, and costs a compare where the check cost a branch to a panic.
- **A program written for one number mode** is listed in `PERF_GATE_REFUSED`
  with the code that refuses it in the other (`examples/nbody.ts` under `i32`,
  `NL2008`). A refusal for any other code fails, and so does a listed program
  that starts compiling, until it comes off the list and the gate holds it.

**`src/` is ratcheted rather than zeroed**, because the compiler's own source
still carries warnings. The self-hosting section already compiles
`src/compile.ts` alone with the compiler under test; it does so under
`--json`, and the ratchet counts that compile's warnings — no compile of its
own — against `tests/perf-baseline.json`, which holds the allowed count per
file and per code. Two checks read it:

- **More than the baseline fails** and prints every warning of the file and
  code that grew; the new one is among them.
- **Fewer than the baseline fails too**, with the count to write. A warning
  proven away is progress, and lowering the number in the same change is what
  stops the next one taking its place for free, so the cap only moves down.
  Edit `tests/perf-baseline.json` by hand: set the named file's code to the
  count the failure prints, and delete a file or code that reaches zero. A
  refactor that moves a warning from one file to another trips both checks at
  once, and the fix is the same edit.

Both are counted from `--json` by `code` rather than from the report, for the
reason the next section gives: the report stops at 20.

**An "allocates nothing" claim names its cases and its pin.** A doc, comment
or record that says code allocates nothing states the types or paths it holds
for, names any that still allocate (a packed `Result`, a computed message), and
cites the `.ll` or `tests/run.js` check that fails when an allocation comes
back.

### A `Measured:` trailer

A commit's `Measured:` trailer is the changelog's figure, so it states the
figures themselves: a trailer that points at the pull request body loses them,
because the body is not the changelog.

- Time a loop whose input changes on every iteration and whose output is
  folded into a printed checksum, or the optimiser may compute the answer once
  and time nothing (one P-256 measurement came out twenty times too fast).
- State the noise band — the baseline timed against a byte-identical copy of
  itself in the same interleaved rounds — and read every delta against it:
  "faster", or "none faster", is claimed only outside that band.
- Copy a figure from where the repository records it (the comment beside a
  ceiling in `tests/runtime-budgets.js`, the benchmark's own output) on the
  head being merged, not from the pull request body, which can still carry an
  earlier head's.

## Checks that spawn a process

A check in `tests/run.js` that spawns a process, or runs one under
`--sandbox`, passes here and then runs on CI's ubuntu runners, which are not
this container in two ways a check can trip on:

- **Their coreutils are uutils**: one multicall binary whose messages differ
  from GNU's. A check that matches `cat`'s or `ls`'s error text, or tells two
  tools apart by their files, holds here and fails there.
- **Node inherits descriptors from the runner.** `/proc/self/fd` of the test
  process counts more there than here, so a count of the test process's own
  descriptors proves nothing about what the program under test leaked.

The helper the rule below asks for is a small C or Nish program that does the
one thing being proven. Where a descriptor count is the claim, the program
under test takes it from its own `/proc/self/fd`, before and after, and the
check reads the difference.

**CI's runners are not this container.** A spawn or sandbox check in
`tests/run.js` runs on ubuntu with uutils coreutils and with descriptors the
runner hands node: it proves behaviour by the exit status of a helper it
builds, never by a tool's message text or the test process's own descriptor
count.

**A check that starts a server, a browser or a child process bounds every wait.**
In `tests/run.js` and the harnesses it spawns, every `spawnSync` has a `timeout`
and every awaited connect, message or close has a deadline that fails the check
by name: a hang is a red check, never a stuck shard.

## Building a program that may panic

A case, a fixture, a fuzz target or `src/` panics on purpose, so its build
passes `--allow-panics`; an example under `examples/` is what a user copies,
so the helper leaves its build alone, and no example opts out: the
`performance` section fails on any file there that passes the flag (a header's
recipe, a `// smoke: args` line, a `build.mjs`, a README). Fix the refusal
instead. The
compiler's default holds every module of the root package to no panic, and
the flag relaxes it to the `noPanic` list. Pass it through the helper,
never by hand: the seed and any older release exit 2 on a flag they do not
know, so the helper reads the compiler's `--help` first.

- **JS**: `withAllowPanics(compiler, args)` from `tests/allow-panics.js`
  returns `args` with the flag added when the compiler lists it, the line
  names a `.ts` program outside `examples/` and none of its own flags
  already decides the scope. In `tests/run.js`, `spawnNish(args, options)` is
  `spawnSync(NISH, ...)` through it; a check that must build without the flag
  calls `spawnSync(NISH, ...)` directly. A `tests/link/<name>/` program that
  tests the default itself holds a `strict` file beside its `main.ts`, and the
  link runner builds it with no flag added (`no_panic_default`).
- **Shell**: `. scripts/nish-compiler.sh`, then `nish_allow_panics <cmd...>`
  sets the array `allow_panics`; expand it as
  `${allow_panics[@]+"${allow_panics[@]}"}` (macOS's bash 3.2).
- **npm scripts**: `bash scripts/nish-harness.sh <program.ts> <exe>` builds a
  harness written in Nish with `build/nish` through `nish_allow_panics` and
  runs it (`test:nish`, `test:cli`); `tests/run.js` refuses an npm script
  that builds a non-example program any other way.

## Testing a Nish program in Nish

Everything above is the harness that tests the *compiler*. A program the
compiler produced can also test itself, with [`std/testing`](../std/README.md):

```typescript
import { Suite } from "nish/testing";

export const main = (): number => {
  const t = new Suite("stats");
  t.eqI32("sumOf", sumOf([3, 9, 4, 9]), 25);
  return t.done();            // 0 when nothing failed, 1 otherwise
};
```

It prints the `PASS` / `FAIL` / `SKIP` lines and the `N passed, M failed, K
skipped` summary this suite prints, for the reason this suite counts skips: a
green run that skipped half its checks should not look like one that proved
everything. Two things are worth knowing before writing a case with it:

- **There is no `test(name, () => ...)` form.** The suite is driven by
  straight-line calls, and each assertion takes its name as an argument.
- **Every assertion answers a `boolean`**, because a failure cannot throw and be
  caught: an out-of-range index *panics* and ends the process, so a check that a
  later read depends on is a branch —
  `if (!t.eqI32("len", a.length, 3)) { return t.done(); }`.

The assertions are `ok`, `eqBool`, `eqI32`, `eqI64`, `eqF64`, `nearF64` and
`eqStr` for a value, and three for text a harness produces: `contains` for a
fragment of a captured stream, `containsAll` for an expectation file that holds
one fragment per line (blank lines ignored, the first missing one named), and
`eqLines` for a generated text against a golden, which reports the first
differing line rather than printing both. `pass`, `fail` and `skip` are public
for a check of your own shape, and `skip` is how a check that did not run stays
counted.

Use it for a whole program whose behaviour is the point (`tests/link/`), not for
the golden cases: a `tests/cases/<name>.ts` asserts through its `.ll` and `.out`
sidecars, and a suite inside one would put the assertion in the program instead
of in the data. `tests/link/std_testing` and `tests/link/std_testing_fail` are
the two cases that pin the library itself, one per outcome.

### The golden runner in Nish

[`tests/nish/run.ts`](../tests/nish/run.ts) is this suite's section A written in
the language. It discovers `tests/cases/` with `readdirSync`, spawns the compiler
per case, honours `.args`, `.argv`, `.env` and `.stdout`, diffs the emitted IR
against the golden line by line, assembles every module with `llvm-as` and
verifies it with `opt -passes=verify`, links and runs the cases with a `.out`,
walks the `tests/link/` programs the same way, and reports through a `Suite`. It
answers 1 when any check failed, and names its slowest cases from
`monotonicNanos`.

```bash
build/nish-runner pop             # only cases whose name contains "pop": what a session runs
npm run test:nish                 # the whole corpus, one process per core (at most 8)
build/nish-runner --shard 2/4     # the second of four slices, dealt by cost
build/nish-runner --jobs 1        # one process, as `tests/run.js` runs it
```

`npm test` builds it and runs it over the `pop` cases (goldens, native round
trips and rejections) and the `host_import` ones (wasm32 goldens), because it
spawns a compiler per case and a second full pass would double the suite. The full pass runs only at a release
or under the `ci:full` label, in CI's `runner` job: its assertions are ones the `test` job makes on every
push, and those two runs hold the harness in between. A change to how
`tests/run.js` compiles a case (`caseCompileArgs`) is made in
`tests/nish/run.ts` in the same PR. The `ci-scope` checks in `tests/run.js`
pin which runs select that job; the `runner` row of
[docs/wp10-ci.md](../docs/wp10-ci.md) has its triggers and its cost.

Two POSIX utilities stand in for builtins the language does not have, and both
are deliberate: `env(1)` gives a child its `.env` (including `env -u` for a name
the sidecar unsets, which is why a developer's own exported variable cannot leak
into a golden), and one `rm -rf` empties the link output directory, because a
stale module from an earlier run would otherwise be listed and compared as though
this run had emitted it. Each is a counted skip when the utility is missing
rather than a silent pass.

It is not a replacement for this file's subject, and what it leaves out is now
short enough to name: the cross-module `declare`/`define` attribute agreement,
which needs a regular expression the language does not have, `UPDATE_GOLDENS`,
which it must never do, and every pipeline check — interop sidecars, layout,
wasm and napi profiles, packaging, the self-hosting oracles. `tests/run.js` is
still what proves the compiler; the runner proves the language can host a
harness. Its own header comment is the accurate description of what it covers;
keep the two in step.

### The CLI contract in Nish

[`tests/nish/cli.ts`](../tests/nish/cli.ts) is the second Nish harness, and it
covers the one thing the runner deliberately does not: the **machine-readable
surface** (orientation rule 7, `docs/wp12-release.md`). `--help` on stdout with
exit 0 against the same text on stderr with exit 2, every advertised flag named
in the usage, one flat `--json` object per diagnostic with a stable `code` and a
`severity` a tool filters on, the `wrote <file>` progress line on stderr so
stdout carries objects and nothing else, and each exit-code band — 0, 1, 2, 3 and
70 — driven from outside the compiler.

```bash
npm run test:cli                  # against build/nish
build/nish-cli <compiler>         # the same contract, against any other build
```

The point is not a second implementation of the WP12 block in `tests/run.js`.
The promise `--json` makes is made *to a program that reads the output*, and
this is that program: it reads the objects with `std/json`, the streams with
`std/text`, and the version it expects from `--version` out of `package.json`
with the same `jsonField`, so the expectation cannot drift from the release.
Unlike the golden runner it runs in full on every `npm test`, because it spawns
a handful of compilers rather than one per case. The exit-70 checks drive the
`NISH_SIMULATE_ICE` hook in `src/support/ice.ts`, which makes the compiler take
the path a broken invariant takes and print
[`src/support/ice.ts`](../src/support/ice.ts)'s report; they are counted skips
against a compiler that has no hook.

## Style & Best Practices

- Clarity first. Write tests that are easy to read and understand, even for
  someone unfamiliar with the code.
- Think like a QA engineer.
- Cover all important code paths.
- Test both the happy path and error handling: for a compiler that means the
  IR it emits *and* the message it prints when it refuses.
- Add tests for edge cases and potential failure scenarios: integer wrap,
  `MIN / -1`, an empty array, a `null` narrowing that must not survive a
  reassignment, an import cycle.
- Comments are welcome when they add value. A one-line comment at the top of a
  case saying *why it exists* (which rule, which bug) is the norm; do not
  narrate what the code does.
- Avoid repeating what the code already makes obvious.

## Running a subset

```bash
node tests/run.js locals            # only cases whose name contains "locals"
node tests/run.js --shard 2/9       # one of CI's nine shards (docs/wp10-ci.md)
node tests/run.js --sections ciScope,buildId  # these sections and nothing else
node tests/run.js --links caps_lock_bad_json --cases add_plain  # this link program, this golden
npm run test:update                 # write missing .ll goldens and tests/self/goldens/
npm run test:diff                   # the full differential set
node tests/differential/fuzz.js --stage1 --count 200
node tests/self/goldens.js          # the stage1 goldens alone, ~13 s
node tests/differential/goldens.js --fresh  # the frozen WP13 rewrites: hashes, orphans, counts
npm run test:cli                    # the CLI contract, through the Nish harness
```

A filter is what a session runs before pushing: one for every section or
program the change touches. CI's `test` shards run every check that reads a
changed file, judged per
[`CLAUDE.md`](../CLAUDE.md#definition-of-done); run it locally only for a change
to the suite itself or a fork PR. To see what CI's shards will run for a branch:

```bash
git diff --name-only origin/main...HEAD | node scripts/ci-scope.mjs --files /dev/stdin
```

`shards=[]` is nothing to run, and a `plan` whose `args` hold `--shard` is the
whole suite; any other gives each shard's exact lists. The preview takes every
file as modified, so it holds only when
`git diff --name-status -M origin/main...HEAD` shows nothing but `M` lines: a
deleted or renamed file selects the whole suite, and an added one can.

**`--sections`, `--links` and `--cases` take exact names**, comma-separated: a
key of `tests/suite/sections.js`, a program of `tests/link/`, a case of
`tests/cases/`. Together they run the union, and nothing they do not name.
`--cases` limits the plain golden run only; a section that reads the same case
is asked for by its key. An unknown name or an empty selection is an error, so
a typo never passes as a run of nothing; a list that is just `'*'` is every name
it could hold. With `--shard I/N` each shard runs its
own part of the selection. The one-word filter is the loose form, for a person
at a prompt, and the two do not combine.

**`tests/section-reads.json` says which files each section reads**, one row to
a key, and [CI picks a pull request's sections by it](../docs/wp10-ci.md#the-related-checks):
a file missing from a row is a check that does not run. A new section, or one that starts to read something else, refreshes its
row, and the `section-reads` section fails on a missing row, a leftover row and
a row that names a file that is gone:

```bash
npm run section-reads -- ciScope    # this row; `startup` is what every run reads
npm run section-reads               # every row: hours, and it resumes after a stop
```

It runs each section alone under `strace` (Linux, `apt-get install -y strace`),
so use a machine with the suite's whole toolchain, `git add` new fixtures first
(a row names tracked files alone), and read its `skipped here` lines: a check
that did not run left no reads. A file a section only asked the real path of goes
to the row's `resolves`, and an edit to it does not select the section. A section whose answer changes
under the trace, or that cannot run on the recording machine, gets a row by
hand in `BY_HAND` in `scripts/section-reads.mjs`, with the reason, and is
marked `"traced": false`. The script's header is the table's format.

A section that reads a file of `std/` its row does not cover fails the run in CI on Linux, as
`section reads: <key> read std/…` ([how](../docs/wp10-ci.md#which-modules-of-std)). A row
covers a module it names and whatever that module imports from `std/`, so a row by
hand names the modules the section's programs import. Outside CI it is a `NOTE` and
no failure: an editor, a second build or a `git status` that reads `std/` while the suite
runs causes it as well. Run the section again without it before you add to the row.
On any other system the rows are not checked, and the run ends with a `NOTE` that says so.

`scripts/smoke.sh`, `docs/cookbook/regen.sh --check` and the size report are
not part of `npm test`: CI runs them in its `examples` job, beside the shards.
A change to `examples/` or `docs/IR_COOKBOOK.md` runs the first two locally
(`NISH=build/nish`); a changed example output is re-pinned with
`SMOKE_UPDATE=1 scripts/smoke.sh` and the `tests/smoke/*.stdout` diff read. A
step that reads the Test step's log stays in the `test` job, behind
a condition on the shard's `needs` (`NEEDS` in `scripts/ci-scope.mjs`), never on
a shard number; one that only needs a compiler goes to `examples`, not
onto a shard's critical path
([docs/wp10-ci.md](../docs/wp10-ci.md#shards-and-time-limits)).

**A filtered run's count is a measurement only after `rm -rf build/test`.**
`run.js` is one process and section A compiles the goldens before anything else
reads them, so a later check can be handed an artifact it did not write itself.
Some checks sit behind an `fs.existsSync` guard on a `build/test/` file another
section compiled. A filter that does not name that golden leaves the guard
false, and a guard is not a `skip(reason)`: the check does not run and the
summary does not say so. Run the same filter over a tree an earlier run filled
and the check is back, so the count depends on what ran before it. Some of
those guards, such as the `cf_sum_loop` vectorisation check's, sit outside every
`if (!only || ...)` gate, so they can arrive in a filtered run whatever the
filter was. Delete the directory before the run you intend to quote.

**Count from the machine-readable form, or count the thing itself; never a line
that mentions it.** The human-readable diagnostic report is capped:
`DiagnosticSink.format` / `formatList` in `src/diagnostics/diagnostics.ts` print at
most 20, the cap `src/compile.ts` passes in, then `...and N more performance
warnings`, then the total. The cap is the class's rule rather than an accident
of the printer — `docs/LANGUAGE.md` states it for the warnings and
`docs/wp10-ci.md` for the errors — and what follows from it is that a `grep -c`
over the report answers 20 and keeps answering 20. Count the `--json` objects
instead:

```bash
build/nish <modules> -o build/probe/ --json | grep -c '"severity":"performance"'
```

The same mistake in other clothes is counting IR intrinsics by the lines that
name them: a `grep -c "llvm.sm"` over the compiler's own IR also counts its
`declare`s and the string constants that spell the names. Count the calls
(`grep -cE "= call .*@llvm\.sm"`), never the mention.

`tests/self/goldens/` is the other family of checked-in golden here: the
`--emit-checked` dump of the whole corpus, the stdout of the three driver
programs and the support library's answers, as **stage1** printed them while
stage0 still agreed with it byte for byte (WP19 gate G2.4). They replaced the
oracles that compared stage1 with stage0 and were deleted with it.
`npm run test:update` rewrites them along with the `.ll` goldens, and
`node tests/self/goldens.js --update` alone; read `.claude/selfhost.md` before
regenerating one, because regenerating without reading the diff is how a
golden records a bug as the specification.

`checked/` keeps one file per module, named after its path
(`checked/tests/cases/add_plain.ts.txt`), and counts each body's `local`,
`callee` and `sharedWrite` lines from that body's first position, so a line
added above a function does not move it. Two pull requests that each add a
case, or change different modules, therefore merge without a conflict; two that
change the same module conflict in its file. Resolve that by merging `main` and
running `node tests/self/goldens.js --update`, never by hand, and run it after
any merge of `main` that touched `src/` or `std/`: a module's dump can move
when a module it imports changes, without a textual conflict.
`npm run sync-main` (`scripts/sync-main.mjs`) is that whole sequence: it
merges `origin/main`, drops the conflicted files a generator writes whole (the
goldens here, `docs/reference/`, `docs/site/break/`, `demos/`), runs every
generator of `CLAUDE.md`'s table whose inputs or outputs moved on either side,
and stages the result for you to read, stopping on any conflict it cannot
regenerate — the frozen store below among them.

`tests/differential/goldens/` is the third: the JavaScript every whole program
rewrites to, which the WP13 oracle compares against Node. It is the one golden
in the repository that **cannot be regenerated** — the rewriter typed its output
with stage0's checker and went with it — so it is frozen. `node
tests/differential/goldens.js --fresh` checks what can still be checked without
a rewriter, in under a tenth of a second: the source hashes, the orphan records
and the header's own counts.

`tests/wordings/` is the fourth: one small program per **diagnostic code**,
named for the code it pins (`nl2200_empty_import_list.ts`), with the whole
message in its `.err`. It exists because a `reject_*` case proves a rule and a
wording gets proved only where somebody happened to write one down — when the
gap was measured, 176 of the registry's 351 codes were reached by nothing that
outlived stage0 (WP19 §2B, "The wording gap"). The registry grows, so the
number to trust is the one the tool prints, not one written down here.
`tests/diagnostic-coverage.js` runs it, and requires every registry code to be
**provoked by a program or named in `tests/wordings/unreachable.txt` with a
reason**, so a new diagnostic arrives with a case or with a sentence saying why
it cannot have one.

```bash
node tests/diagnostic-coverage.js --compiler build/nish --require-coverage
node tests/diagnostic-coverage.js --report              # every code, covered or not
node tests/diagnostic-coverage.js --update              # rewrite the .err pins
```

Take the counts from the summary line the tool prints rather than from here —
they move, and they have.

### The time budget

A pull request that makes the suite slower says so by raising a number. Two
checks hold it to that, and neither needs an approval to change:

- **A piece far past its row.** A section or link program has a row of
  seconds: in `tests/shard-costs.json`, or in `OWN_ROWS` of
  `tests/suite-budget.js` for a section over 10 s that is not dealt between
  shards. One that takes more than 4 times its row *and* more than 90 s over it
  fails. A piece with no row (a short section, or a program newer than the last
  refit) is held to 90 s. A link program's time is its own, from the start of
  its build to its last check, whatever ran beside it.
- **The total.** `TOTAL` in `tests/suite/suite-budget.js` is what the rows added
  up to when they were last measured, plus 5%. The `suiteBudget` section fails
  when they add up to more.

The first is enforced in CI alone, on the Linux x64 `test` shards and the
`quick` job, because the rows are seconds of those runners. It never fails a
run on your machine, a run with a one-word filter, a piece with a failed check
of its own, or a piece that was skipped. Nor does it judge a link program that
built nothing of its own: one that was replayed, or that ran only inside a
program it shares with others. A slowdown in one of those shows when it next
builds alone.

When it fails:

1. **Is it yours?** If your change does not touch the test, what it runs or the
   compiler, compare the time with the same piece in a recent green run. A slow
   runner moves every piece of its shard. Re-run the job, and say so if it
   fails again.
2. **Make the test cheaper.** Compile once and share the result, run fewer
   sizes or iterations, use a smaller input that still reaches the branch, or
   wait for an event instead of a time. Do not drop a check or a skip line to
   get there.
3. **Or raise the row in the same pull request**, to the number the failure
   says to raise it to, and say in the body what the time buys. If that takes
   the rows past `TOTAL`, raise `TOTAL` by the same amount. A new section or
   program that takes over 90 s gets its first row this way.

Lower a row when you make a test cheaper, so the next slowdown shows. A refit
of the whole table is `scripts/shard-costs.mjs --write` over ten green runs
([docs/wp10-ci.md](../docs/wp10-ci.md#shards-and-time-limits)), with
`--drop 'the bootstrap reaches a fixed point'` when one of them ran that check
in a shard, which it refuses without. It sets `TOTAL` to the new sum plus 5%.

## Fuzzing

Some of the parsers that take untrusted bytes have a libFuzzer target, one file
each in `tests/fuzz/targets/`: JSON, regular expressions, collation, time zone
files, URLs, HTTP/1, HPACK, WebSocket, QUIC packets and frames, TLS records and
handshakes, X.509 and JWT. The others have none, among them YAML, DNS messages,
HTTP/2 frames, QPACK, protobuf, multipart and the PostgreSQL protocol. The
directory is the current list.
`tests/fuzz/README.md` is the full guide. It covers the target interface,
adding a target, regressions and the corpus, CI's jobs, and "Reading a crash".
The rules a change has to keep:

- **One recipe**: `bash scripts/fuzz.sh --build|--run|--replay|--smoke`. It
  compiles the target with `build/nish` (built from this checkout, so the std
  under test is this one), and links it with `tests/fuzz/harness.c` and the
  runtime under `-fsanitize=fuzzer,address,undefined -DNISH_FUZZ_ABORT`,
  after marking every `define` in the target's `.ll` `sanitize_address`
  (clang instruments nothing without it; UBSan reaches only the C). A
  `panic`, a failed check, a sanitizer report, an input over a second and an
  out-of-memory are all crashes. The sanitizer runtimes come from
  `libclang-rt-18-dev`.
- **The interface**: `export const fuzzOne = (data: u8[]): void`, one per
  file. It never keeps `data` or arena objects across calls. A refusal is a
  return code, and a disagreement between two ways of computing the same
  answer is a `panic`.
- **Every crash is a finding.** The minimized input goes in
  `tests/fuzz/regressions/<name>/`, shown crashing on the commit before the
  fix. The fix gets a test in the suite as well, and a row in the area's
  `docs/security/` record. A target that was wrong is fixed in the target,
  and the PR says so.
- **`npm test`** has two sections. `fuzz` builds every target and replays its
  corpus and regressions. `runtime_sanitize` runs `tests/runtime-test.c` under
  ASan and UBSan, single-threaded and `-DNISH_THREADS`. Both skip, with a
  reason, when clang cannot link the sanitizers. Read the skip line. In
  CI's `test` job both are `DELEGATED` to `fuzz-smoke`
  (`--delegate-sanitizers`), which runs the same replays and section.
- **CI**: `fuzz-smoke` fuzzes every target briefly on a PR, unless
  `scripts/ci-scope.mjs` turns the `fuzz` lane off, and fails on a skip;
  `fuzz.yml` runs longer on a schedule. Durations and artifacts are in
  [`tests/fuzz/README.md`](../tests/fuzz/README.md#in-ci).

**A fuzz declaration declares its rule, not its neighbourhood.** A
`DECLARED_CHECKS` predicate in `tests/differential/fuzz.js` accepts only the
drops its prover rule justifies. For each way it follows a value (a slot, a
loop-carried value, an overwrite, a call, an arithmetic chain), its self-checks
build a near miss the rule cannot justify and expect `false`, so a predicate
widened later fails its own self-check.

**The emit-ts known list is Node-version-specific.** Regenerate
`tests/differential/emit-ts-known.txt` only under the Node that
`.github/workflows/ci.yml` pins; another minor flipped a verdict
(`str_surrogate_pair`) and turned CI red.

## Example case

```
tests/cases/
  cf_while_break.ts     # source
  cf_while_break.ll     # expected IR
  cf_while_break.out    # expected stdout when run through tests/driver.c
```

```typescript
// tests/cases/cf_while_break.ts
// `break` inside `while` must jump to the loop exit block, not fall through to
// the condition; the golden pins the block names so a regression reads as a diff.
export const test = (): number => {
  let i = 0;
  while (true) {
    i = i + 1;
    if (i === 5) {
      break;
    }
  }
  return i;
};
```
