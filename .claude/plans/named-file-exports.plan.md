---
name: Named files only — a host sees the exports of the files a build names
priority: -10
overview: A build that something else links or loads hands a host the exports of every file of the root package. After this plan it hands over only the exports of the files named on the command line, and an export of any other file is for the program's own modules, as decided on issue 4383. This is a breaking change.
issue: 4447
stages:
  - id: s1-named-files
    title: S1 — a host sees only the exports of named files
    goal: In every build a host links or loads, an export of a root-package file that the command line does not name is importable inside the program, is absent from every sidecar and has a hidden symbol no C name can spell, and NL2733 no longer refuses it.
    verification: node tests/run.js named_files && node tests/run.js interop-lib && node tests/run.js wasm-host && node tests/run.js fnref && node tests/run.js --links ffi_handle_sidecar,json_check_threads,export_wasm_memory_sibling,reject_header_handle_typedef_name,reject_hpp_library_name,cls_inline_array_header && NISH_BOOTSTRAP=build/seed/bin/nish node tests/nish-cmp.js -c build/nish && NISH=build/nish bash docs/cookbook/regen.sh --check && node tests/run.js guide && node tests/run.js selfhost && WASI_SYSROOT=/usr node tests/run.js wasi && npm run check && npm run lint && npm run lint:dead && node scripts/gen-reference.mjs --check && node examples/break-web/build.mjs --check && node examples/gfx/demos/build.mjs --check && node docs/check-links.mjs
    issue: 4383
    todos:
      - id: s1-callers
        content: Name the extra files in the in-repo builds whose host calls them, before the rule changes, done when interop-lib, wasm-host and the two C programs pass with no expected output edited — see S1, Builds in this repository
        status: pending
      - id: s1-named
        content: Record on CheckedProgram that a file was named, in loadAll, done when a file first reached by an import and then named is marked, in either order — see S1, Which files are named
        status: pending
      - id: s1-predicate
        content: Add offersToHost to src/checker/visibility.ts and make each site in the table ask it, done when no site in the table tests ROOT_PACKAGE itself — see S1, One question
        status: pending
      - id: s1-linkage
        content: Give an export that is not offered hidden linkage and the $ suffix, done when tests/link/named_files_ir pins both and a closed --link build's IR has no diff — see S1, The symbol
        status: pending
      - id: s1-message
        content: Reword hostExportHint for a named file that is not the entry, done when the four fnref_host_export_hint cases pin the new answers — see S1, The NL2733 message
        status: pending
      - id: s1-tests
        content: Add the named_files cases, done when each fails with its branch reverted — see S1, Tests
        status: pending
      - id: s1-docs
        content: Rewrite the rule in every page of the docs table, done when no page says a host gets the exports of every file — see S1, Docs
        status: pending
---

# Named files only

## Context

`nish api.ts --emit-header api.h -o out/` compiles `api.ts` and every file it imports. Today the header, the typings, the addon and the symbol table list the exports of all of them. An `export` that only shares a function between two of a library's own files is therefore a promise to C and JavaScript callers, and is refused when a host could not honour it: a function reference is NL2733.

Probed with the compiler at `00ecda51`, where `api.ts` exports `quad` and imports `twice` from `./util`:

| Command | `api.d.ts` and `api.h` list |
| --- | --- |
| `nish api.ts …` | `quad`, `twice` |
| `nish api.ts util.ts …` | `quad`, `twice`: the same IR and typings, and the same header but for its guard |

