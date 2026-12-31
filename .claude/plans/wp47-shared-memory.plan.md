---
name: WP47 — shared work across cores, regions, atomics and rings
overview: Sleeping and waking a ring on Darwin is deferred, and the atomic-arrays acceptance (issue 1606) left three gaps in refusals, the nish-cmp header declarations and the emit-ts route.
spec: docs/wp47-shared-memory.md
priority: 80
issue: 1903
stages:
  - id: s2-darwin-wake
    title: WP47 S2 — sleeping and waking a ring on Darwin
    goal: A ring on Darwin sleeps and wakes instead of polling, through a supported wait-on-address call, and SHM_UNSUPPORTED is no longer answered there.
    verification: node tests/run.js sync && node scripts/security-scope.mjs && npm run lint
    status: pending
    labels: [deferred]
    issue: 1908
    todos:
      - id: s2-api
        content: Use os_sync_wait_on_address once the oldest supported SDK has it, in the runtime's futex wait and wake — see WP47 S2
        status: pending
      - id: s2-record
        content: Update the shared-memory security record and docs/wp47-shared-memory.md §4 for the Darwin wake — see WP47 S2
        status: pending
  - id: s3-atomic-array-acceptance
    title: WP47 S3 — atomic arrays, refusals for every route, the header declarations and the emit-ts route
    goal: Every refusal route that rejects an AtomicI32 has an array case naming the array type, an imported std module's classes are emitted only when the program reaches them, and the emit-ts output for the array classes has a fixture.
    verification: node tests/run.js reject_atomic && node tests/run.js selfhost && node tests/nish-cmp.js && npm run lint
    status: pending
    issue: 1606
    todos:
      - id: s3-reject
        content: Add a reject_atomic_array_* case for every reject_atomic_* route that has none (the list is in WP47 S3) — see WP47 S3
        status: pending
      - id: s3-wording
        content: Make the diagnostics in src/features/parallel/parallel.ts name AtomicI32Array or AtomicI64Array when the value is one, leave the text for the scalar atomics as it is, and regenerate the .err files — see WP47 S3
        status: pending
      - id: s3-header
        content: Emit an imported std module's classes, and their header declarations, only when the program reaches them, in the second part of the stage — see WP47 S3 Decided
        status: pending
      - id: s3-emit-ts
        content: Add an --emit-ts fixture that runs the AtomicI32Array and AtomicI64Array output — see WP47 S3
        status: pending
---

# WP47 — shared work across cores, regions, atomics and rings

## Context
`nish/sync/shm` and `nish/sync/ring`, the example, the benchmarks and the security record have landed ([design note](../../docs/wp47-shared-memory.md)). One box is deferred. Issue #1606 is about the atomic arrays added to `nish/threads` (#1598) and fits this plan only loosely, since its work is in the threads checker and `std/threads.ts` rather than `nish/sync`.

