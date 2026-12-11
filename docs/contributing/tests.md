# Tests and CI

Almost every promise the compiler makes is held by a check in `tests/run.js`.
That one script prints a `PASS` or `FAIL` line per check, and ends with
`N passed, M failed, K skipped`. This page covers the parts of the suite, how
to run the parts you need, the files that are generated rather than written,
and what CI does with a pull request.

## Running the suite

```bash
node tests/run.js locals       # only the sections and cases whose name contains "locals"
npm test                       # everything: most of an hour on one machine
npm run test:update            # write the .ll goldens of new cases
```

Run the sections your change touches, not the whole suite: CI runs all of it
on every push, dealt across nine shards. A change to `src/` also runs
`node tests/run.js wasi` (with `WASI_SYSROOT=/usr` where that is your sysroot)
and `node tests/run.js performance`. A change to `runtime/*.c` also runs
`node tests/run.js c-symbols` and `node tests/run.js budget`.

**Read the skip count, not only the exit status.** Without LLVM, the checks
that need it (assembly, native round trips, linking, the differential suite)
skip rather than fail, and the run prints a `DEGRADED:` banner. A green run
with skips in it has not proved what it looks like it proved.
[Trusting a test run](https://github.com/amritk/nish/blob/main/AGENTS.md#trusting-a-test-run)
lists the skips that are allowed.

## What is in `tests/`

| Part | What it checks |
| --- | --- |
| `tests/cases/` | Golden cases. `<name>.ts` compiles with the flags in `<name>.args`, and its IR must equal `<name>.ll` and pass `llvm-as`. With a `<name>.out`, the case is also linked, run, and its output compared. A `<name>.err` case must be refused with that message. |
| `tests/link/` | Whole programs built with `--link`. Each has its expected exit code and output, and some also have IR fragments, capabilities (`expected.caps.json`) or panic sites (`expected.panics`). A refused program has an `expected.err`. |
| `tests/self/` | The compiler itself. `bootstrap.js` builds the chain from the seed and asserts the fixed point. `goldens.js` holds the type, diagnostic, symbol and checked dumps of every module to `tests/self/goldens/`. |
| `tests/differential/` | Every whole program run natively and, through its JavaScript rewrite, under Node with `runtime/shim.mjs`. Output, exit status and signal must match byte for byte. `fuzz.js` compares the released compiler's IR with HEAD's on random programs. |
| `tests/nish-cmp.js` | The corpus compiled by the last release and by HEAD, with the IR and sidecars compared. A change that moves a program's IR on purpose adds a `DECLARED` entry, whose wording becomes part of the release notes. |
| `tests/wordings/` | One program per diagnostic code, so that every code in `src/codes.ts` is provoked (`tests/diagnostic-coverage.js`). |
| `tests/nish/` | Harnesses written in Nish: `run.ts` reruns the golden cases, and `cli.ts` checks the command line's promises (`npm run test:nish`, `npm run test:cli`). |
| `tests/runtime/` | C unit tests of single runtime units. [The runtime](runtime.md#changing-a-c-unit) describes them. |
| `tests/runtime-budgets.js` | The `.text` ceiling of every runtime unit. |
| `tests/interop/`, `tests/emit-ts/`, `tests/c-import/` | The sidecars: C headers, N-API add-ons, `.d.ts` and `.mjs` loaders, `--emit-ts` output, and C imports. |
| `tests/pool.js`, `tests/ci-scope/`, `tests/link-results.js` | The suite's own machinery: an ordered worker pool, the rules that let a CI side job skip, and the replay of link programs whose inputs have not changed. |

The [test harness](https://github.com/amritk/nish/blob/main/docs/ARCHITECTURE.md#test-harness)
section of ARCHITECTURE.md lists every check family in detail.

## Generated files

Several files are written by scripts. Regenerate them, read the diff, and
commit the result. Do not edit them or merge them by hand.

| Files | Regenerate with | When |
| --- | --- | --- |
| `tests/self/goldens/checked/` | `node tests/self/goldens.js --update` | After any change to `src/`, `std/`, a positive `tests/cases/*.ts` or a `bench/**/*.ts` program. `npm run sync-main` merges `main` and regenerates them in one step. |
| `tests/cases/*.ll` | `npm run test:update` | When a new case is added. |
| `tests/differential/goldens/` | `node tests/differential/goldens.js --update` | In the same commit as a new positive case. |
| `tests/link/*/expected.panics` | `node tests/run.js <name> --update-link-goldens` | When a change to `std/` moves a panic site's line. |
| `docs/reference/` and its routes in `scalar.config.json` | `node scripts/gen-reference.mjs` | After any change to `std/`, `runtime/nish.d.ts` or `docs/LANGUAGE.md`. |
| `docs/IR_COOKBOOK.md` | `docs/cookbook/regen.sh` | After a code-generation change that its entries show. |
| `examples/break-web/help.ts`, `docs/site/break/` | `node examples/break-web/build.mjs` | After a change to `nish --help` or `scripts/build.sh`. |
| `demos/` | `node examples/gfx/demos/build.mjs` | After a change to a gallery demo. |
| `bench/instructions.json` | `node bench/run.mjs --instructions --update` | To lock in a fall. A rise is refused unless `--raise <row> --why "..."` records the reason. |

## CI

`.github/workflows/ci.yml` runs on every push and pull request. The jobs a
pull request is judged by are these:

- **`test`, in nine shards.** The whole of `tests/run.js`, dealt by measured
  cost so that each shard takes about ten minutes. Read each shard's summary
  as you would a local run's.
- **`bootstrap`.** It builds the compiler from the seed, asserts the fixed
  point, and enforces the rolling freeze.
- **`lint`.** It runs `npm run check`, `npm run lint`, `npm run lint:dead`
  (knip), shellcheck, `node docs/check-links.mjs`,
  `node scripts/gen-reference.mjs --check`, and the instruction-count raise
  check. `npm run lint` on its own is not the whole job.
- **`examples`.** It builds and runs every example, then checks the IR
  cookbook.
- **`nish-cmp`.** It compares HEAD's IR with the last release's across the
  corpus, and fails on an undeclared difference.
- **Side lanes.** `runtime-net`, `gfx`, `fuzz-smoke`, `postgres-live` and others
  run when the paths they read change. `scripts/ci-scope.mjs` decides which
  lanes a change reaches.

[`docs/wp10-ci.md`](https://github.com/amritk/nish/blob/main/docs/wp10-ci.md)
is the full account: the matrix, the scoped lanes, the shards and their time
limits, and how to run the same steps locally.
