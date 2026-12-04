---
name: Wide scalar Results by value — no arena per Cursor.nextRowid
overview: Cursor.nextRowid() and previousRowid() answer Result<i64, i32>, which is too wide for WP17's packed word, so every call bumps a 24-byte struct into the arena. Called from a method that keeps an allocation, inside a serving loop that no per-pass scope brackets, the struct is never reclaimed and RSS grows by about 22 bytes a call. Lower every Result whose two payloads are scalars (i64, u64 and f64 included) by value between Nish functions, keep the packed word or arena pointer only at the host boundary, and audit every other wide-Result API.
priority: 95
labels: [ready]
stages:
  - id: wide-by-value
    title: Wide Results S1 — lower all-scalar Results by value between Nish functions
    goal: A Result<T, E> whose payloads are both scalars (void, boolean, the integers, f32, f64) is never allocated in the arena when it is returned from or passed to a Nish function, cross-module std calls included, so the leak6 reproducer's peak RSS over 10M nextRowid/previousRowid calls is within 1 MB of the next()+rowid() control, and nextRowid costs no more instructions per call than next()+rowid().
    verification: npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs && node tests/run.js result && node tests/run.js sqlite && WASI_SYSROOT=/usr node tests/run.js wasi && node tests/run.js performance && node tests/run.js c-symbols && NISH=build/nish bash docs/cookbook/regen.sh --check && node bench/run.mjs --instructions --check && node tests/nish-cmp.js
    status: pending
    model: opus
    todos:
      - id: baseline
        content: Before any change, record on this container peak RSS (VmHWM) over 10M calls for the leak6 reproducer and its next()+rowid() control, `node bench/run.mjs --instructions --check`, bench/sqlite (and bench/sqlite-feed if it reaches nextRowid), and instructions per call of nextRowid against next()+rowid() under cachegrind — see Wide Results S1, "Baseline"
        status: pending
      - id: regression-test
        content: Add the reproducer as a tests/run.js check (class method, Result held in a const, fields read in an if/else chain, called from a while(true) whose callee stores a string) that builds a native binary and fails when peak RSS over its run grows past a fixed bound; confirm it fails on the unfixed compiler — see Wide Results S1, "The regression test"
        status: pending
      - id: predicate
        content: Add the TypeTable predicate for an all-scalar Result (distinct from resultByValue, which stays the packed-word rule) and a host-boundary predicate distinct from visibleOutside, so std's cross-module exports take the per-arm ABI and only host exports keep the packed word or pointer — see Wide Results S1, "The lowering"
        status: pending
      - id: lowering
        content: Lower an all-scalar Result as the per-arm aggregate { i1, T, E } (armsForArm/armsForObject/unpackArms) on every Nish-to-Nish return and parameter, including methods, function values and indirect calls, async, parallel, map, json and emit-ts; escape.ts treats it as a caller allocation like a by-value Result today — see Wide Results S1, "The lowering"
        status: pending
      - id: boundaries
        content: Keep --emit-header, --emit-napi, --emit-dts/wasm exports and --no-strict-exports on today's ABI (packed word or arena struct), and prove it with the existing WP17 interop checks plus one for an exported Result<i64, i32> — see Wide Results S1, "The host boundary"
        status: pending
      - id: audit
        content: Audit every std and runtime/nish.d.ts API that answers a Result or a small struct by arena pointer (sqlite rowid/column/step getters, bytes tryGetU64LE/tryGetI64LE, any Result<f64,…>), and fix or rule out each with a reason in the PR body and docs/wp17-result-abi.md — see Wide Results S1, "The audit"
        status: pending
      - id: docs-goldens
        content: Update docs/LANGUAGE.md (Result ABI), docs/wp17-result-abi.md §5, the guide page that states the arena rule, regenerate tests/self/goldens, docs/IR_COOKBOOK.md, docs/reference, add nish-cmp DECLARED entries for moved IR, and record the RSS and instruction figures — see Wide Results S1, "Docs and goldens"
        status: pending
---

## Context

Nish 0.56.0. In a long-running server, swapping `cur.next()` + `cur.rowid()`
for `cur.nextRowid()` grew RSS by about 22 bytes per call until the process
was OOM-killed. A loop directly in `main` did not grow.

**Where the Result lives.** `steppedRowid` in
[`std/sqlite.ts`](../../std/sqlite.ts) (line 300) answers `Result<i64, i32>`.
WP17 packs a `Result` into one `i64` only when both payloads are scalars of at
most four bytes (`TypeTable.resultByValue`, `src/types.ts`), so this one is the
WP16 arena struct: `@nish.steppedRowid` calls `@nish_alloc_struct(i64 24)` on
every call, and `Cursor.nextRowid` hands that pointer back. `next()` answers
`Result<boolean, i32>`, which is packed and allocates nothing.

