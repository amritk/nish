# Nish compiler architecture

How `nish` is put together: the pipeline, the side-table design that
keeps the checker and the emitter apart, the extension points for adding a
construct, the ABI contracts and the tests that guard them, the rules that
make every emitted LLVM attribute sound, and the build profiles. Read
[LANGUAGE.md](LANGUAGE.md) for what the language is and
[IR_COOKBOOK.md](IR_COOKBOOK.md) for what it compiles to.

## The pipeline

The compiler is `src/`, written in Nish (the Nish-0 subset of
[wp14-selfhost.md](wp14-selfhost.md)), and it is the only implementation.
It is built by the previous release, the *seed* (see
[Bootstrapping](#bootstrapping) below), and nothing in it runs on Node.

```
nish a.ts b.ts [-o out/] [--link exe] [--emit-header a.h ...]      src/compile.ts
   │
   ▼
Compilation                                                            src/driver/compilation.ts
   ├─ load (per module, transitively through imports; each file once)
   │    ├─ Phase A  parse        tokens, then one Node tree              src/syntax/lexer.ts, src/syntax/parser.ts
   │    ├─ Phase 0  validate     forbidden-syntax sweep, hard fail       src/checker/validator.ts
   │    └─ pass 1   signatures   functions, classes, interfaces, imports src/checker/checker.ts
   ├─ check
   │    ├─ pass 1b  bind imports to the exporters' signatures
   │    ├─ reject external-symbol clashes across modules
   │    └─ pass 2   bodies       one switch per syntactic category       src/checker/statements.ts, src/checker/expressions.ts
   ├─ emit
   │    ├─ Phase C0 attributes   program-wide purity/escape/loop fixpoint src/analysis/attributes.ts
   │    └─ Phase C1 IR text      one module per source file             src/codegen/emit.ts
   └─ interop sidecars           --emit-header / --emit-dts / --emit-napi src/interop/*.ts
   │
   ▼
.ll files ──▶ scripts/build.sh + runtime/*.c ──▶ native binary / .wasm / .node
```

| Stage | File(s) | Responsibility |
| --- | --- | --- |
| CLI | `src/compile.ts`, `src/driver/options.ts`, `src/support/ice.ts` | Flag parsing, output planning (`-o file.ll`, `-o dir/`, `--link exe` intermediates, every directory in the way made with `mkdirSync`), running `bash scripts/build.sh` through `spawnSync` for the link, exit codes (0 ok, 1 compile error, 2 usage, 3 toolchain, 70 internal). `ice.ts` prints the internal-error report a broken invariant exits 70 with. |
| Compilation | `src/driver/compilation.ts` | Owns every `ModuleUnit` of one program: loads roots and imports (keyed by resolved path, so cycles terminate), runs the checker passes in the right order, rejects symbol clashes, runs the attribute analysis over all modules, emits one `.ll` per module, and computes output stems. It does not decide where output goes; `compile.ts` writes it. |
| Parser | `src/syntax/tokens.ts`, `src/syntax/lexer.ts`, `src/syntax/nodes.ts`, `src/syntax/parser.ts`, `src/syntax/parents.ts` | The compiler's own scanner and parser. The tree is one `Node` class with a `kind: NodeKind` discriminant and dense ids; the child layout per kind is written beside each kind in `nodes.ts`. A syntax error is a diagnostic like any other. |
| Validator | `src/checker/validator.ts` | One pre-order walk, dispatched by a `switch` on the node kind; decides everything from syntax alone (no types, no scopes). What is here is forbidden by design; what the checker refuses with `Unsupported ...` is merely not implemented yet. Defence in depth: it sees nodes the checker never visits. |
| Types | `src/checker/types.ts`, `src/checker/annotations.ts` | A type is an `i32` interned in the compilation's one `TypeTable`, so type equality is an integer compare. `types.ts` holds `llvmType`, `alignOf`, `assignable` and the numeric predicates (two types are the same type when their ids are equal); `annotations.ts` turns a written annotation into a type id. |
| Checker | `src/checker/checker.ts` + `declarations.ts`, `structs.ts`, `constants.ts`, `assignment.ts` (definite assignment), `statements.ts`, `expressions.ts`, `members.ts`, `arrays.ts`, `builtins.ts`, `result.ts`, `generics.ts`, `bounds.ts`, `symbols.ts`, `context.ts`, `module-storage.ts` (WP50's module storage: which top-level `new` is storage, and the rules that keep its bytes where a page finds them) | Pass 1 collects signatures and struct layouts; pass 1b binds imports; pass 2 checks bodies. Every statement and expression goes through the central `switch` of its category (see below) and its type is recorded in a side table. |
| Diagnostics | `src/diagnostics/diagnostics.ts`, `src/diagnostics/codes.ts` | The `file:line:col: error: message` summary, the caret excerpt and the `--json` object; `codes.ts` is the hand-kept registry of every diagnostic code. |
| Attributes | `src/analysis/attributes.ts` | Per-function facts (loops, memory effect, escapes, pointer-parameter facts, allocation facts) and the call-graph fixpoint that turns them into LLVM attributes, arena scopes, and stack slots. Runs over the whole program at once. |
| Escape analysis | `src/analysis/escape.ts` | Per allocation site (`new`, object literal, array literal, `new Array<T>(<literal>)`, `Ok(v)` / `Err(e)`): does the value stay `local`, is it `returned`, or does it `leak`? Decides stack allocation and feeds the arena-scope facts (WP6). |
| Target | `src/codegen/target.ts` | The `--target` table: canonical triples, their aliases, `host` resolution from `process.platform`/`arch`, and the clang 18 data-layout string written into the module header (WP9). |
| Emitter | `src/codegen/emit.ts` + `util.ts`, `ops.ts`, `control.ts`, `strings.ts`, `arrays.ts`, `classes.ts`, `builtins.ts`, `result.ts`, `tbaa.ts`, `debug.ts`; `src/features/collections/emit.ts` | Lowers the checked program to IR text: module assembly, function setup, `declare`s for imports, the `@main` wrapper, the runtime prelude, and dispatch to per-construct lowerings. Contains no user-facing error handling. |
| IR builder | `src/codegen/ir.ts` | `IRModule`, `IRFunction`, `IRBlock`: named blocks, hoisted allocas, SSA temp numbering (`%0` is always the first temp because every block and parameter is named), attribute-group interning. |
| Runtime ABI | `src/codegen/runtime.ts` | The `declare` lines, attributes, and memory effects of every runtime symbol and intrinsic (the `RuntimeTable`); the IR text of the inline arena allocator; the `%struct.nish_arena` / `%struct.nish_array` layouts. |
| Runtime | `runtime/runtime.c`, `runtime/runtime-text.c`, `runtime/runtime-os.c`, `runtime/runtime-host.c`, `runtime/runtime-parallel.c`, `runtime/runtime-cross.c`, `runtime/runtime-net.c`, `runtime/runtime-simd.c`, `runtime/runtime-aes.c`, `runtime/runtime-sha256.c`, `runtime/runtime-chacha20.c`, `runtime/runtime-term.c`, `runtime/runtime-bytes.c`, `runtime/runtime-checksum.c`, `runtime/runtime-sandbox.c`, `runtime/runtime-shm.c`, `runtime/runtime-region.c`, `runtime/nish.h`, `runtime/runtime-wasm.c` | The C implementation, in seventeen translation units so that each carries its own code-size ceiling. `runtime.c` is what every program touches whatever it does: the chunked bump arena with marks (`nish_arena_mark` / `release` / `used`), `Math.random`, `process.argv`, array growth and `nish_alloc_array` (the host entry the wasm loader uses), the bounds-check and division panics. `runtime-text.c` holds strings and number formatting, including the shortest round-trip `f64` formatter; it is freestanding, so a wasm module that uses strings links it too. `runtime-os.c` is everything that wraps a system call — `process.exit`, files, directories, subprocesses, `getenv`, the monotonic clock, `process.platform` / `arch` — which is the surface that grows as the language reaches further into the operating system. The header is the public C ABI for both, and it defines one `static inline`, `nish_cpath`, which every path, name and spawn argument the runtime hands the OS goes through, so a string holding a NUL names nothing ([docs/security/runtime.md](security/runtime.md), RT-3); it is written with `__builtin_strlen`, so the header still includes no libc header and still compiles for wasm32. `runtime-host.c` holds the host primitives (the wall clock, entropy, file times, signals) and the ownership and executability checks `nish_lstat_owner_mode`, `nish_euid` and `nish_is_executable` (RT-9). `runtime-parallel.c` divides a range of work across threads, `runtime-cross.c` copies the strings and arrays a task answers, a channel sends or a `Mutex` keeps out of the arena they were made in, `runtime-net.c` holds the sockets of `nish:net`, `runtime-simd.c` and `runtime-aes.c` the vector text search and AES-GCM, `runtime-sha256.c` the SHA-NI and ARMv8 SHA-256 block kernel behind `sha256Compress`, `runtime-chacha20.c` the AVX2 and NEON keystream kernel behind `chacha20XorInto`, `runtime-term.c` the stdin reads and terminal calls of `nish:term`, `runtime-bytes.c` the byte-class runs of `nish/bytes`, `runtime-checksum.c` the CRC-32 kernels of `nish/compress/checksum` (PCLMULQDQ folding on x86-64, the CRC32 instructions on AArch64), `runtime-sandbox.c` the confinement `--sandbox` applies before `main` runs, and `runtime-shm.c` the named shared-memory regions, slot atomics and futex wait of `nish/sync/shm` ([docs/security/shm.md](security/shm.md)), and `runtime-region.c` the regions a program makes, enters, leaves and frees one at a time ([docs/security/runtime.md](security/runtime.md), RT-41 to RT-47). `runtime-wasm.c` is the freestanding subset (arena over linear memory, arrays, panics) for the wasm profiles, plus compiler-rt's `__multi3`, which `scripts/build.sh` compiles alone and links like an archive member into a module whose checked `i64` or `i128` multiply calls it, since the wasm links carry no compiler-rt: a panic traps under `--profile wasm`, and under `wasm-host` a program with module storage or a host module calls the page's `nish.panic` import instead. `runtime/shim.mjs` is the Node-side twin used by the differential tests. `runtime/nish.d.ts` declares the builtins so that `tsc` can type-check a Nish program. `runtime/sqlite/` is SQLite's amalgamation, vendored byte for byte, which `scripts/build.sh` compiles only for a link whose IR declares an `sqlite3_*` or `nishsqlite_*` function; it carries no size ceiling ([runtime/sqlite/README.md](../runtime/sqlite/README.md)). |
| Interop | `src/interop/abi.ts`, `header.ts`, `dts.ts`, `wasm.ts`, `napi.ts` | C header, wasm `.d.ts` and its loader, and N-API shim generators, all derived from the same checked signatures the IR was emitted from. |
| Host modules | `src/features/module-storage/host.ts` | WP50's host modules: a page's own TypeScript file, named by `--host` or the root `package.json`'s `nish.host`, whose exported functions a wasm module imports. It is lexed, not parsed as TypeScript: exported signatures, enums and `HostHandle` aliases are kept, every body is blanked as balanced brackets with offsets unchanged, and a regex or JSX is refused (NL3049). The kept functions become foreign declarations with the `wasm-import-module` attributes; what cannot cross is refused before the types resolve. |
| TypeScript reading | `src/emit-ts/emit-ts.ts` + `edits.ts`, `numbers.ts`, `strings.ts`, `records.ts`, `control.ts`, `storage.ts` | `--emit-ts <dir>`: the checked program written back out as TypeScript Node runs. The composer (`edits.ts`) splices each node's source span with what the numbers, strings, records and control rows rewrite; `emit-ts.ts` decides where each module goes and what its imports name. `storage.ts` writes `nish-storage.ts`, the module storage as one `ArrayBuffer` laid out as `layout` says, with a record storage's fields as accessors over the heap's views, so a page runs the same against this reading as against the wasm build. |
| Dumps | `src/dump/dump.ts`, `src/syntax/ast-text.ts`, `src/dump/checked.ts`, `src/dump/ast.ts`, `src/dump/tokens.ts` | The `--emit-checked` and `--emit-ast` text, and the one-file entry points the self-hosting goldens and oracles spawn. |
| Packages | `src/driver/manifest.ts`, `src/support/paths.ts`, `src/checker/nish-modules.ts`, `src/checker/std-modules.ts` | Module resolution: the root and dependency `package.json` reads (the `nish` export condition, `engines.nish`, and the root's `nish` field with `noPanic`, `capabilities` and `host`), the `nish:` builtin modules, and the `nish/` standard-library modules. |
| Panics and capabilities | `src/analysis/panics.ts`, `src/capabilities/capabilities.ts`, `src/capabilities/report.ts` | Every panic site with its kind (`--emit-panics`, `--deny-panics` / `noPanic`), and the capability each builtin reaches, carried over the call graph by the attribute fixpoint (`--emit-capabilities`, `--capabilities`, and the `--allow` / `--deny` policy `src/driver/compilation.ts` enforces). |
| Warnings | `src/portability/` | The NL8xxx portability rows (`--warn-portability`). The NL9xxx performance warnings are reported from the checker's own passes. |
| Fixes | `src/diagnostics/fix.ts` | `nish --fix`: applies the machine-applicable edits diagnostics carry and compiles again until none is left. |
| Build | `scripts/build.sh`, `size-report.sh`, `smoke.sh`, `bootstrap.sh`, `fetch-seed.sh` | The clang/LTO profiles, the size table, the example smoke test, and the seeded build of the compiler itself. |
| Tests | `tests/run.js` + `tests/{cases,link,ir,layout,self}`, `tests/runtime-test.c`, `tests/driver.c` | Goldens, native round trips, link tests, ABI guards, memory checks, interop, exit codes, packaging, the bootstrap, benchmark checksums. |
| Differential tests | `tests/differential/{run,lib,fuzz}.js`, `tests/differential/corpus/`, `tests/differential/goldens/`, `runtime/shim.mjs` | Every whole program compiled natively and compared, byte for byte, with its frozen JavaScript rewrite run under Node; a seeded random-program fuzzer (WP13). |
| Bench | `bench/run.mjs`, `bench/*.{ts,c,rs}`, `bench/rss.c`, `bench/ffi.mjs` | The Nish / C / Rust suite that writes `docs/BENCHMARKS.md` (WP9), and the interop batching benchmark (WP8). |

### Bootstrapping

`src/` is a Nish program, so building it needs a Nish compiler: the last
released `nish` binary, which is the seed. `scripts/fetch-seed.sh` downloads
that release's tarball into `build/seed/`, and `NISH_BOOTSTRAP=<path>`
points at another one. `scripts/bootstrap.sh` (what `npm run build` runs)
builds the chain:

```
seed ──▶ stage1 (src/ built by the seed) ──▶ stage2 (src/ built by stage1) = build/nish
                                                └─▶ stage3 (src/ built by stage2), --verify only
```

`--verify` asserts `IR(stage1) == IR(stage2)` and stage3 == stage2 byte for
byte. `IR(seed) == IR(stage1)` is reported and not asserted: it asks whether
the codegen has changed since the release, and a codegen change is expected
to move it.

The consequence for every change is the **rolling freeze**: `src/` may
*use* in its own source only what the seed compiles. A new construct is
implemented in `src/` and may be written inside `src/` from the next
release on. CI checks the freeze by building stage1 from the released seed at
all: in the `test` job on a pull request, and in the `bootstrap` job, on every
platform with a seed, before a release.

## Side tables: the checker records, the emitter reads

The checker never rewrites the AST and the emitter never re-derives a type.
Everything the emitter needs is written into `CheckedProgram`
(`src/checker/program.ts`), in arrays indexed by `Node.id`, so that no node is ever
mutated. The parser hands out dense ids as it builds the tree, so each
table's size is known before the checker starts:

| Table | Key | Value | Who writes | Who reads |
| --- | --- | --- | --- | --- |
| `nodeTypes` | any expression node | its type id | every expression checker | `typeOf` in every lowering |
| `nodeLocals` | identifier node | the `Local` it refers to (parameter or local slot) | identifier/assignment checkers | identifier lowering (SSA value vs. `load` from a slot), escape analysis |
| `nodeConstants` | identifier node | the module constant it names, when it is not a variable | identifier checker | constant lowering |
| `nodeCallees` | call node | the `FunctionSig` called (free functions and methods) | call checkers | call emission, call-graph facts |
| `nodeBuiltins` | call or identifier node | the canonical builtin a `nish:` import resolved to | import binding, call checkers | builtin lowering |
| `nodeCoercions` | expression node | the type a class value *was* where an implemented interface is expected | contextual-type check | one `bitcast` at the use site |
| `nodeCaseValues`, `nodeEnumValues` | `case` label / enum member node | the folded constant | `constants.ts` | `switch` and enum lowering |
| `nodeProvenIndex`, `nodeProvenClamp` | index and `substring` bound nodes | the bounds analysis proved it in range | `bounds.ts` | `emit-arrays.ts`, `emit-strings.ts`, and the attribute pass |
| `structs`, `functions`, `imports`, `exports`, `entryMain` | – | struct layouts, signatures in source order, import bindings, exported names, the entry `main` | pass 1 / 1b | GEP indices, `sizeof`, `dereferenceable`, function emission, `declare`s, the `@main` wrapper |

Consequences:

- The emitter can assume every node it sees is valid, so the `emit-*.ts`
  modules have no diagnostics at all; an unexpected node there is an internal
  error (`panic`, exit 70), never a user error.
- Whole-program facts live *outside* the AST: `analyzeFunctions` returns a
  `FactsTable` over every module, and the emitter of each module reads the
  same table, which is why an importer's `declare` carries exactly the
  exporter's attributes (`tests/link/*` check this attribute for attribute).

### Dispatch

Both phases dispatch through one central `switch` on the node kind per
syntactic category (wp14 §3a D2), and the family modules hold the handlers:

| Checker (`src/`) | Emitter (`src/`) | Switches on |
| --- | --- | --- |
| `checkStatement` (`statements.ts`) | `Emitter.emitStatementKind` (`emit.ts`) | statement kind |
| `checkExpression` (`expressions.ts`) | `Emitter.emitRawExpression` (`emit.ts`) | expression kind |
| binary and unary operators (`expressions.ts`) | `emitBinary`, `emitUnary` (`emit-ops.ts`) | operator token |
| `checkMemberAssignment` (`members.ts`), `checkIndexAssignment` (`arrays.ts`) | `emitAssignment` (`emit-ops.ts`), `emitFieldAssignment` (`emit-classes.ts`), `emitElementAssignment` (`emit-arrays.ts`), `emitCompoundAssignment` (`emit-control.ts`) | kind of the assignment *target* (`p.x = v`, `a[i] = v`) |
| `checkMember`, `checkMethodCall` (`members.ts`), then `checkArrayProperty`, `checkStringProperty`, `checkResultProperty` | `emitMethodCall` (`emit-classes.ts`), `emitArrayMethodCall`, `emitStringMethodCall`, `emitResultProperty` | receiver type kind (`string`, `array`, `struct`, `result`) |
| `checkBuiltinCall`, `checkNamespaceProperty` (`builtins.ts`) | `emitBuiltinCall`, `emitIdentifierBuiltinCall`, `emitNamespaceProperty` (`emit-builtins.ts`) | dotted name (`console.log`, `Math.*`, `process.exit`) or bare builtin, consulted only when no user function has that name |

A function reference is a tag that a dispatcher switches on, never an
address, so there are no tables of closures: the emitter is one `Emitter`
class that the family modules are handed, and a new construct is a new
`case` in the switch plus a function in its family. An arrow passed to a
function-typed parameter may read its enclosing function's `const` locals
and parameters (2026-10-30); each capture is one more argument of a direct
call (`generics.ts`, `liftArrow`), and the analyses read it as that: an
argument to the arrow, at its parameter for the capture (`captureTarget`, the
attributes table below). An arrow stored as a value that reads the same
captures is a closure (WP93 S4): a function type some closure is stored as is
`{ i32, [N x i64] }`, the tag and the copies inline (`fnrefs.ts`,
`closureFits`; `emit-fnrefs.ts`), and the dispatcher hands the slots to the
lifted function as its extra arguments; a type no closure is stored as stays
an `i32`. There is no environment struct and no indirect call, so the
analyses cannot follow a call through a closure to the captures it reaches:
they count its captures as escaped where it is made and the call as a shared
write past the caller's parameters (`attributes.ts`). Every caller of a
function that makes such a call inherits the write, so neither a closure nor a
helper that calls one runs in a task or a parallel body.

Narrowing is `narrow` in `expressions.ts`, which `T | null` guards and
`result.ts`'s `narrowResultTest` both go through.

## How to add a construct

The checklist every work package follows (MASTER_PLAN.md §7). A construct is
implemented once, in `src/`, and the tests, the rule and the changelog line
are what make it part of the language. Under the rolling freeze
([Bootstrapping](#bootstrapping)) `src/` may not *use* the construct in its
own source until the seed compiles it, which is the next release.

1. **Decide the rule and the lowering first.** Write the TypeScript snippet
   and the IR you expect by hand; check it with `llvm-as` and
   `opt -passes=verify`. State the construct's **TypeScript reading**: what
   the same source means when it runs as TypeScript under Node. It is
   identical (A), or native stops where TypeScript carries on (B), or it
   differs and you give the TypeScript that means what Nish means (C). A
   construct with no TypeScript reading is not added, and a C construct needs a
   measured reason. Taking JavaScript's meaning is never worth a cost to the
   native build: where it is slower, Nish's meaning stays and the difference
   is a C row. The classes and the ledger of every C row are in
   [wp33-round-trip.md](wp33-round-trip.md) §2, §3 and §6. A B or C construct
   ships its `--emit-ts` translation (`src/emit-ts*.ts`) and a fixture under
   `tests/emit-ts/`, so `node tests/run.js emit-ts` runs it both ways; one
   that cannot be written yet is refused with an `NL40xx` code, never
   written with JavaScript's meaning.
2. **Parser and validator.** New syntax needs a `NodeKind` member in `src/syntax/nodes.ts`
   (with its child layout written beside it) and a production in
   `src/syntax/parser.ts`. If the construct can *never* be compiled, add a rule to
   `src/checker/validator.ts` and a `tests/cases/reject_<x>.ts` + `.err`. If it is
   merely unsupported today, leave the validator alone: the checker's
   `Unsupported ...` fallback covers it.
3. **Types.** New type? Add its id or kind to `src/checker/types.ts` and extend
   `llvmType`, `alignOf` and `assignable` there, the annotation
   resolver in `src/checker/annotations.ts`, and `cType` / `tsKeyword` in
   `src/interop/abi.ts`. A numeric type also touches `isNumeric` plus
   `isInteger` (and `isUnsigned`/`intBits` for an integer width) or `isFloat`,
   the constant encoding in `numericConstant` (`src/codegen/ops.ts`), `wasmType` and
   the bridging decision in `src/interop/wasm.ts`, the scalar readers and
   boxers in `src/interop/napi.ts`, and the basic-type table in
   `src/codegen/debug.ts`. The N-API tables are the ones to remember: a type with no
   row there does not make the shim refuse a signature that mentions it, it
   makes the shim leave that function out of the addon, which is how `u8`,
   `u16`, `u32`, `u64` and `f32` were unbridged for as long as they were.
4. **Checker.** Add a `case` to the category's `switch` and write the handler
   in the matching family module (or a new one); record every type and binding
   the emitter will need in the `CheckedProgram` side tables; give every
   rejection a message that names the construct. A statement that cannot fall
   through returns `true` from `checkStatement`.
5. **Diagnostics.** A new diagnostic is an entry added by hand to
   `src/diagnostics/codes.ts`, with the number its plan reserves, or else the
   next free number in its band that no plan reserves; never renumber or reuse a
   code. `scripts/gen-diagnostic-codes.mjs` prints those free numbers and writes
   nothing: `--check` validates the registry's format, that every code is unique
   and that no two plans reserve one. The diagnostic also needs a program that
   *reaches its words* (`tests/wordings/`, checked by
   `tests/diagnostic-coverage.js` inside `npm test`), or a line with a reason in
   `tests/wordings/unreachable.txt`.
6. **Emitter.** Add the `case` to `src/codegen/emit.ts` and the lowering to its
   `emit-*.ts` family; read only the side tables; name every new basic block;
   hoist allocas with `emitAlloca`; reference runtime symbols only through
   `useRuntime` so the declaration is emitted.
7. **Runtime.** New C symbol? Add it to the `RuntimeTable` in
   `src/codegen/runtime.ts` (signature, attributes, effect, `noreturn`), to the
   runtime, and to `runtime/nish.h`; `tests/run.js` fails if the three
   disagree. The runtime is five translation units: a symbol that wraps a
   system call for files, directories, processes or the environment goes in
   `runtime/runtime-os.c`, the wall clock, entropy, file times and signals in
   `runtime/runtime-host.c`, sockets in `runtime/runtime-net.c`, the range
   partitioner in `runtime/runtime-parallel.c`, and everything else in
   `runtime/runtime.c`. Any struct layout change touches `src/codegen/runtime.ts` and
   `runtime.c` in the same commit and extends a layout test. Keep each file
   within its budget — every `.text*` section summed, at `-Oz`, under the
   `*_TEXT_BUDGET` constant `tests/runtime-budgets.js` holds for it (3,684 bytes for
   `runtime.c` and 1,536 for `runtime-os.c` today; §2 of the master plan, and
   [wp7-runtime.md](wp7-runtime.md) for each measurement, why the ceilings are
   separate and why each moved). `node tests/run.js budget` measures every
   unit, so this is a check you can run rather than a number to remember;
   `clang -Oz -c <file> && size -A <file>.o` is the same measurement by hand.
   A link line names only `runtime.c`: `scripts/build.sh` compiles the other
   units beside it, and a direct `clang` line names them all.
8. **Attributes.** Tell the fact collector in `src/analysis/attributes.ts` what the
   construct does: memory effect (`readsMemory`, the callee symbols the
   `collect*Facts` methods record), escapes
   (`classifyUse`), loop boundedness (`isCountedLoop`). Never add an attribute
   you cannot cite a proof for; write the reason next to the code.
9. **Tests.** A golden `tests/cases/<name>.ts` + `.ll` (`npm run test:update`
   writes a missing golden), an `llvm-as` pass, a native round trip (`.out`,
   using `tests/driver.c`'s `test()` or an `export const main`), at least one
   `reject_*` case, and `.args` for flags. A new positive case moves the
   generated `tests/self/goldens/checked/<module>.txt` files, rewritten with
   `node tests/self/goldens.js --update` and never by hand; a case the pull
   request's base commit compiles differently, or refuses, needs its `DECLARED`
   entry in a file of its own under `tests/nish-cmp/`. A new builtin touches more
   files than this list names: `.claude/selfhost.md`, "Adding a builtin", has them
   all, the capability row in `src/capabilities/capabilities.ts` included.
10. **Docs.** Add the rule to [LANGUAGE.md](LANGUAGE.md) with the test-case
    citation, and a snippet to `docs/cookbook/` with a marker in
    [IR_COOKBOOK.md](IR_COOKBOOK.md). The cookbook is regenerated by
    `docs/cookbook/regen.sh` against `build/nish`, the compiler the change
    itself builds, so the entry is written in the same pull request as the
    construct rather than a release later. Teach the construct on its
    [user guide](guide/index.md) page, in the same pull request
    ([README.md](README.md#writing-a-guide-page) has the page rules). Any
    other change a user of Nish sees — a builtin or `nish:` module, a
    `std/` module, a CLI flag or exit code, an install step, a diagnostic a
    guide page shows — updates its guide page in the same pull request too,
    as [CLAUDE.md](../CLAUDE.md) states. The changelog entry is the
    commit message, its conventional subject and its body: `scripts/changelog-gen.mjs`
    writes `CHANGELOG.md` from the commits when a release is cut, so the
    file is never edited by hand.
11. **Security record.** Code an attacker's bytes reach — a `std/net` or
    `std/crypto` module, a `runtime/*.c` file, a builtin or `nish:` module
    that reads the network, the terminal or another process's output — ships
    with its record in [`docs/security/`](security/README.md#writing-a-record)
    in the same pull request: its Scope table names the files and functions,
    every finding is fixed with a test that fails before the fix or recorded
    as open or accepted, and the index's Areas row and totals move with it.
    `node scripts/security-scope.mjs` (in `npm test` and CI) refuses a
    `std/net`, `std/crypto` or `runtime/*.c` file that no record's scope
    names, unless the index lists it under "Not yet audited", and that list
    only shrinks.

## ABI contracts and the tests that guard them

Everything shared between the IR the compiler emits, the C runtime, and a
host is a contract that a test enforces:

| Contract | Defined in | Guarded by |
| --- | --- | --- |
| Arena state `%struct.nish_arena = { i8* buf, i64 off, i64 cap, i8* chunks }`, bumped directly by the inlined fast path. `off` and `cap` are `uint64_t` on the C side, never `size_t`: the IR says `i64` on every target, and under wasm32 a `size_t` pair would sit at bytes 4 and 8 instead of 8 and 16 | `src/codegen/runtime.ts` (`ARENA_TYPE`, `inlineAllocator`), `runtime.c` (`struct nish_arena`), `runtime-wasm.c`, `nish.h` | **alloc smoke** (`tests/ir/alloc-smoke.ll` + `alloc-smoke-main.c`): the `--runtime-decls` prelude plus an IR function that allocates twice is linked against `runtime.c` with LTO and must observe a 16-byte bump for two 12-byte objects (`tests/run.js`, section B). The offsets themselves are `_Static_assert`ed in both runtimes and, per target, in the header layout check that compiles `nish.h` for the host and for wasm32 |
| String `{ i64 len, i8 data[len], i8 0 }`, 8-aligned, immutable | `src/codegen/strings.ts`, `runtime.c` (`nish_str`), `nish.h` | `tests/runtime-test.c` (concat, eq, formatting), every `str_*` golden and native round trip |
| Array header `%struct.nish_array = { i64 len, i64 cap, i8* data }` | `src/codegen/runtime.ts` (`ARRAY_TYPE`), `runtime.c`, `runtime-wasm.c`, `nish.h`, `src/interop/wasm.ts` (offsets 0 / 16 on wasm32) | `tests/runtime-test.c` (`nish_array_grow`, `nish_alloc_array`), `arr_*` native round trips, `arr_bounds_panic` (exit 1 and message), the WP4/WP8 block of `tests/run.js` (a C driver's stack-built header, the wasm loader and the N-API addon agreeing on `examples/arrays.ts`) |
| Class/interface layout = clang's layout of the same C struct | `src/checker/structs.ts` (offsets, size, align) | **layout test** (`tests/layout/structs.ts` + `structs.c`): the runner reads each `nish_alloc_struct(i64 N)` from the IR and compares it with `_Static_assert(sizeof(struct X) == N)`; the C program is built with `-Wall -Wextra -Werror`, fills every struct through the C definition, and reads each field back through compiled getters |
| Element storage of an array: `sizeof(T)` per slot, and for a *record* element type (an `interface` nobody implements, WP15 §2a) the records themselves end to end, at clang's array stride | `src/checker/program.ts` (`inlineElementStruct`, `elementStride`), `src/codegen/arrays.ts`, `runtime.c` (`nish_array_grow`, `nish_alloc_array` take `elem_size`), `nish.h`, `src/interop/header.ts` (the element note per prototype) | the same **layout test**: `buildPs` hands C a grown `P[]`, which `structs.c` walks as a `struct P *`, checking the stride and every field of every element, plus `tests/cases/arr_struct_*` for the IR and the native round trip |
| Every runtime function has a prototype in the public header | `src/codegen/runtime.ts`, `runtime/nish.h` | **header test** (`tests/run.js`, WP8 section): every runtime function in the `RuntimeTable` (minus intrinsics) plus `nish_arena` must appear in `nish.h`, which must compile as C11 `-pedantic` and as C++17 under `-Wall -Wextra -Werror` |
| Generated C header matches the IR's signatures | `src/interop/header.ts` | `add.h` content check; a C driver compiled against it with `-Werror` and run |
| Generated `.d.ts` is valid TypeScript | `src/interop/dts.ts` | `tsc` over the generated file |
| N-API shim and wasm build agree | `src/interop/napi.ts`, `build.sh --profile napi/wasm` | addon build, load, type-check errors, `.node` vs `.wasm` results |
| Importer `declare` = exporter `define` attributes | `src/analysis/attributes.ts`, `src/codegen/emit.ts` | every `tests/link/*` positive test compares the attribute sets across modules |
| Entry wrapper and exit codes | `src/codegen/emit.ts` (`emitEntryWrapper`), `src/compile.ts` | `entry_main*` goldens, `tests/link/*` expected exit codes, the WP12 exit-code block (ICE hook, missing toolchain, failing `build.sh`) |
| C ABI of scalars (`int32_t`, `double`, `bool` zero-extended) | `src/interop/abi.ts` | `examples/main.c` driver in the size-profile check, `tests/driver.c` in every `.out` case |
| Package contents (`bin/`, `runtime/`, `scripts/`, `std/`, `LICENSE`, `docs/INSTALL.md`); the compiler itself comes from the platform package `@amritk/nish-<asset>` | `package.json#files`; the `optionalDependencies` pins are written only into the packed copy, by `scripts/pin-platform-packages.mjs` in `release.yml` | the WP12 package block: `npm pack`, install into a temp prefix, link a hello-world from another directory |

The rule behind the table (MASTER_PLAN.md §2): any change to a struct layout
touches `src/codegen/runtime.ts` and `runtime.c` in the same commit and adds or extends
a layout smoke test.

### Runtime symbols

`runtime/runtime.c` (3,369 bytes of `.text*` at `-Oz` against a budget of
3,698, plus 10,570 bytes of `.rodata` that is almost all Zmij's power-of-ten
table) and `runtime/runtime-os.c` (the system-call half: 1,530
bytes against 1,536) provide, in the order of the `RuntimeTable` in `src/codegen/runtime.ts`, the symbols
below, with `runtime-parallel.c`, `runtime-cross.c`, `runtime-host.c`, `runtime-net.c`,
`runtime-simd.c`, `runtime-aes.c`, `runtime-sha256.c`, `runtime-chacha20.c`, `runtime-term.c`, `runtime-bytes.c` and `runtime-checksum.c` beside them under budgets of their own;
measure any of them with `clang -Oz -c <file> && size -A <file>.o`, or
`scripts/size-report.sh --budgets`, which prints one row for every unit and
configuration `node tests/run.js runtime-budget` gates, each with the ceiling
and constant that gate applies (both read `tests/runtime-budgets.js`, and the
gate fails if the report disagrees with it):

| Symbol | Purpose |
| --- | --- |
| `nish_alloc_struct(size)` | Bump allocation, 8-byte rounded and aligned, uninitialised. The compiler never calls the C version: it emits its own `alwaysinline` copy of the fast path into every module that allocates (`--runtime-decls` shows it), and only the overflow path calls `nish_arena_grow`. |
| `nish_arena_grow(size)` | Slow path (`cold noinline`): push a new chunk (at least 64 KB) and bump from it; out of memory prints `nish: out of memory` and exits. Every out-of-memory exit in `runtime.c` goes through one cold function, `nish_oom`: a failed `malloc`, a chunk size that would overflow, and the array and string limits (no array past 2^31 − 1 elements, no concatenation past 2^31 − 1 bytes). |
| `nish_reset_arena()` | Recycle everything in O(1): keeps the newest chunk, frees the rest, so a steady-state program stops calling `malloc` at all. |
| `nish_free_arena()` | Release all chunks; the entry wrapper calls it when `main` returns. The arena is lazy, so it can be used again afterwards. |
| `nish_arena_mark()` | The current bump address `buf + off` as one `i64` (`0` while the arena is empty), which identifies both the chunk and the offset. Emitted at the top of every function with an automatic arena scope; `Arena.mark()` (WP6). |
| `nish_arena_release(mark)` | Rewind to a mark: `mark == 0` acts like `nish_reset_arena`; a mark in the current chunk resets `off`; a mark in an older chunk frees every newer chunk first; a mark in no live chunk (stale, undefined behaviour by the language rule) is ignored. Emitted before every `ret` of a scoped function. |
| `nish_arena_used()` | Bytes bumped in the current chunk; `Arena.used()`, the number the `mem_*` tests watch. |
| `nish_str_new(bytes, len)`, `nish_str_concat`, `nish_str_eq`, `nish_str_len`, `nish_print`, `nish_str_from_i32 / i64 / u64 / f64` | Length-prefixed, NUL-terminated, immutable UTF-8 strings in the arena; `from_f64` prints exactly what JavaScript's `String(x)` prints (shortest round-trip digits). `from_u64` is the one unsigned formatter: `u8`/`u16`/`u32` are `zext`ed to i64 at the call site, so four widths need one symbol and one shared digit loop (WP15). `nish_str_len` exists for C hosts; compiled code loads the header directly. |
| `nish_random()` | `Math.random`: xorshift64\*, seeded lazily from time and pid, 53 random bits in `[0, 1)`. |
| `nish_exit(code)` | `process.exit`, via libc `exit`. |
| `nish_read_file / nish_write_file / nish_append_file` | `readFileSync` / `writeFileSync` / `appendFileSync`: `open`/`pread`/`write` syscalls, the whole file in one arena string; a failure answers the negative errno, which the compiler turns into the builtin's `Err` of the positive errno. |
| `nish_mkdir(path)` / `nish_spawn(argv)` | `mkdirSync` / `spawnSync` (WP14 D4), the two calls a self-hosted driver needs to link its own output. `nish_mkdir` creates one directory, not recursively, and answers whether a directory is there afterwards (`mkdir`, then a `stat` when that failed). Since #2981 `mkdirSync` answers a `Result` and lowers to `nish_mkdir_status`, which keeps the errno; `nish_mkdir` is that answer compared with 0. `nish_spawn` runs `argv[0]` through `PATH` with `posix_spawnp`, waits, and answers the exit status, `128 + signal`, or `-1` for an empty vector, a program that would not start, and every WASI build. Both answer instead of exiting, as `nish_read_file` does. `nish_spawn` is the one runtime function whose pointer parameter is not `nocapture`: it keeps pointers into the vector's strings. |
| `nish_getenv(name)` | `getenv` (WP19 R1): the value of one environment variable, copied into the arena, or NULL when it is unset — the `string \| null` a driver reads `CC` with before it spawns `scripts/build.sh`. The copy is what makes the answer an ordinary arena string: libc hands back a pointer into `environ`, which a later `setenv` may move. `noalias` on the declaration for that reason and `readnone` on none of it: it allocates, and the environment is not memory LLVM tracks. |
| `nish_array_grow(hdr, elemSize)` | `push` when `len == cap`: doubles `cap` (4 from 0) and moves the elements to fresh arena storage. |
| `nish_panic_index(idx, len)` | Failed bounds check: `index out of range: <idx> >= <len>` on stderr, `_exit(1)`. |
| `nish_panic_slice(start, end, len)` | Failed `slice` range check (`cold noreturn`): `slice out of range: [<start>, <end>) of length <len>` on stderr, `_exit(1)`. Its own symbol because a reversed pair is as common a mistake as an end past the string, and `index out of range` describes neither (WP15 §4). |
| `nish_panic_div(by_zero)` | Failed integer-division check (`cold noreturn`): `attempt to divide by zero` or `attempt to divide with overflow` on stderr, `_exit(1)`. |
| `nish_panic_overflow(op)` | Failed signed-overflow check (`cold noreturn`, the `ovf.fail` block of [Checked arithmetic](#checked-arithmetic-nsw---strict-exports-and---target)): `attempt to add with overflow` and its siblings for subtract, multiply and negate, from the one table of messages `nish_panic_div` also reads, `_exit(1)`. |
| `nish_parallel_range(body, ctx, len, grain)` | `runtime/runtime-parallel.c`, the third translation unit with its own budget: runs `body(lo, hi, ctx)` over a partition of `[0, len)` into contiguous chunks, at most `nish_cpu_count()` of them and never more than `len / grain` rounded up, chunk 0 on the calling thread, and returns when all have run; without `-DNISH_THREADS`, and on WASI, the whole range runs on the calling thread. What a `parallelMapInto` or `parallelReduce` from `nish/threads` lowers onto (WP29 P1, `src/features/parallel/emit.ts`). `nounwind` only: it runs whatever the body does, so it is a shared write and not `willreturn`. |
| `nish_cpu_count()` | The online CPU count, read once and cached in a relaxed atomic word; the partitioner's own question, declared because `nish.h` publishes it. No compiled code calls it. |

`Math.sqrt`, `Math.floor`, `Math.abs`, `Math.min`, ... are not runtime calls
at all: they lower to LLVM intrinsics (`llvm.sqrt.f64`, `llvm.smin.i32`,
...) declared `readnone willreturn`, so a function built from them stays
pure. Runtime declarations are emitted only for the symbols a module
actually uses (`--runtime-decls` forces all of them), so a pure-math module
links with nothing but libc.

Arena state is one global that the IR reads directly, and after inlining an
allocation of a fixed-size struct is two loads, an add, a compare, and a
store:

```llvm
%struct.nish_arena = type { i8*, i64, i64, i8* }   ; { buf, offset, capacity, chunk list }
@nish_arena = external global %struct.nish_arena, align 8
```

```asm
movq  8(%r14), %rbx      ; offset
movq  16(%r14), %rcx     ; capacity
leaq  16(%rbx), %rax     ; offset + sizeof(struct)
cmpq  %rcx, %rax
ja    .slow              ; cold: call nish_arena_grow
movq  %rax, 8(%r14)      ; commit
addq  (%r14), %rbx       ; object = buf + old offset
```

## Attribute soundness rules

`src/analysis/attributes.ts` emits an LLVM attribute only when the checker's
facts prove it; a wrong attribute is undefined behaviour, not a missed
optimisation. The facts per function (`FunctionFacts`) are collected in one
AST walk and then refined by a fixpoint over the whole program's call
graph: a function is as impure as the most impure callee, `willreturn` only
if every callee is, and a pointer parameter is written/captured if any
callee it is passed to writes/captures the matching parameter (unknown
callees count as both). The fixpoint is optimistic on cycles, which is sound
because a parameter is only ever marked written when an actual store reaches
it.

The fixpoint (`propagate`) runs as a worklist over function indices. It
visits only the functions whose callees' facts have moved, in the order
whole round-robin passes over the table would. Setting the environment
variable `NISH_CHECK_PROPAGATE=1` (any non-empty value, in any build) checks
that answer twice. First, one more whole pass over the settled table must
change nothing; every fact the fixpoint settles reports a move, so this
catches an incomplete fixpoint in any field, and it is the only check of the
allocation and arena facts (`allocates`, `allocEscapes`, `directArena`,
`returnsAllocation`, `allocLeaks` and the rest). Second, the compiler collects
every facts table again and settles it by whole passes from the start; any
function whose attributes, pointer-parameter facts, shared-write flags,
`writeSite` or `writeVia` differ stops the compile with an internal error.
`writeSite` is first-come, so a missing dependency can change it while every
flag stays right; only the run from the start catches that. When both pass,
the compiler says so on stderr. `tests/run.js propagate-guard` keeps the guard
passing.

| Attribute | Emitted when | Proof |
| --- | --- | --- |
| `nounwind` | always | No exceptions exist and there is no `throw`; a failure a caller should handle is a `Result<T, E>` (WP16). |
| `willreturn` | `loopsBounded && !hasTrap && !callsNoReturn` and every callee `willreturn` | Counted loops only (`isCountedLoop`: `for (let i = init; i CMP bound; STEP)` over `i32`, bound an identifier or non-negative literal, step toward the bound, no wrap possible, body assigns neither `i` nor `bound`; `for...of` whose body cannot extend the array); `process.exit`, `panic`, a checked `a[i]` (`nish_panic_index` is `noreturn`), an integer `/` or `%` (`nish_panic_div`), and a checked signed `+ - *`, negation or step (`nish_panic_overflow`) clear it — a *proven* `a[i]` or a *proven* `add nsw` does not, because the checker showed the index in range or the result in its type and no check is emitted (WP15 §2, `src/analysis/bounds.ts`). No function on a call-graph cycle carries it: LangRef's `willreturn` promises the call returns, and nothing proves that a recursion ends, so `clearRecursiveWillReturn` takes it from every member of a strongly connected component of the user call graph with more than one member, and from every function that calls itself, before the fixpoint carries the loss to their callers. That is the line LLVM's own FunctionAttrs draws. Before it, `spin(x)` calling itself with the same `x` was `willreturn readnone` and `opt -O2` deleted the call (CG-4 in [docs/security/codegen.md](security/codegen.md); `tests/cases/cg_sec_recursion_willreturn`). `mustprogress` is never emitted. |
| `readnone` | effect `none` | The body touches no memory but its own allocas and calls only `readnone` callees (LLVM's own FunctionAttrs would infer it). |
| `readonly` (function) | effect `read` | The body reads memory it does not own (`.length`, field/element reads, a `Result` payload, `nish_str_eq`) and nothing writes; building a `Result`, a checked `a[i]`, and an integer division force `write` (the allocator and the panic callees are `write`). Field access through a local that only ever holds a stack object (`stackLocals`) is the function's own memory and counts as neither (WP6). |
| `noundef` (params, returns) | every shape but one | Every Nish value is initialised. The exception is a by-value `Result` under the private ABI (WP15 §7b): the arm that is not live is `undef` by construction, and `noundef` on an aggregate is about every element of it, so that shape carries none. |
| `zeroext` | `boolean` | C ABI for `bool`. |
| `nonnull align 8` | non-nullable strings, arrays, structs | No null value in those types; literals, arena objects, and stack objects are 8-aligned. The `align` is the type's own alignment, so a pointer to a record whose fields are all 4 bytes or narrower is `align 4` (`tests/cases/cls_interface_literal`). A `T \| null` parameter or return keeps `align 8` (null is aligned) and loses `nonnull` and `dereferenceable` (WP6). |
| `dereferenceable(sizeof)` / `dereferenceable(24)` | non-nullable struct params/returns (non-empty) / non-nullable array params and returns | Every object comes from the arena or a stack slot with at least `sizeof` bytes; every array value comes from a literal, `new Array`, or a function that returned one, all of which write the full 24-byte header (WP9). |
| `readonly` (string param) | always | Strings are immutable. |
| `!tbaa` (class field load/store) | the struct is a class that implements no interface | Struct-path TBAA: a field is named by its class, its LLVM type and its byte offset, so a store to one field cannot be a load of another whatever the two pointers are. Sound because Nish has no inheritance, no casts, no unions and no pointer arithmetic, so a `%struct.C*` is the only type through which a `C` object's bytes are read or written. `implements` is the exception — it lays an interface's fields out first so `%struct.C*` may be `bitcast` to `%struct.I*`, real prefix subtyping — and those accesses carry no tag at all. Worth 87.5M instructions to 80.0M on `bench/nbody` (`src/codegen/tbaa.ts`). |
| `noalias` (string param) | always | Nothing writes through a string pointer, and `noalias` only concerns modified memory. |
| `noalias` (`%this`) | constructors only | `new` hands the constructor a fresh allocation; never on other struct params (two may alias). |
| `readonly` (struct/array param) | `!writesThrough` after the fixpoint | No store through the pointer, no escape, only passed to `readonly` parameters. Array element stores through nested indexing count as writes, conservatively. An element store into an array field stored inside the object (`p.f[i] = v`, `src/analysis/inline-arrays.ts`) is a store to the object's own bytes, so it counts as a write through `p` (`classifyMemberUse`); with the pointer layout the same store is only a read of `p` (`tests/cases/cls_inline_array`: `Board.mark` is not `readonly`, `Board.sum` is). |
| `nocapture` | strings: `!escaping`; pointers: `!captured` after the fixpoint | `classifyUse`: a use is harmless when consumed on the spot (operator operand, condition, `.length` receiver, template hole that concatenates, runtime builtin argument, all declared `nocapture`); it escapes when returned, stored, aliased, pushed, or passed to a capturing user function. Strings passed to a user function always escape (no fixpoint for strings). |
| a captured parameter's `readonly` / `nocapture`, and a `%cap.N` parameter's attributes | a local an arrow given to an ordinary function parameter captures (`capturesForCall`) | The instance receives it as a `%cap.N` parameter and only forwards it: its source cannot name one, so the one function that can do anything with the value is the arrow, at its parameter `writtenArity() + k`. `noteCaptured` (`src/analysis/attributes.ts`) and `captureOutcome` (`src/analysis/escape.ts`) read the capture as an argument to the arrow there, through `passedToCallees`, an `ArgEdge` and `argumentOutcome`, and `captureParamAttributes` (`src/codegen/emit.ts`) gives each `%cap.N` the arrow parameter's attributes. `captureTarget` (`src/features/parallel/parallel.ts`) answers that parameter only when every function on the way is an ordinary instance; past a data-parallel form, a chunk loop, a `spawn`, a task or an async instance it answers null, and the capture is an escape and a write through, with `noundef` alone on `%cap.N`. An element of a captured array is kept unless the arrow proved it free (`elementsFree` is decided for an ordinary arrow's captures), and a captured array is never a carrier (`storedIntoReturnedArray`). A data-parallel form's or a task's own captures keep their facts by their rules (`tests/cases/fnarg_capture_readonly`, `mem_capture_*`, `tests/link/mem_capture_parallel_forward`, `docs/security/codegen.md` CG-12, CG-13). |
| no `nocapture`, no `readonly` (params) | a `parallelMapInto` or `parallelReduce` instance from `nish/threads` (WP29 P1) | Its region stores every parameter into a context block whose address `nish_parallel_range` hands to other threads, which write `dst` through that copy. The source walk sees a direct call instead, so `markParallelEntry` (`src/analysis/attributes.ts`) adds the runtime callee and marks every parameter escaping, written through and captured. The chunk loop the region runs is an ordinary instance and keeps its own attributes. |
| runtime `declare` attributes | from the `RuntimeTable` | Written next to each symbol in `src/codegen/runtime.ts`; intrinsics carry a subset of what LLVM itself attaches (`nounwind willreturn readnone`). |
| `alwaysinline allocsize(0)` / `cold noinline allocsize(0)` | the inline allocator / `nish_arena_grow` | The fast path must inline; the slow path must not. |
| `tail` (call marker, not an attribute) | a `return g(...)` whose arguments are every one a scalar, whose callee's parameter count matches the argument list, and which nothing follows (no packed-`Result` unpack, no WP9 reclaim, no scope release left behind) | The marker claims the callee cannot access the caller's stack frame. It holds because the callee is handed no pointer at all, and because no other path reaches a caller alloca either: the only allocas a function has are its locals' slots, whose addresses are never materialised as values, and the WP6 stack sites, which exist only for allocations whose flow is `local` and so are never stored, captured or returned. The proof is `marksTailCall` in `escape.ts` rather than `attributes.ts`, because it is a fact about one call site rather than about a function, and it is the one entry in this table `--plain` keeps: it decides whether a deep recursion runs at all rather than how fast it runs. |
| `!alias.scope` / `!noalias` (array accesses) | every load and store of an `nish_array` header field, and every load and store of element data | The header's three fields and the `cap * sizeof(T)` of element storage never overlap, in any of the four shapes the compiler produces them: two arena bumps, two entry-block allocas (WP6), the `nish_alloc_array` host entry (two bumps again), and `nish_argv_init`'s single `malloc` block whose elements begin *after* the header — and a fifth, an array field stored inside its object, whose header and `K` slots are the two halves of one `{ %struct.nish_array, [K x T] }` member and are adjacent, not overlapping. So an element store cannot reach a header field, nor the reverse. Strings are excluded — one block, length and bytes contiguous. Struct fields were excluded too, for want of a measurement; they have one now and carry `!tbaa` instead, above. WP15 §2b; the argument is written out in `src/codegen/arrays.ts`. |
| `!tbaa` (array element load/store) | every load and store of an element slot that holds a value; never an inline record's slot, which is an untagged `llvm.memcpy` | The tag is `element <type>`, a sibling of the field scalars under the root rather than a child of one, so an element access is NoAlias with every tagged class field access, pointer-typed fields and elements included: that is what lets LLVM keep `this.v` and its header live across `this.v[i] = x` (after `opt -O3` AWFY Permute's swap loads `this.v` once where it loaded it twice). Sound because element storage and the bytes a class field access reaches never overlap while both are live. They are distinct allocations — a data block is an arena bump, an entry-block alloca, a `nish_alloc_array` block or the tail of `nish_argv_init`'s `malloc`; a class object is a `nish_alloc_struct` bump, a WP6 stack alloca, or a WP17 unpacked `Result`, which is its own object too and whose accesses carry no tag. Arena reuse does not break it: the bytes change hands only across `nish_arena_release`, a call with no memory attribute that LLVM orders every access to escaped memory against, and an object that never escaped is dead by then. The one object that does live in element storage is an **inline record** (WP15 §2a: an interface nothing implements), and neither side of that overlap is tagged: its fields are read and written with no `!tbaa` (interfaces never get one, above) and a slot is written whole by `llvm.memcpy`, so a record element store still aliases the record's field accesses (`tests/cases/arr_field_reload_records`). The one class object that holds element storage is one with an **inline array field** (`src/analysis/inline-arrays.ts`), and there the slots are bytes no class field access reaches: the field is never loaded or stored as a field (the rule admits only indexing, `.length` and a fresh-array assignment, which writes the slots and the header, not a field), and `structNode` leaves the member out of the class's struct path, so the class's own tags describe only its other fields, at their own offsets (`tests/cases/cls_inline_array`). Two element types never share a slot either, since there is no cast and no view of one array's storage as another's; `--threads` changes where the arena state lives, not which allocation an access reaches. `src/codegen/tbaa.ts` (`elementTbaa`), guarded by `tests/run.js` on `arr_field_reload`. |
| `!tbaa` (array header load/store) | every load and store of an `nish_array` header's `len`, `cap` or `data`, all of which go through `loadHeaderField` / `storeHeaderField` in `src/codegen/arrays.ts` (push and pop included) | The tag is `array header`, a struct node whose three fields hang off two scalars nobody else uses but a boxed field's `array slice` node (`header i64`, `header ptr`; that node is the boxed layout's, below, and no class names it either), under the same root as the class paths and the `element <type>` nodes. No class can be named with a space, so no struct path reaches it: a header access is NoAlias with every tagged class field access and every element access, and that is what keeps `this.piles`'s `len` and `data` live across `top.next = null` (after `opt -O3` AWFY Towers' inlined `moveTopDisk` loads each once per move where it loaded each three times). Sound because **every write of a header's bytes carries this tag or sits behind a call**. *Nish IR*: a header is written only by `emitHeader` and `storeData` (`new Array`, a literal: `len`, `cap`, then `data`), `push` (`len`) and `pop` (`len`); there is no other store, since `a.length = n` is refused (`reject_arr_length_assign`) and `process.argv` cannot be pushed or popped (`reject_argv_pop`). The inline allocator (`nish_alloc_struct`) writes the arena's state, untagged, and hands back bytes the tagged stores then fill. *C*: `nish_array_grow` (`cap`, `data`), `nish_alloc_array`, `nish_readdir` and the `push` it makes in `runtime-os.c`, `nish_argv_init`, a C host's `nish_array a = { n, n, buf }` and the N-API shim's borrowed header are all reached through a call. A call carries no `!tbaa`, so TBAA says nothing about it; under `-flto` the inlined C carries clang's own root, and LLVM answers MayAlias for two tags whose roots differ. The wasm loader writes a header from JavaScript before the call that reads it. *Stack arrays* (WP6): the header is an entry-block `alloca`, written by the same tagged stores, and `nish_array_grow` on it is still a call (`arr_header_tbaa_stack`). LLVM's stack colouring may give two allocas one slot, and when it does it drops the AA metadata of every access to the merged slot. *Inline records* (WP15 §2a) live in element storage, never in a header, and an array field of a record holds a pointer to a header rather than a header, so the untagged record stores and the untagged `llvm.memcpy` that writes a record slot never touch one (`arr_header_tbaa_records`). No header is ever copied by `llvm.memcpy`: `nish_array_grow` moves the element data, not the header. *`Result`* objects, WP17's unpacked ones included, hold a header's pointer as a payload and are objects of their own. *Arena reuse*: the bytes of a header change hands only across `nish_arena_release`, a call LLVM orders every access to escaped memory against, and reading a header after its arena is released is undefined behaviour already. *`--threads`* moves the arena into thread-local storage and changes no header access (`arr_header_tbaa_threads`). The one surface that shares arrays between threads, a `nish/threads` region (`parallelMapInto`, `parallelReduce`), writes no header while it runs: its body may write nothing its caller can see (`FunctionFacts.sharedWrite`, `src/features/parallel/parallel.ts`), so no worker pushes or pops a shared array, and the only stores are the intrinsic's, into `dst`'s element slots. Workers only read the shared headers, and `nish_parallel_range`, which joins every thread before it returns, is a call. A racing write would be undefined behaviour with or without a tag. *Boxed array fields* hold no header at all: the `{ len, data }` in the object is written only by `storeSliceField` (`initInlineArrays`, `emitBoxedArrayAssignment`), tagged `array slice`, which shares these scalars but is a struct node of its own, and a boxed assignment from a call only reads the call's header. *Inline array fields* (`src/analysis/inline-arrays.ts`) put a header inside a class object, and keep this argument because that header is read and written only through `loadHeaderField` / `storeHeaderField`, never through a class-field path: `initInlineArrays` writes `len`, `cap` and `data` when `new` makes the object, `emitInlineArrayAssignment` writes `len`, and the field itself is never loaded or stored (its value, where the emitter needs one, is the header's address, a GEP). `structNode` leaves the member out of the class's struct path, so no class tag claims those bytes, and the `llvm.memcpy` or `llvm.memset` an assignment makes writes the slots after the header, never the header. `src/codegen/tbaa.ts` (`headerTbaa`, `structNode`), `tests/cases/cls_inline_array`. `src/codegen/tbaa.ts` (`headerTbaa`), guarded by `tests/run.js` on `arr_header_tbaa`, which also links the five negatives `-O3 -flto` with the runtime's C inlined. |
| inline array field layout (`{ %struct.nish_array, [K x T] }` in place of `%struct.nish_array*`) | a class field `src/analysis/inline-arrays.ts` proves never escapes as a value and is only assigned fresh arrays of literal lengths, in a class no host can see | Reference semantics are about who else can reach an array, and nobody can: every assignment stores a fresh array (a literal, `new Array<T>(n)`, or a call proven to return a `const` local it only indexed), so the pointer layout would have kept the only reference, and the inline one copies its elements and forgets it; the field is only indexed or asked `.length`, so no local, argument, return value, capture, `for ... of` or method call ever holds the field's array; and no element access runs anything that can assign the field between evaluating `x.f` and using it (`checkOrder`: the call graph's reach from every assignment, `tests/cases/arr_repeat_check_call`, `cls_inline_array_order`), which is the one moment a second array could be told apart. The header keeps `len`, so `.length` is exact whatever literal was assigned last, and `data` points at the slots from `new` on and never moves (no `push`, `pop` or runtime call is handed the field), which is why the element address is computed rather than loaded. The object is still a pointer, so an object in an array or passed around is unchanged, and an inline array lives and dies with its object: on the stack when a WP6 object is, in the arena otherwise. Escape analysis, the loop scopes of #221 and the call-site ranges of #222 read the program unchanged: `this.f[i] = p` still stores `p` into memory reachable from `this`, a store to `f` still drops the path facts through `.f`, and the length facts about `this.f.length` still read the header's `len`. Layout is kept wherever something else could describe it: an exported class unless the build is a closed-world `--link` (`hostVisible`), and every class under `--emit-header`, `--emit-dts`, `--emit-napi`, a wasm target or a `declare function` (`BuildMode.layoutsShared`). `src/analysis/inline-arrays.ts`; `tests/cases/cls_inline_array*`, `tests/link/cls_inline_array_*`, `tests/layout/inline-array.c`. |
| boxed array field layout (`{ i64, i8* }` in place of `%struct.nish_array*`) | a field that passes every condition of the inline layout above except that some assignment's length is unknown or `K` slots would pass 256 bytes (`FieldInfo.boxed`) | The reference-semantics argument is the inline layout's, unchanged: the field's array is always fresh and never taken as a value, so nobody else can reach it, and no `push`, `pop` or runtime call is ever handed it, so `len` and `data` change only at an assignment. The object keeps the two header fields that can be read, `len` at offset 0 and `data` at 8, and no `cap`, which only `push` reads. The elements are a block of their own: `new Array<T>(n)` bumps `n * sizeof(T)` bytes (with the CG-1/CG-2 length checks of any `new Array`) and zeroes them, a literal bumps and writes its elements, and a call's fresh array lends its `len` and `data` and its header is dropped. **Aliasing.** Every access of the slice goes through `loadSliceField` / `storeSliceField` in `src/codegen/arrays.ts`: `!tbaa` is `array slice` (`sliceTbaa`), a struct node built from the header's own scalars (`header i64`, `header ptr`) that no class can name, so it is NoAlias with every class field and element access, as a header's is; and the `!alias.scope` pair is the header domain's, since the slice is a header's `len` and `data` and the elements are a separate allocation, as with every other header. `structNode` leaves the member out of the class's path. No C function is handed the slice. Not an `isInlineField` for `src/analysis/attributes.ts`: the data is its own allocation, as under the pointer layout. `src/analysis/inline-arrays.ts`; `tests/cases/cls_boxed_array`, `cls_boxed_array_push`, `cls_inline_array_dynamic`. |
| no `nish_panic_index` check (call-site ranges, WP15 §2.4) | an access `src/analysis/ranges.ts` proves once every body is checked, from a callee summary or the facts a function is entered with; written to `nodeProvenIndex` beside pass 2's proofs | **Who takes entry facts.** Only a function every call to which is visible, which `hostVisible` in `src/checker/visibility.ts` decides, from the declaration and the build mode, in one place. Never the entry point, which the runtime calls, a `hidden` function, a constructor, an instantiation, a lifted arrow or a function taking a compile-time function. An exported function or a method of an exported class takes them only in a **closed-world build**: `--link` (the compiler writes the final executable, from every module of the program, in this invocation), a native profile and triple (not `--profile wasi`, not a wasm `--target`), no sidecar (`--emit-header`, `--emit-dts`, `--emit-napi`, `--emit-napi-async`), and no `declare function` in any module. That is sound because such a link holds exactly the emitted modules and the runtime (`scripts/build.sh` is handed nothing else, and the CLI takes no C file or object), the runtime calls into the program only at `nish_main` and at a `nish/threads` chunk (an instantiation), and every other call is one the compiler recorded — a call through a [function reference](LANGUAGE.md#function-references) included, since it is rewritten to a dispatcher whose direct calls to each function the reference can hold are ordinary call sites (`src/features/fnrefs/places.ts`) — so no other caller can exist: `export` then means only "importable", and the importers' call sites are joined like any other (`tests/link/range_export`, where AWFY Permute's exported `Permute.swap` has no check; `range_export_unproven`, where one importer proves nothing and the check stays and panics). Every other build is open, and there a C, wasm or N-API host may call an exported symbol — or, under `--no-strict-exports`, any symbol — with anything (`arr_range_call_exported`, where a C host calls `pick(7)`; `range_export_header`, `_napi`, `_napi_async`, `_dts`, `_foreign`, and the IR-only, `--profile wasi` and wasm-`--target` builds `tests/run.js` makes of the same program, each of which keeps both checks). Two things fall outside the rule by definition: the `.ll` a `--link` build leaves beside its executable is that build's and is not an object to link again, and an exported function whose symbol is a C library's own name (an exported `malloc`) replaces that C function, which is outside the language. A call made where no state is kept — from an instantiation's body, from an arrow, after a `return` — is found by scanning every call in the program, not by trusting the walk, and leaves its callee entered with nothing (`arr_range_call_arrow`, `arr_range_call_generic`). **The site join.** A site is judged in the caller's state once every argument has run; a fact about an argument's local is carried only while no later argument writes it (`arr_range_call_arg_rebind`), a fact about a path read off an argument only while no later argument stores to a link of it or calls anything without a summary, and an argument of another integer type carries nothing. The entry is the join over every site: the weaker floor, the higher bound, the shorter length, a relation only where every site states it (`arr_range_call_two_sites`). Inside the callee every pass-2 invalidation applies to entry facts unchanged (`arr_range_call_rebind_callee`). **Summaries.** A callee's `CallSummary` is the field names it or anything it calls may store to and the record types it may store whole; a callee that calls a builtin handed an array or an object (`push`, `pop`), `Arena`, a foreign function or an instantiation, or stores a field named `length`, has none, and a call to it drops every array length and every path as pass 2 does (`arr_range_call_callee_pop`). A call with a summary resizes no array, so array lengths survive it, and it drops each path its stores or record types reach (`arr_range_call_rebind`); a builtin handed only numbers, booleans and strings has the empty summary, since a call handed no function reference reaches only what it is handed and the one mutable module state, [module storage](LANGUAGE.md#module-storage), is named only by the program's code (its module's, or an importer's when it is exported), never reached by a builtin, and never changes length. **Recursion.** A fixpoint from "not reached": each round walks the reached bodies under their current entries and rejoins every entry from the sites seen, and an entry only weakens once set, so the rounds end (`src/` in six, `arr_range_call` in nine). Past 64 rounds the pass keeps no entry fact at all. No proof is recorded until the entries settle, and a body's last walk is the one under its settled entry because a changed entry schedules another (`arr_range_call_grow` is the recursion that keeps nothing). **Return summaries.** A plain function returning an `i32` or an `i64`, or a `Result` with one in its `Ok` arm, that a body with something open calls (directly, or through another such function) gathers a `ReturnSummary` in each walk of its body: the join of every return's range in the state the return starts in, `Err` returns adding nothing, and each `Result` parameter a `return r.value` hands back unchanged, whose range a call site reads off its argument (`Ok(x)` or a summarised call). A method gathers none, since a call to it may be dispatched to another body. Only judging an operation (`judgeOverflow`) and gathering another summary read one: no fact, entry or index proof rests on a summary, so the entries still only weaken and every rule above holds as stated. A summary starts unknown; a walk that changes it sends every caller back to be walked under the new one, one that has changed sixteen times is given up for good, and a fixpoint that does not settle forgets them all before the walks after the rounds (`ovf_proven_return`, `ovf_return_unproven`). **Narrowing, and what the pass does not walk** (#217). None of it changes a proof, and `tests/run.js` holds it to that: `--range-reference` runs the pass by the rule above with none of the following, and `range_reference` compiles `src/` and `bench/awfy`, with and without `--link`, both ways and requires every module's IR and every `--json` warning to be byte-identical (it fails when `isOpenAccess` is made to answer `false`). *Candidates.* Only a function with an access some walk could prove takes part, or one that calls such a function. `judge` proves nothing without a holder — a local array or string, or a path of plain struct links from a local — and `proves` nothing unless the index is a literal or a bare local of an integer type; `provesClamp` needs a local receiver for anything but a literal `0`, which pass 2 already folds; all of that is read off the syntax and the declared types, so an access of any other shape keeps its check in every state (`isOpenAccess`). An access inside an arrow is proved in the lifted arrow's own body, which this walk never enters. A function whose only unproven accesses are of those shapes, and a caller useful only for it, lose nothing by being entered with nothing, and the same test decides whether a body is walked after the rounds. *Joins.* A round joins again only the entries of the callees of a body it walked or of a function it forced; every other callee's sites are the objects the last round joined, in the same order. A join that is already empty stays empty, since the join with an empty site is empty. *Walks the rounds skip.* Entries only weaken, so an empty entry stays empty: a site handing facts to a callee already entered with nothing hands it an empty set without working its facts out, since they cannot change that join; a body all of whose candidate callees are already entered with nothing cannot move an entry, and is not walked for its sites; its last walk, taken under an older entry, is dropped, and its own proofs come from the walk after the rounds under the entry it settles on, by the rule that already decides that walk for a body the rounds never walked (it runs when the body has an open access and a call with a summary or an entry fact). A body with no open access proves nothing and is walked only for its sites, so its walk stops once it has noted as many as it makes calls to candidates: a call is walked at most once, so every call it would note is noted, and a call it cannot reach with a state keeps the count from being met and the walk from stopping, which is how that callee is still forced. *Pass 2* does not walk a body with no element access, `charCodeAt` or `substring` in it, which has nothing to prove and nothing to warn about. *Bookkeeping, exact by construction:* the callee of each call is looked up once, by node, instead of by name at every visit; a site collects the effects of its later arguments only when one of them can write anything (`mayWrite`); a walk hands a finished branch's state over instead of copying it; the parameters' locals are found once per body; and the summaries and the narrowing sweep the call graph callees first, which changes how soon their unions settle and not what they settle on. **Decrement.** `v -= c`, `v = v - c` and `v--` keep `v`'s upper bounds and drop its lower ones; the wrap past `INT_MIN` is ruled out by `nsw`, and an unsigned `v` never keeps one. Signed arithmetic is proven from entry facts like an access (`judgeOverflow`, `noteOpenArithmetic`); a parameter whose floor or bound has moved more than sixteen times is dropped from its entry (`widenEntryFacts`), so an argument computed in an unbounded recursion — `walk(depth + 1)` — cannot keep the rounds from settling; `--threads` changes nothing, because a `nish/threads` body is called from an instantiation, writes nothing its caller can see and allocates only in its worker's arena, and its caller waits at the join. `src/analysis/ranges.ts`, `src/analysis/bounds.ts`, `src/checker/visibility.ts`, guarded by `tests/run.js` on `arr_range_call`, `range_export` and `range_reference`. |

`--plain` turns all of this off (and the alignment hints) and produces the
bare Phase 1 IR, which is useful when comparing against hand-written IR. The
`tail` marker is the exception, and stays: dropping it would turn a recursion
that runs into one that overflows the stack, which is not what a flag about
decoration should do.

### Escape analysis, stack allocation, and arena scopes

`src/analysis/escape.ts` runs inside the attribute fixpoint (it needs the
`nocapture` facts of callees, and the scope facts it produces flow back up
the call graph). For every *allocation site* in a function (`new C(...)`,
an object literal, an array literal, `new Array<T>(<literal>)`) it follows
the value through parentheses, ternary arms, and the `const`-like locals it
is stored in, classifying each use with the same `classifyUse` that decides
`nocapture`:

| Flow | Meaning | Consequence |
| --- | --- | --- |
| `local` | every use consumes the value on the spot (operator operand, condition, field/element access, `.length`, `for...of` source, argument to a non-capturing parameter or a runtime builtin), and no holding local is ever reassigned | stackable sites become an entry-block `alloca` (`%Point.obj`, `%arr.hdr` + `%arr.data`), one slot per site even inside loops; non-stackable ones (dynamic `new Array<T>(n)`, strings, callee results) make the function a candidate for an arena scope |
| `returned` | returned, directly or through an alias | arena; the caller owns it and classifies it as its own site |
| `leaks` | stored into a field, element, literal, or `push`; assigned to another variable (`let q = p` included); passed to a capturing parameter; anything not modelled | arena, and the function (and every caller, transitively) gets no scope from the direct rule below; being *contained* can still earn it one |

Soundness of the stack slot: every reference to a `local` object lives in
a local declared at or below the site's block, so nothing can name it once
the function returns, and the initializer or constructor re-runs on every
loop pass, so a reused slot never holds a stale object that is still
observable. Stack arrays are capped at `STACK_ARRAY_BYTES` (4096) of data;
`push` on one moves the elements to the arena through `nish_array_grow` and
the stack header stays valid. Every stack object is `align 8`, so the
pointer attributes above remain true for it.

A function gets an **automatic arena scope** (`%arena.mark = call i64
@nish_arena_mark()` after the allocas, `call void @nish_arena_release(i64
%arena.mark)` before every `ret`) when it has a direct arena allocation
with `local` flow, none of its sites is `returned` or `leaks`, no callee
leaks an allocation (`allocLeaks` in `FunctionFacts`). Paths
that end in `unreachable` need no release. Scopes nest LIFO with the call
stack, so a mark is always released by the function that took it.

A function that allocates nothing itself earns the same bracket when its
**callees** leave memory behind and nothing can keep that memory: it is
*contained*, its return type is a number, a `boolean`, an `enum` or `void`, and some callee *net-allocates*
(allocates and has no scope of its own, so the bracket would reclaim
something). Contained (`FunctionFacts.contained`) means every allocation made
during the call, by the function or anything it calls, is unreachable once it
returns except through its return value, and it is proved one of two ways:

- **`!allocEscapes`**, WP9's fixpoint fact. The escape analysis follows values,
  not memory, so it counts *any* store of an allocation into memory as an
  escape, including a store into another fresh object. That is what makes it
  sound here: no pointer read back out of memory can then be one allocated
  during the call.
- **`rootsHoldNoPointer`** (`src/analysis/escape.ts`): every parameter, `this`
  included, is a scalar, a string, an object whose every field is a
  number, a boolean or an enum, or a `Result` of those. The one mutable global is module storage,
  whose elements are pointer-free (other module constants are scalars or
  strings, there are no `static` members, `process.argv` refuses stores),
  the runtime keeps no pointer it was handed,
  and no Nish pointer crosses the C boundary. So memory older than the call is
  reachable only through the parameters, and none of it has a slot a pointer
  fits in. This needs nothing from the callees, which is why
  `List.benchmark` (Are We Fast Yet) qualifies although `tail` returns an
  argument and so counts as capturing it.

A function's own allocations earn it too. One that is contained, answers a
scalar and allocates (`allocatesItself`) gets the bracket even when a local is
assigned twice or an array grows, where the direct rule cannot prove each
allocation dead (`tests/cases/perf_kept_memory`). Here the proof rests on the
escape walk for the function's own allocations: it must notice each one that is
stored into memory the call did not make. `tests/cases/mem_scope_store_*` holds
one program for each place a value can be stored, and every one of them reads
released memory if the walk is told to miss the store.

`confines()` (`FunctionFacts`, `src/analysis/attributes.ts`) is the stronger
fact that no parameter, `this` or capture can hold a pointer and the answer is
a scalar, so that nothing allocated during the call, and no payload handed to
it, outlives it. The caller's analysis of a `Result`'s payload, the pass rule
below and the `using a = arena()` check all read that one fact: a call to such
a function keeps nothing. It is false for a function that hands on
`process.argv`, feeds tasks or uses a region, and in a program with root
storage. `tests/cases/mem_result_payload_confined` and
`mem_using_arena_payload_confined` pin it, and `mem_result_payload_confined_kept`
holds the twins. The `reject_confined_*` cases pin what the language refuses
and the proof relies on: loosening one of those refusals reopens the proof.

Containment is deliberately not a fixpoint of its own that falls through the
callees. A callee whose parameters hold no pointers is contained however it
nests allocations inside what it returns, and a caller can read one back out
(`o.x` is not an allocation site) and store it through its own parameter;
`tests/cases/mem_callee_scope_nested` is that program. The release is sound for
the same reason as the direct scope: the scalar result names no memory,
containment covers every write, and without arena control the mark still names
the entry position. Net-allocation is profit, not proof, and is settled callees
first so that a scope does not nest around a callee that already reclaims
(`settleCalleeScopes`, `src/analysis/attributes.ts`). `tests/cases/mem_callee_scope`,
`mem_callee_scope_tree`, and the `_escape`, `_return`, `_control` and `_nested`
negatives pin it.
`--no-stack-alloc` disables the stack slots but keeps the scopes; the WP6
block of `tests/run.js` checks both modes on `mem_stack_struct` and watches
`Arena.used()` stay flat across 100000 scoped calls.

A `return g(...)` whose arguments are all scalars is emitted as a **`tail
call`**, and in a scoped function it takes the release with it — ahead of the
call rather than after it, so that the call really is the last instruction.
`marksTailCall` in `escape.ts` is the proof for both and
`tests/cases/mem_scope_tail_call_guards` holds the refusals. It needs every
argument to be a scalar (nothing the callee holds can point into this frame),
needs the signature's parameter count to match the argument list (a method's
receiver is the argument that is not written down, and it is a pointer), and,
for the release only, needs `g` not to read the bump position
(`readsArenaState`, a fixpoint fact, so that
`Arena.used()` answers what it always did). Design and measurements:
[wp6-memory.md](wp6-memory.md).

A loop's **pass** gets the same bracket when nothing the pass allocates can be
reached once the pass is over except through a scalar (`decideLoopScopes`,
`src/analysis/escape.ts`, decided after `settleCalleeScopes`). The ways out of a pass
are memory older than it, a local declared outside the body, and a `return`,
and each is closed separately:

- **Memory.** No allocation site in the body `escapes`, and no callee called in
  it has `allocEscapes` unless it `confines()`. This is `contained`'s first proof restricted to the
  pass, with the same consequence: nothing allocated during the pass is stored
  anywhere, so a pointer loaded out of memory during the pass predates it. The
  one load that answers memory it did not read is an inline element (`xs[i]`
  over an interface nothing implements is the slot's address), and
  `classifyUse` and the escape flow follow such an element as the array itself
  (`yieldsInteriorPointer`); a local holding one (`const p = xs[i]`, the
  variable of a `for...of` over `xs`) is a use of `xs` too, and a harmless one
  when every reference reads or writes one of the slot's fields
  (`classifyElementHolder`), so `for (const p of ps) sum += p.x` still leaves
  `ps` `nocapture`. That also closes a hole the function scope had:
  storing `xs[i]` into a parameter's object used to count as a read of `xs`,
  so the function was contained and released the block it pointed into
  (`tests/cases/mem_loop_scope_interior`).
- **Outer locals.** An assignment in the body to a local not declared in it,
  of a type that can hold a pointer, stores only a value `isOld` proves
  predates the pass (a literal, `this`, an outer local, a field or element
  read — an inline element only when its array is old, and the `.value` or
  `.error` of a `Result` only when the `Result` is, or when that arm was built
  around an old value (`answersOld`: an `Ok`/`Err` here, or a call that puts
  no memory of its own in the payload and was handed only old arguments) — the
  `const` variable of a nested `for...of` over an old array, a call to a
  function that allocates nothing and hands back no new argument or the
  payload of one, or a choice of two of those). A compound assignment to such
  a local is refused, and `push` is allowed only onto a `const` the body
  initialised with a fresh literal or `new Array`, because growth moves the
  data block into the arena.
- **Return.** A pointer a `return` in the body answers must be `isOld`; the
  release runs after the value is computed and before the `ret`, and a
  scalar tail call sinks it ahead of the call exactly as the function scope
  does (with the same `readsArenaState` refusal).
- **Arena control.** The function does not call `Arena.mark` itself, so the
  position read at the top of the pass is still where the pass started.

The mark is the arena's `buf` and `off`, read inline, and the release rewinds
`off` when `buf` is unchanged: `nish_arena_grow` only ever pushes a chunk in
front of the others and moves `buf` to it, so an unchanged `buf` means no chunk
of the pass survives; otherwise `nish_arena_release(buf + off)` frees the newer
chunks, the runtime's own mark. The mark dominates every release (it is the
first instruction of the body), a `break` and a `continue` release the pass of
the loop they leave (a `switch` has none), and a `return` releases only the
outermost open scope, which rewinds past every inner one. Inner scopes nest
LIFO inside outer ones and inside the function's. A `for` condition and update
run after the release and see only outer locals, which hold nothing it freed;
a `for...of` iterable is evaluated once, before the first mark. The arena is
per thread under `--threads`, and so is every mark and release.
`tests/cases/mem_loop_scope*` pin it, and their negatives read every kept value
back after the arena has been reused.

### `T | null`

The checker owns the `null` literal (typed by its contextual
`T | null`), the one-way assignability `T -> T | null` (`assignable` in
`src/checker/types.ts`, used by initializers, returns, arguments, stores, literals,
`push`, and ternaries), and narrowing: a per-variable set of "known
non-null" bindings that a guard (`!== null` / `=== null` in `if`, `while`,
`for`, `&&`, `||`, `?:`, composed through `!` and parentheses) opens for the
region it dominates, that an early-terminating branch extends past the `if`,
and that any assignment to the variable, or a loop that assigns it, closes
(`narrow` and `clearNarrowingsAssignedIn` in `src/checker/expressions.ts`).
Only locals and parameters narrow, never property paths. The emitter sees
no difference between `T` and `T | null` except in the attributes
(`nonnull` and `dereferenceable` are dropped, [rules above](#attribute-soundness-rules))
and in `icmp eq ... null` for the comparisons.

### `Result<T, E>`

`src/checker/result.ts` owns the type, the three rules that make an error
impossible to ignore, and the layout every `Result` shares with the emitter;
`src/codegen/result.ts` owns the lowering. The layout is *derived* from the
type rather than declared, so nothing has to be registered or kept in sync:
both sides call `resultLayout`, and an imported signature that mentions a
`Result` brings across only the layouts of its payloads.

The narrowing is the `T | null` engine: `narrow` in `src/checker/expressions.ts`
owns the boolean algebra and the scope plumbing and recognises `p !== null`,
and hands every other condition to `narrowResultTest` in `src/checker/result.ts`,
which recognises `r.ok` / `r.isOk()` / `r.isErr()`. The soundness argument is therefore literally the
same one — variables only, dropped on assignment, dropped before a loop that
assigns. The refinement rides on the type as `state`, which type equality
ignores because the LLVM value is the same pointer either way.

`Ok(v)` / `Err(e)` are allocation sites for WP6 like `new C(...)` is, so a
`Result` that does not outlive its function is an entry-block `alloca`;
`orReturn()` returns memory, which is what disqualifies its function from an
automatic arena scope.

A `Result` whose two payloads are each a scalar of at most four bytes
**travels in a register** (WP17), returned and passed: `resultByValue` in
`types.ts` decides, `llvmAbiType` gives the `define` and its parameters their
`i64`, and `src/codegen/result.ts` packs at every `ret` and every argument and
unpacks at every call site and in the callee prologue, into an object the
receiving function owns — so nothing else in the lowering changed, and the
allocation moved to whichever side unpacks (which is why
`collectResultFacts` reports the allocator on a call, `escape.ts` records
the call as a site of *this* function, and `EscapeResult.stackParams` decides
alloca or arena for an unpacked parameter). Design, the six-target tables,
the assembly, the measurement and the one gap the packing does not close:
[wp17-result-abi.md](wp17-result-abi.md); why the in-memory representation
is still a pointer: [wp16-results.md](wp16-results.md).

### `Map` and `Set`

The global `Map` and `Set` are ordinary generic classes in
`std/collections.ts`, and three small pieces make them global
([wp32-map.md](wp32-map.md)):

- **Loading.** Pass 1 walks a module for the names in a type or after `new`
  and, when the module does not declare or import its own, synthesises the
  `ImportBinding` `import { Map } from "nish/collections"` would have written
  (`Checker.importCollections`). Everything after that is an imported generic
  class. A module that names neither loads nothing, so every other program's
  IR is unchanged.
- **Output.** The library is checked like any module and writes no `.ll`
  (`Compilation.writesOutput`). Each module's emitter follows the fixpoint's
  call graph (`FunctionFacts.callees`) from its own functions into the library
  and emits what it reaches there as `internal` copies, with the library's
  program installed so the side tables it reads are the library's
  (`libraryReach` and `emitLibraryCopies` in `src/features/collections/emit.ts`), and it never
  `declare`s a library function.
- **Hashing.** `hashKey<K>` and `sameKey<K>` are templates whose bodies the
  checker and the fixpoint read and the emitter never emits: an instance's
  `mapIntrinsic` role routes each call to its per-type lowering in
  `src/features/collections/emit.ts`, so no runtime function was added.

The checker's rules for the surface (the members a program sees, the key and
value types, `new` without arguments) are keyed on `isCollectionTemplate` /
`isCollectionStruct` in `src/checker/generics.ts`, which ask whether the class is
`std/collections.ts`'s in package `nish` — so a program's own `Map` is an
ordinary class.

### Checked arithmetic, `nsw`, `--strict-exports` and `--target`

- **Checked signed arithmetic, and `nsw` only with a proof.** Every
  user-level **signed** integer `add`/`sub`/`mul` (including unary minus,
  `op=` on locals, fields, and elements, and `++`/`--`) reaches
  `emitSignedArith` in `src/codegen/ops.ts`, the single place that decides how it
  is written. Where `program.nodeProvenNoOverflow` says the result fits it is
  the plain instruction with `nsw`, so LLVM may still widen an `i32` induction
  variable to 64 bits; the proof is `judgeOverflow` in `src/analysis/bounds.ts`
  (interval arithmetic over the bounds facts and the declared ranges, in pass 2
  and again in `src/analysis/ranges.ts` with what callers pass), and nothing else sets
  the table. Everywhere else it is `llvm.s{add,sub,mul}.with.overflow` and a
  branch to an `ovf.fail` block — one per function, or under `-g` one per
  source location so the panic carries its own — which calls the `noreturn`
  `nish_panic_overflow` (`IRFunction.branchOnOverflow` in `src/codegen/ir.ts`), and
  `collectOverflowFacts` in `src/analysis/attributes.ts` tells the fixpoint so, from the
  same `checksOverflow` predicate. Division and remainder have their own check,
  the compiler's own `i64` index, length, and allocator arithmetic is never
  checked or flagged, and an **unsigned** type is neither — `u8`..`u64` are
  defined as wrapping, so neither `nsw` nor `nuw` is a claim the language makes
  about them. `opt_nsw.ll` is the golden that pins all three facts, and the
  `ovf_proven_*` goldens pin one proof each.
- **A wrap is asked for per site.** `wrappingAdd`, `wrappingSub` and
  `wrappingMul` from `nish:unsafe` are the plain instruction with no flag and
  no check, whatever the command line says (`emitWrapping` in
  `src/codegen/ops.ts`, `tests/cases/unsafe_wrapping`). No flag makes a whole
  program wrap: `--wrapping` was removed before 1.0, and it and `--nsw`, which
  made overflow undefined behaviour, are refused with exit 2.
- **Constant folding follows the same rule** (`src/checker/constants.ts`): by
  default an initialiser that overflows its width is refused rather than
  folded, because the fold must agree with the instruction it replaces.
- **`--strict-exports`** (WP5, on by default since WP15 §3): a function without
  `export` gets `internal` linkage (`src/codegen/emit.ts`) and is left out of the
  `--emit-header` / `--emit-dts` / `--emit-napi` surface (`src/interop/abi.ts`,
  `externalFunctions`); `--no-strict-exports` puts both back. What it does
  *not* change is `rejectSymbolClashes` (`src/driver/compilation.ts`): a function *symbol*
  is unique across the program in either mode, because `analyzeFunctions` keys
  the fact fixpoint by that symbol and two functions sharing one would be
  emitted with each other's attributes. Since WP21 S1 a symbol carries its
  module's package prefix (`src/driver/packages.ts`), so the *name* has to be unique only
  within the package that declares it — which is what lets two dependencies
  each keep a private `helper()`. The root package's prefix is empty, so for a
  single-package program the symbol, the rule and the message are all exactly
  what they were. Since WP57 S1 ([wp57-module-scoped-names.md](wp57-module-scoped-names.md))
  the default mode goes one step further: a private free function or function
  template whose bare symbol would clash is spelled
  `<package prefix><module qualifier>$.<name>` (`qualifyClashingSymbols` in
  `src/driver/compilation.ts`, `templateSymbol` in `src/checker/generics.ts`, the qualifier
  from `moduleSymbolQualifier` in `src/driver/packages.ts`), and the clash checks run
  over those qualified symbols, so two modules may each keep a private
  `add()`. A program with no clash keeps every symbol it had. Two exported
  functions or templates still clash, as does any clash under
  `--no-strict-exports` (every symbol stays bare) and a residual collision of
  two qualified symbols. Since WP57 S3d a private class or interface is
  qualified the same way, but earlier: a struct's members mint their symbols
  from it in pass 1, so `qualifyClashingStructs` (`src/checker/checker.ts`)
  runs once every module of every root is loaded and has declared its names,
  and before `collectSignatures`. From there a struct has two names:
  `StructInfo.symbol` is its identity, and `StructInfo.name` what the source
  and every message say. **A struct found from a type is
  `structByType(type)`**; `struct(name)` is only for a name the user wrote,
  because looking up the name of another module's `Node` finds this module's.
- **`--target`** (WP9): `targetHeader` writes `target datalayout` and
  `target triple` after `source_filename`, from the table in
  `src/codegen/target.ts` (strings copied from `clang --target=<triple> -S
  -emit-llvm`); a mismatch with the layout clang applies at link time is a
  hard error, never a silent miscompilation. Without the flag the module is
  target-neutral and `opt`/`llc` assume a generic layout with no vector
  registers, which is why the WP1 vectorisation test needs `-mtriple` and
  the WP9 one (`opt_target_triple`) does not.
- **`noalias` on struct parameters** under an aliasing rule was considered
  for WP9 and left out: the parameters that would gain it point at objects
  LLVM already cannot tell apart, and the escape analysis above (distinct
  `alloca`s) is what recovered the benchmarks that needed provenance
  ([wp9-optimisation.md](wp9-optimisation.md)).

## Build profiles

`scripts/build.sh <modules.ll...> [more .c] -o <out> --profile <p>` wraps
the exact clang invocations; `--link` calls it with every module plus
`runtime/runtime.c`. All native profiles link `-lm` (the `Math.sin/cos/exp/log/pow`
intrinsics become libm calls for non-constant arguments).

| Profile | Flags | Equivalent |
| --- | --- | --- |
| `debug` | clang defaults, `-lm` | the "before" number; symbols kept |
| `speed` | `-O3 -flto -DNDEBUG -ffunction-sections -fdata-sections -fomit-frame-pointer -fno-asynchronous-unwind-tables -fno-unwind-tables [-fno-plt] -Wl,--gc-sections -Wl,--as-needed -Wl,-O2 -s`, plus `-Wl,--lto-partitions=<cores>` under lld on a target without control-flow landing pads | Rust `--release` |
| `size` | `speed` (one LTO partition) plus `-Oz -fvisibility=hidden` | Rust `opt-level="z"`, `panic="abort"`, `strip=true` |
| `wasm` | `--target=wasm32-unknown-unknown -Oz -nostdlib -Wl,--no-entry -Wl,--export-all -Wl,--strip-all -Wl,--gc-sections` | freestanding module for modules that do not use the C runtime. A module that asks its host for a hash key (it names `@nish_entropy`) links `--export-dynamic` and the arena entry points by name instead of `--export-all`, which exports `__wasm_call_ctors` and so leaves the constructors to a host that never runs them |
| `wasm-host` | `wasm`'s flags with `-Wl,--export=<name>` for each function the `.ll`'s `; nish.exports` line names (the root package's, as `handedToHost` in `src/interop/abi.ts` lists them for the sidecars; each external `define` when the `.ll` has no such line) and each module storage's data in place of `--export-all`, `-Wl,-z,stack-size=65536`, `--memory <MiB>` fixing initial and maximum memory, then `wasm-opt -Oz` when it is on PATH. Two memories by default: `-mmultimemory` and `runtime-wasm.c` always linked, for the helpers that copy between them; after `wasm-ld`, `runtime/wasm-memories.mjs` adds memory 1 (the copy of module storage, then the exchange area, `--exchange <MiB>` at the start) and exports it as `memory`, leaving memory 0 (arena, stack, module storage) unexported. The arena entry points are exported when the program itself needs `runtime-wasm.c`, or its loader calls them (`; nish.arena` in the `.ll`). `--memories 1`, `NISH_WASM_MEMORIES=1`, `--threads`, or `.ll` compiled for one memory when neither the flag nor the variable is given, links one, exported as `memory`, with `runtime-wasm.c` and the arena entry points only where the program needs them. `--memories 2` (or `NISH_WASM_MEMORIES=2`) on `.ll` compiled for one memory still links two, with a warning | a module a page inlines and instantiates with `loadSync`; see [wp50-wasm-host.md](wp50-wasm-host.md) and [wp59-wasm-arena-memory.md](wp59-wasm-arena-memory.md) |
| `napi` | `speed` (one LTO partition) plus `-shared -fPIC -I<node headers> -I runtime` (`-Wl,-undefined,dynamic_lookup` on macOS) | a `.node` addon |
| `wasi` | `--target=wasm32-wasi --sysroot=<WASI sysroot> -Oz -DNDEBUG -ffunction-sections -fdata-sections -Wl,--gc-sections -Wl,--strip-all`, plus `-nodefaultlibs -lc <libclang_rt.builtins-wasm32.a>` when clang has no wasm32 compiler-rt of its own | a WASI command module (`_start` runs `main`; `node examples/wasi-host.mjs`, `wasmtime`); see [wp7-runtime.md](wp7-runtime.md#wasi-target) |

Every native profile (`debug`, `speed`, `size`, `napi`) also hardens the
binary: `-fcf-protection=full` on x86-64 or `-mbranch-protection=standard` on
arm64 (the triple from `$CC -dumpmachine` decides), `-fstack-protector-strong`,
`-D_FORTIFY_SOURCE=3` (not in `debug`, where it needs an optimiser it lacks),
and on ELF `-fstack-clash-protection -Wl,-z,relro,-z,now -Wl,-z,noexecstack`.
The stack protector and FORTIFY reach the C runtime alone; the IR carries the
control-flow and probe-stack module flags itself (`src/codegen/ir.ts`, numbered last,
not on wasm). `scripts/check-hardening.mjs` reads the result back from the
binary's headers. What each flag closes, what it costs and what it leaves
uncovered: [security/runtime.md](security/runtime.md#binary-hardening-rt-harden).

Every native ELF link (`debug`, `speed`, `size`, `napi`) also passes
`-Wl,--build-id=sha1`, so the binary carries an `NT_GNU_BUILD_ID` note that
perf, gdb and debuginfod key on. `sha1` hashes the output's own bytes, so one
input links to one id and the bootstrap's `stage3 == stage2` holds; Mach-O and
the wasm profiles are unchanged. `node tests/run.js build_id` pins it.

Platform notes: on macOS the script uses ld64's `-dead_strip` / `-x` instead
of `--gc-sections` / `-s`, skips `-fuse-ld=lld` and `-fno-plt`; on Linux it
prefers `lld` because GNU `ld` needs the gold plugin for LTO. `-flto`
matters more here than for C: LLVM sees the Nish module and the runtime
as one unit, so `nish_str_len` inlines into a load and unreferenced runtime
functions vanish. Under lld the `speed` link of a target without control-flow landing pads
splits LTO code generation into one partition per core (`nproc`, else
`getconf _NPROCESSORS_ONLN`, else `sysctl -n hw.ncpu`) and runs them in
parallel. x86-64 and arm64 link in one partition: a partition boundary makes
the functions called across it external, each of which then opens with an
`endbr64` or `bti c` the hot calls run (`fib` ran 6.5% more instructions with
two partitions), so the hardened link gives up the parallel code generation,
about 1.4x the time of a four-partition link of `tests/link/net_relay_f64`.
The bytes depend on the partition count, so they are the same for every link
on one machine.
ld64 and the GNU ld fallback have no such flag and link in one partition.
`CC` overrides the compiler; `NODE_INCLUDE` overrides the
Node header directory for `napi`.

Profile-guided optimisation (WP9): `--pgo-generate` adds
`-fprofile-generate` to the `speed`, `size`, and `napi` profiles and
`--pgo-use <file.profdata>` adds `-fprofile-use=<file>` (a missing file is
refused with a hint). `nish --link` passes both through, on the main link
only, after refusing a line where they would do nothing and checking the
profile; such a link bypasses the runtime cache (`docs/LANGUAGE.md`,
"Profile-guided builds"). The recipe (instrumented link, training runs with
`LLVM_PROFILE_FILE`, `llvm-profdata merge`, final link) and what it bought
on the suite are in [wp9-optimisation.md](wp9-optimisation.md); the
instrumented link needs the compiler-rt profile runtime
(`libclang-rt-18-dev` on Ubuntu).

`scripts/size-report.sh [--markdown] [--budgets] [module.ll] [driver.c]`
prints one row per runtime `.text*` budget, with the ceiling the
`runtime-budget` gate applies to it, then the core's `.rodata`, then one row
per profile (`--budgets` stops before the profiles); CI attaches it to every
run.

## Test harness

`npm test` runs `tests/run.js`, which builds its own stage1 from the seed
(linked at `build/nish-test`), compiles every case with it, prints one
`PASS`/`FAIL` line per check (several hundred), and skips the
toolchain-dependent steps when LLVM is not installed. A run that could not do
everything it should prints a `DEGRADED:` line; an undegraded run has none, and
the skip count is the number to read, not only the exit code.

- **Golden cases** (`tests/cases/<name>.ts`): compile with the flags in
  `<name>.args`; a `<name>.err` case must fail with exit 1 and the message
  fragment; otherwise the IR (module header stripped) must equal `<name>.ll`,
  pass `llvm-as`, and, when `<name>.out` exists, be linked with
  `<name>.c` or `tests/driver.c` plus both runtime `.c` files and `-lm`, run, and
  match stdout. A source declaring `main` — `export const main`, or the legacy
  `export function main` — is linked without the driver. `node tests/run.js <substring>` runs a subset;
  `npm run test:update` writes missing goldens. The link is against the
  runtime and the driver **as object files**, built once per run instead of
  recompiled per case (470 ms a link became 91 ms), keyed on the defines the
  runtime needs — today only `-DNISH_THREADS=1`. Two `runtime objects:` checks
  hold that up: the binary linked against the objects must be byte-identical
  to the one built from the sources, and a `--threads` module must *fail* to
  link against the default objects, so a case handed the wrong runtime is a
  link error rather than a program with two arenas.
- **Diagnostics** (WP10): the caret excerpt format, syntax errors, and
  `tests/diagnostic-coverage.js`: every code in `src/diagnostics/codes.ts` is provoked by
  a `tests/wordings/` program or named in `tests/wordings/unreachable.txt`
  with a reason.
- **The compiler itself** (`tests/self/`): `bootstrap.js` builds the chain
  from the seed and asserts `IR(stage1) == IR(stage2)` and stage3 == stage2;
  `goldens.js` holds the type, diagnostic, symbol and checked dumps to the
  goldens in `tests/self/goldens/`; `support-oracle.js` and `reject-oracle.js`
  check the support library and the refusals; `tests/lexer-oracle.js` and
  `tests/parser-oracle.js` compare `src/`'s lexer and parser with the
  `typescript` package, which is a devDependency: the published package has
  no runtime dependency.
  `tests/nish-cmp.js` compiles the corpus with a reference compiler and with
  HEAD and compares the IR and the sidecars. In a pull request's CI run the
  reference is its base commit, so the diff is that change's alone; on the
  Release PR it is the last *released* compiler, so a change to codegen is
  visible against what users have installed.
- **Link tests** (`tests/link/<name>/`): whole programs built with `--link`,
  expected exit code and stdout, `declare`/`define` attribute agreement,
  `expected.ir` fragments (`--strict-exports`).
- **Optimisation** (WP1, WP4): `opt -O2 -mtriple=x86_64-unknown-linux-gnu`
  must vectorise `cf_sum_loop` and the unchecked `arr_sum` (`<4 x i32>`), and
  the checked sum must vectorise once inlined.
- **Layout** (WP2), **pipeline checks** (runtime unit test, alloc smoke,
  size profile, wasm profile), **interop** (WP8), **exit codes** and
  **packaging** (WP12).
- **Memory** (WP6): every `mem_*` module passes `opt -passes=verify`;
  `mem_stack_struct.ll` contains five `alloca %struct.*` objects and no
  `nish_alloc_struct` or arena prelude; the same source with
  `--no-stack-alloc` is back in the arena and prints the same output;
  `mem_scope_dynamic_array` prints identical `Arena.used()` values before
  and after 100000 scoped calls.
- **Optimisation flags** (WP9): `opt -O2` vectorises `opt_target_triple.ll`
  *without* `-mtriple`; `--target host` resolves to this machine's triple and
  an unknown triple is a usage error listing the supported ones; every
  user-level signed `i32` `add`/`sub`/`mul` in `opt_nsw.ll` is proven `nsw` or
  checked, no internal `i64` arithmetic is flagged, and no unsigned operation
  is either; `bench/run.mjs --validate` builds `fib` and
  `sieve` at small sizes in every variant (speed, size, C, Rust)
  and requires identical
  checksums (Rust is skipped without `rustc`).
- **Differential** (WP13, needs clang): `tests/differential/run.js --quick`
  compiles every whole program in `tests/cases` (those declaring `main` and
  no `.err`) and the corpus with `--link`, runs the binary, runs the same
  program's JavaScript rewrite under Node with `runtime/shim.mjs`, and
  compares stdout, exit status, and signal byte for byte. The rewrites are
  frozen in `tests/differential/goldens/rewrites.txt` — they were generated
  from the checker's recorded types (`(a + b) | 0` and `Math.imul` for
  `i32`, `BigInt.asIntN(64, ...)` for `i64`, bounds checks, byte lengths,
  saturating conversions) and there is no live rewriter any more — so a corpus
  program with no frozen rewrite is named in a register rather than skipped
  in silence. Programs listed in `tests/differential/known-failures.txt`
  (libm 1-ulp differences, the
  division panics, raw `Arena.used()` prints) are reported but do not fail.
  `tests/differential/fuzz.js --stage1` generates random integer/boolean
  programs from a printed seed, compiles each with the released compiler and
  with HEAD, and compares the IR; a failure reproduces with
  `--seed <s> --count 1` ([wp13-differential.md](wp13-differential.md)).
- **Nish harnesses**: `npm run test:nish` and `npm run test:cli` build and run
  `tests/nish/run.ts` and `tests/nish/cli.ts`, test programs written in Nish.

## Where the name lives

The project has been renamed twice, so this is a live concern rather than a
hypothetical one. The name is written out in exactly one source file,
`src/driver/branding.ts`, and renaming it is an edit to that file rather than a
sweep over the tree:

| Constant | Holds |
| --- | --- |
| `LANGUAGE` | the language, as a diagnostic names it |
| `CLI` | the command, the word a message uses for itself |
| `BUILTIN_SCHEME`, `STD_PREFIX`, `PACKAGE_CONDITION` | the `nish:` builtin-module scheme, the standard library's import prefix, and the `package.json` condition a package resolves under |
| `RUNTIME_HEADER`, `HEADER_GUARD_PREFIX` | the `#include` and the include guard a generated header writes |
| `VERSION` | the version `--version` prints and the DWARF producer string `-g` writes. The compiler has no `package.json` to read it out of, so `tests/run.js` fails when `VERSION` and `package.json` disagree |

Every string the compiler *prints or writes* builds its name from those
constants: the Phase 0 messages, `--help`, the banner and include guard on a
generated header, the `#include` a generated header emits, the DWARF producer
string, the internal-error report.

Prose is deliberately exempt. Comments and these documents name the language
where that reads better than a constant would; what they must not do is put a
name into a string the program emits.

**`nish_` is not branding.** The prefix on every runtime C symbol
(`nish_arena`, `nish_str_concat`, `nish_main`, `NISH_SYMBOL`) is ABI: it is in
every golden `.ll`, in `runtime.c` and `nish.h`, and in every binary linked
against the runtime. The constants above are the only place a new name gets
written; the prefix is opaque, and a rename does not follow it.

It has been rewritten twice, both times as the last step of a rename and
neither time as a precedent: `sts_` — the initials of the first product name —
became `amrit_` with the AmritScript rename, and `amrit_` became `nish_` with
this one. Both were affordable for the same two reasons, and only those:
nothing has been released, so no binary anywhere links the old names, and the
~200 goldens that carry the prefix are generated (`npm run test:update`) rather
than written. Neither reason survives a first release. From there the prefix is
frozen, and a third rename stops at `LANGUAGE` and `CLI`.

## Repository layout

| Path | Contents |
| --- | --- |
| `src/` | the compiler, in Nish (see the pipeline table); `branding.ts` holds the project's name, `codes.ts` the diagnostic registry |
| `runtime/` | `runtime.c` (the core every program touches) and `runtime-os.c` (the system-call half, measured against its own ceiling), `nish.h`, `runtime-wasm.c` (freestanding arena + arrays for the wasm profile), `shim.mjs` (the Node-side runtime for the differential tests), `nish.d.ts` (the builtins' declarations `npm run check` type-checks against) |
| `bin/` | the npm package's installer: `nish` hands over to the prebuilt native compiler from the platform package `@amritk/nish-<asset>`; an unsupported platform is an error, not a fallback |
| `scripts/` | `build.sh`, `bootstrap.sh`, `fetch-seed.sh`, `size-report.sh`, `smoke.sh`, `changelog-gen.mjs`, `gen-diagnostic-codes.mjs` (frozen; `--check` only) |
| `std/` | the standard library, in Nish rather than about Nish: `testing.ts`, the `Suite` a program drives to check itself, and `collections.ts`, the global `Map` and `Set`. Source is the distribution format (wp21 §2), so an import of one compiles with the program. `std/README.md` has the rules for adding a module |
| `tests/` | `run.js`, `cases/`, `link/`, `ir/`, `layout/`, `self/` (the bootstrap and the compiler's own goldens), `wordings/`, `nish/`, `nish-cmp.js`, `nish-cmp/` (the output differences each change declares), `differential/` (`run.js`, `lib.js`, `fuzz.js`, `corpus/`, `goldens/`, `known-failures.txt`), `runtime-test.c`, `driver.c` |
| `examples/` | `add.ts`, `hello.ts`, `math.ts`, `strings.ts`, `arrays.ts` (typed arrays across the boundary), `nbody.ts`, `multi/`, `main.c`, `node-host.mjs`, `node-addon.mjs` |
| `bench/` | `run.mjs`, `README.md`, `{fib,nbody,spectral,sieve,strbuild,vec3}.{ts,c,rs}`, `strbuild-naive.c`, `rss.c`; `sum.ts` and `ffi.mjs` (the WP8 FFI benchmark) |
| `docs/` | this documentation; `docs/README.md` is the index |
| `.github/workflows/` | `ci.yml` (Ubuntu, LLVM 18; the `bootstrap` job builds stage1 from the released seed, which is what enforces the rolling freeze), `release.yml` (tag-driven tarball), `release-pr.yml`, `release-lock.yml` (the Release PR's approval and lock), `pr-title.yml` |
