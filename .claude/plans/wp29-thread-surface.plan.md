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
    goal: std/threads.ts exports parallelSort, equal in result to the serial sort and to Node, with a measured speedup recorded.
    verification: node tests/run.js thread && node scripts/gen-reference.mjs --check && npm run lint
    status: pending
    labels: [deferred]
    issue: 1990
    todos:
      - id: s6-surface
        content: Declare parallelSort in std/threads.ts with its doc comment and the legality rules of parallelMap — see WP29 S6 — parallelSort
        status: pending
      - id: s6-case
        content: Add a tests/cases parallelSort program with a golden .ll and a result identical to the serial sort, plus a refusal negative — see WP29 S6 — parallelSort
        status: pending
      - id: s6-docs
        content: Add the LANGUAGE.md rule, cookbook entry, docs/guide/using-nish/threads.md section and regenerate docs/reference — see WP29 S6 — parallelSort
        status: pending
  - id: s7-parallel-filter
    title: WP29 S7 — parallelFilter
    goal: std/threads.ts exports parallelFilter that keeps element order and gives the same result as the serial filter and Node.
    verification: node tests/run.js thread && node scripts/gen-reference.mjs --check && npm run lint
    status: pending
    labels: [deferred]
    issue: 1991
    todos:
      - id: s7-surface
        content: Declare parallelFilter in std/threads.ts, concatenating per-block results in order — see WP29 S7 — parallelFilter
        status: pending
      - id: s7-case
        content: Add a tests/cases parallelFilter program with golden .ll, llvm-as, native round trip and a negative — see WP29 S7 — parallelFilter
        status: pending
      - id: s7-docs
        content: Add the LANGUAGE.md rule, cookbook entry and guide section, and regenerate docs/reference — see WP29 S7 — parallelFilter
        status: pending
  - id: s8-class-copy
    title: WP29 S8 — copy-at-join for class values
    goal: A class value crosses the join by copy, with the refusal that stands today (C1) narrowed to what remains uncopyable and each remaining refusal still tested.
    verification: node tests/run.js thread && node tests/run.js link && npm run lint
    status: pending
    labels: [deferred]
    issue: 1992
    todos:
      - id: s8-rule
        content: Extend the copy-at-join rule of section 7 to class values and state what a class holding an array or another class does — see WP29 S8 — copy-at-join for class values
        status: pending
      - id: s8-checker
        content: Relax the class refusal in the thread legality walk in src/ for the copyable cases only, each with a positive and a negative test — see WP29 S8 — copy-at-join for class values
        status: pending
  - id: s9-task-owns-connection
    title: WP29 S9 — a nish:threads task may own a SQLite connection it opens
    goal: A task spawned in a scope may open a nish/sqlite connection, use it and close it inside the task, so the unix-excl checkpointer runs as a thread on a second connection; tests/link/std_sqlite_excl_thread flips from a refusal to a run, and every route that would let the connection escape the task is still refused.
    verification: node tests/run.js thread && node tests/run.js sqlite && node tests/run.js link && node tests/run.js wasi && node tests/run.js performance && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs && node scripts/gen-reference.mjs --check && node tests/nish-cmp.js
    labels: [ready]
    issue: 2646
    todos:
      - id: s9-rule
        content: Write the docs/LANGUAGE.md rule for a handle a task opens and closes itself, and how the thread legality walk tells it from memory the caller can see — see WP29 S9
        status: pending
      - id: s9-checker
        content: Teach the thread legality walk in src/ to accept a connection opened inside the task that never leaves it, with a positive case and negatives for one stored outside, returned or sent on a Channel — see WP29 S9
        status: pending
      - id: s9-checkpointer
        content: Flip tests/link/std_sqlite_excl_thread to a checkpointer thread on a second connection and update docs/sqlite-vfs.md, the guide and docs/security/sqlite.md — see WP29 S9
        status: pending
---

# WP29 — the thread surface, the deferred stages

## Context
Landed: P1 (`parallelMapInto`, `parallelReduce`, `parallelMap`, `parallelFrom`), P2 (`scope()`), P3 (`Mutex`, `Channel`, atomics), strings and scalar arrays copied across the join, and `nish --fix` for six refusals — see [the design note](../../docs/wp29-thread-surface.md) (5 of 8 done). Design note: [docs/wp29-thread-surface.md](../../docs/wp29-thread-surface.md); user guide `docs/guide/using-nish/threads.md`. The roadmap says unchecked items are deferred and the note says what would reopen each. No GitHub issue is assigned to this plan.

## WP29 S6 — parallelSort
Deferred, not declined (note, intro). The partitioner's open question (runtime or emitted IR) in section 11 bears on it. Likely files: `std/threads.ts`, `runtime/` partitioner, `docs/LANGUAGE.md`.

## WP29 S7 — parallelFilter
Deferred, not declined. The output length is data-dependent, so per-block results must be concatenated in order, the same on one thread and under Node (as `parallelReduce` does). Likely files: `std/threads.ts`.

## WP29 S8 — copy-at-join for class values
Section 7 widened the join to strings and scalar arrays; arrays of objects and class values stay refused (C1). The lead should read section 7 for what a copy of a class holding an array means before cutting this to size. Likely files: the thread walk in `src/`, `docs/LANGUAGE.md`.

## WP29 S9 — a nish:threads task may own a SQLite connection it opens

From #2262 (AC6 of the `sqlite-cursor-speed` run, #2248). On 2026-11-24 the owner chose option 2: make the unix-excl checkpointer work as a thread. It is compiler and `nish:threads` work, separate from the readRow change in [`sqlite-cursor-speed.plan.md`](sqlite-cursor-speed.plan.md). Unlike S6–S8, this stage is not deferred, so it carries its own `ready` label.

Today [`docs/sqlite-vfs.md`](../../docs/sqlite-vfs.md) ships the checkpointer as a second connection on the same thread. The compiler refuses a task that opens one. `tests/link/std_sqlite_excl_thread` pins that refusal: "`checkpointer` writes memory its caller can see through `openDatabase`, and `spawn` runs it beside the scope's other tasks".

- **The rule.** A connection the task opens is the task's own: it is created, used and closed (`using`) inside the task body and is never stored where the caller or another task can see it. Write this as a `docs/LANGUAGE.md` rule beside the thread surface's section 7. The legality walk accepts `openDatabase`'s writes to the handle the task owns, not to memory the caller can see.
- **Negatives.** These stay refused, each with a `tests/link` negative:
  - a connection stored in a field or a captured variable;
  - a connection returned from the task;
  - a connection sent on a `Channel`.
- **The checkpointer.** `std_sqlite_excl_thread` becomes a run: a thread on a second connection runs `wal_checkpoint` while the main thread writes. That flips a refused program to compiling, so add a `file: "exit"` `DECLARED` entry if a nish-cmp corpus program flips. Update [`docs/sqlite-vfs.md`](../../docs/sqlite-vfs.md), the guide's SQLite page and [`docs/security/sqlite.md`](../../docs/security/sqlite.md).
- **Thread safety.** The adapter builds SQLite with `SQLITE_THREADSAFE=2` under `--threads` ([`runtime/sqlite/nish-sqlite.c`](../../runtime/sqlite/nish-sqlite.c), `scripts/build.sh`), which is safe for a connection used by one thread at a time. That holds when the rule keeps the connection inside its task. Check this with the cursor mutex run, and add no new lock. The adapter's handle tables are per thread, and a thread's tables are not freed when it exits. So a task that opens and closes a connection on each run must not grow them: add a check that runs the task many times and checks the memory stays flat.