**Why only some callers leak.** The struct is reclaimed only when an arena
scope covers the call: the caller's automatic function scope (refused when the
function keeps or returns an allocation) or a per-pass loop scope
(`src/escape.ts`, refused when the pass, or a callee it makes, stores an
allocation). A method that also stores a string in a field gets no function
scope, and a `while (true)` serving loop whose body calls into code that stores
allocations gets no per-pass scope. Nothing then releases the 24-byte structs.
The WP9 call-site reclaim (`reclaimsReturnedString`) covers returned strings
only.

**Reproduced** (`build/nish`, this container, 476,190 outer passes × 21 calls
≈ 10M calls, peak VmHWM):

| program | peak RSS |
| --- | --- |
| `Feed.page` with `nextRowid` / `previousRowid` (leak6) | 214,532 KB |
| the same with `next()` + `rowid()` / `previous()` + `rowid()` (control) | 2,728 KB |
| the nextRowid loop where it has a per-pass scope | 2,660 KB |

214.5 MB over 10M calls is 21.7 bytes a call: the 24-byte struct, less the
chunk slack, matching the report.

## Approach

Fix the lowering, not the two methods. A `Result` whose payloads are both
scalars carries no pointer, so it never needs the arena: between two Nish
functions it travels as WP15's private per-arm aggregate `{ i1, T, E }` for any
scalar width. WP17 §2 rejected an aggregate for the *public* ABI because C
hosts disagree on how one is returned. Two LLVM modules lowered by the same
compiler for the same target do not disagree, and wasm32 without multivalue
demotes the aggregate to `sret` on both sides. So the packed word and the arena
struct stay exactly where a host sees them, and everywhere else the arena
struct for an all-scalar `Result` goes away.

Fallback, only if the worker shows the per-arm lowering cannot reach a call
shape (and says which): generalise the WP9 call-site reclaim to an all-scalar
`Result` (copy the struct into a caller entry-block slot and rewind to the
pre-call mark when the callee's only escaping allocation is the returned
`Result`). It is slower, since it still bumps, so it must still meet the
instructions criterion.

## Wide Results S1 — lower all-scalar Results by value between Nish functions

**Owns:** `src/**`, `std/sqlite.ts`, `std/bytes.ts`, `tests/**`, `bench/**`, `docs/LANGUAGE.md`, `docs/wp17-result-abi.md`, `docs/BENCHMARKS.md`, `docs/guide/**`, `docs/cookbook/**`, `docs/reference/**`, `docs/IR_COOKBOOK.md`, `scalar.config.json`, `examples/break-web/help.ts`, `docs/site/break/**`

**Generated (regenerate, never hand-edit):** `tests/self/goldens/**`, `tests/differential/**`, `docs/reference/**`, `docs/IR_COOKBOOK.md`, `tests/link/*/expected.*`, `examples/break-web/help.ts`, `docs/site/break/**`

### Baseline

Before any change, on this container:

- Peak RSS of the leak6 reproducer and its control over 10M calls (the
  reproducer and the poller are described in the regression test below; a
  Python VmHWM poller is fine for the record, the test must not depend on
  Python).
- `node bench/run.mjs --instructions --check`, and `node bench/sqlite/run.mjs`
  (3 interleaved rounds), keeping the output.
- Instructions per call under cachegrind for a loop of `nextRowid()` against
  one of `next()` + `rowid()` over the same table (bench/cursor.ts or a twin of
  it).

Repeat each after the fix. The PR body and `docs/BENCHMARKS.md` (if a row
moves) carry both, naming the commit.

### The regression test

A `tests/run.js` check, built native with `--allow-panics`:

- a class with a method that calls `nextRowid()` in a loop, holds each answer
  in a `const` and reads `isOk()` / `.value` / `.error` in an `if` / `else if`
  / `else` chain, then calls `previousRowid()` once the same way;
- the method also stores a string into a field on a path the run never takes,
  so it keeps no function scope, and it is called from a `while (true)` loop
  that breaks after N passes;
- an in-memory database with 100 rows.

It runs the binary and fails when growth exceeds a fixed bound. Measure growth
by the program's own peak RSS where the runtime can report it, or by reading
`/proc/<pid>/status` VmHWM from node on Linux. The check must work on CI's
ubuntu runner and skip with a printed reason elsewhere. Size N so the unfixed
compiler grows by at least 20 MB and the run stays under a few seconds. Show
it failing on the unfixed compiler before the fix lands. Add a second, smaller
check that reads the IR: neither `@nish.Cursor.nextRowid` nor its callers in
the reproducer call `@nish_alloc_struct`.

### The lowering

- A new `TypeTable` predicate, for example `resultAllScalar`, is true when
  both payloads are scalars of any width (`void`, `boolean`, the integer
  types, `f32`, `f64`, an `enum`). `resultByValue` keeps its meaning: the
  packed-word rule for the host boundary.
- A host-boundary predicate replaces `visibleOutside()` as the input that
  decides the ABI of a `Result`. A function is host-visible when it is
  exported by the root program under `--emit-header`, `--emit-napi`,
  `--emit-dts` or a wasm export, or `--no-strict-exports` is on. A std method
  called from another Nish module is not host-visible. Linkage is unchanged.
