---
name: WP57 — module-scoped names
overview: A struct has a symbol separate from its source name (S3a) and the IR spells structs (S3b) and their members (S3c) by it, a clashing private class or interface is qualified by its module's path (S3d), and a class or interface may be renamed on import (S3e). Every stage is built.
spec: docs/wp57-module-scoped-names.md
priority: 40
issue: 1871
stages:
  - id: s3b-struct-spelling
    title: WP57 S3b — every %struct. spelled from the struct's symbol
    goal: Every struct IR type spelling and the header's cStructName read the symbol, messages read the source name, and no IR moves.
    verification: node tests/run.js link && npm run check && node tests/self/goldens.js --update && npm run lint
    status: done
    issue: 1882
    todos:
      - id: s3b-spellers
        content: Switch the %struct. spellers (49 files on 2026-12-21) and llvmType in src/ to read StructInfo.symbol — see WP57 S3b — every %struct. spelled from the struct's symbol
        status: done
      - id: s3b-header
        content: Make cStructName (src/interop/abi.ts) read the symbol too — see WP57 S3b — every %struct. spelled from the struct's symbol
        status: done
  - id: s3c-member-symbols
    title: WP57 S3c — member and constructor symbols spelled from their owner's symbol
    goal: The member sites build owner-symbol.name while displays keep the source name, and no IR moves.
    verification: node tests/run.js link && node tests/nish-cmp.js && node docs/check-links.mjs && node tests/run.js performance && WASI_SYSROOT=/usr node tests/run.js wasi && npm run check && npm run lint && npm run lint:dead
    status: done
    issue: 1898
    todos:
      - id: s3c-members
        content: Build member and constructor symbols from the owner's symbol in src/checker/structs.ts and src/checker/generics.ts — see WP57 S3c — member and constructor symbols spelled from their owner's symbol
        status: done
      - id: s3c-probe
        content: Prove no member site was missed with a throwaway build that interns every symbol under a prefix, and report it in the PR body — see WP57 S3c — member and constructor symbols spelled from their owner's symbol
        status: done
  - id: s3d-private-qualified
    title: WP57 S3d — a private class or interface qualified by its module path when it would clash
    goal: Two modules may each declare a private class or interface of one name; the clash checks run over symbols, and the user sees the change.
    verification: node tests/run.js link && node tests/run.js diagnostics && node tests/run.js nish-cli && node tests/nish-cmp.js && node scripts/gen-reference.mjs --check && node docs/check-links.mjs && node tests/run.js performance && WASI_SYSROOT=/usr node tests/run.js wasi && npm run check && npm run lint && npm run lint:dead
    status: done
    issue: 1980
    todos:
      - id: s3d-qualify
        content: Give each clashing private struct its own type id and a symbol qualified by module path, whatever the order of the roots — see WP57 S3d — a private class or interface qualified by its module path when it would clash
        status: done
      - id: s3d-lookups
        content: Move every lookup of a struct by its type's name in src/, direct or through a local, to structByType, with a check that fails on a new one — see WP57 S3d — a private class or interface qualified by its module path when it would clash
        status: done
      - id: s3d-identity
        content: Compare structs by record or type, not by name, in implements, StructRegistry, the compact pass and the dump — see WP57 S3d — a private class or interface qualified by its module path when it would clash
        status: done
      - id: s3d-checks
        content: Run NL3028, NL3009, NL3013, NL3030, NL3022 and NL3023 over symbols, and key typed JSON's reach set on the struct — see WP57 S3d — a private class or interface qualified by its module path when it would clash
        status: done
      - id: s3d-tskeyword
        content: Move tsKeyword (src/interop/abi.ts) from nameOf to the struct's source name, so a qualified symbol never reaches a .d.ts comment or N-API's not-bridged list — see WP57 S3d — a private class or interface qualified by its module path when it would clash
        status: done
      - id: s3d-tests
        content: Turn the private-pair refusals in tests/link positive and add the pairs and refusals the body lists — see WP57 S3d — a private class or interface qualified by its module path when it would clash
        status: done
      - id: s3d-docs
        content: Update LANGUAGE.md, AI.md, ARCHITECTURE.md, the guide's modules page and docs/reference for the new accepted case — see WP57 S3d — a private class or interface qualified by its module path when it would clash
        status: done
  - id: s3e-rename-on-import
    title: WP57 S3e — a class or interface renamed on import
    goal: import { A as B } works for a class or interface, using the symbol the type table now carries.
    verification: node tests/run.js link && node tests/run.js diagnostics && node tests/run.js nish-cli && node tests/nish-cmp.js && node scripts/gen-reference.mjs --check && node docs/check-links.mjs && node tests/run.js performance && WASI_SYSROOT=/usr node tests/run.js wasi && npm run check && npm run lint && npm run lint:dead
    status: done
    issue: 1982
    todos:
      - id: s3e-rename
        content: Admit rename on import for a class or interface in the import resolution in src/ — see WP57 S3e — a class or interface renamed on import
        status: done
      - id: s3e-docs
        content: Turn class_import_rename positive, add the cases the body lists, retire the refusal's code, and update LANGUAGE.md, AI.md and the guide — see WP57 S3e — a class or interface renamed on import
        status: done
