---
name: WP57 — module-scoped names
overview: A struct has a symbol separate from its source name (S3a); what is left is spelling every IR struct, member and constructor from that symbol, then qualifying a clashing private class or interface and allowing rename on import.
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
    goal: The three member sites build owner-symbol.name while displays keep the source name, and no IR moves.
    verification: node tests/run.js link && npm run check && npm run lint
    status: pending
    issue: 1898
    todos:
      - id: s3c-members
        content: Build member and constructor symbols from the owner's symbol in src/checker/structs.ts and src/checker/generics.ts — see WP57 S3c — member and constructor symbols spelled from their owner's symbol
        status: pending
  - id: s3d-private-qualified
    title: WP57 S3d — a private class or interface qualified by its module path when it would clash
    goal: Two modules may each declare a private class or interface of one name; the clash checks run over symbols, and the user sees the change.
    verification: node tests/run.js link && node tests/run.js wasi && npm run check && npm run lint
    status: pending
    issue: 1980
    todos:
      - id: s3d-qualify
        content: Qualify a clashing private class or interface symbol by module path and move name lookups to structByType in src/checker/members.ts — see WP57 S3d — a private class or interface qualified by its module path when it would clash
        status: pending
      - id: s3d-tskeyword
        content: Move tsKeyword (src/interop/abi.ts) from nameOf to the struct's source name, so a qualified symbol never reaches a .d.ts comment or N-API's not-bridged list — see WP57 S3d — a private class or interface qualified by its module path when it would clash
        status: pending
      - id: s3d-docs
        content: Add negative tests, the LANGUAGE.md rule and the guide page for the new accepted case — see WP57 S3d — a private class or interface qualified by its module path when it would clash
        status: pending
  - id: s3e-rename-on-import
    title: WP57 S3e — a class or interface renamed on import
    goal: import { A as B } works for a class or interface, using the symbol the type table now carries.
    verification: node tests/run.js link && npm run check && npm run lint
    status: pending
    issue: 1982
    todos:
      - id: s3e-rename
        content: Admit rename on import for a class or interface in the import resolution in src/ — see WP57 S3e — a class or interface renamed on import
        status: pending
      - id: s3e-docs
        content: Add the negative test, LANGUAGE.md rule and guide page for renamed type imports — see WP57 S3e — a class or interface renamed on import
        status: pending
---

# WP57 — module-scoped names

## Context
S1 (clashing private functions and generic templates qualified by module path), S2 (exported clashes stay refused, decided), S3a (`StructInfo.symbol`) and S3b (structs spelled by their symbol) have landed; see [the design note](../../docs/wp57-module-scoped-names.md). Left are S3c to S3e. S3a to S3c move no IR; S3d is the stage users see; S3e needs only S3a. Spec: [design note §7b](../../docs/wp57-module-scoped-names.md#7b-stages).

## WP57 S3b — every %struct. spelled from the struct's symbol
Every `%struct.` speller and `llvmType` reads the symbol, and so does the header's `cStructName`; every message reads the source name. `tsKeyword` stays on `nameOf`, which still gives the symbol (equal to the name until S3d qualifies one); S3d moves it to the source name. About 49 speller files (`info.name`, `nameOf(`, `%struct.`; 44 when the note counted them, recounted 2026-12-21). Depends on S3a. Release note in the note: `refactor(codegen): spell a struct's IR type from its symbol`. Goldens move only if a symbol differs from the name; regenerate and read the diff.
Likely files: `src/codegen/*.ts`, `src/features/*/emit.ts`, `src/interop/abi.ts` (`cStructName`, line 628) and `src/interop/header.ts`. (`src/emit*.ts` and `src/header*.ts` were moved into these folders by #3529.)

## WP57 S3c — member and constructor symbols spelled from their owner's symbol
The three member sites build `<owner symbol>.<name>`; displays keep the source name. Depends on S3a; after S3b to keep each diff to one kind of site. Note's release line: `refactor(codegen): spell a member's symbol from its owner's symbol`.
Likely files: `src/checker/structs.ts`, `src/checker/generics.ts`.

## WP57 S3d — a private class or interface qualified by its module path when it would clash
The user-visible stage: a private class or interface that would clash across modules is qualified by module path, with the clash checks over the symbols. Lookups inside one module that go by name (`members.ts`'s `structOf`, the 61 `.struct(<table>.nameOf(...))` sites on 2026-12-21; the note counted 51) move to `structByType` where a qualified local struct would otherwise be missed. Construct-style checklist: golden `.ll`, `llvm-as`, round trip, a negative, LANGUAGE.md rule, guide page. `tsKeyword` (`src/interop/abi.ts:785`) moves from `nameOf` to the struct's `name` here: S3b left it on `nameOf`, which gives the symbol, so the first qualified symbol would otherwise print in a `.d.ts` comment.
Likely files: `src/checker/structs.ts`, `src/checker/members.ts`, `src/checker/program.ts`, `docs/LANGUAGE.md`, `docs/guide/`.

## WP57 S3e — a class or interface renamed on import
Rename on import for a class or interface; needs only S3a. Functions already rename on import; a class is refused at `src/checker/checker.ts:1974` ("Classes cannot be renamed on import (`P as Q`): the type name is part of the ABI", reproduced with the seed). The stage names which name a diagnostic, the C header and `--emit-ts` show for a renamed class: the declared one, with the local name only where the message quotes the importing line. Likely files: `src/checker/checker.ts`, `docs/LANGUAGE.md`, `docs/guide/`.
