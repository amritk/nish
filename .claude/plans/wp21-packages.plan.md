---
name: WP21 — packages
overview: Source packages resolve and are attributed, but every build recompiles every dependency. What is left is S4, which extends WP52's IR-keyed module-object cache to debug `--link` builds and, only if someone asks for it by name, prebuilt distribution (S5, deferred).
spec: docs/wp21-packages.md
priority: 30
labels: [ready]
issue: 1911
stages:
  - id: s4-build-cache
    title: WP21 S4 — the build cache, keyed by package version, number mode, target, profile and compiler
    goal: A debug `--link` build reuses each module's object from WP52's IR-keyed module cache, dependency modules included, exactly as `nish run` does; a hit is byte-identical to a cold build, a change to a dependency's source misses, and the front end and the speed, size and PGO links stay uncached. §3 and §8 of the design note say why a per-package key cannot hold.
    verification: node tests/run.js module-cache && node tests/run.js package-link && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs
    status: pending
    issue: 1937
    todos:
      - id: s4-key
        content: Keep WP52's key (recipe, module stem, SHA-256 of the module's IR) unchanged and confirm in src/build-cache.ts's header that it is the only key — no package version, mode or target enters it, because the IR already carries them — see WP21 S4 — the build cache
        status: pending
      - id: s4-reuse
        content: Make `main`'s non-run `--link` path in src/compile.ts hand `linkProgram` the emitted modules' IR in the debug profile, so `stageModules`/`keepModules` run for it as they do for `nish run`; speed, size and PGO links pass none — see WP21 S4 — the build cache
        status: pending
      - id: s4-invalidate
        content: Add `module cache:` checks to tests/run.js — a warm debug `--link` binary equals a cold one byte for byte, an edit to a package's source under node_modules (version unchanged) recompiles that module, `--profile speed --link` neither reads nor writes the cache — each run once with its src/ change reverted to show it fails — see WP21 S4 — the build cache
        status: pending
      - id: s4-docs
        content: Rewrite docs/wp21-packages.md §3 ("The cost, stated honestly") and §8's S4 row to the narrowed decision with the four reasons a per-package key cannot hold; update docs/wp52-run-rebuilds.md, CLI-12 in docs/security/cli.md (its "`--link` passes no IR" sentence, its test list) and its README row, and the cache section of docs/guide/using-nish/cli.md — see WP21 S4 — the build cache
        status: pending
  - id: s5-prebuilt
    title: WP21 S5 — prebuilt distribution
    goal: A closed-source package can ship a signatures-plus-proven-attributes sidecar the importer links against, if anyone asks for it by name.
    verification: node tests/run.js link && npm run check
    status: pending
    labels: [deferred]
    issue: 1942
    todos:
      - id: s5-sidecar
        content: Design the .d.nish.json sidecar of signatures and proven attributes in docs/wp21-packages.md §7 — see WP21 S5 — prebuilt distribution
        status: pending
---

# WP21 — packages

## Context
S1 to S3 have landed: package-scoped symbols, bare specifiers and the `nish` export condition, resolution diagnostics and package identity, the hostless-builtin refusal and dependency attribution. See [the design note](../../docs/wp21-packages.md). Spec: [design note](../../docs/wp21-packages.md). Diamond dependencies and a separate resolver tool are not planned.

## WP21 S4 — the build cache, keyed by package version, number mode, target, profile and compiler
Spec: [§8 Stages](../../docs/wp21-packages.md#8-stages). Decided by the owner on #1911 (2026-12-17): narrow S4 to what cannot change output.

A per-package key cannot hold, because a package's compiled code is not a function of the package: closed-world entry facts come from its importers' calls (`src/ranges.ts`), `exposeTo` makes a dependency function `hidden` (`src/generics.ts`), `capturesErrno` is set program-wide when any module names `cErrno` (`src/compilation.ts` `analyze`), and a version does not pin the sources (an edit in `node_modules` keeps it). What does hold is WP52's module-object cache, keyed by the IR each module emits after whole-program analysis: extend it from `nish run` to `nish <file> --link` in the debug profile, dependency modules included. The front end, and the speed and size profiles, stay uncached.

Owns: `src/compile.ts`, `src/build-cache.ts`, `tests/run.js`, `tests/nish-cmp.js`, `tests/self/goldens/checked/**`, `docs/IR_COOKBOOK.md`, `docs/wp21-packages.md`, `docs/wp52-run-rebuilds.md`, `docs/security/cli.md`, `docs/security/README.md`, `docs/guide/using-nish/cli.md`
Model: lead

## WP21 S5 — prebuilt distribution
Deferred, possibly permanently ([§7](../../docs/wp21-packages.md#7-what-this-note-does-not-decide)). If ever needed the shape is a `.d.nish.json` sidecar of signatures plus proven attributes so the importer's `declare` keeps its facts. It costs generics and pins the mode and target. Do not build it until somebody asks for it by name.
