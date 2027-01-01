# Architecture

`nish` is an ahead-of-time compiler from a strictly static subset of
TypeScript to textual LLVM IR, written in that subset itself (`src/`) and built
by its own previous release. It has its own lexer and parser, rejects everything
dynamic (`any`, prototypes, `eval`, exceptions, a
garbage collector), and emits `.ll` files that clang / llc turn into native
binaries, wasm, or N-API modules. If it compiles, every value has one fixed,
known memory layout; there is no interpreter and no GC anywhere in the
pipeline.

The full description lives in **[`docs/ARCHITECTURE.md`](../docs/ARCHITECTURE.md)**
and is not duplicated here. This file is the map of where to look.

## The pipeline in one screen

```
nish a.ts b.ts [-o out/] [--link exe]                             src/compile.ts
   │
   ▼
Compilation                                                            src/driver/compilation.ts
   ├─ load (per module, transitively through imports; each file once)
   │    ├─ Phase A  lex, parse   one Node class, dense ids              src/syntax/lexer.ts, parser.ts
   │    ├─ Phase 0  validate     forbidden-syntax sweep, hard fail      src/checker/validator.ts
   │    └─ Phase B1 signatures   functions, classes, interfaces, imports src/checker/checker.ts
   ├─ check
   │    ├─ Phase B1b bind imports to the exporters' signatures
   │    └─ Phase B2 bodies       statements/expressions, switch on kind  src/checker/statements.ts, expressions.ts
   ├─ emit
   │    ├─ Phase C0 attributes   program-wide purity/escape/loop fixpoint src/analysis/attributes.ts
   │    └─ Phase C1 IR text      one module per source file             src/codegen/emit.ts
   └─ interop sidecars           --emit-header / --emit-dts / --emit-napi src/interop/*.ts
   │
   ▼
.ll files ──▶ scripts/build.sh + runtime/*.c ──▶ native binary / .wasm / .node
```

## The rules that shape every change

- **The checker records, the emitter reads.** Everything the emitter needs is
  written into the side tables of `src/checker/program.ts`, arrays indexed by
  `Node.id`; the emitter never re-derives a type. `src/codegen/` has no
  diagnostics; an unexpected node there is an internal
  error (exit 70).
- **Dispatch, not `if` chains.** The validator, checker and emitter each
  dispatch through a central `switch` on the node kind. A construct is added as
  an entry in each, mirrored across the layers.
- **No attribute without a proof.** `src/analysis/attributes.ts` may only emit
  an LLVM attribute (`readnone`, `willreturn`, `nounwind`, `dereferenceable`,
  `nsw`) that the whole-program fact fixpoint justifies, with the reason
  written next to the code. See "Attribute soundness rules" in
  `docs/ARCHITECTURE.md`.
- **Layout changes are two-sided.** A struct layout lives in
  `src/codegen/runtime.ts` and `runtime/runtime.c` / `runtime/nish.h`;
  they change in the same commit and a layout test grows with them.
  `tests/run.js` fails when the runtime symbol table disagrees between them.
- **A new type kind is checked at every depth.** Before review, put it
  everywhere a value can sit: a field, an array element, an inline array, a
  `Result` arm, a generic argument, a `Map` value, a parallel or task capture.
  At each of those depths, check every place a type is laid out, aligned,
  zeroed or described. That means the layout in `src/checker/structs.ts` and
  `src/analysis/inline-arrays.ts`, the slot accesses in `src/features/parallel/emit.ts`,
  `src/checker/result.ts`, the Node defaults (`fillZero` in `src/emit-ts/records.ts`
  and `runtime/core/arrays.mjs`), and the bridges: `cType`, `cFieldType` and
  `tsKeyword` in `src/interop/abi.ts`, and `wasmSkipReason`. A
  depth left out is a heap overflow, an unaligned payload, a header `void *`
  or a hole under Node.
