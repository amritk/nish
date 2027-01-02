# Orientation — read this first

Ninety seconds to a working mental model of the repository. Everything here is
a pointer; the authority is the document each line names.

## What the repository is

One compiler, written in the language it compiles.

| | Source | Written in | Built by | Role |
| --- | --- | --- | --- | --- |
| **the compiler** | `src/` | Nish (the Nish-0 subset of the language itself) | the **seed**: the last released `nish` | the only implementation; it compiles itself to a fixed point |

`nish` compiles a strictly static subset of TypeScript to textual LLVM IR.
The pipeline is lex → parse → validate (Phase 0) → check (signatures, then
bodies) → emit.

The seed works the way rustc's and Go's do: the previous release builds
stage1, stage1 builds stage2, and stage3 must be byte-identical to stage2.
`scripts/fetch-seed.sh` downloads the last release into `build/seed/`, and
`NISH_BOOTSTRAP=<path>` names another. Read [`selfhost.md`](./selfhost.md)
next: every change to the compiler is a change to `src/`.

## The seven things that are always true

1. **The checker records, the emitter reads.** Side tables carry every fact the
   emitter needs; the emitter never re-derives a type and never reports a user
   error (an unexpected node there is exit 70). `src/checker/program.ts`.
2. **Dispatch, not `if` chains.** A central `switch` on the node kind in each
   layer (`docs/wp14-selfhost.md` §3a D2). A construct is an entry in each
   layer, mirrored.
3. **No attribute without a proof.** `src/analysis/attributes.ts` may only emit an LLVM
   attribute the whole-program fixpoint justifies, with the reason written
   beside it.
4. **Layout changes are two-sided.** A struct layout lives in
   `src/codegen/runtime.ts` *and* `runtime/runtime.c` / `runtime/nish.h`; they change
   together and `tests/run.js` fails when they disagree.
5. **The name lives in one file.** `src/driver/branding.ts` is the only source file
   that spells the project's name; every string the compiler prints builds it
   from `LANGUAGE` / `CLI` there. The `nish_` prefix on the runtime's C symbols
   is ABI, not branding: it is frozen and a rename does not follow it.
6. **`docs/LANGUAGE.md` is normative.** The `docs/wp*.md` notes are historical;
   where they disagree, LANGUAGE.md wins.
7. **The machine-readable surfaces are contracts.** `--help` answers on stdout
   with exit 0 (a usage *error* is stderr and exit 2); `--json` prints one flat
   object per diagnostic whose `code` is a stable rule identifier, and every
   failure — toolchain and internal errors included — is one of those objects.
   The code registry `src/diagnostics/codes.ts` is kept by hand: a new code takes the next
   free number in its band and no number is ever moved or reused, and
   `node scripts/gen-diagnostic-codes.mjs --check` (run by `npm test`) checks
   its format and that every code is unique.
   [`AGENTS.md`](../AGENTS.md) has the table; `docs/wp10-ci.md` has the bands;
   `tests/nish/cli.ts` checks that table from a Nish program that reads the
   answers.

## Where the code is

```
src/               the compiler, in Nish — map: src/README.md; detail:
                    .claude/selfhost.md, "The modules"
  compile.ts        CLI: flags, output planning, exit codes, `nish run`
  driver/           compilation.ts (one program: load, check, emit, sidecars),
                    options, cli-style.ts (`--help`; colour: std/cli.ts),
                    run-cache.ts (`nish run`'s cache), packages, manifest
  support/          strings, map, paths, ice
  syntax/           tokens, lexer, nodes, parser, parents, ast-text
  diagnostics/      the sink, codes.ts (the registry), `nish --fix`
  checker/          validator, types, checker.ts (pass 1, 1b, 2) and one
                    module per construct family
  analysis/         bounds, ranges, escape, attributes, panic sites
  contracts/        caller, window and fault contracts
  capabilities/     the capability set, its lockfile and report
  codegen/          emit.ts, ir.ts, runtime.ts, target.ts, debug.ts, and one
                    module per construct family
  features/<name>/  one feature across its phases (async, region, simd, ...)
  emit-ts/ portability/ interop/ (C header, wasm .d.ts, N-API shim)
  tools/ dump/
  break/            `nish break` is undocumented on purpose: keep it out of
                    docs/guide, llms.txt and docs/AI.md (compile.ts, `main`;
                    the director is break/break.ts, its scenes break/*.ts;
                    the same game runs on the docs site: the hero terminal
                    in docs/site/site.js lazily imports docs/site/break/,
                    built and committed by examples/break-web/build.mjs)
std/                the standard library, in Nish — testing.ts, text.ts, json.ts,
                    std/README.md
runtime/            runtime.c, runtime-os.c, runtime-parallel.c, runtime-host.c,
                    nish.h, nish.d.ts, runtime-wasm.c, shim.mjs
bin/                the npm command: hands over to the prebuilt native compiler
tests/              run.js + cases/ (goldens), link/, ir/, layout/,
                    differential/, self/ (goldens, bootstrap, the surviving
                    oracles), wordings/, nish-cmp.js (a PR's base, or the
                    last release, vs HEAD),
                    nish-cmp/ (the differences each change declares),
                    nish/run.ts (the golden runner, in Nish: npm run test:nish),
                    nish/cli.ts (the CLI contract, in Nish: npm run test:cli)
docs/               LANGUAGE, ARCHITECTURE, IR_COOKBOOK, MASTER_PLAN, wp*.md
```

