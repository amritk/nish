# `src/`: the Nish compiler

This is the compiler, written in Nish and built by the last release (the seed
in `build/seed/`) with `npm run build`. Its rules (the rolling freeze, the
goldens, what a change to `src/` must run) are in
[`.claude/selfhost.md`](../.claude/selfhost.md), and its module-by-module
table is [The modules](../.claude/selfhost.md#the-modules) there. This page is
the map.

## How a program flows through it

```text
compile.ts ─▶ driver/ ─▶ syntax/ ─▶ checker/ ─▶ analysis/ ─▶ codegen/ ─▶ .ll
 the CLI      load and   lex and    type and     prove and   write the
              resolve    parse      validate     summarise   LLVM IR
              modules
```

`features/` cuts across that line: each language feature keeps its checking
and its lowering together. `interop/`, `emit-ts/` and `portability/` read the
checked program for other outputs, beside the IR.

## The folders

| Folder | What it is | Start at |
| --- | --- | --- |
| `compile.ts` | The `nish` command: flags, output planning, exit codes, `nish run`. It stays at the top: it is the entry every build of the compiler names (`build/seed/bin/nish src/compile.ts`). | `compile.ts` |
| [`driver/`](driver/) | The whole-program driver: loading modules, resolving imports and packages, the options, the caches, `--watch`, `nish upgrade`, the `--help` text. | `compilation.ts` |
| [`support/`](support/) | What the compiler needs and the language does not ship: string, map and path helpers, and the internal-error report (exit 70). | `strings.ts` |
| [`syntax/`](syntax/) | Source text to tree: tokens, the lexer, the AST nodes, the parser, parent links and the `--emit-ast` text. | `parser.ts` |
| [`diagnostics/`](diagnostics/) | The diagnostic sink, the registry of `NLxxxx` codes and `nish --fix`. | `codes.ts` |
| [`checker/`](checker/) | The type checker: the Phase 0 validator, interned types and scopes, the declaration passes, one module per expression and statement family, generics and `Result`, and the `nish:` and `nish/` modules. | `checker.ts` |
| [`analysis/`](analysis/) | What is proved about the checked program before code is written: the bounds-check proof, value ranges, escape analysis, the attribute fixpoint, the panic sites and which arrays are stored inline. | `bounds.ts` |
| [`contracts/`](contracts/) | The caller, window and fault contracts, and the compile-time run of a fault function. | `caller.ts` |
| [`capabilities/`](capabilities/) | What a program can reach: the capability of every builtin, the lockfile, the `--emit-capabilities` report and the C symbols a program may not define. | `capabilities.ts` |
| [`codegen/`](codegen/) | The LLVM IR emitter: the IR builder, the runtime ABI table, the targets, debug info, alias metadata, and one module per construct family. | `emit.ts` |
| [`features/`](features/) | One folder per language feature, with its `check.ts` beside its `emit.ts` where it has both. The features are `accumulate`, `async`, `collections`, `compat`, `failure`, `fnrefs`, `handles`, `json`, `module-storage`, `parallel`, `region`, `secret`, `shm-window`, `simd` and `temporal`. | the feature's own name |
| [`emit-ts/`](emit-ts/) | `--emit-ts`: the program written back as TypeScript that runs under Node, one hook module per row of the translation table. | `emit-ts.ts` |
| [`portability/`](portability/) | The `--warn-portability` pass: where a program and its TypeScript reading would answer differently. | `portability.ts` |
| [`interop/`](interop/) | The sidecars a library build writes: the C ABI, the C header, `.d.ts`, the wasm loader and the N-API addon. | `abi.ts` |
| [`tools/`](tools/) | The generators bundled with the compiler: `c-import/` (C headers to bindings), `proto/` (protobuf) and `schema/` (JSON Schema). | `proto/cli.ts`, `schema/cli.ts`, `c-import/c-import.ts` |
| [`dump/`](dump/) | The `--emit-checked` text and the small entry points the test oracles spawn to dump tokens, trees and checked programs. | `dump.ts` |
| [`break/`](break/) | `nish break`, the brick breaker hidden in the CLI. | `break.ts` |

## Where new code goes

- **A rule about what a program may say** goes in `checker/`, in the module for
  its construct family. One that is only the shape of the source, with no types
  needed, goes in `checker/validator.ts`.
- **A new language feature** that both checks and lowers gets its own
  `features/<name>/` folder, with a `check.ts` and an `emit.ts`. It does not go
  in `checker/` and `codegen/` separately. Adding one is the
  [construct checklist](../docs/ARCHITECTURE.md).
- **A proof the emitter relies on** (a bound, a range, an attribute) goes in
  `analysis/`.
- **A new output beside the IR** goes in `interop/` when a library build writes
  it, and in its own folder when it is a mode of its own, as `emit-ts/` is.
- **A helper two phases share** goes in `support/` when it is about strings,
  maps or paths, and otherwise in the phase that owns the data it reads.

A file's name says what it is within its folder: `checker/arrays.ts` and
`codegen/arrays.ts`, not `check-arrays.ts`. Several modules share a basename
(`emit.ts`, `strings.ts`), so a program that imports two of them gets each
`.ll` named by its path, such as `codegen_strings.ll`.

## The tests

The tests are not here. They live in [`tests/`](../tests/), because everything
under `src/` is compiled into the compiler and pinned by the self-host goldens.
They are black-box: a program goes in and the IR, the output or the error that
must come out is checked, through every phase at once. The guide is
[`.claude/testing.md`](../.claude/testing.md).
