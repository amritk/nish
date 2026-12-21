---
name: WP52 — fast rebuilds for nish run
overview: The per-module object cache is in. The remaining cost of a rebuild is the front end, about 0.8 s of 1.0 to 1.4 s, which a cache of the checked form between runs would remove; it is deferred.
spec: docs/wp52-run-rebuilds.md
priority: 80
labels: [deferred]
issue: 1875
stages:
  - id: s2-checked-front-end-cache
    title: WP52 S2 — caching the checked front end between runs
    goal: nish run keeps each module's checked form between runs so a one-line edit skips the front end for the modules it does not reach, with the median rebuild below the current 1.45 s, the emitted IR of a warm run byte-identical to a cold one, and the new cache's disk use bounded.
    verification: node tests/run.js module-cache && node tests/run.js performance && WASI_SYSROOT=/usr node tests/run.js wasi && npm run check && npm run lint && npm run lint:dead
    status: pending
    labels: [deferred]
    issue: 1886
    todos:
      - id: s2-split
        content: Before any design, time the front end's parts on the 42-module program (parse, check, whole-program analysis, emit) in 5 or more interleaved rounds with the A-vs-A band, and record the split in docs/wp52-run-rebuilds.md §5; if what a per-module cache can skip is under the band, stop and record that instead — see WP52 S2
        status: pending
      - id: s2-design
        content: Define the checked form's serialization and cache key across the checker's inputs and outputs in src/; the key holds every module the cached one imports, transitively, since a module's checked form and IR depend on its importers and imports (entry facts, exposeTo, capturesErrno, #3466) — see WP52 S2
        status: pending
      - id: s2-cache
        content: Store and load the checked form in src/driver/run-cache.ts and invalidate it on any input change; add tests/run.js checks (in the module-cache section) that a warm run's IR equals a cold run's byte for byte and that an edit to an imported module misses its importers' entries, each run once with the key's import half removed and seen to fail — see WP52 S2
        status: pending
      - id: s2-size
        content: Bound the checked-form cache on disk (a cap or pruning of entries no run read), with a check that fails when the bound is removed, and a docs/security/cli.md row for the new cache root on CLI-12's terms (0700, owner-checked, key written last) — see WP52 S2
        status: pending
      - id: s2-measure
        content: Re-time the one-line-edit rebuild in 5 or more interleaved rounds against the base compiler (median, spread, A-vs-A band, CPU model, both commits reachable from main) and record it in docs/wp52-run-rebuilds.md — see WP52 S2
        status: pending
---

# WP52 — fast rebuilds for nish run

## Context
The per-module object cache landed: a one-line edit rebuilds in a median 1.45 s ([design note](../../docs/wp52-run-rebuilds.md)). The remaining box is deferred.

## WP52 S2 — caching the checked front end between runs
Spec: [§5 What is left](../../docs/wp52-run-rebuilds.md#5-what-is-left). Most of a rebuild is the front end, about 0.8 s of the program's 1.0 to 1.4 s, which runs on every `nish run`, hit or miss. Caching it keeps each module's checked form between runs, a change to the checker's inputs and outputs rather than to the run driver. Two smaller costs stay and are not this stage's target: the second `clang --version` (about 30 ms) and the `sqlite3.c` fingerprint (about 70 ms). The module cache is never pruned, so a new cache needs a size answer too.
The 0.8 s is "parse, check and emit 42 modules" (note §2); how much of it is whole-program analysis, which a per-module cache cannot skip, was never measured, so the stage measures that split first and stops if the skippable part is inside the noise band. A module's IR depends on its importers as well as its imports (#3466's reasons for keeping WP52's key), so a cached checked form is keyed by every module it reaches, never by its own source alone; a looser key is a miscompile, not a miss. The cache must not change any build's output: a warm run's IR equals a cold run's byte for byte.
Likely files: `src/driver/run-cache.ts`, `src/driver/build-cache.ts`, `src/compile.ts`, `src/driver/compilation.ts`, `src/checker/*.ts`.