---

# WP57 — module-scoped names

## Context
S1 (clashing private functions and generic templates qualified by module path), S2 (exported clashes stay refused, decided), S3a (`StructInfo.symbol`), S3b (structs spelled by their symbol), S3c (members spelled from their owner's symbol), S3d (a clashing private class or interface qualified by module path) and S3e (a class or interface renamed on import) have landed; see [the design note](../../docs/wp57-module-scoped-names.md). S3a to S3c move no IR; S3d and S3e are the stages users see (**Order**, below). Spec: [design note §7b](../../docs/wp57-module-scoped-names.md#7b-stages).

## WP57 S3b — every %struct. spelled from the struct's symbol
Every `%struct.` speller and `llvmType` reads the symbol, and so does the header's `cStructName`; every message reads the source name. `tsKeyword` stays on `nameOf`, which still gives the symbol (equal to the name until S3d qualifies one); S3d moves it to the source name. About 49 speller files (`info.name`, `nameOf(`, `%struct.`; 44 when the note counted them, recounted 2026-12-21). Depends on S3a. Release note in the note: `refactor(codegen): spell a struct's IR type from its symbol`. Goldens move only if a symbol differs from the name; regenerate and read the diff.
Likely files: `src/codegen/*.ts`, `src/features/*/emit.ts`, `src/interop/abi.ts` (`cStructName`, line 628) and `src/interop/header.ts`. (`src/emit*.ts` and `src/header*.ts` were moved into these folders by #3529.)

**Order:** S3d, then S3e, one at a time. S3e waits for S3d although
its refusal needs only S3a: until S3d moves the by-name lookups to
`structByType` (S3d's **Lookups**), `import { Point as P }` makes each of them
miss the struct or find this module's own `Point`. The two also edit the same
files.

**Other plans:** WP56's pending stages also edit `src/checker/**` and
`src/driver/compilation.ts`, and WP95 S6 renames private functions of `src/`
and asks to be coordinated with S3b to S3d. Neither is being built on
2026-12-23; whichever merges second takes in `main`.

**Shared (append-only):** `tests/nish-cmp.js` (`DECLARED` entries), `tests/run.js`, `tests/shard-costs.json`, `tests/runner-costs.json`

## Acceptance criteria
1. Two modules that each declare a private `class Node` with different fields compile, link and run, and the exit code comes out right only if each field is read at its own offset. The IR holds `a$.Node` and `b$.Node`.
2. The same holds for a pair of private generic classes (`a$.Box$i32`, `b$.Box$i32`) and a pair of private interfaces.
3. A class implementing one module's private `I<i32>` is refused where another module's `I<i32>` is expected, and the program's own `RouteSeal` still cannot forge a router handle.
4. A private class beside another module's exported class of the same name compiles, and the exported one keeps its bare symbol. So does a private class beside a dependency's private class of the same name.
5. `--emit-header` on criterion 1's program declares two distinct structs and the C compiler accepts the header; no `$` or module qualifier reaches a `.d.ts`.
6. Two exported classes of one name, two private ones under `--no-strict-exports`, and two private ones whose module paths qualify to one symbol are each still refused with a diagnostic naming both files.
7. `import { Point as P }` compiles and runs for a class and for an interface; two modules that import one class under different names pass values of it to each other; and a module may do so while keeping a private `Point` of its own.
8. A program that compiled before this run gives the same IR and sidecars: `node tests/nish-cmp.js` reports no undeclared difference.
9. `docs/LANGUAGE.md` and the guide's modules page state the new rules, and the examples they show compile.

## WP57 S3c — member and constructor symbols spelled from their owner's symbol
The sites build `<owner symbol>.<name>`; displays keep the source name. On 2026-12-23 they are a method (`src/checker/structs.ts:1308`), an interface's method signature (`:1350`), a constructor (`:1687`) and a generic method's instantiation (`src/checker/generics.ts:1541`). Grep for any other symbol built from an owner's `name`. Messages that print `owner.name` stay as they are. Depends on S3a; after S3b to keep each diff to one kind of site. Note's release line: `refactor(codegen): spell a member's symbol from its owner's symbol`.

No program can show the change until S3d, since symbol and name are still equal. So the proof is S3b's: a throwaway build (never committed) that interns every declared struct's symbol under a prefix, run over `node tests/run.js link`, where the only failures are checks that pin a name or the IR. No golden `.ll`, `expected.ir` or nish-cmp difference; `tests/self/goldens.js --update` moves only the edited modules' checked goldens.

**Owns:** `src/checker/structs.ts`, `src/checker/generics.ts`, `docs/wp57-module-scoped-names.md`, `.claude/plans/wp57-module-scoped-names.plan.md`

## WP57 S3d — a private class or interface qualified by its module path when it would clash
The user-visible stage. The design is note §7b "S3d"; its gate is §8. Construct-style checklist: golden `.ll` or `expected.ir`, `llvm-as`, round trip, a negative, LANGUAGE.md rule, guide page.

- **Who clashes.** A private class or interface, generic or not, under `--strict-exports`, whose source name another module of the program also declares. This corrects the note's "same-prefix peers": class symbols carry no package prefix, so with that rule a program's private `Base` beside a dependency's only private `Base` stays refused (NL3009), and compiles once the dependency has two. Counting every package's modules has no such step. The symbol is `<package prefix><module qualifier>$.<name>`, so two packages never meet. An exported party counts, keeps its bare symbol, and an exported pair stays refused. Fix the note's sentence in this PR.
- **When, and the type id.** `declareStruct` (`src/checker/structs.ts:555`) interns a struct by its bare name inside `declareNames`, so two private `Node`s share one type id, and its opaque and handle marks, before anything can decide that they clash. Pass 1 then mints member symbols. So each needs its own id before any `collectSignatures`; `qualifyClashingSymbols` runs too late. `loadRoots` (`src/diagnostics/fix.ts`) loads one root at a time and runs pass 1 for it before the next is discovered, so in `nish a.ts b.ts` a clash can appear after `a.ts`'s signatures exist. The answer must not depend on the order of the roots or imports: a test compiles both orders. How is the worker's choice (discover every root before pass 1, or intern a declaration under a key of its own and spell the symbol later); the PR says which and why.
- **Package prefix.** The struct's symbol already carries it. `qualifySymbols` (`src/checker/checker.ts:806`) prepends it to every method, and `src/checker/generics.ts:1405` and `:1541` do for instances, so a dependency's qualified member would read `dep.dep.lib$.Node.get`. A test pins the symbols of a clashing private class inside a package, with a method, a constructor and a generic method.
- **Lookups.** `.struct(<table>.nameOf(...))`, 64 sites in 28 files on 2026-12-23, moves to `structByType`. So does the same lookup through a local (`const name = table.nameOf(type)` and then `.struct(name)`: `src/features/parallel/parallel.ts:1005` and `:1641`, `src/features/region/rules.ts:347`, `:401` and `:490`, `src/features/builder/check.ts:209`, `src/checker/annotations.ts:284`) and `structArguments(table.nameOf(...))` (`src/checker/generics.ts:491`, `:780`). Several are thread-safety and region rules, where a miss means a rule is not applied. The PR adds a check that fails when either form is written again. Sites that look up a name the user wrote stay by name.
- **Identity by name, which is unsound once names repeat.** `implementsDeclaration` (`src/checker/generics.ts:3560`) takes an instantiated interface whose name matches, because `generic_class_clash` made that name unique. This stage ends that, so a class implementing one module's `I<i32>` would be accepted as another's `I<i32>` with a different layout: a silent miscompile. Compare by record or type, there and at every other reader of `implementsNames` (`src/checker/members.ts:965`, `src/checker/structs.ts:2211`, `src/driver/compilation.ts:4896` and `:5252`, `src/features/builder/check.ts:238`, `src/dump/dump.ts:187`, `src/interop/header.ts:146`). `StructRegistry.add` (`src/checker/program.ts:2009`) drops the second struct of a name, and `compactNames` marks every class of a name compact. The inline-array pass (`src/analysis/inline-arrays.ts`) writes its candidate key with `info.name` (`:201`, `:798`) and reads it with `nameOf`, the symbol (`:687`, `:717`, `:752`): a qualified class misses and keeps the pointer layout, and one sharing its name with an unqualified class overwrites that class's entry, so one class's uses judge the other's field. A set of visited classes keyed by `info.name` skips the second of two private classes of one name, so key it by symbol: the thread-safety walks (`src/features/parallel/parallel.ts:3000`, `:4437`, `:5214`), where a skipped class hides a refusal; the initializer-cycle sets, `reported` included (`src/checker/structs.ts:1140`-`1207`); the classes typed JSON writes code for (`jsonClasses`, `src/features/json/typed.ts:2311`, `:2335`, `:2339`); and the instances the compact report lists (`collectInstances`, `src/analysis/compact-rule.ts:395`). Key every site by the symbol. A negative test passes a class implementing one `I<i32>` where the other is expected, and is refused.
- **Clash checks.** NL3028, NL3009, NL3013, NL3030, NL3022 and NL3023 compare symbols. A pair under `--no-strict-exports` and a residual collision (`lib/util.ts` beside `lib_util.ts`), in the symbol or its `cStructName` spelling, stay refused. NL3028's text no longer says "whether or not it is exported"; keep every code's number (`node scripts/gen-diagnostic-codes.mjs --check`) and a `tests/wordings/` case for each.
- **Names people read.** Diagnostics, `--explain-*`, `--emit-ts` and `.d.ts` print the source name. `tsKeyword` (`src/interop/abi.ts`) moves from `nameOf` to it, and an instantiation prints there as it does today. Where a message names two different types with one source name (`expected Shape, got Shape`), it says which module declares each.
- **Tests that flip.** Every negative in `tests/link` whose clashing parties are private, or one private and one exported, turns positive or keeps a stated reason: `iface_clash_private`, `iface_same_name_class`, `class_clash_constructor`, `class_clash_method`, `class_clash_fields`, `class_clash_package`, `class_clash_package_after_root`, `class_clash_after_package`, `generic_class_clash`, `generic_class_clash_signature`, `generic_class_clash_after_package`, `package_generic_class_clash`. The `generic_constraint_same_name*` four keep a negative where the constraint is not met, now for that reason. `tests/nish/cli.ts` pins several of them.
- **A forged handle stays refused.** `tests/link/net_router_handle_lookalike` declares its own `RouteSeal` to forge a router handle, and today only the name clash refuses it. Under this stage the program's `RouteSeal` is another type, so the test must stay negative, now as a type mismatch, and `docs/security/router.md`, which quotes the old message as evidence, the comment in the test and the one above `RouteSeal` in `std/net/router.ts` say so. Look for any other std module that counts on a private class name being unique.
- **New tests.** Acceptance criteria 1 to 6, a case each; also typed JSON decoding two private classes of one name, and a private class spawned, stored in module storage and put in a `Map`, because each reaches a struct by its own path. Each new positive program needs a `DECLARED` entry in `tests/nish-cmp.js`.
- **Cost.** Nothing at run time: a program with no clash keeps its IR, and qualifying moves only a symbol's spelling.

Release note: `feat(checker): two modules may each keep a private class or interface of one name`.

**Owns:** `src/checker/**`, `src/driver/compilation.ts`, `src/driver/packages.ts`, `src/features/**`, `src/analysis/**`, `src/codegen/**`, `src/interop/**`, `src/emit-ts/**`, `src/portability/**`, `src/dump/**`, `src/diagnostics/**`, `src/compile.ts`, `std/net/router.ts`, `docs/security/router.md`, `docs/reference/**`, `scalar.config.json`, `scripts/old-idioms.txt`, `tests/link/**`, `tests/cases/**`, `tests/wordings/**`, `tests/nish/**`, `tests/interop/**`, `docs/LANGUAGE.md`, `docs/AI.md`, `docs/ARCHITECTURE.md`, `docs/README.md`, `docs/guide/**`, `docs/wp5-modules.md`, `docs/wp18-generics.md`, `docs/wp21-packages.md`, `docs/wp57-module-scoped-names.md`, `docs/wp48-layout-survey.txt`, `.claude/plans/wp57-module-scoped-names.plan.md`

## WP57 S3e — a class or interface renamed on import
Functions, enums and generic classes already rename on import; a declared class or interface is refused in `bindStructImport` (`src/checker/checker.ts:1974`, "cannot be renamed on import"). The local name becomes a binding and the symbol is unchanged. Start after S3d has merged (**Order**, above).

- **Bind before pass 1.** Imports are bound after signatures are collected, so a type name not bound yet resolves to `structOf(<local name>)` (`src/checker/annotations.ts:654`). Under `Point as P` every signature and field in pass 1 would intern a `P` with no layout. As built: `resolveReference` spells that provisional type with the import's `importedName`, so pass 1 interns the exported struct's own type, and the struct itself is still bound after pass 1. Binding it before, as `prebindFailureType` does, would have lifted NL2079 for a renamed interface and not for a plain one.
- `bindStructImport` binds the struct under the local name only. The `Temporal` globals also bind the exported name because `structOf` looks a class up by it (`checker.ts`, the end of that function); check whether S3d's lookups make that second binding unnecessary, and never let `Point` resolve in a module that wrote only `Point as P`.
- The C header and the `.d.ts` name the declared class, and `--emit-ts` keeps the import's `as`. A diagnostic that names a value's type says the declared name; one that quotes what the program wrote, or suggests `new` for a class with methods (NL2556), says the local name.
- `tests/link/class_import_rename` turns positive, with an exit code that proves the renamed class is the imported one. New cases: an interface renamed; two modules importing one class under two names and passing it between them (one `%struct.`); `Point as P` beside a private `Point`; a generic class that `implements` it, a generic constraint, `new`, a `Map` value and typed JSON through the local name; and a negative, the unbound `Point` in a module that renamed it.
- A class that is not generic still cannot implement an imported interface, renamed or not (NL2079, a separate limit); this stage does not lift it.
- The refusal's code goes to `tests/wordings/unreachable.txt` as retired; its number is never reused.
- Docs that state the old rule: `docs/LANGUAGE.md` ("Functions may be renamed on import", and the enum bullet near "classes and interfaces may"), `docs/AI.md`, `docs/guide/language/modules.md`, `docs/wp2-classes.md` ("cannot be renamed on import"), `bindStructImport`'s comment.
- Cost: none at run time.

Release note: `feat(checker): a class or interface may be renamed on import`.

**Owns:** `src/checker/**`, `src/driver/compilation.ts`, `src/features/**`, `src/analysis/**`, `src/codegen/**`, `src/interop/**`, `src/emit-ts/**`, `src/diagnostics/**`, `docs/wp2-classes.md`, `docs/reference/**`, `scalar.config.json`, `tests/link/**`, `tests/cases/**`, `tests/wordings/**`, `tests/nish/**`, `docs/LANGUAGE.md`, `docs/AI.md`, `docs/ARCHITECTURE.md`, `docs/guide/**`, `docs/wp57-module-scoped-names.md`, `docs/wp48-layout-survey.txt`, `.claude/plans/wp57-module-scoped-names.plan.md`