- **The runtime has a budget per translation unit.** Every `.text*` section of
  `clang -Oz -c <file>`, summed, for each of the runtime's translation units.
  A wasm object has no `.text`, so `runtime-wasm.c`, and the threaded wasm32
  builds of the parallel and cross units, are held on their `CODE` section
  instead. `tests/runtime-budgets.js` holds every ceiling, and
  `docs/wp7-runtime.md` the measurement behind each:

  | Unit | What it holds |
  | --- | --- |
  | `runtime/runtime.c` | the core every program touches, a closed set |
  | `runtime/runtime-text.c` | strings and number formatting, freestanding so a wasm module links it too |
  | `runtime/runtime-os.c` | the syscall wrappers: files, directories, processes, the environment |
  | `runtime/runtime-parallel.c` | dividing a range of work across threads |
  | `runtime/runtime-cross.c` | the copies of a task's, a map's, a channel's or a guard's strings and arrays across arenas, and a map element kept as its chunk rewinds |
  | `runtime/runtime-region.c` | the arenas a program makes and frees one at a time |
  | `runtime/runtime-async.c` | the executor `spawn` and `nish:async`'s waits park tasks on, only for a program whose IR declares one of its functions |
  | `runtime/runtime-host.c` | the wall clock, entropy, file times, signals |
  | `runtime/runtime-term.c` | stdin and the terminal of `nish:term` |
  | `runtime/runtime-net.c` | the sockets of `nish:net`: addresses, non-blocking TCP and UDP, the readiness loop |
  | `runtime/runtime-uring.c` | the io_uring rings under those sockets |
  | `runtime/runtime-shm.c` | the shared-memory regions of `nish/sync/shm` |
  | `runtime/runtime-sandbox.c` | the confinement `--sandbox` applies |
  | `runtime/runtime-bytes.c` | the byte-class runs of `nish/bytes` |
  | `runtime/runtime-simd.c` | the vector byte searches, and the SSE4.1 rounding of `Math.floor` and its kin |
  | `runtime/runtime-aes.c`, `runtime-sha256.c`, `runtime-chacha20.c` | AES-GCM, SHA-256 and ChaCha20 on the CPU's own instructions |
  | `runtime/runtime-checksum.c` | CRC-32 and Adler-32 on the CPU's own instructions |
  | `runtime/runtime-wasm.c` | the wasm module's runtime, its `CODE` section measured with threads on |
  | `runtime/sqlite/nish-sqlite.c` | the shim over SQLite, measured less `sqlite3.c` |

  They are apart so that a new builtin in one area cannot move another's
  number; the source bytes of any of them are history rather than a limit.
  `tests/run.js` measures every one on every run (`node tests/run.js budget`),
  so a PR that touches the runtime does not depend on a reviewer remembering to
  report a size. Raising a ceiling takes a fresh measurement written into
  `docs/wp7-runtime.md` §"Runtime additions and budget"; the core's should come
  down over time, the others rise with their surface. **When an addition does
  not fit, split the unit when the addition is a separate area; otherwise
  raise its ceiling with a measurement.** Of `runtime/sqlite/`, only
  `sqlite3.c` is outside this: it is SQLite's vendored amalgamation, never
  edited. `scripts/build.sh` compiles the folder only for a link whose IR
  declares an `sqlite3_*` or `nishsqlite_*` function
  (`runtime/sqlite/README.md`). `runtime/gfx/nish-gfx.c`, the shim over
  wgpu-native and SDL3, has no ceiling either.
- **A link line names the runtime through `scripts/build.sh`.** It compiles
  the other units beside any `runtime.c` it is handed, which is what keeps
  `nish --link`, the published package and every recipe in the documents
  correct with one file named. A direct `clang` line names them all.
- **A new runtime unit is named in each of these, in the same commit:** the list
  in `scripts/build.sh` that pairs units with `runtime.c` (without it every
  `--link` fails on an undefined symbol), `RUNTIME_C` and the `npm pack` check
  in `tests/run.js`, the link line in `tests/nish/run.ts`, the `nish run` cache
  key in `src/driver/run-cache.ts`, the unit lists in `scripts/fuzz.sh` and
  `tests/differential/soundness.js`, a `*_TEXT_BUDGET` of its own in
  `tests/runtime-budgets.js`, and the table above. `package.json`'s `files` already ships all of
  `runtime/`. A plan whose stage may split the runtime must give that stage
  `scripts/build.sh`.
- **The name lives in one file.** `src/driver/branding.ts` is the only source file
  that spells the project's name. Every string the
  compiler prints builds it from `LANGUAGE` / `CLI` there; prose is exempt, and
  the `nish_` prefix on the runtime's C symbols is ABI rather than branding:
  it is frozen and a rename does not follow it. See "Where the name lives" in
  `docs/ARCHITECTURE.md`.
- **The language is the reference.** `docs/LANGUAGE.md` is normative and every
  rule there cites the test case that proves it; the `docs/wp*.md` notes are
  historical, and where they disagree LANGUAGE.md wins.

## A `std/` resource