- An all-scalar `Result` uses `{ i1, T, E }` (`armsForArm`, `armsForObject`,
  `unpackArms`) on every non-host return and parameter. That covers methods,
  free functions, closures and function values, indirect calls, `async` and
  `parallel` bodies, `Map` reads, JSON and `emit-ts`. A function value whose
  target may be host-visible keeps one ABI for every target it can hold.
- `src/escape.ts` treats such a call as a caller allocation (entry-block
  `alloca`), as it does a packed `Result` today. `stackParams`,
  `marksTailCall` and `LOOP_CALLEE_STORES` read the new predicate where they
  read `resultByValue` for the per-arm path.
- The emit-ts walk follows the rule in CLAUDE.md: types only through
  `walk.typeAt`.
- `src/` may not use a construct the seed lacks. This is a lowering change,
  so the bootstrap fixed point must hold.

### The host boundary

`--emit-header`, `--emit-napi` and the wasm/`--emit-dts` loader see exactly
today's ABI. A wide `Result` stays the arena struct and pointer there. Add
one WP17-block check that exports a `Result<i64, i32>` under
`--emit-header`, calls it from the C driver, and passes.

### The audit

Search every `Result<…>` return and parameter in `std/` and
`runtime/nish.d.ts` whose payloads are scalar but not packed today, plus
anything else answering a small struct by arena pointer per call. Known so
far:

- `Cursor.nextRowid` and `previousRowid`, through `steppedRowid`: fixed by
  the lowering.
- `tryGetU64LE` and `tryGetI64LE` in `std/bytes.ts`: the error arm is a
  `string`, so they are not all-scalar. Measure whether the leak6 shape leaks
  with them. Then either extend the per-arm lowering to a pointer payload,
  with escape facts proving the pointer, or record why the arena struct is
  reclaimed there or is acceptable.
- Every sqlite column or step getter that answers a `Result`: list each with
  its payloads and verdict.

Put the verdict table in the PR body and in `docs/wp17-result-abi.md` §5.

### Docs and goldens

- [`docs/LANGUAGE.md`](../../docs/LANGUAGE.md) "Result and error handling":
  the all-scalar rule.
- `docs/wp17-result-abi.md`: §4/§5 updated, with the before/after RSS and
  instruction figures.
- The guide page that states when a `Result` is allocated.
- `node tests/self/goldens.js --update`, `node scripts/gen-reference.mjs`,
  `docs/cookbook/regen.sh`.
- `tests/differential/goldens.js --update` for any new positive case.
- nish-cmp `DECLARED` entries for every corpus program whose IR moves, with
  the PR's changelog words.
- `bench/instructions.json`: no rise. If a row falls, lock the gain with
  `--update`.

Platforms: the change is target-neutral IR, so also run the wasm32 rows
(`node tests/run.js wasi` with `WASI_SYSROOT=/usr`). Make sure no
`runtime/*.c` file changes. If one must, the epoll-fallback and
`THREADSAFE=2` sqlite checks run too.

## Acceptance criteria

1. On `main` after merge, the leak6-shaped reproducer (class method,
   `const` Result, if/else chain, `while (true)` caller whose callee keeps an
   allocation) running 10M `nextRowid` + `previousRowid` calls peaks within
   1 MB of the `next()` + `rowid()` control. The unfixed figure is
   214,532 KB against 2,728 KB.
2. `tests/run.js` holds a regression check for that shape. It builds and runs
   the binary, fails on the 0.56.0 compiler (shown in the PR), and passes on
   `main`.
3. `@nish.Cursor.nextRowid`, `@nish.Cursor.previousRowid` and
   `@nish.steppedRowid` in the reproducer's IR contain no call to
   `@nish_alloc_struct` (or any arena bump).
4. The fix is in the lowering, not in `std/sqlite.ts`. A user-written
   function that answers `Result<i64, i32>`, `Result<u64, i32>` or
   `Result<f64, i32>` gets the same no-arena IR, pinned by a golden or
   cookbook entry.
5. Under cachegrind, instructions per call of `nextRowid()` are no higher
   than `next()` + `rowid()`, with the figures in the PR body.
   `node bench/run.mjs --instructions --check` passes, with before and after
   recorded. bench/sqlite before and after are recorded, with no regression
   beyond its noise band.
6. Host boundaries are unchanged. The WP17 interop checks pass, and a new
   check exports a `Result<i64, i32>` through `--emit-header` and calls it
   from C.
7. Every std or `runtime/nish.d.ts` API that answers a non-packed `Result`
   with scalar payloads, or a small struct per call, is listed with a
   fixed / ruled-out verdict and a reason, in the PR and
   `docs/wp17-result-abi.md`.
8. `docs/LANGUAGE.md`, `docs/wp17-result-abi.md` and the affected guide page
   state the new rule. Generated goldens, reference, cookbook and nish-cmp
   `DECLARED` entries are regenerated. All CI rows are green, including
   `bootstrap`, `wasi`, the 9 test shards, `examples` and `lint`.
