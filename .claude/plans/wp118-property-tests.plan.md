---
name: WP118 — property tests that shrink and replay, and a nish test command
priority: 420
overview: Add nish/property, which runs a test over many generated inputs, reduces a failure to a small one and prints a token that replays it, then a nish test command that finds the *.test.ts programs of a project, builds and runs each, and passes the seed count and the replay token through.
stages:
  - id: s1-property
    title: WP118 S1 — nish/property, generated cases that shrink and replay
    goal: A Nish test program can check a property over many seeds with one call, and a failure prints the smallest failing values found and a token that runs exactly that case again.
    verification: node tests/run.js std_property && node tests/run.js std-panics && node tests/run.js guide && node tests/run.js selfhost && WASI_SYSROOT=/usr node tests/run.js wasi && npm run check && npm run lint && npm run lint:dead && node scripts/gen-reference.mjs --check && node docs/check-links.mjs
    todos:
      - id: s1-module
        content: Add std/property.ts with Tape and checkProperty, done when the example program in this section prints the failure under it with no --allow-panics, in both number modes and under Node — see WP118 S1
        status: pending
      - id: s1-shrink
        content: Write the shrinker over recorded draws with its fixed case budget, done when tests/link/std_property_fail pins the reduced values and the token — see WP118 S1, Shrinking
        status: pending
      - id: s1-env
        content: Read NISH_PROPERTY_SEEDS, NISH_PROPERTY_REPLAY and NISH_PROPERTY_TRACE as the contract table says, done when the std_property section covers each row and each malformed value — see WP118 S1, The environment contract
        status: pending
      - id: s1-tests
        content: Add tests/link/std_property and std_property_fail with their _f64 twins and tests/suite/property.js, done when each check fails with its branch reverted — see WP118 S1, Tests
        status: pending
      - id: s1-register
        content: Register property in src/checker/std-modules.ts and scripts/gen-reference.mjs, add its std/README.md row, and regenerate docs/reference and the goldens, done when gen-reference --check exits 0 — see WP118 S1, Registration
        status: pending
      - id: s1-guide
        content: Add docs/guide/using-nish/testing.md and its route, and link it from the nish/testing section of standard-library.md, done when the guide section compiles its programs — see WP118 S1, The guide page
        status: pending
  - id: s2-command
    title: WP118 S2 — nish test, which finds, builds and runs a project's test programs
    goal: nish test builds and runs every *.test.ts under the working directory, reports each one, exits non-zero unless all pass, and passes --seeds and --replay to the properties inside them.
    verification: node tests/run.js nish-test && node tests/run.js selfhost && WASI_SYSROOT=/usr node tests/run.js wasi && node tests/run.js ci-scope && node tests/run.js guide && npm run check && npm run lint && npm run lint:dead && node scripts/gen-reference.mjs --check && node examples/break-web/build.mjs --check && node docs/check-links.mjs
    todos:
      - id: s2-parse
        content: Give commandMain in src/compile.ts a test mode beside run mode, with its own flags and refusals, done when every row of the flag table has a check — see WP118 S2, The command line
        status: pending
      - id: s2-runner
        content: Add src/driver/test-runner.ts holding the runner's source as text and start it through cachedTool, done when every row of the verdict table has a check — see WP118 S2, The runner
        status: pending
      - id: s2-failed
        content: Keep the list of failed programs beside the helper and read it for --failed, done when a fixed program leaves the list and a filtered run leaves the others in it — see WP118 S2, Rerunning failures
        status: pending
      - id: s2-tests
        content: Add tests/suite/nish-test.js with the hostile file names and a real nish/property program, done when each check fails with its branch reverted — see WP118 S2, Tests
        status: pending
      - id: s2-docs
        content: Add the nish test section and exit-code words to cli.md and testing.md, the help line, and regenerate docs/reference and docs/site/break, done when both --check commands exit 0 — see WP118 S2, Documentation
        status: pending
      - id: s2-record
        content: Record the new surface in docs/security/cli.md and update its row in docs/security/README.md, done when each rule under Untrusted trees names its check — see WP118 S2, Untrusted trees
        status: pending
---

# WP118 — property tests and nish test

## Context

[`std/testing.ts`](../../std/testing.ts) is an assertion library: a `Suite` counts named checks and `done()` gives an exit status. Two things around it are done by hand today.

- **Generated inputs.** Programs such as [`tests/link/std_url/fuzz.ts`](../../tests/link/std_url/fuzz.ts) each write their own seeded loop. When a case fails, it is as large as it was generated, and running just that case again means editing the program.
- **Running the tests.** `nish run` takes one file. A project with twenty test programs needs its own script to find them, run them and add up the result.