**A `std/` resource owns its native handle and closes with `using`.** With
one owner it holds the object directly, a pointer natively and a `HostHandle`
on `wasm32`, as a [handle class](../docs/LANGUAGE.md#a-handle-class-a-class-that-owns-a-cptr):
one field load and the direct call, and no use after close, proved with no
runtime check. It holds a table id only for an object that is shared, kept in a
collection or owned by the JS side, as `std/sqlite.ts` does (a use after
close answers `MISUSE`). A bare `close()` is not the standard for a new
module.

What an author meets:

- It may own several fields: `CPtr`s, opaque `declare class`es, `HostHandle`s
  and other handle classes. They close in the reverse of their declaration
  order, so declare first what must close last.
- It opens through a factory, a top-level function or `const` arrow returning
  `X`, `X | null` or `Result<X, E>`: Nish has no static methods.
- A callee borrows it through a parameter of its type and never copies,
  stores or returns it.
- The entry module exports no handle class and no function that names one
  (NL2827); a library module may.
- Its `std/<name>.wasm32.ts` twin owns a `HostHandle` where the native file
  owns a pointer, each in a `private` field: the pair's public members must
  match (NL3063).

## A `std/` module that implements an RFC

**A `std/` module that implements an RFC lands spec-first**, its vector spec
before its code ([`contracts/README.md`](../contracts/README.md)), and a change to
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

## Where to read next

| Question | Document |
| --- | --- |
| How do I add a construct? | `docs/ARCHITECTURE.md` → "How to add a construct" (the checklist) |
| What does the language allow, exactly? | `docs/LANGUAGE.md` |
| What IR does construct X compile to today? | `docs/IR_COOKBOOK.md` (regenerated by `docs/cookbook/regen.sh`) |
| Which ABI guarantees do the tests pin? | `docs/ARCHITECTURE.md` → "ABI contracts and the tests that guard them" |
| Why is attribute Y sound? | `docs/ARCHITECTURE.md` → "Attribute soundness rules", and the comment beside the code |
| Why is the semantics different from JavaScript here? | `docs/FAQ.md`, `docs/wp13-differential.md` |
| What is the plan and who owns what? | `docs/MASTER_PLAN.md` (§7 conventions, §8 agent brief); each package's open stages are sub-issues under the [Roadmap issue](https://github.com/amritk/nish/issues/1849) |
| How does the harness work? | `.claude/testing.md`, then `docs/ARCHITECTURE.md` → "Test harness" |

## Repository layout

```
src/                 the compiler, in Nish, built by the last release (see selfhost.md)
  compile.ts         the `nish` command: flags, output planning, exit codes
  driver/            loading modules, resolving imports, options, caches, --watch, upgrade
  support/           string, map and path helpers, the internal-error report
  syntax/            tokens, lexer, nodes, parser
  diagnostics/       the sink, the registry of NLxxxx codes, --fix
  checker/           Phase 0 validator, types, scopes, declarations, bodies; side tables in program.ts
  analysis/          bounds proof, ranges, escape, attributes, panic sites
  contracts/         the caller, window and fault contracts
  capabilities/      what each builtin can reach, the lockfile, reserved C symbols
  codegen/           the IR emitter, the runtime ABI table, targets, debug info
  features/          one folder per language feature, check.ts beside emit.ts
  emit-ts/           --emit-ts
  portability/       --warn-portability
  interop/           C header, .d.ts, wasm loader and N-API sidecars
  tools/             c-import, proto and schema generators
  dump/              --emit-checked, the test oracles' entry points
  break/             nish break
std/                 the standard library, in Nish
runtime/             the C units in the table above, nish.h, nish.d.ts (the builtins, for
                     npm run check), and the JavaScript side: shim.mjs and core/ (the Node
                     twin), page*.mjs (a wasm page), async.mjs, vite.mjs
bin/                 the npm command, which hands over to the prebuilt native compiler
scripts/             build.sh (clang/LTO profiles), bootstrap.sh, fetch-seed.sh, smoke.sh,
                     the lint checks and the gen-* generators
tests/               run.js + cases/ (goldens), link/, ir/, layout/, differential/, self/,
                     wordings/, nish/, driver.c, runtime-test.c
contracts/ specs/    the RFC contracts and vector specs, with the RFC texts in rfcs/ and
                     the tests that pin them in test/spec/
examples/ demos/     Nish programs: the README's, the smoke test's, the built gfx gallery
playground/ web/     the pages that compile Nish in a browser
bench/               Nish / C / Rust suite that writes docs/BENCHMARKS.md
docs/                LANGUAGE, ARCHITECTURE, IR_COOKBOOK, FAQ, INSTALL, MASTER_PLAN, guide/,
                     reference/ (generated), security/, wp*.md design notes
schemas/ skills/     the JSON schemas, and the writing-nish skill the package ships
changelog/           one JSON file per release
tools/               gdb and lldb helpers
biome-plugins/       the no-function-declaration lint rule
.claude/             these guidelines
```
