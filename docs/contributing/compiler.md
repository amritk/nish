# The compiler

The compiler is the `src/` directory: about 150 modules and 175,000 lines,
all written in Nish. It reads a program's TypeScript, checks it, and writes
LLVM IR. The release before it builds it (see [the seed](index.md#one-compiler-built-by-the-last-release)).
`scripts/build.sh` and the [runtime](runtime.md) then turn that IR into a
native binary, a `.wasm` module or a Node addon.

This page maps every file in the directory to the stage it belongs to.
[`docs/ARCHITECTURE.md`](https://github.com/amritk/nish/blob/main/docs/ARCHITECTURE.md)
explains how the stages work and why they are built this way:

- [the pipeline](https://github.com/amritk/nish/blob/main/docs/ARCHITECTURE.md#the-pipeline)
- [side tables](https://github.com/amritk/nish/blob/main/docs/ARCHITECTURE.md#side-tables-the-checker-records-the-emitter-reads)
- [dispatch](https://github.com/amritk/nish/blob/main/docs/ARCHITECTURE.md#dispatch)
- [the checklist for a new construct](https://github.com/amritk/nish/blob/main/docs/ARCHITECTURE.md#how-to-add-a-construct)

Read this page to find a file, and ARCHITECTURE.md to change one.

## The shape of a compile

```text
 entry.ts ─┐
 imports  ─┤  lexer ─► parser ─► validator ─► checker ─────► whole-program ─► emitter ─► module.ll
 std/     ─┘  tokens   one Node    Phase 0     passes 1,     analyses          (IR)       │
              class    tree        refusals    1b, 2         (attributes,                  ├─► .h / .d.ts / .mjs / N-API shim
                                                 │            escape, bounds…)             └─► TypeScript (--emit-ts)
                                                 ▼
                                    side tables (program.ts): types, callees,
                                    locals, layouts — written by the checker,
                                    read by everything after it
```

Five properties hold across the whole compiler:

- **The directory is flat.** Related files share a prefix rather than a
  folder: `emit-*`, `emit-ts-*`, `interop-*`, `portability-*`, `proto-*`,
  `dump-*`, `c-import*` and `region*`.
- **One `Node` class.** The tree in `nodes.ts` is one class with a `kind`
  field. Every pass dispatches on `kind` with one central `switch`, not a
  visitor or a dispatch table.
- **A type is an `i32`.** `types.ts` interns every type into a table, and
  everything else passes the number around.
- **The checker decides and the emitter obeys.** The checker records each
  decision in `program.ts`'s side tables: a resolved callee, a local's slot, a
  proof that an index is in range. The emitter and the analyses read those
  tables back. They do not work the decision out again.
- **No exceptions.** A refusal is a diagnostic (`diagnostics.ts`, with its
  code from `codes.ts`). A broken invariant is an internal error (`ice.ts`).

Many file headers still say "for stage1" and name "stage0's" twin. Stage0 was
the TypeScript compiler that `src/` replaced. It is gone, and the names
survive as history.

## Where to start reading

To learn the compiler in order, read these nine files:

1. `nodes.ts`: the tree.
2. `parser.ts`: how source becomes the tree.
3. `types.ts`: the type table.
4. `program.ts`: what the checker records.
5. `checker.ts`: the passes.
6. `expressions.ts`: the largest checker switch.
7. `emit.ts`: the emitter's spine.
8. `compilation.ts`: how modules load and in what order.
9. `compile.ts`: the command line.

## Where a change goes

| To change… | Start in | And also |
| --- | --- | --- |
| a diagnostic's wording or code | `codes.ts`, the rule's own file | a `tests/link` negative with an `expected.err`, and `node scripts/gen-diagnostic-codes.mjs --check` |
| a builtin | `builtins.ts` (checker), `emit-builtins.ts` (IR) | its declaration in `runtime/nish.d.ts`; any new C symbol goes in `runtime.ts` and a [runtime](runtime.md) unit |
| a `nish:` module | `nish-modules.ts` | the module's own checker and emitter files below |
| a CLI flag | `options.ts`, `compile.ts` | the help text in `cli-style.ts`, and its guide page |
| codegen for a construct | the `emit-*.ts` file for its kind | the golden `.ll` files it moves, and `docs/IR_COOKBOOK.md` (`docs/cookbook/regen.sh`) |
| a new construct | all of the above | the [checklist](https://github.com/amritk/nish/blob/main/docs/ARCHITECTURE.md#how-to-add-a-construct) |

`src/` may use only the constructs that the last release compiles. That is
the [rolling freeze](https://github.com/amritk/nish/blob/main/CONTRIBUTING.md#the-rolling-freeze).
A construct you add here can appear in `src/` only after the next release
ships it.

## The driver and the command line

| File | What it holds |
| --- | --- |
| `compile.ts` | The entry point. It reads the command line, dispatches the subcommands (`run`, `upgrade`, `c-import`, `proto`, …), runs a `Compilation`, and writes the IR and sidecars. |
| `options.ts` | `CompilerOptions`: every flag the compiler reads, as one class. |
| `cli-style.ts` | The text `--help` and a bare `nish` print. |
| `branding.ts` | The one place the project's name is spelled ([why](https://github.com/amritk/nish/blob/main/docs/ARCHITECTURE.md#where-the-name-lives)). |
| `ice.ts` | The internal-error report, for a broken invariant rather than a fault in the program. |
| `files.ts` | The compiler's own file writes, which answer a negative errno rather than throwing. |
| `run-cache.ts` | `nish run`: where a script's binary is kept between runs, and how a run knows that binary is current. |
| `build-cache.ts` | `nish run`'s per-module object cache, so a rebuild compiles only the modules whose IR changed. |
| `watch.ts` | `nish run --watch`: the supervisor that rebuilds and swaps the running process when a source changes. |
| `fix.ts` | `nish --fix`: applies the machine-applicable edits that diagnostics carry, then compiles again. |
| `upgrade.ts` | `nish upgrade` and the notice that a newer release is out. |

The `break*.ts` files are the brick-breaker game behind a hidden command.
They are kept out of `--help` and the user guide on purpose.

| File | What it holds |
| --- | --- |
| `break.ts` | The terminal host. |
| `break-director.ts` | Moves the player between the intro, the title card and the game. |
| `break-intro.ts` | The intro: the help text falls apart into the title. |
| `break-menu.ts` | The title card. |
| `break-game.ts` | One game's state, its fixed step and its draw. It is pure and deterministic. |
| `break-levels.ts` | The six walls, and the curve that makes each one harder. |
| `break-gfx.ts` | The drawing kit that the menu and the game share. |
| `break-sound.ts` | The sounds, written once as short WAV files. |
| `break-voices.ts` | Each sound's synthesized samples, made with `nish/synth`. |
| `break-settings-file.ts` | Where the settings are kept between runs. |

## Front end: text to tree

| File | What it holds |
| --- | --- |
| `tokens.ts` | The token kinds, as module constants. |
| `lexer.ts` | The lexer. `tests/lexer-oracle.js` checks it against the `typescript` package. |
| `nodes.ts` | The syntax tree: one `Node` class with a `kind` discriminant. |
| `parser.ts` | Recursive descent over the lexer, producing `nodes.ts` trees. It throws no exceptions. `tests/parser-oracle.js` checks it against the `typescript` package. |
| `parents.ts` | Parent links, for the whole-program analyses that walk upwards. |
| `validator.ts` | Phase 0: a syntax-only sweep that refuses constructs the language can never compile, before any types exist. |
| `script.ts` | An entry module's top-level statements, when it declares no `main`. |
| `paths.ts` | Path normalisation. A module's identity is its resolved path. |
| `ast-text.ts` | The `--emit-ast` printer, shared by the driver and `dump-ast.ts`. |

## The checker

The checker runs in passes. Pass 1 collects signatures and layouts, so code
can call a function declared later. Pass 1b binds imports. Pass 2 checks
bodies. Each pass records its findings in `program.ts`'s tables.

| File | What it holds |
| --- | --- |
| `program.ts` | The data model: every side table that the checker fills and the emitter reads. |
| `context.ts` | The one object every checker pass is handed. |
| `types.ts` | The type model: each type is an interned `i32`. |
| `annotations.ts` | Type annotations resolved against a module's named types. |
| `checker.ts` | Pass 1: signatures and layouts, in an order that matters (imports first). |
| `declarations.ts` | Top-level declarations: functions, `export`, `import`, the entry point. |
| `structs.ts` | Classes and interfaces: fields and their layout, methods, constructors, `implements`. |
| `assignment.ts` | Definite assignment of class fields. |
| `constants.ts` | Module constants: names for values the compiler already knows. |
| `statements.ts` | Pass 2 over statements and control flow. |
| `expressions.ts` | Pass 2 over expressions: one central `switch` over the node kinds. |
| `members.ts` | Property access, method calls, `new`, object literals, nullable members. |
| `arrays.ts` | Array literals, indexing, `length`, the array methods, `new Array<T>`. |
| `builtins.ts` | The global builtin functions and the dotted-call table (`Math.*`, string methods, …). |
| `result.ts` | `Result<T, E>`: the type, and the rules that make an error impossible to ignore. |
| `generics.ts` | Generics by monomorphisation. A generic function is a template, and each instance is checked as its own function. |
| `overloads.ts` | Overload signatures, from the compatibility dialect. |
| `defaults.ts` | Non-constant parameter defaults, from the compatibility dialect. |
| `compat.ts` | The table of compatibility-dialect features that `--compat` and `nish.compat` name. |
| `symbols.ts` | Locals and the lexical scope chain. |
| `loop-flow.ts` | The loop pre-pass: what a union or enum variable may hold at a loop's head and after it. |
| `hygiene.ts` | Correctness rules over a body that has already checked: the mistakes that every type accepts. |
| `map.ts` | `StringMap` and `StringSet`: the name lookups the compiler itself is built on. |
| `strings.ts` | `StringBuilder` and the other string helpers that `src/` itself is written over. |
| `diagnostics.ts` | The diagnostic shape, the caret excerpt, and machine-applicable fixes. |
| `codes.ts` | The registry of stable diagnostic codes (the `code` of `--json`). |

### Features with their own checker files

Each of these language features or `nish:` modules has its rules in its own
file. Its lowering, where there is one, is in the matching `emit-*.ts`.

| File | What it holds |
| --- | --- |
| `async-check.ts` | The checker's half of `async` and `await`. |
| `failure.ts` | The `Error` base and the `Failure` core, rewritten into calls of `std/failure.ts`. |
| `secret.ts` | `nish:secret`: `Secret<T>` and the rules that keep key material inside `expose`. |
| `handles.ts` | Handle classes: the owned native handle and its `using` disposal. |
| `region.ts` | Which module is the source behind `nish:region`. |
| `region-check.ts` | Which function an instance of `std/region.ts` is. |
| `region-rules.ts` | What a function may do while a region is the thread's arena. |
| `parallel.ts` | Data-parallel calls (`nish/threads`): the rules they are held to, and how its templates are recognised. |
| `shm-window.ts` | The windows that `std/sync/shm.ts` and `std/sqlite.ts` lend, and which of their functions are intrinsics. |
| `simd.ts` | `nish:simd`: the vector types, the checker's rules and the lowering, together in one file. |
| `fnrefs.ts` | Function references: a capture-free top-level function as an `i32` tag. |
| `fnref-places.ts` | Reference sets, and the dispatchers built for them once every body has checked. |
| `json-typed.ts` | Typed JSON: which `jsonDecode`/`jsonEncode` calls the compiler writes code for. |
| `temporal-global.ts` | The global `Temporal`, bound to `nish/temporal`. |
| `module-storage.ts` | Module storage: a top-level static array that a module keeps between calls. |
| `inline-arrays.ts` | Fixed-length array fields that are stored inside the object. |
| `compact-rule.ts` | Which classes are compact (32-bit references), and why each other class is not. |
| `accumulate.ts` | Self-recursive checked sums, chosen here to be emitted as a loop. |
| `fusion.ts` | Fused `Map`/`Set` lookups: asking the table one question instead of two. |

## Modules, packages and the program

| File | What it holds |
| --- | --- |
| `compilation.ts` | One program: loads every module, orders them, runs the passes and the whole-program analyses. |
| `manifest.ts` | The one part of a `package.json` that the compiler reads: which file a package offers. |
| `packages.ts` | Package-scoped symbols, so two packages' functions with the same name stay apart. |
| `std-modules.ts` | Where the standard library lives, and what is in it. |
| `nish-modules.ts` | The `nish:` builtin modules a program may import by name. |
| `module-twins.ts` | A module and its `.wasm32.ts` twin, compared. |
| `host-module.ts` | A wasm page's host module: the page's own TypeScript, which the module imports from. |
| `visibility.ts` | Who besides this program can call a function or see a class's layout. |
| `c-symbols.ts` | The C symbols that a program's own function may not take as its name. |
| `tzdata-embed.ts` | `--embed-tzdata`: the time zone database compiled into a build. |

## Proofs and whole-program analyses

These run after the bodies have checked. Most of them write facts that the
emitter turns into LLVM attributes, or into the absence of a runtime check.
Everything they emit must be a guarantee, never a hope.

| File | What it holds |
| --- | --- |
| `bounds.ts` | The bounds proof: which indexes and slices need no runtime check. |
| `ranges.ts` | Call-site ranges, which carry the bounds proof across calls. |
| `attributes.ts` | The function and parameter attribute fixpoint (`nounwind`, `readonly`, `noalias`, …). |
| `escape.ts` | Escape analysis: which allocations can live on the stack, and which functions can reclaim their arena. |
| `tbaa.ts` | Type-based alias metadata for field and element access. |
| `panics.ts` | Every place a program can stop that its author did not write, and whether each was proved away (`--deny-panics`). |
| `caller-contract.ts` | Caller contracts: a guard at the top of a function, checked at its call sites. |
| `fault-contract.ts` | Fault guards: a pure function's verdict that panics on a non-empty string. |
| `fault-eval.ts` | Runs a fault function at compile time on a literal argument. |
| `window-contract.ts` | Window guards over a method's own `(buf, off, len)`. |
| `contract-violation.ts` | A call whose constant arguments break its callee's contract. |
| `capabilities.ts` | The capability set, and the audit that gives every builtin one capability. |
| `capability-report.ts` | `--emit-capabilities` and `nish run --capabilities`. |
| `capability-lock.ts` | The capability lockfile: what each dependency reaches. |
| `arena-report.ts` | `--emit-arena`: where every allocation site's memory goes. |
| `kernels.ts` | The standard-library walks that the compiler replaces with a runtime kernel. |
| `simd-hints.ts` | Two loop shapes that LLVM leaves scalar, and the hint to vectorise them by hand. |

## The emitter: checked tree to LLVM IR

| File | What it holds |
| --- | --- |
| `emit.ts` | The emitter's spine: functions, statements, and the central `switch` over expressions. |
| `ir.ts` | The textual IR builder. It handles the shape of the output, not what goes in it. |
| `emit-util.ts` | Questions about the checked tree that the emitter and the analyses both ask. |
| `runtime.ts` | The runtime ABI as seen from IR: every `nish_*` symbol and its signature ([runtime](runtime.md)). |
| `target.ts` | Target triples and their data layouts. |
| `debug.ts` | DWARF debug info for `-g`. |
| `emit-ops.ts` | Constants, operators, checked arithmetic and assignment. |
| `emit-control.ts` | `if`, loops, `switch`, `break`/`continue` and `throw`. |
| `emit-strings.ts` | Strings: pointer and byte length, shared with `runtime.c`. |
| `emit-arrays.ts` | Arrays: the `nish_array` layout, indexing and the methods. |
| `emit-classes.ts` | Classes, interfaces and structs, and member dispatch. |
| `emit-builtins.ts` | The builtins' lowering. |
| `emit-result.ts` | `Result<T, E>` as `{ i1, T, E }`. |
| `emit-map.ts` | The global `Map` and `Set`. |
| `emit-json.ts` | Typed JSON: a decoder and encoder written per class. |
| `emit-accumulate.ts` | The loop that `accumulate.ts` chose. |
| `emit-async.ts` | Async functions as frame state machines. |
| `emit-parallel.ts` | Data-parallel calls, lowered onto `runtime-parallel.c`. |
| `emit-fnrefs.ts` | The two pieces of a dispatcher that its generated source cannot spell. |
| `emit-region.ts` | The bodies of `std/region.ts`'s intrinsics. |
| `emit-root.ts` | Root storage on a page module: what survives between export calls. |
| `emit-secret.ts` | The body of every `wipe`: a volatile store that the optimiser keeps. |
| `emit-shm-window.ts` | The bodies of the window intrinsics. |
| `failure-seams.ts` | `std/failure.ts`'s four private seams, lowered in place. |

## Interop sidecars

| File | What it holds |
| --- | --- |
| `interop-abi.ts` | The functions a host can call, and how each type is spelled in C, N-API and TypeScript. |
| `interop-header.ts` | `--emit-header`: a C header. |
| `interop-dts.ts` | `--emit-dts`: TypeScript declarations for a wasm build. |
| `interop-wasm.ts` | The `.mjs` loader written next to the `.d.ts`. |
| `interop-napi.ts` | `--emit-napi`: a Node-API shim that turns exports into JS functions. |

## The TypeScript reading and its warnings

`--emit-ts` writes the checked program back out as TypeScript, which Node runs
with `runtime/nish.mjs`. The portability pass warns about every place where
that reading and the native build could disagree. In these files, read types
only through `walk.typeAt`. When a walk is untyped, treat a missing binding
as unknown, never as "not bound".

| File | What it holds |
| --- | --- |
| `emit-ts.ts` | `--emit-ts <dir>`: one file per module. |
| `emit-ts-edits.ts` | The composer: walks a module and asks each row's hook, in a fixed order. |
| `emit-ts-numbers.ts` | The numbers row: widths, integer division, wrapping. |
| `emit-ts-strings.ts` | The strings row: UTF-8 bytes against UTF-16 units. |
| `emit-ts-records.ts` | The records row: classes, records and collections. |
| `emit-ts-control.ts` | The control row: `switch`, loops, `Result` and panics. |
| `emit-ts-storage.ts` | Module storage in the TypeScript reading. |
| `emit-ts-failure.ts` | The error calls of `failure.ts`, written back out. |
| `portability.ts` | The portability pass (`NL8xxx` warnings). |
| `portability-numbers.ts` | Its number rows. |
| `portability-strings.ts` | Its string rows. |
| `portability-records.ts` | Its record rows. |

## Tools that are not compiles

| File | What it holds |
| --- | --- |
| `c-import.ts` | `nish c-import`: a C header becomes a checked-in Nish module of `declare` bindings. |
| `c-import-json.ts` | The JSON reader for clang's AST and the overrides file. |
| `c-import-model.ts` | The data model that a c-import module records, and the refusal a build for another model gives. |
| `proto-cli.ts` | `nish proto`: one `.proto` file becomes one Nish module. |
| `proto-lex.ts` | The `.proto` tokens. |
| `proto-parse.ts` | The `.proto` model and every refusal. |
| `proto-emit.ts` | The module `nish proto` writes. |

## Dumps (the compiler's test entry points)

These are separate programs, not compiler flags. The `tests/self/` and oracle
tests run them to compare `src/` against goldens and against the `typescript`
package.

| File | What it holds |
| --- | --- |
| `dump-tokens.ts` | One line per token, for the lexer oracle. |
| `dump-ast.ts` | The tree, one node per line, for the parser oracle. |
| `dump-checked.ts` | The checker's side tables, in `--emit-checked`'s format. |
| `dump.ts` | The `--emit-checked` printer that the driver and `dump-checked.ts` share. |

## Keeping this page whole

`node scripts/contributing-maps.mjs`, part of `npm run lint`, fails if a
`src/*.ts` file is not named on this page, or if this page names a file that
no longer exists. When you add, rename or delete a file in `src/`, change its
row here in the same PR.
