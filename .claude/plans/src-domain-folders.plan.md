---
name: src/ in domain folders
overview: The compiler's 157 modules sat in one flat src/ directory, named by prefix (emit-*, emit-ts-*, interop-*, break-*, proto-*, portability-*). This plan moves them into domain folders — the pipeline phases (syntax, checker, analysis, codegen), one folder per language feature holding its checker and emitter halves, and the subcommands and tools — with the redundant prefix dropped from each file name. src/compile.ts stays at the root as the entry. No behaviour, diagnostic or emitted IR of a compiled program changes; WP95 (adopting the newer constructs, never slower) follows on the moved tree.
priority: 280
labels: [ready]
stages:
  - id: s1-move
    title: src/ domain folders — the move, every pointer and every flat-src assumption
    goal: Every src/ module lives in its domain folder under the layout below, every reference to an old path in code, tooling, docs and plans names the new one, and every tool that listed src/ one level deep walks it recursively.
    verification: npm run check, npm run lint, npm run lint:dead and node docs/check-links.mjs pass; node tests/self/goldens.js --update rewrites the goldens to the new paths and nothing else; node tests/run.js performance and WASI_SYSROOT=/usr node tests/run.js wasi pass; node tests/nish-cmp.js --no-sidecars reports no corpus program moved; node examples/break-web/build.mjs --check, node examples/gfx/demos/build.mjs --check, node scripts/gen-reference.mjs --check and NISH=build/nish bash docs/cookbook/regen.sh --check pass; CI's nine test shards are green with the skip counts of main.
    todos:
      - id: s1-mapping
        content: Move each file with git mv per the layout below, recomputing every relative import in src/ (and the ../std/ climbs) for its new depth
        status: completed
      - id: s1-pointers
        content: Rewrite every `src/<old>.ts` reference outside src/ (code, workflows, scripts, docs, plans, comments) and the path.join("src", "<old>.ts") forms; leave CHANGELOG.md, changelog/ and tests/ci-scope/backtest-prs.json as history, and regenerate rather than edit the goldens, docs/reference/, the manifests and docs/IR_COOKBOOK.md
        status: completed
      - id: s1-tooling
        content: Make every tool that read src/ one level deep walk it recursively — tests/self/corpus.js, the readdirSync(src) checks in tests/run.js, knip's entry globs, tests/perf-baseline.json's keys
        status: completed
      - id: s1-regen
        content: Regenerate the goldens, docs/reference/, the break-web and gfx-demos manifests, and confirm nish-cmp moves no corpus program
        status: completed
---

# src/ in domain folders

## Status (reviewed 2026-12-21)

Shipped in #3529 ("group src/ into domain folders"). `src/compile.ts` is the
only file left at the root. The other modules sit in `analysis`, `break`,
`capabilities`, `checker`, `codegen`, `contracts`, `diagnostics`, `driver`,
`dump`, `emit-ts`, `features/*`, `interop`, `portability`, `support`,
`syntax` and `tools`. `tests/self/corpus.js` walks the tree recursively. The
text below is the plan as it was written.

## The layout

```
src/
├── compile.ts                    the driver and entry (stays: build.sh, the tests and the bench link it,
│                                 and `isCheckout` finds a checkout by it)
├── driver/                       compilation, options, cli-style, branding, upgrade, run-cache,
│                                 build-cache, watch, manifest, packages, files
├── support/                      map, strings, paths, ice
├── syntax/                       tokens, lexer, nodes, parser, parents, ast-text
├── diagnostics/                  diagnostics, codes, fix
├── checker/                      checker, context, program, types, symbols, annotations, declarations,
│                                 statements, expressions, members, structs, assignment, constants,
│                                 builtins, arrays, result, generics, validator, visibility, hygiene,
│                                 loop-flow, script, nish-modules, std-modules
├── analysis/                     bounds, ranges, attributes, escape, panics, inline-arrays,
│                                 compact-rule, arena-report
├── contracts/                    caller, fault, fault-eval, window, violation
├── capabilities/                 capabilities, lock, report, c-symbols
├── codegen/                      emit, ir, runtime, debug, tbaa, target, util, ops, control,
│                                 strings, arrays, classes, builtins, result
├── features/
│   ├── accumulate/               check, emit
│   ├── async/                    check, emit
│   ├── collections/              emit, fusion                 (Map and Set)
│   ├── compat/                   compat, date, overloads, defaults
│   ├── failure/                  failure, seams
│   ├── fnrefs/                   fnrefs, places, emit
│   ├── handles/                  handles
│   ├── json/                     typed, emit
│   ├── module-storage/           storage, root, twins, host, page
│   ├── parallel/                 parallel, emit
│   ├── region/                   region, check, rules, emit
│   ├── secret/                   secret, emit
│   ├── shm-window/               window, emit
│   ├── simd/                     simd, hints, kernels
│   └── temporal/                 global, tzdata
├── emit-ts/                      emit-ts, control, edits, failure, numbers, records, storage, strings
├── portability/                  portability, numbers, records, strings
├── interop/                      abi, dts, header, napi, wasm
├── tools/
│   ├── c-import/                 c-import, json, model
│   ├── proto/                    cli, emit, lex, parse
│   └── schema/                   cli, emit
├── dump/                         dump, ast, checked, tokens
└── break/                        break, director, game, gfx, intro, levels, menu, settings-file,
                                  sound, voices
```

A file keeps its old name minus the prefix its folder now says: `emit-arrays.ts`
is `codegen/arrays.ts`, `interop-napi.ts` is `interop/napi.ts`,
`region-check.ts` is `features/region/check.ts`. A feature's checker half is
`check.ts` where its old name was `<feature>-check` or the bare feature name of
a pair, and its emitter half is `emit.ts`.

## Decided

- **Hybrid, not strictly by phase.** The pipeline phases each get a folder,
  and a language feature whose checker and emitter halves were split by an
  `emit-` prefix keeps both halves in one `features/<name>/` folder.
- **Prefixes dropped.** Twelve modules are now called `emit.ts`, and thirteen
  other basenames are shared by two to four modules. The compiler
  stems a module's `.ll` by its basename and falls back to its path when two
  share one (`Compilation.outputStems`), so `-o <dir>/` still writes one file
  per module.
- **compile.ts stays at the root**, so every recipe that links the compiler
  (`scripts/build.sh`, `tests/run.js`, the bench and `nish-cmp`) and
  `isCheckout` are untouched.

## What does not move

History is left as it was written: `CHANGELOG.md`, `changelog/` and the PR
file lists in `tests/ci-scope/backtest-prs.json`. A user package's own
`src/parser.ts` in a `noPanic` example is not the compiler's.

## Follow-up

WP95 (`.claude/plans/wp95-adopt-new-features.plan.md`, #2476) starts on the
moved tree.
