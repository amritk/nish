# WP57: Module-scoped names

**Status: S1 built (#1812); S2 decided, keep refusing (§6); S3 split into
five stages, S3a built (#1840), S3b built (#3543), S3c built, S3d built (§7,
§8).** Two
modules may each keep a private function or generic template of one name: a clashing one's symbol is
qualified by its module path (§4), as
[LANGUAGE.md](LANGUAGE.md#export-and-import) states. Exported names stay
unique across their package, by decision (§6). Since S3d a private class or
interface is qualified the same way. Where this note and LANGUAGE.md
disagree, LANGUAGE.md wins. The stages are in §8 and on
[its open-work issue](https://github.com/amritk/nish/issues/1871).

§1 to §5 were written against commit `0bf1ddbb`, on `main`, and §4 is
corrected to what S1 merged as (`936ba0b1`). §6 to §8 are anchored at
`936ba0b1`, `main` after S1. Read [wp5-modules.md](wp5-modules.md) first:
whole-program compilation is why a name is global. Then read
[wp21-packages.md](wp21-packages.md) §9: it gave every package its own symbol
scope and left the root package's empty, and that is the gap this note is
about.

## 1. The problem

Two files of one program cannot each keep a private `helper`. A private
function's name has to be unique across the whole program, exported or not
(`tests/link/duplicate_internal`, NL3026). Inside a dependency, the name has to
be unique across that package (NL3027). WP21 S1 made symbols package-scoped,
but the root package's prefix is empty (wp21-packages.md §9). So inside one
package, the compiler included, every name is global.

At 139k lines in `src/` (128 files) that is tolerable. Everything is prefixed
by hand: `emitJsonCall`, `emitClassType`, `tsEmitStorage`. At 300k lines, with
a dozen emitters (`src/` already has 25 `emit*.ts` files) that each want a
private `emitModel` or `escapeString`, the hand prefixing becomes the naming
scheme. The same holds for any user program that grows past a few dozen
modules.

The rule does not come from name lookup. It comes from the emitted symbol
(§2). So the fix is to change the symbol and leave the language's scoping as
it is.

## 2. What exists today

**Name lookup is already per module.** `Checker.nameTaken`
(`src/checker/checker.ts`) asks only the module's own tables (aliases, enums, structs,
templates, signatures, constants), and a second declaration is refused as
`` `x` is already declared in this module ``. A call is bound to a
`FunctionSig` object, not to a string. Nothing a user writes is ambiguous when
two modules share a name.

**The emitted symbol is global, and the facts are keyed by it.**
`FunctionSig.name` is the LLVM symbol. `analyzeFunctions` (`src/analysis/attributes.ts`)
gathers each function's purity, `willreturn`, escape and pointer facts, then
propagates them over the cross-module call graph into a `FactsTable` "keyed by
LLVM symbol, so a caller in one module sees exactly what the exporter proved".
Two functions with one symbol would each be emitted with the other's
attributes. That is a silent miscompile, not a link error. So
`Compilation.rejectSymbolClashes` (`src/driver/compilation.ts`) refuses the program,
whatever `--strict-exports` says:

| Code | Refuses |
| --- | --- |
| NL3026 | two functions of the root package, not both exported |
| NL3027 | the same, inside a dependency package |
| NL3024 | two exported functions of the root package |
| NL3025 | the same, inside a dependency package |
| NL3010 | two generic templates of one package and name: an instantiation is named after its template |

**`Checker.qualifySymbols` already renames.** At the end of pass 1 it prefixes
every function, method and constructor a module defines with
`program.symbolPrefix`. A `declare function` and an instantiation are left
alone. The prefix comes from `packageSymbolPrefix` (`src/driver/packages.ts`): empty
for the root package, `pkg_a.` for a dependency. Since it is the one line that
spells a defined function's symbol, it is where a module qualifier's spelling
belongs. It cannot make the decision, though. It runs once per module, during
load, and whether a name clashes is a whole-program fact (§4b).

**Renaming only when needed has precedent.** `spellCSymbolsApart`
(`src/checker/generics.ts`) runs once pass 3 has drained. It gives a private function
whose name C reserves the spelling `abs$`, and a generic one's instantiations
`labs$i32` ([LANGUAGE.md "Calling C"](LANGUAGE.md#calling-c),
`tests/link/ffi_package_declare_apart`). Every other function keeps its name.
A program that never needed the rename emits what it always did.

**Generic templates have their own clash check.** In `rejectSymbolClashes`, a
template is keyed by `symbolPrefix + template.sourceName`, because
`instanceSymbol` (`src/checker/generics.ts`) names every instantiation
`<template symbol>$<mangled type arguments>`. A function template's
instantiations are minted only once bodies are checked, from pass 2 on
(`src/checker/generics.ts`, the comment above `checkConstraints` in the
function-instantiation path), and each reads its prefix off the template's
home program. An instantiation of an *exported* template is exported itself
(`sig.exported = template.exported`), so it is on the C surface.

**Class and interface names were program-wide for a deeper reason** (until S3d).
`%struct.<name>` is a module-level LLVM type, and the type table identifies a
struct by its name (`TypeTable.names`, `src/checker/types.ts`). So two packages that
declare `Node` would share one layout. `declaredStructs` and
`rejectInstantiatedStructClashes` (`src/driver/compilation.ts`) refuse that (NL3028
for a declared class or interface, NL3013 for a generic class's instantiation),
`rejectCollectionsClash` refuses a module's own `Map` or `Set` beside the global
one for the same reason (NL3030), and until S3e a class could not be renamed on import because "the type
name is part of the ABI" (`src/checker/checker.ts`, `tests/link/class_import_rename`).
wp21-packages.md §9c left this deliberately.

**The C surface is the root package's exports.** `externalFunctions`
(`src/interop/abi.ts`) builds what `--emit-header`, `--emit-dts` and
`--emit-napi` describe. It takes every root-package function that
`privateAbi` (`src/codegen/result.ts`) does not hide: the exported ones, plus every other one under
`--no-strict-exports`. A dependency's exports are already prefixed
(`@pkg_a.scale` in `tests/link/two_packages/expected.ir`) and stay off the
surface. So "exported functions keep their bare symbols" is true of the root
package only, and that is the case S2 is about.

**2027-01-01 ([#4383](https://github.com/amritk/nish/issues/4383)):** without
`--no-strict-exports`, the C surface is narrower now, the exports of the root package's files the command line names. In a build a host
links or loads, an export of any other root file is `hidden` and its symbol ends
in `$` (`offersToHost` in `src/checker/visibility.ts`).

**`--emit-ts` needs nothing.** `outputPathOf` (`src/emit-ts/emit-ts.ts`) writes one
ES module per source module. The composer (`src/emit-ts/edits.ts`) edits the
source text and reads only `sourceName`, never `sig.name`. Two modules that
each keep a private `helper` already come out as two files, each with its own
`helper` in its own module scope. Today `rejectSymbolClashes` stops them
first.

**Who sees a symbol.** A changed symbol is visible in these places, and in no
others the inventory found:

- Debug info. `DISubprogram`'s `name:` is `sig.sourceName` and its
  `linkageName:` is the symbol (`src/codegen/debug.ts`). A debugger's backtrace shows
  the source name. A profiler such as `perf` reads the ELF symbol table, so it
  shows the symbol.
- A `spawn` task's thread. The arrow is lifted as
  `` `${enclosing.name}$arrow${n}` `` (`src/checker/generics.ts`), so it inherits the
  enclosing function's symbol. LANGUAGE.md says this "is the name a debugger
  or a profiler shows for the task's thread".
- `--json` reports. The panic-site report emits `name` (the source name) and
  `symbol` (`src/analysis/panics.ts`). The capability report emits both too
  (`src/capabilities/report.ts`).
- `nish run`'s rebuild cache keys on each module's IR (`src/driver/run-cache.ts`).
  The symbol enters it only as IR text, so a rename is just a changed module.

**The rolling freeze.** `src/` is built by the last release
([CLAUDE.md](../CLAUDE.md), `build/seed/`). `src/` cannot rely on a new rule
until the release that ships it becomes the seed. CI's `bootstrap` job checks
that.

## 3. The decision

**Qualify a symbol with its module only when the bare symbol would clash.**
Today no program that compiles has a clash, because every clash is refused. So
the rename reaches no program that compiles today: no golden `.ll` moves, no
`tests/self/goldens/checked/` file moves, and no nish-cmp corpus program's IR
moves. The proof is by construction, not by measurement, and S1's runs confirm
it (§5a).

Three kinds of name need three different answers:

| Name | Stage | Why separate |
| --- | --- | --- |
| A private function or generic template | S1 | Its symbol is the compiler's own business: `internal`, on no host's surface |
| An exported function, or exported template, of the root package | S2 | Its symbol is the C ABI. Decided: it stays unique across its package (§6) |
| A class or interface | S3 | Its name is a *type's* identity, not only a symbol's |

## 4. S1: private functions and generic templates

### 4a. The spelling

A clashing symbol becomes
`<package prefix><module qualifier>$.<name>`. The module qualifier is the
module's path from its package root (the entry's directory for the root
package), without `.ts`, with every character outside `[A-Za-z0-9_]` written
as `_`, and a leading digit given a `_`, by the same rules as
`packageSymbolPrefix`. A private `helper` in `lib/util.ts` becomes
`@lib_util$.helper`. In a dependency it becomes `@pkg_a.lib_util$.helper`.
The path is taken relative to that root, so a module outside it keeps its
`..` steps, each `.` and `/` written as `_`: `nish app/main.ts` importing
`../shared/u.ts` gives `@___shared_u$.helper` however the entry is named
(`app/main.ts`, `main.ts` from inside `app/`, or an absolute path), and no
machine's directory reaches a symbol.

- The emitter writes symbols unquoted (`@${sig.name}`), so the spelling stays
  within LLVM's bare-name characters, `[A-Za-z0-9_.$]`. A `/` would need
  quoting everywhere.
- `$.` follows the existing conventions. A `$` is what C cannot spell and no
  declared name holds (`spellCSymbolsApart`'s comment), and a `.` is already
  how a package and a method's owner are joined. `spellCSymbolsApart` skips any
  name that holds either, so a qualified name is never given a second `$`.
- Instantiations and lifted arrows follow without new code:
  `lib_util$.identity$i32`, `lib_util$.work$arrow0`.
- **The mangling is not injective**: `lib/util.ts` and `lib_util.ts` give one
  qualifier. That is harmless for the reason wp21-packages.md §9c gives for
  `@scope/hash`. The clash check runs over the *qualified* symbols (§4c), so a
  residual collision is refused by name, never miscompiled.

### 4b. The decision, and where it runs

A new step, `Compilation.qualifyClashingSymbols`, runs once every module has
loaded (pass 1 and `qualifySymbols` included) and before `bindImports`. At
that point each program's `functions` and `templateList` hold only what the
module declares. Pass 1b appends imported signatures later. As built, the
step asks one predicate, `qualifiesClashing` (`src/checker/generics.ts`), of every
defined, non-foreign free function: is it private, under `--strict-exports`,
and does another free function or function template of its package (or, for
a `main` outside the entry, the entry wrapper) take the same bare symbol? It
counts the parties by source name in each peer module's own tables, so
renaming one function never changes the answer for the next. A method or constructor (`sig.owner !== null`)
is left out: its symbol is `Owner.method`, scoped by its class's name, which
is S3's, and `--emit-header` gives it an asm label of that spelling. So is a
generic method's template, keyed `Owner.method` in `templateList`
(`src/checker/generics.ts`). For each name held by more than one definition:

- every **private** party is qualified, both of two private ones included, so
  which module keeps the bare name never depends on load order;
- an **exported** party keeps its bare symbol;
- a private function named `main` in a module other than the entry is
  qualified rather than refused (today the message says it "collides with the
  entry wrapper `@main`"). An *exported* `main` outside the entry stays
  refused as today, since an exported party keeps its bare symbol and the
  wrapper owns `@main`.

Two constraints decide where the step goes:

- **Before any function instantiation exists.** Function instantiations are
  minted from pass 2 on (§2), so a template qualified here passes its spelling
  to every instantiation. As built, a template is not renamed here at all:
  `templateSymbol` (`src/checker/generics.ts`) asks the same predicate whenever pass 2
  or 3 mints an instantiation, and builds the base from it. Class-template
  members are minted in pass 1, but they are S3's.
- **The rename of a function stays in `src/checker/checker.ts`.** `qualifySymbols`
  has a sibling, `qualifyClashing(peers, modulePath, entryPath)`, which spells
  `<prefix><qualifier>$.<name>` with `moduleSymbolQualifier`
  (`src/driver/packages.ts`). `Compilation.qualifyClashingSymbols` only runs it for
  each module.

`--no-strict-exports` is the exception. There, every function of the root
package is external and on the C surface (`privateAbi`), so a private function
is a C symbol like an exported one. S1 leaves clashes in that mode refused,
with NL3026 and NL3027 as today.

### 4c. Clash checks run over the qualified symbols

`rejectSymbolClashes` keeps its shape and keys on the final symbol. The
template loop reads the template's qualified symbol instead of
`symbolPrefix + sourceName`. What it still refuses:

- two exported functions of one package and name (NL3024, NL3025:
  S2, kept by decision, §6);
- two exported templates of one package and name (NL3010: their
  instantiations are exported, so S2 keeps this too);
- any clash under `--no-strict-exports` (NL3026, NL3027);
- a residual collision of two qualified symbols (§4a), reported by NL3026 or
  NL3027 with both files named.

The codes keep their numbers. `src/diagnostics/codes.ts` keys a code on its message's
longest literal run, so if S1 rewords a message to name
`--no-strict-exports`, `node scripts/gen-diagnostic-codes.mjs` must keep the
number, and `tests/wordings/` keeps a case per code.

### 4d. Tests

What S1 merged (#1812): one test flipped positive, seven new link programs
and one shared module directory, three wording fixtures changed, and two
new refusal checks in `tests/nish/cli.ts` (`checkClashCodeWith` runs one
under `--no-strict-exports`).

| Test | Change |
| --- | --- |
| `tests/link/duplicate_internal` | **Turned positive**: `expected.code` 42 (`main` returns `add(twice(20), 2)`; `add` is `+` in both, so this pins only that it compiles) and `expected.ir` with `@helper$.add` and `@main$.add` |
| `tests/link/duplicate_export` | **Stays negative**: two exported `f` are NL3024 (§6) |
| `tests/link/module_private_helpers` (new) | Modelled on `two_packages`. Three modules, each with a private `step` that computes something different (`n + 1`, `n - 1`, `n - 42`), two of them behind an export that calls it. The exit code is 7 only if each call reached its own. `expected.ir` pins `@up$.step`, `@down$.step` and `@main$.step` |
| `tests/link/module_private_generic` (new) | Two modules, each with a private `identity<T>` returning differently, so the exit code, 9, proves `a$.identity$i32` and `b$.identity$i32` are two |
| `tests/link/module_private_mixed` (new) | A private `helper` beside another module's exported `helper`: the export keeps `@helper` and the private one is `@main$.helper` |
| `tests/link/module_private_no_strict` (new, negative) | `--no-strict-exports` with two private `add`s: still NL3026 |
| `tests/link/module_private_spawn` (new) | A task spawned from a qualified function. Its lifted arrow is `@m$.work$arrow0` in `expected.ir` |
| `tests/link/module_private_residual` (new, negative) | `lib/util.ts` and `lib_util.ts` each keep a private `helper`. Both qualify to `lib_util$.helper`, and the clash check over the qualified symbols refuses it (§4a) |
| `tests/link/module_private_outside` (new) | The entry imports `../module_private_shared/u.ts`, outside its directory, so that module's private `helper` is `@___module_private_shared_u$.helper` |
| `tests/link/module_private_shared` (new, no `main.ts`) | The module `module_private_outside` imports. It is not a program of its own |
| `tests/wordings/nl3026_function_clash`, `nl3027_package_function_clash` | Accepted under the default flags now. Each gained a `.args` of `--no-strict-exports` so it still pins its code |
| `tests/wordings/nl3010_generic_redeclared` | Its private `identity` met `wordings_generic.ts`'s exported one, which S1 accepts. It was rewritten so both are exported |

S1 also ran `node tests/run.js link`, `wasi` and `performance` (it changes
`src/`) and `node tests/self/goldens.js --update`, which moved the checked
goldens of five of the six `src/` modules it edited (`codes.ts`'s did not
move) and nothing else. nish-cmp showed no diff
for any program the seed compiles. It declares the six new positive programs
above (`duplicate_internal` and five `module_private_*`), which the 0.42.0
seed refuses and only the candidate compiles, as `DECLARED` entries in
`tests/nish-cmp.js` under S1's release-note words.

### 4e. What must move with it, in the same PR

S1 moved each of these in #1812.

- **LANGUAGE.md**, "`export` and `import`": the bullet "A function name is
  unique across the whole program" becomes the S1 rule. Also "Calling C",
  beside `abs$`, gains the qualified spelling, and the `spawn` paragraph that
  names `main$arrow0` "the name a debugger or a profiler shows" says a
  qualified function's task shows the qualified name.
- **docs/ARCHITECTURE.md**, the `--strict-exports` bullet: the clause "a
  function *symbol* is unique across the program in either mode" now holds of
  the *qualified* symbol, and `--no-strict-exports` keeps the old rule.
- **docs/wp5-modules.md**, "Linkage": the bolded rule gets a "since WP57 S1"
  paragraph. The history above it stays.
- **docs/AI.md**: the bullet "A function name is unique across the whole
  program" is the rule card's, and `npm test` compiles its examples.
- **docs/guide/language/modules.md**: "Two files of your program cannot each
  have a private `helper`" becomes what it can now do, with an example.
- **docs/reference/**, regenerated: the language pages and the NL3010, NL3026
  and NL3027 diagnostic pages move with LANGUAGE.md and `tests/wordings/`.
- Source comments that state the old rule: `exposeTo` in `src/checker/generics.ts`
  ("A function's symbol is already unique across the program"), the header of
  `src/driver/packages.ts`, `clashMessage` in `src/driver/compilation.ts`, and the comment
  in `tests/link/duplicate_internal/main.ts`.

### 4f. Cost

| | |
| --- | --- |
| Files touched in `src/` | `compilation.ts` (`qualifyClashingSymbols`, the template key in `rejectSymbolClashes`, `clashMessage`), `checker.ts` (`qualifyClashing`), `generics.ts` (`qualifiesClashing`, `templateSymbol`, the instantiation's base read off the template), `packages.ts` (`moduleSymbolQualifier`, beside `packageSymbolPrefix`), `codes.ts` (the NL3026 and NL3027 keys, for their reworded messages) and `attributes.ts` (a comment). 264 lines added and 35 removed, comments included |
| Tests | 1 flipped positive, 7 new link programs and 1 shared module, 3 wording fixtures changed, 2 refusal checks in `tests/nish/cli.ts`, 6 nish-cmp `DECLARED` entries |
| IR | No program that compiled before moves (§3). The new tests' `expected.ir` are the only new IR |
| Seen by a user | A program that was refused now compiles. `perf` and the `--json` reports show `m$.helper` for a function that clashed |
| Release note | `feat(checker): two modules may each keep a private function or generic of one name`, a minor bump. Not breaking: every program that compiled still compiles to the same IR |

## 5. The compiler benefits one release later

`src/` is built by the seed, so S1 lands without `src/` using it (the rolling
freeze, §2). Once the release that ships S1 is the seed, a module of `src/`
may keep a private `escapeString` or `emitModel` beside another's, and the
hand prefixes can go module by module. Each such rename moves `src/`'s IR and
so the goldens. It is a refactor PR of its own, not part of S1, and not
required by it.

### 5a. Why no IR moves

`rejectSymbolClashes` ran before any body was checked and refused every
clash. So every program on `main` before S1, the nish-cmp corpus, `src/` and
every golden had no two definitions with one symbol, and §4b renames only
symbols that have two. S1 confirmed this: nish-cmp showed no diff for any
program the seed compiles, and the goldens update moved only the modules S1
edited (§4d). The programs nish-cmp declares are new ones the seed refuses.

## 6. S2: exported names that clash inside one package *(decided: keep refusing)*

**Decided at WP57's sign-off (#1811): option A.** An exported function's
name stays unique across its package. NL3024's message says "across the
program"; for a function that is the same thing, because a dependency's
function symbols carry its package prefix and cannot meet the root's. Nothing
is built for S2. What stays refused, with the codes S1 left (§4c):

- two exported functions of the root package with one name (NL3024), and the
  same inside a dependency (NL3025);
- two exported generic templates of one package and name (NL3010): their
  instantiations are exported, so they are the same question;
- under S3, two exported classes or interfaces of one name (NL3028). Class
  symbols carry no package prefix, so this holds across packages too: an
  exported root class and an exported dependency class of one name stay
  refused (`class_clash_package`, `class_clash_package_after_root`). A
  private class keeps S1's treatment, and the header spells it by its symbol
  (§7, S3d).

A private party beside an exported one is already S1's case: the export keeps
its bare symbol and the private one is qualified (`module_private_mixed`).

**Why A.** Inside a package, `import { f } from "./a"` already says which `f`
is meant, so the refusal protects only the C surface. Every root-package
export is on that surface (§2), and C has one namespace. Of the options below,
A is the only one that behaves the same in every build mode: C keeps open
builds' surface too, but makes whether a program compiles depend on the
flags. No program has yet needed more. The cost is that two modules cannot both export
an `f`, so a user renames one export by hand. That is what §1 objects to, but
only for exports, which are few and are an interface someone chose.

The options that were weighed:

| Option | What it does | Costs |
| --- | --- | --- |
| **A. Keep refusing** | No change. An export's name is the C ABI and is unique across the program | Nothing to build. Users rename exports by hand, which is what the problem statement objects to, but only for exports |
| **B. Only the entry's exports are the C surface** | `externalFunctions` takes the entry module's exports alone, the way it already takes no dependency's. Every other module's export is "importable" only, and S1's rule applies to it | `src/interop/abi.ts` and the sidecar tests that export from a non-entry module (`range_export_header`, `_dts`, `_napi`, `_napi_async` and their kind; S2 counts them). It is **breaking**: a C driver that calls a non-entry module's export loses it from the header, and under default flags the symbol is no longer guaranteed bare. It needs a way to put a function back, and that is `export { f } from`, which the language does not have (wp21-packages.md §10d) |
| **C. Qualify on clash in a closed-world build only** | Under `--link`, native, no sidecar and no `declare function` (ARCHITECTURE.md's closed-world rule), `export` already means only "importable", so S1's rule applies to exports there. An open build keeps NL3024 | The rule depends on build mode: a program that links may then fail with `--emit-header`. Small in `src/` (`compilation.ts`, reading `hostVisible` in `src/checker/visibility.ts`). One new pair of link tests |
| **D. Qualify on clash, with a chosen C name** | Both exports are kept, and the header names each with a mangled C name and an asm label, as it does for `Point.shifted` | A host's C name for a function changes when an unrelated module adds a clashing export, which is an ABI break nobody asked for. It needs a mangling for C, `.d.ts` and N-API, and docs for all three. The largest of the four |

**What would reopen it.** A program that needs two exported functions of
one name in one package. The way forward then is B together with
`export { f } from`, which the language does not have yet
(wp21-packages.md §10d): only the entry's exports are the C surface, a module
puts another module's function on it by re-exporting it, and S1's rule
applies to every export that is not on it. That keeps the C surface a list
someone wrote, not an accident of which names clash. It is breaking (B's row),
so it is a work package of its own with a release note that says so, and the
sidecar tests that export from a non-entry module are counted then. C was
rejected because a program that links would then fail with `--emit-header`,
and D because a host's C name would change when an unrelated module adds an
export.

## 7. S3: module-scoped class and interface names

A class name is a type's identity, so S3 is not a rename. A struct gets a
symbol, its spelling in the IR and in its members' symbols, separate from its
source name. A private class or interface that would clash gets a qualified
symbol, the way S1 qualifies a function, and every program with no clash keeps
its IR. Exported classes stay unique across their package (§6).

### 7a. Inventory

Re-checked against `936ba0b1`, `main` after S1. `src/` has 137 files.

| Where | What reaches a struct by name | What S3 changes |
| --- | --- | --- |
| The type table (`src/checker/types.ts`) | `names[]` is a struct's identity and its spelling. `structOf(name)` interns under `K_STRUCT` and the name (17 sites in 9 files). `llvmType` spells `%struct.${names[type]}*` in one place. `displays[]`, set by `setDisplayName` (3 sites, in `types.ts` and `generics.ts`), is today only an instantiation's display. `typeName` and `nameOf` (82 sites in 31 files) read them | `names[]` holds the symbol. Every struct gets a display, its source name, so `typeName` keeps printing what the user wrote |
| The per-module registry (`CheckedProgram.struct`, `addStruct`, `addStructTemplate`, `addStructInstance` in `src/checker/program.ts`, registered from `src/checker/structs.ts`) | Keyed by source name inside a module. 71 `.struct(` lookups in 29 files, and one file with `structs.get(` | Unchanged inside a module. What crosses a module carries the struct, not its name |
| Cross-module layouts (`registerForeignLayouts`, `src/checker/generics.ts`) | Four callers (lines 1074, 1117, 1370, 1990) register a foreign struct's layout under its name | Register under the symbol |
| `%struct.` | 21 files spell it: `attributes`, `checker`, `compilation`, `debug`, `emit`, `emit-arrays`, `emit-classes`, `emit-json`, `emit-parallel`, `emit-result`, `emit-root`, `emit-secret`, `emit-shm-window`, `emit-strings`, `generics`, `interop-header`, `program`, `result`, `runtime`, `structs` and `types` | Each spells the symbol, or matches a runtime struct whose name never changes |
| `info.name` | 169 sites in 29 files, some a spelling and some a message | A spelling reads the symbol, a message the source name |
| Member symbols | A method is `${owner.name}.${name}` (`src/checker/structs.ts:1239`), a constructor `${owner.name}.constructor` (`:1335`), a template's member through `collectMethodSignature` (`src/checker/generics.ts:1640`). Each already has a separate display | Spelled from the owner's symbol, so S1's rule follows for members |
| The clash checks (`src/driver/compilation.ts`) | `declaredStructs` and `rejectInstantiatedStructClashes` (NL3028), `reportTemplateClash` (NL3013), `rejectCollectionsClash` (NL3030, a module's own `Map` or `Set` beside the global one), and the member clashes NL3022 and NL3023, which those preempt (`tests/wordings/unreachable.txt`) | Run over symbols. A private pair stops clashing; an exported pair, or one on the C surface, stays refused |
| `--emit-header` (`src/interop/header.ts`, `src/interop/abi.ts`) | `cType` spells a class parameter `struct ${cStructName(nameOf(t))} *` (`src/interop/abi.ts:546`), and `structDefinitions` (`src/interop/header.ts:113`) declares **every** class of every module but a `declare class`, with `cStructName(info.name)` (`:140`, `:148`). It does not look at signatures: built with the seed, a private `class Hidden` used only by a private function still gave `struct Hidden;` and `struct Hidden {`. `cStructName` already spells any name with a `$`, an instantiation's, as `nish_gen_<name>` with the separators collapsed (`src/interop/abi.ts:628`) | C has one struct namespace, and two private `Node`s would both print `struct Node`. So the header spells a struct by `cStructName` of its symbol: a bare symbol stays bare, a qualified one becomes a `nish_gen_` name the way an instantiation's does, and no build flag changes whether a program compiles |
| `--emit-dts` and N-API (`src/interop/dts.ts`, `src/interop/napi.ts`) | Neither reads `info.name`. A class reaches them only as text: `tsKeyword` gives a struct `nameOf(t)` (`src/interop/abi.ts:785`), which `tsSignatureLine` (`:766`) writes into a `.d.ts` comment and into N-API's "not bridged" list. N-API has no reader for a class, so a function that takes one is not bridged | These print the source name; no symbol reaches them |
| Typed JSON (`src/features/json/typed.ts`, `jsonRouteCallees`, `src/features/json/emit.ts`) | Messages name the type; the decoder's reach set is keyed by name | The reach set keys on the struct, messages keep the source name |
| Renaming a class on import (`src/checker/checker.ts:1974`, `tests/link/class_import_rename`) | Refused: "the type name is part of the ABI" | Possible once the symbol, not the local name, is the ABI. A language change of its own (S3e, built) |

**Size.** 40 files call `typeName(` (441 sites) and 29 look a struct up by
name; 50 files do one or the other, 56 counting those that spell `%struct.`.
The spellers (`info.name`, `nameOf(`, `%struct.`) are 44 files. (`structOf(`
and `setDisplayName` counts include their definitions: `setDisplayName` has
two callers.) That is over a
third of `src/` and several times S1 (§4f), so S3 is split into five stages,
one PR each (§7b). The first three move no IR: they separate the symbol from
the source name while the two are still equal everywhere, so each is proved by
an unchanged build. Only S3d changes what a program may do.

### 7b. Stages

**S3a: a struct's symbol in the type table.** `StructInfo` and the type table
carry a symbol beside the source name, set equal to it. Every struct gets a
display. The per-module registry and `registerForeignLayouts` pass the struct
across modules, not its name. Files: `types.ts`, `program.ts`, `structs.ts`,
`generics.ts`, and the `structOf(` callers. Depends on nothing. Release note:
`refactor(checker): give each struct a symbol separate from its source name`.

*As built:* `StructInfo.symbol` is set equal to `name` in its constructor (an
instantiation's is its mangled `Box$i32`, which `name` already held), and
`TypeTable.symbolOf` reads the symbol a struct id is interned under. A
declaration interns through `TypeTable.declaredStructOf(symbol, display)`, so
every declared struct has a display, its source name, and an instantiation
keeps `Box<i32>`. Both registries gained a type-keyed index,
`CheckedProgram.structByType` and `StructRegistry.byType`. The cross-module
walks, `registerForeignLayouts` and its three callers (`adoptArgumentLayouts`,
`adoptInstanceLayouts`, `noteJsonRoute`) and the checker's
`closeReachableStructs`, collect struct types (`noteStructTypes`,
`signatureStructTypes`, `referencedStructTypes` in `src/checker/structs.ts`, which
replace the `*StructNames` walkers), find each struct by its type in the
other module's registry, and register a foreign struct under its symbol.
Lookups inside one module (`members.ts`'s `structOf`, the 51
`.struct(nameOf(...))` sites) still go by name, which equals the symbol until
S3d; S3d moves them to `structByType` where a qualified local struct would
otherwise be missed.
The checked goldens of 50 modules the stage does not edit move too, but
only in `size=` and `returnDeref=` figures: `StructInfo` (176 to 184 bytes),
`CheckedProgram` (920 to 928) and `StructRegistry` (16 to 24) each gained a
field, and every module holding a pointer to one prints its size. Normalised
for those figures, their diff is empty.

**S3b: spell structs by their symbol.** Every `%struct.` speller and
`llvmType` reads the symbol, and so does the header's `cStructName`, since
the header must name the IR's struct; every message and `tsKeyword` read the
source name. Files: the 44 spellers. Depends on S3a.
Release note: `refactor(codegen): spell a struct's IR type from its symbol`.

*As built:* every `%struct.` spelling reads the symbol: `llvmType`,
`structTypeName`, `structBodyLine` and the opaque declarations `noteStruct`
collects, the element and field types in `emit-arrays.ts`, `emit-json.ts`,
`emit-parallel.ts`, `emit-root.ts` and `elementLLVMType`, and the
failure-seam casts. So do `cStructName` in the header, the C ABI's
struct-keyed sets (ranges, vectors, layouts) and typed JSON's part names
(`.json.decode.<symbol>`). Messages and the `<name>.obj` alloca label keep the
source name. `tsKeyword` stays on `nameOf`, which gives an instantiation's
`Box$i32` where `typeName` would print `Box<i32>` into the sidecars; S3d moves
it to the struct's `name`. A `Result`'s struct name comes from `mangle`, which
S3c's sites share. To find a missed site, a build that interned every symbol
as `pq$.<name>` ran the suite until its two-hour limit, 66,853 checks passing:
every failure was a check that looks for a source name or pins the IR (golden
`.ll`, `expected.ir`, `struct Tally` in a C host, the checked goldens) or one
the container causes; none was an `llvm-as`, link or run failure. With the
base compiler as its reference, `nish-cmp` found no undeclared difference in
any program's IR or sidecars; its one declared one, `std_relative_import`'s
exit, comes from the base build's second copy of `std/`, and the two
compilers write that program byte for byte alike.

**S3c: member symbols from the owner's symbol.** The member sites above
build `<owner symbol>.<name>`; displays keep the source name. Files:
`structs.ts`, `generics.ts`. Depends on S3a; after S3b, to keep each diff to one
kind of site. Release note: `refactor(codegen): spell a member's symbol from its
owner's symbol`.

*As built:* four sites read the owner's symbol: a method, an interface's
method signature and a constructor in `structs.ts`, and a generic method's
instantiation in `generics.ts`. Every later step (the package prefix, an
instantiation's suffix, an arrow's name) works on the symbol these mint.
The sites were enumerated from the source. A build that interned every declared
struct's symbol as `pq$.<name>` then compiled itself and ran
`node tests/run.js link`. 14 checks failed, each because it looks for a
member's or a struct's bare name in the IR, and all 14 pass once the prefix is
stripped from what that build writes. That run cannot by itself show a missed
site: one that still minted from the source name would give a member's `define`
and its calls the same unprefixed name, and they would link.

**S3d: qualify a clashing private class or interface.** A private class or
interface whose source name any other module of the program declares, a
dependency's included, under `--strict-exports`, gets `<package prefix><module qualifier>$.<name>`, and its
instantiations `a$.Box$i32`. One predicate decides it, the way
`qualifiesClashing` does for functions, but earlier: a struct's symbol and
its members' symbols are minted in pass 1 (`src/checker/structs.ts:1308`,
`:1350`, `:1687`), so
S1's placement (`qualifyClashingSymbols`, `src/driver/compilation.ts:1899`, before
`bindImports`) is too late for them. The decision runs once every module has
declared its class and interface names (`declareNames`, pass 1a) and before
any member is collected (`collectSignatures`, pass 1,
`src/driver/compilation.ts:836`). An exported root class and an exported
dependency class of one name stay NL3028 (`class_clash_package`,
`class_clash_package_after_root`), since class symbols carry no package
prefix. In that predicate an exported class counts as a party
but keeps its bare symbol, since an export is on the C surface by choice. A
private class reaches the header too, through a signature or because the
header declares every class, but it is still private: the header spells its
symbol (S3b). NL3028, NL3013, NL3030, NL3022 and NL3023 are
rewritten over symbols; an exported pair, a pair under `--no-strict-exports`
and a residual collision, in the symbol or in its `cStructName` spelling, stay
refused. The private pairs `tests/nish/cli.ts` pins as refusals turn positive:
`iface_clash_private` and those of `class_clash_constructor`,
`class_clash_method`, `class_clash_fields`, `class_clash_package` (NL3028) and
`generic_class_clash_signature` (NL3013) whose parties are private; the
stage moves each to a positive test or keeps it refused for a stated reason. Typed JSON's
reach set keys on the struct. Files: `compilation.ts`, `checker.ts`,
`generics.ts`, `structs.ts`, `src/features/json/typed.ts`. Depends on S3a to S3c. This is
the stage users see, so it lands with LANGUAGE.md, AI.md, ARCHITECTURE.md, the
guide and a `docs/reference/` regeneration. Release note: `feat(checker): two
modules may each keep a private class or interface of one name`.

*As built:*

- **Every root is loaded before pass 1.** `loadAll` (`src/driver/compilation.ts`)
  discovers every root's modules, then `qualifyClashingStructs`
  (`src/checker/checker.ts`) decides which private classes and interfaces
  clash, then pass 1 runs. The other way, a provisional private key and the
  symbol spelled later, would have had members mint symbols from a name that
  was about to change. Each root's diagnostics are held and reported in the
  order loading the roots one after another gave.
- **The peers are the whole program's**, not one package's, because a struct's
  symbol carried no package prefix. A qualified one does:
  `dep.index$.Node`.
- **A struct found from a type is `structByType(type)`**, never
  `struct(nameOf(type))`: the name of another module's `Node` finds the
  asking module's own, a wrong layout with no error. `node tests/run.js
  class-private` fails when `src/` spells the old form again.
- **A mismatch between two types of one name says which module the foreign one
  is from**: `expected RouteSeal (std/net/router.ts), got RouteSeal`.
- **`cStructName` writes the `$.` of a qualifier as `_1`**, which nothing else
  spells, so `a$.Node` and an instantiation `a<Node>` have different C names
  and no collision in the `cStructName` spelling is left to refuse.
- **`class_clash_fields` and `iface_clash_private` stay negative tests**: the
  pair builds, and what is refused is passing one's value as the other's.
  Every other private pair turned positive.
- **`new C()` for a class never imported** finds a `C` a value of which reached
  the module only by its bare symbol: an exported one, or a private one whose
  name clashes with nothing. A qualified private one is unknown
  (`class_private_new_unimported`).
- **Three programs that built before have a symbol respelled**, because their
  modules already shared a name the old checks let through: a generic class
  beside a plain one or instantiated at other arguments
  (`package_generic_class`, `builder_export_hidden`), and a program's own
  private `Map` beside the one `std/map` exports (`map_own_class`). Only the
  spelling of the private one's symbols moves.

**S3e: rename a class or interface on import.** The refusal at
`checker.ts:1974` goes and `class_import_rename` turns positive: the local
name is a binding, the symbol is unchanged. Files: `checker.ts`. Depends on
S3a, and on S3d, which moves the lookups that find a struct by its exported
name. A language change of its own, with LANGUAGE.md, AI.md and the guide's
"cannot be renamed on import". Release note: `feat(checker): a class or interface may be renamed on import`.

*As built:*

- **The refusal is gone and its number, NL2120, is retired**
  (`tests/wordings/unreachable.txt`). `bindStructImport` binds the struct under
  the local name only, so the import does not bind the declared name.
- **A provisional type is spelled from the exported name.** Signatures are
  collected before imports are bound, so `resolveReference`
  (`src/checker/annotations.ts`) names an imported type before its struct is
  bound. It used the local name, which was the symbol only while the two were
  one. It now uses the import's `importedName`, the symbol an exported class
  always has.
- **The structs are not bound before pass 1**, which the plan had proposed. A
  struct bound that early would make a renamed interface usable in the
  `implements` clause of a non-generic class, where an interface imported under
  its own name is refused (NL2079). A renamed import now behaves in pass 1 as
  one that is not renamed (`iface_import_rename_implements`).
- **No by-name lookup was added or moved.** S3d's list in the `class-private`
  section of `tests/run.js` is unchanged.

## 8. Stages

| | Stage | Status |
| ---: | --- | --- |
| S1 | Private functions and generic templates qualified by their module when they would clash (§4) | Built (#1812) |
| S2 | Exported names that clash inside one package (§6) | Decided: keep refusing; nothing to build |
| S3a | A struct's symbol in the type table, equal to its source name (§7b) | Built (#1840) |
| S3b | Structs spelled by their symbol in the IR (§7b) | Built (#3543) |
| S3c | Member symbols spelled from their owner's symbol (§7b) | Built |
| S3d | A clashing private class or interface qualified by its module (§7b) | Built |
| S3e | A class or interface renamed on import (§7b) | Built |

Order: S3a, S3b, S3c, S3d, S3e. S3e's refusal needs only S3a, but its by-name
lookups are S3d's to move.

**S1's gate**, met in #1812: §4d's tests, nish-cmp with no diff for programs
the seed compiles, and `node tests/run.js wasi` and `performance` passing.

**S2's gate:** none. `tests/link/duplicate_export` keeps failing with NL3024
and the wording fixture keeps pinning NL3010.

**S3a, S3b and S3c's gate:** no golden `.ll`, `expected.ir` or nish-cmp diff;
`tests/self/goldens.js --update` moves only the checked goldens of the modules
the stage edits; `--emit-header`, `--emit-dts` and `--emit-napi` output
unchanged for the sidecar tests; `node tests/run.js wasi` and `performance`
pass.

**S3d's gate:** two modules each declaring a private `class Node` with
different fields compile, link, and read each field at its own offset (an exit
code that only comes out right if so), with symbols `a$.Node` and `b$.Node`; a
private generic class gives `a$.Box$i32` beside `b$.Box$i32`; a private
interface pair compiles; `--emit-header` on the `Node` program declares two
distinct `nish_gen_` structs and the C compiler accepts the header; an exported pair stays NL3028, as does a pair
under `--no-strict-exports`; a residual collision is refused. Every program
that compiles today keeps its IR and its `--emit-header`, `--emit-dts` and
`--emit-napi` output.

**S3e's gate:** `tests/link/class_import_rename` passes as a positive test with
an exit code that proves the renamed class is the imported one, and a class
used under two local names in two modules is one type (one `%struct.`).

## 9. Not planned

- **Versions in a symbol's identity.** Reading a version means reading a
  manifest, which wp21-packages.md §6 refused, and two copies of one package
  are not supported (wp21-packages.md §9c).
- **Always qualifying every symbol.** It would move every golden `.ll`, every
  nish-cmp program, the `--emit-header` asm labels and every profile a user
  has taken, to buy nothing for a program with no clash. That is the trade
  wp21-packages.md §9 made for packages, for the same reason.
