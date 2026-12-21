---
name: WP21 — packages
overview: Source packages resolve and are attributed, and a debug build reuses each unchanged module's object, a dependency's included, from the IR-keyed module cache (S4, narrowed by the owner on #1911, shipped in #3466). What is left is prebuilt distribution (S5), deferred until someone asks for it by name.
spec: docs/wp21-packages.md
priority: 30
labels: [deferred]
issue: 1911
stages:
  - id: s4-build-cache
    title: WP21 S4 — the build cache, keyed by package version, number mode, target, profile and compiler
    goal: Narrowed by the owner on #1911 (no per-package key, for §3's reasons) — a `--profile debug --link` build, like `nish run`, links each unchanged module's object, a dependency's included, from WP52's module cache keyed by the recipe, the module's stem and its IR's SHA-256; a warm link's binary equals a cold one byte for byte, and speed, size and PGO links neither read nor write the cache.
    verification: node tests/run.js module-cache && npm run check && npm run lint
    status: done
    issue: 1937
    todos:
      - id: s4-key
        content: Define the cache key and its content-addressed store (narrowed — the key stays WP52's recipe, stem and IR hash; no package version enters it apart from the IR) — see WP21 S4 — the build cache
        status: done
      - id: s4-reuse
        content: Reuse a cached package build in the link step so an unchanged dependency is not recompiled — see WP21 S4 — the build cache
        status: done
      - id: s4-invalidate
        content: Add tests that an edit misses and a warm run is byte-identical to a cold build (the `module cache:` checks in tests/run.js) — see WP21 S4 — the build cache
        status: done
      - id: s4-docs
        content: Update the packages guide page under docs/guide/ and docs/wp21-packages.md §8 with what the cache does — see WP21 S4 — the build cache
        status: done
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
S1 to S4 have landed: package-scoped symbols, bare specifiers and the `nish` export condition, resolution diagnostics and package identity, the hostless-builtin refusal and dependency attribution, and the debug build's module cache. See [the design note](../../docs/wp21-packages.md). Diamond dependencies and a separate resolver tool are not planned.

## WP21 S4 — the build cache, keyed by package version, number mode, target, profile and compiler
**Done** in #3466 (`d5520ffb`, closed #1937 on 2026-12-19); as built in [§12](../../docs/wp21-packages.md#12-s4-as-built). The owner narrowed it on #1911: the key stays WP52's (the recipe, the module's stem, the SHA-256 of its IR), because a module's IR depends on its importers and a package's version does not pin its sources. The `module cache:` checks in `tests/run.js` pin it: a warm debug `--link` compiles no module and its binary equals a cold one; an edit under `node_modules` with the version unchanged recompiles that module alone; objects are staged in the cache root, never beside the `.ll` files; `--profile speed --link` neither reads nor writes the cache. The guide row is in `docs/guide/using-nish/cli.md`. The stage's original title is kept for the issue's sake.

## WP21 S5 — prebuilt distribution
Deferred, possibly permanently ([§7](../../docs/wp21-packages.md#7-what-this-note-does-not-decide)). If ever needed the shape is a `.d.nish.json` sidecar of signatures plus proven attributes so the importer's `declare` keeps its facts. It costs generics and pins the mode and target. Do not build it until somebody asks for it by name.
