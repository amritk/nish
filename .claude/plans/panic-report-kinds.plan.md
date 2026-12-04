---
name: The --emit-panics report documents every kind it can name, and which the default rule allows
overview: Since 0.55.0 the --emit-panics report names a `map-seed` kind (#2630) that docs/AI.md does not list, and a consumer that hard-codes the allowed kinds (oom, unchecked) goes red with no change of its own. Document every kind the report can name with whether the default rule allows it and why, explain the map-seed site (where it is attributed, which key types reach it, what the program does when the seed fails), and pin the docs to the checker with a check that fails on an undocumented kind.
priority: 0
stages:
  - id: kinds-documented
    title: Document every --emit-panics kind, map-seed's startup exit, and pin the list to the checker
    goal: docs/LANGUAGE.md lists every kind src/panics.ts can write into an --emit-panics report, each with whether the default rule allows it and why; docs/AI.md names every allowed kind and tells a consumer to read a site's "allowed" rather than hard-code kind names; map-seed's entry says where the site is placed, which key types reach it (string and integer keys through two separate seeded keys), and that a failed seed prints its message and exits 1 before main; a tests/run.js check fails when the checker can name a kind the list omits or the list's allowed column disagrees with the checker; a check compiles Map<string>, Map<i32> and Map<f64> programs and asserts map-seed sites appear exactly where the docs say
    verification: node tests/run.js panics && node tests/run.js map_seed && node tests/run.js std-panics && node tests/run.js deny_panics && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs && node scripts/gen-reference.mjs --check && node scripts/security-scope.mjs && node tests/self/goldens.js
    todos:
      - id: kd-table
        content: In docs/LANGUAGE.md "Panic sites", add one table of every kind panicKindName in src/panics.ts can return, with an "allowed by default" column and the reason, matching isAllowed (misuse noted as not allowed under --deny-misuse) — see Document every --emit-panics kind
        status: pending
      - id: kd-map-seed
        content: Expand the map-seed entry (LANGUAGE.md, docs/guide/language/maps-and-sets.md, the runtime/nish.h comment) with the attribution, the two keys and the startup exit's message and status — see Document every --emit-panics kind
        status: pending
      - id: kd-ai
        content: Fix docs/AI.md "Proving it cannot panic" to name every allowed kind and point a report consumer at the "allowed" field; check its Map/Set sentence against today's compiler — see Document every --emit-panics kind
        status: pending
      - id: kd-check-kinds
        content: Add a tests/run.js check that reads every kind panicKindName can return and fails on one the LANGUAGE.md table omits or whose allowed column disagrees with isAllowed — see Document every --emit-panics kind
        status: pending
      - id: kd-check-map-seed
        content: Add a check that compiles Map<string>, Map<i32> and Map<f64> users with --emit-panics and asserts map-seed sites on exactly the seeded key types, at the hashKey call, allowed — see Document every --emit-panics kind
        status: pending
      - id: kd-std-panics-note
        content: Fix tests/std-panics.json's note to name the map-seed exception tests/run.js stdPanicSites makes (carry-over from #2597) — see Document every --emit-panics kind
        status: pending
---

# The --emit-panics report documents every kind it can name

## Context

vector (a downstream program) builds itself with the latest nish release and
fails on any unproven `--emit-panics` site that is not `oom` or an allowed
`unchecked`. Since 0.55.0 (#2630, stage `exit-sites-visible` of #2589) the
report also names `map-seed`, `"allowed": true`, at
`std/collections.ts:114:13` (`const h = hashKey(key)` in `probeTable`), once
per seeded key type. The build exits 0 under the default rule; only the
consumer's hard-coded list fails.

What is already true, read from the code at main @ 3ac93801:

- `docs/LANGUAGE.md` "Panic sites" has a `map-seed` entry, and the report
  contract lists `"allowed": true` for `oom`, `unchecked`, `map-seed` and
  `misuse`. `docs/AI.md` still says "out of memory is the one kind allowed"
  and documents `allowed` only for `uncheckedGet`/`uncheckedSet`.
- **The `probeTable<i32>` site is correct.** An integer key is hashed by
  multiply-add-shift under its own 128-bit key, `@nish_int_hash_key`
  (`src/emit-map.ts`, `INT_HASH_KEY`), seeded by its own constructor
  `@nish.int.hash.seed` from `getentropy`, exactly as the string key
  `@nish_hash_key` is. `runtime/nish.h` documents only the string key,
  because the integer key is a `linkonce_odr` global the compiled module
  defines, not the runtime. `seedsHashKey` marks string, integer, `boolean`
  and enum keys; `f64`, `f32` and class keys hash unkeyed and have no site.
- **The site is at the `hashKey` call because that is the source the
  constructor comes from**: lowering a seeded `hashKey` instance is what
  declares the key and registers its constructor in `@llvm.global_ctors`.
  The constructor itself has no source position. The exit runs before
  `main` whether or not the call is ever reached.
- On a failed `getentropy` the constructor calls `nish_panic("Map: the
  system's entropy source failed")`, which writes the message to stderr and
  exits 1.

## Document every --emit-panics kind, map-seed's startup exit, and pin the list to the checker

Owns: `docs/LANGUAGE.md`, `docs/AI.md`, `docs/reference/**`,
`docs/guide/language/maps-and-sets.md`, `docs/guide/using-nish/cli.md`,
`runtime/nish.h` (comment only), `src/panics.ts` and `src/emit-map.ts`
(comments, or an exported kind list a test reads; no behaviour change),
`tests/run.js`, `tests/link/panics_map_seed/**`, `tests/std-panics.json`,
`tests/self/goldens/**`

No `std/` file is edited: a line added to `std/collections.ts` moves every
`std/collections.ts:LINE:COL` pin in the repo.

The report's format does not change: each site already carries
`"allowed": true` when the default rule allows it, which is the field a
consumer should read. The work is to say so, list every kind, and make the
list impossible to fall behind the checker.

## Out of scope

- The vector repository's CI: it should read `"allowed"` (or add
  `map-seed`); that change is in vector, filed as a follow-up.
- Changing the report's shape (a top-level kind table, a new per-site field).
- Cutting the release: the squash subject becomes the CHANGELOG line, and the
  release ships when the owner merges the Release PR, which agents never merge.

## Acceptance criteria

1. `docs/LANGUAGE.md` lists every kind `src/panics.ts` can write into an
   `--emit-panics` report, each with whether the default rule allows it and
   the reason; `oom`, `unchecked`, `misuse` (not under `--deny-misuse`) and
   `map-seed` are the allowed ones.
2. A `tests/run.js` check fails when the checker can name a kind that list
   omits, or when the list's allowed column disagrees with the checker.
3. `docs/AI.md` "Proving it cannot panic" names every allowed kind and tells
   a report consumer to read a site's `"allowed"` field instead of matching
   kind names.
4. The docs say what a `map-seed` site is: placed at the `hashKey` call in
   `std/collections.ts` for a string, integer, `boolean` or enum key (two
   separate seeded keys, string and integer), and that a failed seed writes
   `Map: the system's entropy source failed` and exits 1 before `main`, with
   no caller to answer it.
5. A check drives the real compiler on `Map<string, _>`, `Map<i32, _>` and
   `Map<f64, _>` users and asserts `map-seed` sites, `"allowed": true`, on
   exactly the string and integer instances.
6. The merged PR's squash subject, which becomes the CHANGELOG line, says the
   `--emit-panics` report gained the `map-seed` kind.