A `std/` module can land **spec-first**, in two pull requests: the first adds
`specs/<name>.md` (kramdown-rfc, built to `specs/<name>.xml`), the contract
`contracts/<name>.json` extracted from it, and the Nish test
`test/spec/<name>.ts` that vector emits from the contract; the second adds the
module, and touches none of those. CI runs two of vector's gates without
vector, in `node tests/run.js spec`: a test whose contract is missing or no
longer matches its `// vector-contract-sha256:` line fails (`stale`), and a
test whose module is in `std/` is built and run (`run`); one whose module is
not there yet is a SKIP. Each gate prints its own line per test. A clause the
test skipped, such as a slow iterated vector, is a SKIP line too, and a run
that passed no clause fails. CI's `claims` job runs two more, with vector:
`exports`, which fails when a pull request adds an export to a contracted
module and not to its contract, and `prove`, over the claims in `claims/`
(`claims/README.md`). The rest are run by hand: `build-spec`,
`extract`, `check`, `frozen` and `mutate`, with the vector that
`.vector-version` pins (`bash scripts/fetch-vector.sh`); `contracts/README.md`
has the commands and names vector's guide to writing a spec; the `vector-spec`
skill, the walkthrough, is in `amritk/vector`, not here or in the `ai` plugin.
What vector cannot express yet is listed in
[#2680](https://github.com/amritk/nish/issues/2680), which files the requests
upstream. Which modules
must land this way is `node scripts/rfc-specs.mjs`'s, in `npm run lint`: an RFC
a `std/` file cites needs a spec of that module (its contract, spec and pinned test)
or a line in `scripts/rfc-unspecified.txt`, whose lines from before the rule
only shrink. Knip takes `test/spec/*.ts` as entries, because the module it imports does not exist until
the second PR.

## Commands

```bash
npm ci                      # install (typescript and biome are dev dependencies)
bash scripts/fetch-seed.sh  # the last release into build/seed/ (or set NISH_BOOTSTRAP)
npm run build               # build/nish to keep; npm test builds its own
npm run check               # ambient tsc --noEmit over src/, std/, tests/nish
npm test                    # the whole suite; builds its own stage1 from the seed (CI runs what a change needs of it, on up to nine shards)
node tests/run.js <sub>     # only checks whose name contains <sub>
node tests/run.js self      # the WP14 self-hosting section alone
npm run test:update         # write missing .ll goldens (the whole suite)
UPDATE_GOLDENS=1 node tests/run.js <case>   # the same, for one case
scripts/bootstrap.sh --verify   # the fixed point alone; npm test runs it too
npm run test:cli            # the CLI contract, through the harness in Nish
npm run lint                # file names, install scripts, RFC specs, cast wraps, old idioms, biome (.claude/linting.md); never a compile gate
```

`npm test` needs LLVM 18 on `PATH` (`clang`, `llc`, `llvm-as`, `opt`, `ld.lld`,
`wasm-ld`). Without it the toolchain-dependent checks **skip rather than fail**,
so a green run without LLVM proves much less than it looks. The run says so:
the summary is `N passed, M failed, K skipped` and a `DEGRADED:` banner names
the tools it could not find. Read the skip count, not just the failure count.
In CI a skip that `tests/suite/ci-skips.js` does not list is a failure.
In a fresh container `.claude/hooks/session-start.sh` installs the toolchain and
the WASI sysroot, and fetches the seed, so this does not happen quietly.

`npm run check` is `tsc --noEmit`: it type-checks `src/`, `std/` and
`tests/nish/` as TypeScript against `runtime/nish.d.ts`, the declarations of
the language's builtins. That catches
a type error in the compiler's source before the seed is asked to build it, but
it is not Nish's checker — a construct TypeScript accepts and Nish refuses
passes it. What clears a `src/` change is the compiler building itself:
`npm test` builds stage1 with the seed, compiles every golden with it, and
takes `src/` to the fixed point with `scripts/bootstrap.sh --verify`.
[`selfhost.md`](./selfhost.md) is the rest of that story.

## Definition of done

[`CLAUDE.md`](../CLAUDE.md#definition-of-done) states it — targeted local
runs, and a green `ci-gate` as the gate — and the checklist is
`docs/ARCHITECTURE.md` → "How to add a construct".

## Where to read next

| Question | Document |
| --- | --- |
| I am working on `src/` | [`selfhost.md`](./selfhost.md) |
| I am quoting a measurement, moving an instruction baseline or writing a security record | [`evidence.md`](./evidence.md) |
| How do I add a construct? | `docs/ARCHITECTURE.md` → "How to add a construct" |
| What does the language allow? | `docs/LANGUAGE.md` |
| I am writing a *program*, not the compiler | `docs/AI.md` — a digest of the same rules, examples compiled by `npm test` |
| How do I learn the language, or teach a change to it? | `docs/guide/index.md` — the user guide; its page rules are `docs/README.md` → "Writing a guide page" |
| What IR does X compile to? | `docs/IR_COOKBOOK.md` |
| How do I write the code? | [`typescript.md`](./typescript.md) |
| What does the linter enforce, and why? | [`linting.md`](./linting.md) |
| How do I test it? | [`testing.md`](./testing.md) |
| I am copying or porting code from somewhere else | [`licensing.md`](./licensing.md) — the notice it keeps and the licences allowed |
| I am writing or changing a plan file | [`plan-review.md`](./plan-review.md) — the review it gets before it merges |
| What is the plan? | `docs/MASTER_PLAN.md`, `docs/wp14-selfhost.md` |
| What is built, what is next, or "pick up WP*N*"? | Built: the package's design note, `docs/wpN-*.md`. Next: the [Roadmap issue](https://github.com/amritk/nish/issues/1849), whose sub-issues are each package's parent issue, backed by `.claude/plans/<slug>.plan.md`. The steps are `AGENTS.md`'s "Picking up a work package" |