The owner decided on [#4383](https://github.com/amritk/nish/issues/4383): *"Named files only — a host sees only the exports of files named on the build command. This is a breaking change: some libraries must name one more file, and a JavaScript host may only notice at run time. A clearer NL2733 message ships first."* The message shipped in [#4414](https://github.com/amritk/nish/pull/4414).

## Approach

**The rule narrows what a host is given, not what the optimiser assumes.** `hostVisible` keeps answering yes for every export of an open build, so call-site ranges, inline-array layouts and prologue checks stay as they are. Two reasons. `--profile wasm` links with `--export-all`, and wasm-ld exports `hidden` functions under it (probed with a two-function module: `foo$`, hidden, is in the export list), so a hand-written loader can still call one with any argument. And a rule change that moves no proof is reviewable by its symbols alone. Proving more about these functions is a later change with its own measurement.

**`hidden`, not `internal`.** Other modules of the program call the function, so it must resolve across `.ll` files. This is the linkage `exposeTo` (`src/checker/generics.ts`) already gives a private function another module calls.

## S1 — a host sees only the exports of named files

**Owns:** `src/checker/{generics,program,visibility}.ts`, `src/driver/compilation.ts`, `src/interop/abi.ts`, `src/features/fnrefs/fnrefs.ts`, `src/features/handles/handles.ts`, `src/analysis/{panics,ranges,inline-arrays}.ts`, `src/codegen/emit.ts`, `tests/suite/{link,wasm}.js`, `tests/interop/header-structs/**`, `tests/interop/header-handles/**`, `tests/rust/check.js`, `tests/link/named_files_*/**`, `tests/link/{ffi_handle_sidecar,json_check_threads,reject_header_handle_typedef_name}/**`, `tests/link/fnref_host_export_hint*/**`, `tests/link/{argv_import,fnarg_private,generic_constraint_import,generic_constraint_import_back,generic_import,generic_import_chain,generic_import_inferred,generic_method_import,generic_two_importers,module_private_mixed,strict}/expected.ir`, `tests/nish-cmp/named-files.js`, `docs/LANGUAGE.md`, `docs/AI.md`, `docs/ARCHITECTURE.md`, `docs/FAQ.md`, `docs/guide/using-nish/{building-a-library,interop,cli,rust}.md`, `docs/guide/language/{function-references,modules,errors}.md`, `docs/wp57-module-scoped-names.md`, `docs/wp21-packages.md`, `docs/wp51-function-references.md`, `docs/wp50-wasm-host.md`, `docs/security/wasm-host.md`, `runtime/vite.d.ts`, `scripts/build.sh`, `tests/link/{async_bounds_await,atomic_index_proven,c_callback_after,caller_contract_const_eq,caller_contract_const_module,caller_contract_const_proven,caller_contract_forward,caller_contract_forward_import,caller_contract_method_guard,caller_contract_proven,caller_contract_shapes,caller_contract_value_field,caller_contract_value_map,fault_contract_early_exit,fault_contract_impure,fault_contract_literal_grow,fault_contract_literal_object,fault_contract_literal_proven,fault_contract_proven,fault_contract_route_arity,no_panic_contract_exported,panic_caller_unproven,panics_async_exits,panics_map_seed,reject_hpp_library_name,std_array_slice_proven,std_bytes_copy_held_gzip,std_bytes_window_proved,std_bytes_window_unproven,std_bytes_write_window_proved,window_contract_arrow_literal,window_contract_free_function,window_contract_guard_facts,window_contract_guard_then_mutate,window_contract_internal,window_contract_late_forward,window_contract_not_a_guard,window_contract_proven,window_contract_statement_forward,window_contract_unnamed,window_contract_unproven,window_contract_value_forward,window_kept_control,window_near_default,window_near_dropped,window_near_else_branch,window_near_other_array,window_near_rest,window_near_same_name,window_near_strict_count,window_near_strict_end,window_near_strict_len,window_near_strict_off,window_near_two_statements}/**`, `tests/suite/selfhost.js`, `tests/nish/cli.ts`, `tests/nish-cmp.js`

**Shared (append-only):** `tests/run.js`, `tests/suite/sections.js`, `tests/suite/harness.js`, `scripts/shard-costs.mjs`, `tests/shard-costs.json`, `tests/section-reads.json`, `scripts/long-paragraphs.txt`

**Generated:** `tests/self/goldens/checked/**`, `tests/differential/goldens/**`, `docs/reference/**` with its routes in `scalar.config.json`, `docs/IR_COOKBOOK.md`, `docs/site/break/**`, `demos/**`

**Starts after** [#4409](https://github.com/amritk/nish/pull/4409) has merged. It adds `handedToHost` to `src/interop/abi.ts`, the test the sidecars and the `wasm-host` export list share, and this stage changes that function. If #4409 is closed instead, make the same change in `externalFunctions`; the `wasm-host` export list then follows by itself, because it skips `hidden` definitions.

### The rule

In an open build (`BuildMode.closedWorld` is false: `-o` alone, `--emit-header`, `--emit-dts`, `--emit-napi`, `--emit-napi-async`, `--lib`, a wasm target, or `--link` with a `declare function`):

- An exported declaration of a root-package file named on the command line is offered to the host, as today.
- An exported declaration of any other root-package file is importable by the program's modules and is not offered.
- A dependency package's exports are not offered, named or not, as today.
- `--no-strict-exports` makes every function of the root package public, named file or not, as today.
- A type an offered signature names is still described, wherever it is declared, and so is the `_free` of a handle class an offered signature names. The constructor and methods of a class are functions of the file that declares it, so a header describes the `struct` of a class in an unnamed file and none of its functions. Name that file to give a host the methods.
- Module storage in `layout` and `views()` is unchanged: `storageLayouts` lists storage that is not exported as well, so it was never decided by `export`.

A closed-world `--link` executable has no host and does not change.

An executable with C of its own is open, because it has a `declare function`, so the rule reaches it: C that calls back into the program finds only the named files' exports. `--link` takes more files. `nish run` takes one, and treats the words after it as the program's arguments, so there the function the C calls is exported from the entry.

### Which files are named

`loadAll` in `src/driver/compilation.ts` receives the named files. Only the first is `program.isEntry`. Add `named: boolean` to `CheckedProgram` beside `isEntry`, and set it in `loadAll` after the loads, by looking each root up in `byPath` with `identityOf`. Setting it in `discover` is wrong: a file reached by an import before it is named returns early there.

### One question

```ts
/** Whether a host is given the exports of `program`: a root-package file the build named, or any of them where every symbol is public. */
export const offersToHost = (program: CheckedProgram, strictExports: boolean): boolean =>
  program.packageName === ROOT_PACKAGE && !program.source.host && (program.named || !strictExports)
```

These ask it in place of their own `ROOT_PACKAGE` test:

| Site | Decides |
| --- | --- |
| `handedToHost` in `src/interop/abi.ts` | the functions of every sidecar, `--lib` and the `wasm-host` export list |
| `exportedRecords` in `src/interop/abi.ts` | the `declare class` layouts a header writes |
| `headerHandles` in `src/interop/abi.ts` | handle classes offered by their own `export` |
| `acceptsSidecars` in `src/interop/abi.ts` | refusals of generic exports a host cannot instantiate |
| `refuseLayouts` in `src/interop/abi.ts` | refusals of layouts N-API cannot describe |
| `markHostDescribed` in `src/driver/compilation.ts` | which functions use the host's `Result` ABI |
| `refuseHostReferences` in `src/features/fnrefs/fnrefs.ts` | NL2733 |
| `hostCalls` in `src/analysis/panics.ts` | which panic sites a host reaches |
| `rejectOverloadsInInterop` in `src/driver/compilation.ts` (NL2802) | has no package test today; it gains this one |

These keep today's answer on purpose, and each gets one line of comment saying why:

| Site | Why |
| --- | --- |
| `hostVisible` and its callers in `src/analysis/` | see Approach |
| `refuseCapabilities` in `src/driver/compilation.ts` | a policy that denies a capability fails closed, so it counts every exported function of every module, as it already does for dependencies |
| the list of functions judged for builtins a wasm or Windows target lacks, in `src/driver/compilation.ts` | `--export-all` keeps those functions in the link |
| `rejectCLibrarySymbols` and `rejectForeignShadows` in `src/driver/compilation.ts` | whether a name is legal must not depend on the build: a closed `--link` keeps the bare name and refuses `random` or a declared C name in any file, so an open build does too |
| `refuseEntryExports` in `src/features/handles/handles.ts` (NL2827) | it is about the entry alone. A handle in another named file stays left out of the typings and the addon, so one build can still write a header with handles and typings without them |

### The symbol

- Add `programOnly: boolean` to `FunctionSig`. Set it, before `spellCSymbolsApart` runs, on each exported function, constructor and method that a root-package file defines and that is not offered, in an open build. Leave out a `declare function`, a host module's function and the program's `main`.
- Do not reuse `sig.hidden`: `takesEntryFacts` and `takesExitFacts` in `src/analysis/ranges.ts` read it.
- `emitFunction` in `src/codegen/emit.ts` gives it `hidden` linkage, in the branch that reads `sig.hidden || sig.refHidden`.
- `spellCSymbolsApart` in `src/checker/generics.ts` adds the `$` to a plain function. A method's symbol already holds a `.`.
- `rejectCLibrarySymbols` and `rejectForeignShadows` run after the rename and skip a renamed symbol. Make both compare the name as written for a `programOnly` function, so they answer as today. `tests/link/reject_hpp_library_name` is refused by `acceptsHpp` in `src/interop/hpp.ts`, which reads only the names the C header declares, so its `args` name `dice.ts` and its `expected.err` stays as it is.
- A case that pins what a host can reach in a second module names that module in `args`, with its expected output unedited.
- Two exports of one name in two files stay NL3024 (WP57 §6, decided on #1811).

For `twice` in a `util.ts` the build does not name, the definition goes from `define noundef double @twice(double noundef %n)` to `define hidden noundef double @"twice$"(double noundef %n)`, and `api.ll` declares and calls the same symbol.

### The NL2733 message

The hint added for #4383 says a build lets a host call every export of the package. After this stage a file that is not named is not refused, so the hint applies only to a file that is named and is not the entry. It stays empty under `--no-strict-exports`, where a file that is not named is still offered and neither remedy helps (`fnref_host_export_hint_no_strict`). New words: `` `<name>` is exported from <file>, which this build names, so a host can call it: drop the `export` if no other file uses it, or leave the file out of the command ``. `fnref_host_export_hint` and `fnref_host_export_hint_field` name their second files in `args` to keep it, and a new case per shape shows that the same program compiles when they are not named.

### Builds in this repository

Each of these calls, from C or JavaScript, an export of a file its build does not name. Naming the file changes nothing today, so this is the first todo: the suite passes with the files named before the rule changes.

| Build | Name also |
| --- | --- |
| `interop-lib` in `tests/suite/link.js` (its symbol list expects `twice`) | nothing: `twice` leaves the expected list, and a second build that names `twice.ts` expects it |
| `tests/interop/header-structs/` | `shapes.ts` |
| `tests/interop/header-handles/` | `shapes.ts` |
| `tests/link/ffi_handle_sidecar` (`c/probe.c` calls `openStack`, `twice`, `depth`) | `stack.ts`, in `args` |
| `tests/link/json_check_threads` (`c/threads.c` calls `decodeRound`) | `rows.ts`, in `args` |
| the `nested` and `summed` loader cases in `tests/suite/wasm.js` | `shout.ts`, `total.ts` |
| `tests/rust/spelling` in `checkHosts` of `tests/rust/check.js` (`host.rs` calls `openCord`) | `cord.ts` |

`buildLibrary` in `tests/suite/link.js` takes one source; the two header directories need it to take more. `tests/link/reject_header_handle_typedef_name` expects a refusal about a second file, and names it in `args`. This list came from reading the C and JavaScript of each fixture, so treat a link error for a missing symbol elsewhere as one more row, not as a fault in the rule.

`nish/vite` compiles one entry and gets no new option. `vite serve` runs that entry as TypeScript, where a page can import only what the entry exports, so the build now agrees with it. `runtime/vite.d.ts` says so.

### Tests

| Case | Shows |
| --- | --- |
| `tests/link/named_files_ir` | `expected.ir`: the hidden `$` definition, its call from the entry, and an exported class's hidden methods |
| `tests/link/named_files_both` | the second file named: both functions are external with bare names |
| `tests/link/named_files_reached_first` | the second file named first, and the entry of the first case named second: each is offered |
| `tests/link/named_files_type_only` | an offered signature names a struct and a handle of an unnamed file: the header describes the struct and declares the handle's `_free` |
| `tests/link/named_files_no_strict` | `--no-strict-exports`: an unnamed file's functions are external |
| `tests/link/named_files_fnref` | the program of `fnref_host_export_hint` with no second file named compiles and runs |
| `tests/link/named_files_header` | from an unnamed file: an exported `declare class`, an exported handle class no signature names, and an exported generic are absent from the header, and the build succeeds (`exportedRecords`, `headerHandles`, `acceptsSidecars`) |
| `tests/link/named_files_napi` | an unnamed export with overloads, and one whose layout N-API cannot describe, no longer refuse the addon (`rejectOverloadsInInterop`, `refuseLayouts`) |
| `tests/link/named_files_result` | an unnamed export answers a `Result` to the entry: both modules' IR agree on its ABI and the program prints the right value (`markHostDescribed`) |
| `tests/link/named_files_contract` | a guard in an unnamed export that every caller proves builds with no `--allow-panics`, and is refused when the file is named (`hostCalls`) |
| `tests/link/named_files_c_name` | an export named `random` in an unnamed file is refused with and without `--link` |
| `named_files` checks in `tests/suite/wasm.js` | under `wasm-host` the function is not an export of the module; under `--profile wasm` it is one named `twice$` |
| `named_files` check in `tests/suite/link.js` | a C host that calls `twice` fails to link against the library of `api.ts` alone |

The checks in `tests/suite/` sit behind a gate that admits the word `named_files` as well as the block's own word; without it the filter in `verification` skips them silently.

A closed-world check: `node tests/nish-cmp.js` reports no difference for a `--link` program. Differences in open builds are declared in a file of their own under `tests/nish-cmp/`.

### Docs

| Page | Change |
| --- | --- |
| `docs/LANGUAGE.md`, "What `export` promises depends on the build" | the rule above; also the C library names rule, "A reference does not cross to a host", and the wording near `memory`, `layout` and `views` |
| `docs/guide/using-nish/building-a-library.md`, `interop.md`, `cli.md` | which exports a host gets, and naming a second file; `interop.md`'s handle advice says a C header needs the handle's file named |
| `docs/guide/using-nish/rust.md` | its opening line says the entry's exports are what Rust can call: make it the exports of every named file |
| `docs/FAQ.md` | the answer that every exported scalar function is callable directly means a named file's |
| `docs/guide/language/function-references.md`, `modules.md` | an export of an unnamed file is internal |
| `docs/guide/language/errors.md` | "a host calls it" means an export of a named file, so a guard in another file can be its callers' to prove |
| `docs/AI.md` | the same rules |
| `docs/ARCHITECTURE.md` | `hidden` linkage has a third reason |
| `docs/wp57-module-scoped-names.md` §2, `docs/wp21-packages.md`, `docs/wp51-function-references.md`, `docs/wp50-wasm-host.md` | a dated line where each says the host surface is the root package's exports, pointing at #4383 |
| `docs/security/wasm-host.md` | under `--profile wasm` a hand-written loader can still call an export that is not offered, by its `$` name, unchecked by NL2733, as it can a dependency's today |

`docs/reference/`, `docs/site/break/`, `demos/`, the goldens and the cookbook are regenerated with the commands in `CLAUDE.md`. The gfx demos lose 37 to 54 internal functions each, measured on a prototype.

### The commit

Subject `feat(interop)!: a host sees only the exports of the files a build names`, with a `BREAKING CHANGE:` paragraph that gives the fix: name the file as well (`nish api.ts util.ts …`), or export a function that calls it from the entry. For a program run with `nish run` that has C calling back into it, only the second fix works. It says a C host finds out at link time and a JavaScript host without a type check finds out when it calls the function.

## Decisions

- **A host sees only the exports of named files.** Decided by the owner on #4383, 2026-12-29, over an opt-in flag and over keeping the rule.
- **The NL2733 message ships first.** Same decision, done in #4414.
- **Assumed:** the build prints no note about exports it leaves out. Every multi-file library has some.
- **Assumed:** `--no-strict-exports` still makes every root-package function public.
- **Assumed:** capability policy still counts every exported function, so no policy gets looser.
- **Assumed:** module storage stays in `layout` and `views()` whichever file declares it.
- **Assumed:** a reserved C name stays refused in every root-package file, named or not.
- **Assumed:** `nish run` gets no way to name a second file; its C calls the entry's exports.
- **Assumed:** `nish/vite` gets no option to name a second file.

**Run:** merges on its own · report as a file · deadline 8h

## Acceptance

1. With `api.ts` and `util.ts` as in Context, `nish api.ts --emit-dts a.d.ts --emit-header a.h -o out/` exits 0 and neither file mentions `twice`.
2. `nish api.ts util.ts --emit-dts b.d.ts --emit-header b.h -o out/` lists both functions, with the symbols they have today.
3. The program of `tests/link/fnref_host_export_hint` compiles when only `main.ts` is named, and is refused with NL2733 when its other files are named too.
4. `node tests/nish-cmp.js` shows no undeclared difference, and none in a closed `--link` build.

## Out of scope

- Letting the optimiser assume more about an export that is not offered.
- Relaxing NL3024 for two such exports of one name.
- `export { f } from`, and any flag or `package.json` field that lists exports.
- `--profile wasm`'s `--export-all`.
- `--emit-rust` ([#4360](https://github.com/amritk/nish/pull/4360), merged) needs no change of its own in `src/`: it lists functions through `externalFunctions`, handles through `headerHandles` and layouts through `headerLayouts`, so it follows the rule. Its one fixture that calls an unnamed file is in the table above.
- WP97 S12 ([`wp97-web-frameworks.plan.md`](./wp97-web-frameworks.plan.md)) also edits `hostVisible` and `refuseHostReferences`, for a store class exported by a page's entry. The entry is always named, so the two rules do not meet; whichever stage lands second merges `main` first.
