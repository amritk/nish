---
name: WP29 — the thread surface, the deferred stages
overview: parallelMap, scope, Mutex, Channel and atomics have landed. Three additions stay deferred — parallelSort, parallelFilter and copy-at-join for class values — and the design note says what would reopen each.
spec: docs/wp29-thread-surface.md
priority: 80
labels: [deferred]
issue: 1988
stages:
  - id: s6-parallel-sort
    title: WP29 S6 — parallelSort
    goal: std/threads.ts exports parallelSort, equal in result to the serial sort and to Node, with a measured speedup recorded and no more scratch memory than the serial sort's one n-element array.
    verification: node tests/run.js thread && node scripts/gen-reference.mjs --check && npm run lint, and the shape matches the answer to the S6 decision block
    status: pending
    labels: [deferred]
    issue: 1990
    todos:
      - id: s6-surface
        content: Declare parallelSort in std/threads.ts in the shape the S6 decision block chose, with its doc comment, the legality rules of parallelMap and its scratch and merge-pass costs stated — see WP29 S6 — parallelSort
        status: pending
      - id: s6-case
        content: Add a tests/cases parallelSort program with a golden .ll and a result identical to the serial sort, plus a refusal negative — see WP29 S6 — parallelSort
        status: pending
      - id: s6-docs
        content: Add the LANGUAGE.md rule, cookbook entry, docs/guide/using-nish/threads.md section and regenerate docs/reference — see WP29 S6 — parallelSort
        status: pending
  - id: s7-parallel-filter
    title: WP29 S7 — parallelFilter
    goal: std/threads.ts exports parallelFilter that keeps element order and gives the same result as the serial filter and Node, calling the predicate once per element.
    verification: node tests/run.js thread && node scripts/gen-reference.mjs --check && npm run lint, and the route matches the answer to the S7 decision block
    status: pending
    labels: [deferred]
    issue: 1991
    todos:
      - id: s7-surface
        content: Declare parallelFilter in std/threads.ts, building its result in order by the route the S7 decision block chose, with its copies and allocations stated — see WP29 S7 — parallelFilter
        status: pending
      - id: s7-case
        content: Add a tests/cases parallelFilter program with golden .ll, llvm-as, native round trip and a negative — see WP29 S7 — parallelFilter
        status: pending
      - id: s7-docs
        content: Add the LANGUAGE.md rule, cookbook entry and guide section, and regenerate docs/reference — see WP29 S7 — parallelFilter
        status: pending
  - id: s8-class-copy
    title: WP29 S8 — copy-at-join for class values
    goal: A class value crosses the join by copy, with section 7's join refusal narrowed to the classes the S8 decision block allows and each remaining refusal still tested.
    verification: node tests/run.js thread && node tests/run.js link && npm run lint, and the accepted classes match the answer to the S8 decision block
    status: pending
    labels: [deferred]
    issue: 1992
    todos:
      - id: s8-rule
        content: Extend the copy-at-join rule of section 7 to the class values the S8 decision block allows, and state what a class holding an array or another class does — see WP29 S8 — copy-at-join for class values
        status: pending
      - id: s8-checker
        content: Relax the class refusal in the thread legality walk (src/features/parallel/parallel.ts) for the copyable cases only, each with a positive and a negative test — see WP29 S8 — copy-at-join for class values
        status: pending
  - id: s9-task-owns-connection
    title: WP29 S9 — a nish/threads task may own a SQLite connection it opens
    goal: A task spawned in a scope may open a nish/sqlite connection, use it and close it inside the task, so the unix-excl checkpointer runs as a thread on a second connection; tests/link/std_sqlite_excl_thread flips from a refusal to a run, and every route that would let the connection escape the task is still refused.
    verification: node tests/run.js thread && node tests/run.js sqlite && node tests/run.js link && node tests/run.js wasi && node tests/run.js performance && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs && node scripts/gen-reference.mjs --check && node tests/nish-cmp.js
    status: pending
    labels: [ready]
    issue: 2646
    todos:
      - id: s9-rule
        content: Write the docs/LANGUAGE.md rule for a handle a task opens and closes itself, and how the thread legality walk tells it from memory the caller can see — see WP29 S9
        status: pending
      - id: s9-checker
        content: Teach the thread legality walk (src/features/parallel/parallel.ts, the refusal near line 4929) to accept a connection opened inside the task that never leaves it, with a positive case and negatives for one stored outside, returned or sent on a Channel — see WP29 S9
        status: pending
      - id: s9-checkpointer
        content: Flip tests/link/std_sqlite_excl_thread to a checkpointer thread on a second connection and update docs/sqlite-vfs.md, the guide and docs/security/sqlite.md — see WP29 S9
        status: pending
---

# WP29 — the thread surface, the deferred stages

## Context
Landed: P1 (`parallelMapInto`, `parallelReduce`, `parallelMap`, `parallelFrom`), P2 (`scope()`), P3 (`Mutex`, `Channel`, atomics), strings and scalar arrays copied across the join, and `nish --fix` for six refusals — see [the design note](../../docs/wp29-thread-surface.md) (5 of 8 done). Design note: [docs/wp29-thread-surface.md](../../docs/wp29-thread-surface.md); user guide `docs/guide/using-nish/threads.md`. The roadmap says unchecked items are deferred and the note says what would reopen each. The plan's issue is #1988; S6–S8 are #1990–#1992 and S9 is #2646.

## WP29 S6 — parallelSort
Deferred, not declined (note, intro). The partitioner's open question (runtime or emitted IR) in section 11 bears on it. Likely files: `std/threads.ts`, `runtime/` partitioner, `docs/LANGUAGE.md`.

