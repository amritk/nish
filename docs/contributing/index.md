# How the repository works

These pages are for people who work on Nish itself: the compiler, the runtime,
the standard library, the tests and the docs. If you want to write programs in
Nish, start with the [guide](../guide/index.md) instead.

- This page covers what each directory is, how the compiler builds itself, and
  what happens to a change between your editor and `main`.
- [The compiler](compiler.md) maps every file of `src/`.
- [The runtime](runtime.md) maps `runtime/`: the C units a program links, and
  the JavaScript a program runs on as TypeScript.
- [Tests and CI](tests.md) describes the test suite and the jobs that run it.

Three documents in the repository go deeper.
[`CONTRIBUTING.md`](https://github.com/amritk/nish/blob/main/CONTRIBUTING.md)
shows how to build and test from a clone.
[`docs/ARCHITECTURE.md`](https://github.com/amritk/nish/blob/main/docs/ARCHITECTURE.md)
gives the design and the rules behind it.
[`AGENTS.md`](https://github.com/amritk/nish/blob/main/AGENTS.md) sets the
working rules for anyone, human or agent, who opens a pull request.

## One compiler, built by the last release

Nish compiles a strict subset of TypeScript to LLVM IR, and the compiler is
written in that subset. There is one compiler, in `src/`, and the last release
builds it. That release is the *seed*:

```text
build/seed/bin/nish   (the last release, from scripts/fetch-seed.sh)
      │ compiles src/
      ▼
   stage1             (today's compiler, built by yesterday's)
      │ compiles src/
      ▼
   stage2 = build/nish   (today's compiler, built by itself)
```

`npm run build` runs that chain. `scripts/bootstrap.sh --verify` also builds
stage3, and asserts that stage1 and stage2 emit byte-identical IR and that
stage3 equals stage2: the compiler is a fixed point of itself.

Because the seed builds `src/`, `src/` may use only what the last release can
compile. A new construct or builtin lands in the compiler first. `src/` uses it
only after the next release ships. This is the
[rolling freeze](https://github.com/amritk/nish/blob/main/CONTRIBUTING.md#the-rolling-freeze),
and CI's `bootstrap` job checks it. Run `bash scripts/fetch-seed.sh --force` if
your seed may be stale.

## What each directory is

### The product

| Directory | What it holds |
| --- | --- |
| `src/` | The compiler, written in Nish: lexer, parser, checker, analyses, LLVM IR emitter and interop sidecars. [The compiler](compiler.md) maps it. |
| `std/` | The standard library, written in Nish: collections, JSON, HTTP, TLS, crypto, compression, SQLite and more. A program imports it as `nish/<module>`, and [the reference](../reference/index.md) is generated from its doc comments. |
| `runtime/` | What a compiled program links or loads: the C runtime, the JavaScript builtins and the page glue. [The runtime](runtime.md) maps it. |
| `bin/` | The npm package's commands. `launcher.js` (behind `nish`) runs the native compiler installed for this machine, and `packaging.js` says which prebuilt package that is. `nish-skills.js` reviews and links the agent skills of installed packages. |
| `scripts/` | Build, release and lint tooling. `build.sh` links IR with the runtime for every profile, `bootstrap.sh` builds the compiler, `fetch-seed.sh` gets the seed, and the `check-*.mjs` and `*-specs.mjs` scripts are lint rules. Each script's header says what it does. |
| `web/` | The compiler compiled to WebAssembly and driven from a Web Worker, so it runs in a browser with no server. |
| `install.sh` | The installer behind the one-line install. |

### Tests and measurements

| Directory | What it holds |
| --- | --- |
| `tests/` | The test suite: `run.js` and everything it reads. [Tests and CI](tests.md) describes it. |
| `test/spec/` | Test vectors in Nish, generated from the contracts in `contracts/`. |
| `bench/` | Benchmarks of Nish against C, Go and Rust (`node bench/run.mjs`), and `instructions.json`, the instruction-count baselines CI holds every change to. |
| `specs/`, `contracts/`, `rfcs/` | The spec-first pipeline for code that implements an RFC. `specs/<name>.md` is the spec, `contracts/<name>.json` is the contract extracted from it, and `rfcs/` holds the RFC texts the specs cite. [`contracts/README.md`](https://github.com/amritk/nish/blob/main/contracts/README.md) explains it. |

### Docs, examples and the site

| Directory | What it holds |
| --- | --- |
| `docs/` | This site. `guide/` is the user guide, `reference/` is generated, `security/` holds the security records, and `contributing/` is these pages. The `wp*.md` files are the design notes of each work package. [`docs/README.md`](https://github.com/amritk/nish/blob/main/docs/README.md) indexes them. |
| `examples/` | Example programs. `npm run smoke` builds and runs every one that has a `main`. |
| `demos/` | The built graphics gallery that `wrangler.jsonc` deploys. It is committed, and `examples/gfx/demos/build.mjs --check` checks it byte for byte. |
| `skills/` | `writing-nish`, the agent skill that ships with the package. |
| `changelog/` | One JSON file per release. `scripts/changelog-gen.mjs` writes these from commit messages, and `CHANGELOG.md` is generated from them. |
| `schemas/` | JSON schemas for a package's manifest and its capabilities lock. |

### Editor and tool support

| Directory | What it holds |
| --- | --- |
| `tools/` | Debugger pretty-printers for gdb and lldb, which show a compact class's 32-bit links as the objects they point at. |
| `biome-plugins/` | Lint rules Biome has no built-in for, such as "a function is an arrow bound to a const". |

`build/` and `node_modules/` are not tracked. `build/` holds the seed, the
compiler you built, and every test's output.

## The life of a change

1. **Branch and build.** Clone, then `npm ci`, `bash scripts/fetch-seed.sh` and
   `npm run build`. You now have `build/nish`.
2. **Make the change where it belongs.** The "Where a change goes" table in
   [The compiler](compiler.md#where-a-change-goes) covers `src/`. A new
   construct follows
   [How to add a construct](https://github.com/amritk/nish/blob/main/docs/ARCHITECTURE.md#how-to-add-a-construct).
   A change a user can see also updates its page in the guide.
3. **Regenerate what is generated.** Goldens, the reference, the IR cookbook
   and a few other files are written by scripts and never edited by hand.
   [Tests and CI](tests.md#generated-files) lists them.
4. **Run the checks the change touches.** Run `npm run check`, `npm run lint`,
   `npm run lint:dead`, `node docs/check-links.mjs`, and
   `node tests/run.js <filter>` for each section you changed. Do not run the
   whole suite locally. It takes most of an hour on one machine, and CI runs it
   in nine shards in about ten minutes.
5. **Open a pull request** whose title is a conventional commit subject, such
   as `fix(checker): …` or `feat(codegen): …`. The squash merge makes that
   title the release-note line, so it is checked.
6. **CI answers for the rest.** Every `test` shard must be green and not
   degraded, which means you read its skip count as well as its exit status.
   The side jobs (`bootstrap`, `examples`, `lint`, `nish-cmp`, `runtime-net`,
   `gfx` and others) must be green too.
7. **Squash-merge** once CI is green on the current head, the branch merges
   cleanly, and no reviewer holds an open thread. A release PR,
   `chore(release): …`, is the exception: merging it publishes to npm, so it
   is left to the maintainer.

The full rules, including what counts as "not degraded", are in AGENTS.md's
[Shipping a change](https://github.com/amritk/nish/blob/main/AGENTS.md#shipping-a-change-what-a-pull-request-must-be-and-who-merges-it).

## Keeping these pages whole

`node scripts/contributing-maps.mjs`, part of `npm run lint`, checks that every
top-level directory is named on this page, that every `src/*.ts` file is on
[The compiler](compiler.md), and that every entry of `runtime/` is on
[The runtime](runtime.md). It fails on a name that is missing, and on a name
that no longer exists.