The idea comes from [Blood](https://blood-lang.org/) (MIT), whose tests draw every random choice from a recorded tape, so one mechanism gives both shrinking and replay. This plan takes the idea and copies no code, so [`THIRD_PARTY_NOTICES.md`](../../THIRD_PARTY_NOTICES.md) does not change. If a worker does copy some, [`licensing.md`](../licensing.md) applies.

## Approach

- **Shrink the draws, not the values.** A property receives a `Tape` and asks it for values. The tape records each draw as a `u32`, where 0 is the simplest choice. Shrinking deletes or lowers recorded draws and runs the property again, so any type a property builds shrinks with no code for that type. The recorded draws, written `3.51.51.51`, are also the replay token.
- **A module of its own.** About 420 programs import `nish/testing`. Adding this there would make each of them compile it and would move their goldens. `nish/property` imports `nish/testing`, and only programs that use it pay for it.
- **No new syntax and no test registry.** A test program stays an ordinary program with a `main`. `nish test` is a loop over programs, so everything it runs also runs with `nish run`.
- **The runner is a helper program,** as the watch supervisor is ([`src/driver/watch.ts`](../../src/driver/watch.ts)): it needs `spawnPipedWithin` and `readdirSync`, which the wasm build of `src/` is refused. `cachedTool` in [`src/compile.ts`](../../src/compile.ts) already builds and caches such a helper.
- **Two stages in order.** S2 starts after S1 merges, because its tests run a real property. S1 is useful alone.

Both parts were prototyped on seed 0.76.0. The property module compiles with no `--allow-panics` in both number modes. The runner found, built and ran five programs, with the four verdicts it must tell apart: passed, failed, does not compile, timed out.

**Shared (append-only):** `tests/run.js`, `tests/suite/harness.js`, `scripts/shard-costs.mjs`, `tests/shard-costs.json`, `tests/runner-costs.json`, `tests/section-reads.json`

## WP118 S1 — nish/property, generated cases that shrink and replay

**Owns:** `std/property.ts`, `std/README.md`, `src/checker/std-modules.ts`, `scripts/gen-reference.mjs`, `tests/link/std_property*/**`, `tests/suite/property.js`, `docs/guide/using-nish/testing.md`, `docs/guide/using-nish/standard-library.md`, `docs/reference/**`, `scalar.config.json`, `tests/self/goldens/**`, `tests/nish-cmp/std-property.js`

```ts
import { Suite } from "nish/testing";
import { Tape, checkProperty } from "nish/property";

export const main = (): i32 => {
  const t = new Suite("p");
  checkProperty(t, "few are over 50", 100, (tape: Tape): boolean => {
    const n = tape.int(0, 40);
    let over: i32 = 0;
    for (let i: i32 = 0; i < n; i += 1) {
      if (tape.int(0, 99) > 50) {
        over += 1;
      }
    }
    return over < 3;
  });
  return t.done();
};
```

It exits 1 and prints this, which the prototype does today but for the indent of the last two detail lines:

```log
FAIL  few are over 50
      seed 0, 24 draws shrunk to 4
      values 3, 51, 51, 51
      replay few are over 50=3.51.51.51
failed: few are over 50
p: 0 passed, 1 failed, 0 skipped
```

`Tape` is imported as a value, because `import { type Tape }` is refused.

### The surface

- `export const checkProperty = (suite: Suite, name: string, runs: i32, prop: (t: Tape) => boolean): boolean` runs seeds `0` to `runs - 1`, stops at the first failure, reports through `suite.pass` or `suite.fail`, and answers whether it passed. It is a top-level function because a function type is refused on a method's parameter. `runs` below 1 is a failure that says so, since a property that ran no case has shown nothing.
- `Tape.int(lo, hi)` answers an `i32` from `lo` to `hi`, both included, and `lo` when `hi <= lo`. `Tape.bool()` answers false for draw 0. `Tape.bytes(max)` draws a length from 0 to `max`, then that many bytes.
- Draws come from `Rng(seed)` in [`std/random.ts`](../../std/random.ts), through `Math.floor(rng.nextF64() * span)`, so a seed gives the same case on every target and under Node.
- Node runs the module through a prelude, which sets two rules. `getenv` is used as the global, as [`std/cli.ts`](../../std/cli.ts) does, because the prelude does not resolve `nish:process`. Halving a `u32` is `>>> 1`, because `/ 2` leaves a fraction under Node: the prototype printed the token `3.125.51.009765625…` there until this was changed.
- Helpers that are not exported keep a `property` prefix, because symbols share one flat namespace.

### Shrinking

1. Delete a run of draws, starting at half the tape and halving down to one.
2. Lower each remaining draw by binary search.
3. Repeat both until neither changes the tape or 2,000 cases have run.

On replay, a read past the end of the tape or a draw outside the asked range answers 0. Every edited tape is therefore a valid input. The result is a small failing case, not a proven smallest one, and the documentation says it that way.

Each candidate copies the tape, and the arena keeps the copies until the program ends. The budget bounds that at 2,000 copies of the failing tape, and only on a failure. A passing case allocates its tape and whatever the property allocates.

Two limits go in the doc comment and the guide:

- A property that **panics** ends the program, so it is neither reported by `Suite` nor shrunk. The trace below names its seed.
- A property whose loop ends only when a draw is **not** zero, such as `while (tape.int(0, 9) === 0) {}`, never ends once shrinking replays zeros. The prototype hangs on exactly this. Bound such loops.

### The environment contract

| Variable | Meaning | A malformed value |
| --- | --- | --- |
| `NISH_PROPERTY_SEEDS` | A decimal from 1 to 100000 that replaces `runs` in every property | Each property fails and names the variable |
| `NISH_PROPERTY_REPLAY` | `<name>=<draws>` runs that one tape without shrinking. `<name>=seed.<n>` runs that seed and shrinks it if it fails. The name ends at the last `=`. A property of another name is skipped through `suite.skip` | No `=`: every property fails. A bad tape or seed: the named property fails |
| `NISH_PROPERTY_TRACE` | Set to `1`, prints `nish-property: <name>` on stderr when a property starts, `nish-property: case <seed>` before each case, `nish-property: shrinking <seed>` once before shrinking, and `nish-property: done` when the property has passed, failed or been skipped | Any other value is no trace |

- A draw is a decimal that fits `u32`. Anything else in a token is refused, never read as 0. The empty tape (`name=`) is valid, because shrinking can delete every draw.
- The reported token is printed raw, not shell-quoted.
- With `NISH_PROPERTY_REPLAY` set, the matching property prints `nish-property: replayed <name>` on stderr, so S2 can tell that a name matched nothing.
- The `done` line is what separates a panic inside a property from a panic later in `main`.
- The trace prints one line a case and nothing for each shrink candidate, so its size is bounded: 100,000 cases print about 2.6 MB, below the 16 MiB that `spawnPipedWithin` accepts.
- `getenv` gives each program that imports the module the `env` capability, and makes the module unavailable on wasm32, where `getenv` is refused. The reference and the guide say both.

### Registration

Add `property` to the list in [`src/checker/std-modules.ts`](../../src/checker/std-modules.ts) and to the module groups in [`scripts/gen-reference.mjs`](../../scripts/gen-reference.mjs), each a one-line registration. Add the row in [`std/README.md`](../../std/README.md) and one sentence under "What `std/testing` is not" that points to the module. Regenerate `docs/reference/` and `tests/self/goldens/checked/`. If `nish-cmp` reports a corpus program that moved, declare it in `tests/nish-cmp/std-property.js`; otherwise that file is not made.

The `std-panics` section must pass with no new entry for `std/property.ts`. Loop increments that the prover cannot bound use a helper that stops at the `i32` maximum, as the prototype does, not a wrap.

### The guide page

[`docs/guide/using-nish/testing.md`](../../docs/guide/using-nish) is a new page, "Testing a program", with its route in [`scalar.config.json`](../../scalar.config.json). It covers a `Suite` in short with a link to its section in `standard-library.md`, a first property, how to read a failure, how to replay one with `NISH_PROPERTY_REPLAY='few are over 50=3.51.51.51' nish run p.ts`, and the two limits. Its programs are compiled by the `guide` section.

### Tests

- `tests/link/std_property`: passing properties over `int`, `bool` and `bytes`, the ends of the `i32` range, and `hi <= lo`.
- `tests/link/std_property_fail`: exact output for a reduced failure, a failure that reduces to the empty tape, a draw above 2^31 that shrinks, and `runs` of 0.
- Each has an `_f64` twin. `.length` is an `f64` in that mode, so the module writes `toI32(xs.length)`.
- `tests/suite/property.js`, a section named `std_property`: each row of the contract, valid and malformed; that the printed token fails again with the same values; that a panicking property leaves its seed as the last trace line, and one that passes before a later panic leaves `done`; and that the program prints the same under Node, as `std_testing_node` in [`tests/suite/link.js`](../../tests/suite/link.js) does.

## WP118 S2 — nish test, which finds, builds and runs a project's test programs

Starts after S1 has merged.

**Owns:** `src/compile.ts`, `src/driver/test-runner.ts`, `src/driver/cli-style.ts`, `tests/suite/nish-test.js`, `tests/ci-scope/related.js`, `docs/guide/using-nish/cli.md`, `docs/guide/using-nish/testing.md`, `docs/security/cli.md`, `docs/security/README.md`, `docs/reference/**`, `docs/site/break/**`, `tests/self/goldens/**`, `tests/nish-cmp/nish-test.js`

### The command line

`nish test [flags] [paths ...]`. `test` is a command word like `run` and wins over a file called `test`; today `nish test` exits 1 with `cannot open test`. With no path it searches the working directory. A path that is a file is run whatever its name, and a path that does not exist is a usage error.

| Flag | Meaning |
| --- | --- |
| `--filter <text>` | Only programs whose path contains the text |
| `--failed` | Only programs that failed last time |
| `--seeds <n>` | Sets `NISH_PROPERTY_SEEDS`; outside 1 to 100000 is a usage error |
| `--replay <token>` | Sets `NISH_PROPERTY_REPLAY`; a token with no `=` is a usage error |
| `--timeout <seconds>` | The limit for each program's run, 60 by default, 0 for none |

Every compiler flag `nish run` accepts is accepted here and given to each build, such as `--allow-panics` or `--number-mode f64`. The existing flag loop in `commandMain` checks them. Test mode notes which words were its own flags and which were paths, and forwards the rest in order. What `run` refuses, `test` refuses in its own name. `--watch` and `--json` are also refused, and so are the five flags above outside `nish test`. Add `test` to `noticeSuppressed`.

### The runner

`src/driver/test-runner.ts` exports the source of a Nish program as a string, as `watch.ts` does, and `compile.ts` builds it with `cachedTool(pkg, "test", ...)`. Add the file to `EMBEDDED` in [`tests/ci-scope/related.js`](../../tests/ci-scope/related.js) if it imports a `nish/` module.

1. **Find.** Walk each path, taking files that end in `.test.ts`. Skip names that start with a dot, `node_modules`, and symbolic links. Use `lstatOwnerModeSync`, which does not follow the last link. `readdirSync` answers names sorted by bytes, so the order is stable. A program reached by two paths runs once.
2. **Build** with `<nish> run <flags> --watch-build=<state> <file>`, which writes the cached binary's path to the state file. Builds share `nish run`'s cache.
3. **Run** `["env", "NISH_PROPERTY_TRACE=1", …, "sh", "-c", "exec \"$0\"", <binary>]` with `spawnPipedWithin`, in the caller's working directory, one program at a time. The `sh` step is needed: `env` reads any later word that holds `=` as another variable, so `env … /cache/x=y.test` prints the environment and exits 0, and a failing program would be reported as passed. `exec "$0"` gets the path as an argument and never parses it.
4. **Report** one line a program, and the output of those that failed. The `nish-property:` lines are left out. End with the counts.

| What happened | Report | Counts as |
| --- | --- | --- |
| Build exits 1 | `FAIL <path> (does not compile)` and the diagnostics | failed |
| Build exits 2, 3 or 70 | The build's stderr, and the run stops with that status | — |
| Run exits 0 | `ok <path>` | passed |
| Run exits non-zero | `FAIL <path> (exit <n>)`, or the signal for 129 and up, and its output | failed |
| Run passes its time limit (`-3`) | `FAIL <path> (still running after <n> s)` and the output so far | failed |
| A stream passes 16 MiB (`-2`) | `FAIL <path> (printed more than 16 MiB)` | failed |
| `env` cannot start (`-1`) | The path, and the run stops with 3 | — |

`NISH_PROPERTY_TRACE=1` is always set. When a program fails and its last trace line is `case` or `shrinking`, not `done`, the report adds `died in <name>, seed <n>` and the command that replays it. A panic exits 1, the same as a failed suite, so the missing `done` is what tells them apart. No program is run twice to find this out.

For a failed property, the report adds a line the user can paste, `nish test <path> --replay '<name>=<draws>'`, with both words quoted for a shell. It reads the token from the `replay ` line that S1's failure report ends with.

The exit status is 0 when every program passed, 1 when one failed or none was found, 2 for a usage error, and 3 for a toolchain error. With `--replay`, no `nish-property: replayed` line from any program is exit 1 with `no property is called <name>`.

### Rerunning failures

The runner keeps the paths that failed in its `cachedTool` directory, in a file named for the hash of the working directory's real path. A run replaces the entries for the programs it ran and leaves the others, so `--filter` does not forget a failure elsewhere. A run with `--replay` does not write the file: it skips every other property, so a program that exits 0 there may still fail. `--replay` and `--failed` can be used together. The file is written beside itself and renamed. `--failed` drops paths that no longer exist, and with nothing recorded it says so and runs everything. A new release has a new helper directory and so starts with no list.

### Untrusted trees

A cloned repository chooses its file names, so these go in [`docs/security/cli.md`](../../docs/security/cli.md) with a check for each:

- A relative path goes to the build as `./<path>`. Without that, a file called `--version.test.ts` is read as a flag: `nish run --version.test.ts` exits 2 with `unknown flag` today, and `./--version.test.ts` runs.
- No shell parses a path. The build is an argument vector, and the run's one `sh -c` text is fixed.
- A program whose name holds `=` is run, not taken for a variable (step 3).
- Control characters in a path are escaped in the report and refused for the `--failed` list, which holds one path a line.
- A symbolic link is not followed, so the walk ends and stays in the tree it was given.

The record also says plainly that `nish test` runs the code it finds, with the user's rights, as `nish run` does.

### Documentation

- `cli.md`: a `nish test` section after `nish run`, and the command's words in the exit-code table.
- `testing.md`: how to run a project's tests, and replaying with `--replay` in place of the variable.
- The `--help` line and the five flags in `src/driver/cli-style.ts`. Then `node scripts/gen-reference.mjs` for `docs/reference/command-line.md`, and `node examples/break-web/build.mjs` for `docs/site/break/`.

### Tests

`tests/suite/nish-test.js`, a section named `nish-test`, builds a small tree in `build/` with its own `XDG_CACHE_HOME` and a timeout on every spawn. It covers each flag, each verdict except `-1`, the five rules under Untrusted trees, including a failing `x=y.test.ts`, a link that points to its own parent, a skipped `node_modules`, `--failed` before and after a fix, and a program using `nish/property` that fails, is replayed with the command the report printed, and passes once fixed. One program panics inside a property, and the check reads the seed from the report; another panics after its properties passed, and the report names no property. A program with two failing properties stays in the `--failed` list after one of them is fixed and replayed. The section skips with a message when there is no `clang`.

## Decisions

The owner has not been asked these. Each has a default, so neither stage waits for an answer: the build takes the default unless the owner picks the other at approval.

| Question | Default, and the recommendation | The other option |
| --- | --- | --- |
| Where do properties live? | A new module, `nish/property`, so programs that use only `nish/testing` do not change | In `nish/testing`: one import, but about 420 programs' goldens move and each gains the `env` capability |
| What is a test program? | A file that ends in `.test.ts`. No tracked file has that name today | Any file under a `tests/` directory, which would also run helpers |
| What if none is found? | Exit 1, so a wrong path cannot pass in CI | Exit 0 with a note |
| One at a time, or several? | One. A cold build and run of a small program took about 0.2 s here | A `--jobs` flag now. It can come later without changing the rest |
| A property that panics? | Its seed is named, and it is not shrunk | Shrink it with one process for each case, which is slow and repeats its side effects |
| `--watch` and `--json`? | Refused with `nish test` in this version | Built now, as a third stage |

- **If the prover refuses part of `std/property.ts`:** rewrite that part with a bound it reads. Do not add a `std-panics` entry.
- **If S2 meets #4315**, which also edits `src/compile.ts` and `src/driver/cli-style.ts`: whichever merges second takes `npm run sync-main`.

## Acceptance

1. The example in S1 prints the reduced case shown there, and running it again with the printed token fails with the same values.
2. `nish test` in a directory with one passing, one failing, one panicking, one non-compiling and one endless program (`--timeout 3`) reports all five and exits 1.
3. After the other four are fixed, `nish test --failed` runs only those four and exits 0.
4. `nish test --seeds 5000` makes a property written with 100 runs do 5,000.
5. `nish test` in a directory with no test program exits 1 and says that none was found.

## Out of scope

- Exploring thread or process states, choosing tests by what an edit affects, and an effect system: the other ideas in the comparison with Blood.
- Moving this repository's own suite or its seeded generators to `nish/property` or `nish test`.
- Coverage-guided fuzzing, stored failure databases, test tags and snapshot updates.
- wasm32 programs.

## Tests

Each stage names its own. The models are [`tests/suite/fsm.js`](../../tests/suite/fsm.js) for a `std/` module's section and the `nish run --watch` checks in [`tests/suite/cli.js`](../../tests/suite/cli.js) for a command that starts a helper. Follow [`testing.md`](../testing.md) → "Checks that spawn a process".

## Verification

Each stage's `verification` command, then CI's `ci-gate` on the pull request's head. S2 also runs the five acceptance lines by hand in a scratch directory and puts the output in its pull request.