## WP47 S2 — sleeping and waking a ring on Darwin
Spec: [§4](../../docs/wp47-shared-memory.md#4-waking-another-process) and [§10](../../docs/wp47-shared-memory.md#10-not-done). Darwin answers `SHM_UNSUPPORTED` (-95) from the sleep and the wake, because its public wait-on-address call is not in the oldest SDK the build supports and `__ulock_wait` is private; rings poll there. Reopen when `os_sync_wait_on_address` is available in that SDK.
Likely files: `runtime/`, `std/sync/ring.ts`, `docs/security/`.

## WP47 S3 — atomic arrays, refusals for every route, the header declarations and the emit-ts route
Issue #1606 is this stage; its three gaps in one PR's worth of tests.
- Criterion 4: only 8 `tests/cases/reject_atomic_array_*` cases exist against about 35 for `AtomicI32`; none cover `par_result`, `member_nested`, 13 of the 14 `region_*` routes or 10 of the 11 `sibling_*` routes, and most messages say "an atomic" rather than naming the array type.
- Criterion 7: adding the classes to `std/threads.ts` changes `threads.ll` and adds `struct AtomicI32Array;` to the header of about 126 corpus programs, declared in `tests/nish-cmp.js`.
- Criterion 1: no test runs `nish --emit-ts` output for the new classes.

**Owns:** `src/features/parallel/parallel.ts`, `tests/cases/reject_atomic_array_*`, `tests/emit-ts/records/atomic-arrays*`

The stage is one pull request built in two parts, because a live run still owns files the second part needs.

**Part one, now** (todos `s3-reject`, `s3-wording`, `s3-emit-ts`), inside the Owns line above.
- Each of these scalar cases has no array twin on `main` at 118895ce, and gets one named `reject_atomic_array_<route>`: `member_nested`, `par_result`, `literal_i64`, `literal_nullable`, `literal_push`; `region_` `array`, `call`, `capture`, `declarators`, `field`, `generic`, `map`, `method`, `new`, `parallel`, `return`, `spawn_arg`, `ternary`, `this`; `sibling_` `alias`, `arrow`, `exchange`, `field`, `field_field`, `helper`, `new`, `ternary`, `this`, `three`. Both array types appear across the set.
- A route the compiler accepts for an array is a hole in the check: fix it in `parallel.ts`, and say so in the pull request. Do not drop the case. If the route cannot exist for an array, say why in the pull request.
- The array wording covers the member, region and sibling messages and any other that says "an atomic" or names no type. `tests/wordings/`, the fragments in `src/diagnostics/codes.ts` and the quotes in `docs/LANGUAGE.md` pin the scalar text, which does not move; the NL2514 fragment in `codes.ts` ("is not a member a program may name: an atomic is read and updated only by calling its methods, ...") has to stay a substring of the array message.
- The `--emit-ts` fixture is `tests/emit-ts/records/atomic-arrays.*`, found by name and run under Node and natively. It uses both array classes and their methods.

**Part two, held** (todo `s3-header`). It needs `src/codegen/emit.ts`, `src/codegen/classes.ts`, `src/interop/header.ts`, `src/interop/hpp.ts`, probably `src/interop/dts.ts`, and a new file under `tests/nish-cmp/`. PR #4538 has `emit.ts` now, and stages `s3-flat-writer` and `s4-js-views` of the json-typed-flat-views run (#4457) take it, and `src/interop/dts.ts`, after that. The lead widens Owns when those have merged. The pull request stays a draft until part two is in it.

### Decided — std classes a program never reaches

Decided by the owner on issue 1606, 2026-12-21: emit reached classes only. The header writer and the module emitter emit an imported std module's classes only when the program reaches them, so a program that imports only `AtomicI32` and `AtomicI64` pays nothing for `AtomicI32Array` in its IR, its header or its binary in any profile. The change regenerates the goldens and pins the output it moves in `tests/nish-cmp/`. On `main` before it, `tests/link/par_atomic` defines the array classes in `threads.ll` and declares them in its header, and a debug binary keeps them.

## Slicing

**Shared (append-only):** `tests/run.js`, `tests/suite/sections.js`, `tests/suite/harness.js`, `scripts/shard-costs.mjs`, `tests/shard-costs.json`, `tests/section-reads.json`, `scripts/long-paragraphs.txt`, `docs/BENCHMARKS.md`

**Generated:** `tests/self/goldens/checked/**`, `tests/differential/goldens/**`, `docs/reference/**` with its routes in `scalar.config.json`, `docs/site/break/**`, `demos/manifest.json`

- S3 is the only stage built. S2 is deferred.
- A stage does not edit this plan file. The lead tracks the todos.

## Decisions

**Approved:** by the owner on issue 1903, 2026-11-25.

- Run: defaults. Merges approved in advance: none.
- S3: reached classes only (issue 1606, 2026-12-21). The `reject_*` cases that name the array type and the `--emit-ts` fixture still apply (issue 1606, 2026-11-23).

## Acceptance criteria

1. The compiler refuses an `AtomicI32Array` or `AtomicI64Array` on every route where it refuses an `AtomicI32`, the message names the array type, and a `reject_atomic_array_*` case pins each route.
2. The messages for `AtomicI32` and `AtomicI64` are unchanged.
3. A fixture runs the `nish --emit-ts` output of a program that uses both array classes, under Node, and it prints what the native build prints.
4. A program that imports `nish/threads` and never reaches the array classes has no trace of them in its IR, its emitted header or its debug binary, and a test fails if they come back.
5. `node tests/nish-cmp.js` is green, and every output that moves is declared in a file of its own under `tests/nish-cmp/`.