The serial `xs.sort(cmp)` sorts in place: a stable merge sort (`sortWith` in `std/sort.ts`) with one scratch array of n elements. Nish has no `toSorted` (the seed 0.73.0's array methods are `push`, `pop`, `indexOf`, `join`, `set`, `fill`, `sort`, `map`, `filter`, `some`, `every`, `findIndex`, `forEach` and `slice`). A parallel sort is block sorts in workers, then merge passes. The stage states the scratch it allocates and the number of merge passes and who runs them.

### Decision needed — the shape of parallelSort

1. **In place: `parallelSort(xs, cmp)` sorts `xs` with `sort`'s own shape and the serial sort's one n-element scratch, the comparator held to `parallelMap`'s no-shared-write rule (Recommended).** It costs no more memory than `xs.sort(cmp)` and adds no second spelling of a sort that answers a new array.
2. Answer a new sorted array. That is a second n-element allocation per call and a `toSorted`-like twin that the serial surface does not have.

If this is skipped, the stage takes option 1.

## WP29 S7 — parallelFilter
Deferred, not declined. The output length is data-dependent, so the result must be built in element order, the same on one thread and under Node (as `parallelReduce` does). Likely files: `std/threads.ts`.

### Decision needed — how parallelFilter builds its result

1. **A mask: each worker calls the predicate once per element of its block and writes an n-byte mask, then counts its kept elements; the parent sizes one exact result array and the workers fill it in order (Recommended).** One predicate call per element, one result allocation of the exact length in the parent, and no array crosses the join, so nothing is copied by section 7's copy-at-join. The cost is the n-byte mask.
2. Per-block result arrays that cross the join by copy-at-join and are then concatenated. A kept element is copied up to three times (into its block, across the join, into the result), and each block is its own allocation.
3. Two passes, count then fill, with no mask. This calls the predicate twice per element, which changes what a predicate with a cost (or a side effect `parallelMap`'s rules allow) does.

If this is skipped, the stage takes option 1.

## WP29 S8 — copy-at-join for class values
Section 7 widened the join to strings and scalar arrays; arrays of objects and class values stay refused by section 7's join rule, which declines a deep copy because "it would follow every element". (C1 in the note is the `Channel` element rule, not this one.) Likely files: the thread walk in `src/features/parallel/parallel.ts`, `docs/LANGUAGE.md`.

### Decision needed — which class values cross the join

1. **Flat classes only, as a task's single answer: every field a scalar, an enum, a string or a scalar array (Recommended).** Each crossing costs one struct allocation in the parent plus the field copies section 7 already makes for strings and scalar arrays. A `class[]` answer from `parallelMap` stays refused, because it is n struct allocations in an array-of-structs layout; the rewrite in its message is parallel arrays, which cross today.
2. Flat classes anywhere, including as `parallelMap`'s element type `U`, at n struct allocations per call.
3. A deep copy of any class, which section 7 declined because it follows every element.

If this is skipped, the stage takes option 1, and the refusal of a class holding another class or a class array stays, each with its `tests/link` negative.

## WP29 S9 — a nish/threads task may own a SQLite connection it opens

From #2262 (AC6 of the `sqlite-cursor-speed` run, #2248). On 2026-11-24 the owner chose option 2: make the unix-excl checkpointer work as a thread. It is compiler and `nish/threads` work (the module is `nish/threads`, imported from `"nish/threads"`; there is no `nish:threads`), separate from the readRow change in [`sqlite-cursor-speed.plan.md`](sqlite-cursor-speed.plan.md). Unlike S6–S8, this stage is not deferred, so it carries its own `ready` label.

Today [`docs/sqlite-vfs.md`](../../docs/sqlite-vfs.md) ships the checkpointer as a second connection on the same thread. The compiler refuses a task that opens one. `tests/link/std_sqlite_excl_thread` pins that refusal: "`checkpointer` writes memory its caller can see through `openDatabase`, and `spawn` runs it beside the scope's other tasks".

- **The rule.** A connection the task opens is the task's own: it is created, used and closed (`using`) inside the task body and is never stored where the caller or another task can see it. Write this as a `docs/LANGUAGE.md` rule beside the thread surface's section 7. The legality walk accepts `openDatabase`'s writes to the handle the task owns, not to memory the caller can see.
- **Negatives.** These stay refused, each with a `tests/link` negative:
  - a connection stored in a field or a captured variable;
  - a connection returned from the task;
  - a connection sent on a `Channel`.
- **The checkpointer.** `std_sqlite_excl_thread` becomes a run: a thread on a second connection runs `wal_checkpoint` while the main thread writes. That flips a refused program to compiling, so add a `file: "exit"` `DECLARED` entry if a nish-cmp corpus program flips. Update [`docs/sqlite-vfs.md`](../../docs/sqlite-vfs.md), the guide's SQLite page and [`docs/security/sqlite.md`](../../docs/security/sqlite.md).
- **Thread safety.** The adapter builds SQLite with `SQLITE_THREADSAFE=2` under `--threads` ([`runtime/sqlite/nish-sqlite.c`](../../runtime/sqlite/nish-sqlite.c), `scripts/build.sh`), which is safe for a connection used by one thread at a time. That holds when the rule keeps the connection inside its task. Check this with the cursor mutex run, and add no new lock. The adapter's handle tables are per thread, and a thread's tables are not freed when it exits. So a task that opens and closes a connection on each run must not grow them: add a check that runs the task many times and checks the memory stays flat. Scope tasks run on the pool's persistent workers (`runtime/runtime-parallel.c`), so on the pool the tables are reused. The unpooled path (`nish_pool_disable`, which napi builds take through a constructor in `runtime/nish.h`) gives each task its own thread, whose tables are never freed: the check covers that path too, or the stage records it as an open finding in `docs/security/sqlite.md`.
