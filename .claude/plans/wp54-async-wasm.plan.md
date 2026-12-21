---
name: WP54 — async on wasm, with the page as the executor
overview: Parked and unbuilt, with all four stages open. The owner decided Q1 on 2026-11-21 (#1956) — build it only when a program that must run on a Cloudflare Worker asks for it, and keep NL2652 until then; Q2, Q4 and Q5 are answered when the package is picked up.
spec: docs/wp54-async-wasm.md
priority: 60
labels: [deferred]
issue: 1956
stages:
  - id: s1-spike
    title: WP54 S1 — where JSPI runs, and one async export over one async host import lowered by hand on wasm32
    goal: A survey of where JSPI runs and a hand-lowered async export over an async host import run in Node and Chromium, with the executor's queue split from its epoll half.
    verification: node tests/run.js wasm && npm run lint
    status: pending
    labels: [deferred]
    issue: 1966
    todos:
      - id: s1-jspi-survey
        content: Survey where JSPI runs in Node, Chromium and the Worker runtime and record it as Q3's evidence in docs/wp54-async-wasm.md — see WP54 S1 spike
        status: pending
      - id: s1-hand-lowering
        content: Lower one async export over one async host import by hand on wasm32 with runtime/runtime-async.c's queue split from its epoll half, and run it in Node and Chromium — see WP54 S1 spike
        status: pending
  - id: s2-executor-wasm
    title: WP54 S2 — the executor's queue on wasm, nish_async_complete and async exports and host imports in the loader
    goal: async exports and async host imports work through the loader and the .d.ts, NL2652 is narrowed to what stays refused, and sleep works through the loader.
    verification: node tests/run.js wasm && node tests/run.js async && node scripts/gen-reference.mjs --check && npm run lint
    status: pending
    labels: [deferred]
    issue: 1968
    todos:
      - id: s2-queue-complete
        content: Build runtime-async.c's queue and tokens without the poll half and add nish_async_complete for wasm — see WP54 S2 executor on wasm
        status: pending
      - id: s2-loader-dts
        content: Support async exports and async host imports in the loader and the generated .d.ts — see WP54 S2 executor on wasm
        status: pending
      - id: s2-narrow-nl2652
        content: Narrow NL2652 in src/ to what stays refused, with its tests/link negative, and add sleep through a loader import — see WP54 S2 executor on wasm
        status: pending
  - id: s3-task-memory
    title: WP54 S3 — a task's memory on wasm, from a fixed pool or a malloc under wasm-host
    goal: A task on wasm gets its region by Q2's answer, with its docs/security record.
    verification: node tests/run.js wasm && node scripts/security-scope.mjs && npm run lint
    status: pending
    labels: [deferred]
    issue: 1970
    todos:
      - id: s3-memory
        content: Give each task a region from a fixed pool or a malloc under wasm-host as the owner decides, in runtime/runtime-async.c — see WP54 S3 task memory Decision needed
        status: pending
      - id: s3-record
        content: Write the docs/security record and index row for the wasm task memory — see WP54 S3 task memory
        status: pending
  - id: s4-worker-example
    title: WP54 S4 — a Worker-shaped example under Node and the Worker runtime, its cost per request measured
    goal: An example module answering requests over an awaited host fetch and database handle runs under Node and the Worker runtime in CI, with its cost per request measured against the same handler in TypeScript.
    verification: node tests/run.js examples && npm run lint
    status: pending
    labels: [deferred]
    issue: 1973
    todos:
      - id: s4-example
        content: Add an example under examples/ answering requests over an awaited host fetch and database handle, run under Node and the Worker runtime in CI — see WP54 S4 Worker example
        status: pending
      - id: s4-measure
        content: Measure its cost per request against the same handler written in TypeScript and record it in docs/BENCHMARKS.md — see WP54 S4 Worker example
        status: pending
---

# WP54 — async on wasm, with the page as the executor

## Context
Nothing has landed: all 4 stages are open; see [the design note](../../docs/wp54-async-wasm.md). The owner answered Q1 on 2026-11-21 (recorded on #1956, #1966 and #1973): park until a program that must run on a Worker asks, and keep NL2652. So the package and every stage are labelled deferred, matching their issues. Q2 (#1970), Q4 and Q5 (#1968) stay open until it is picked up; Q3 (JSPI) is answered by S1's survey against the note's recommendation of no. Stages follow [§8](../../docs/wp54-async-wasm.md#8-stages-if-it-is-built).

Today (seed 0.73.0) an `async` function compiled with `--target wasm32-unknown-unknown` or `--profile wasi` is NL2652, exit 1; the same file compiles natively.

## WP54 S1 — where JSPI runs, and one async export over one async host import lowered by hand on wasm32
Size S. A survey (Q3's evidence) and a spike: lower one `async` export over one `async` import by hand, with the executor's queue split from its `epoll` half, and run it in Node and Chromium.

### Decided — Q1, build this at all
The owner decided on 2026-11-21, via /decide on #1956: **park until a Worker asks.** Do not build async on wasm until a program that must run on a Cloudflare Worker asks for it; a page does not need it (§1) and a native service has WP49. NL2652 stays. Picking this stage up starts by naming that program.

## WP54 S2 — the executor's queue on wasm, nish_async_complete and async exports and host imports in the loader
Size M. `runtime-async.c`'s queue and tokens without the poll half; `nish_async_complete`; async exports and imports in the loader and `.d.ts`; NL2652 narrowed; `sleep` through the loader (Q4 recommends `sleep` through a loader import, `readable` and `writable` stay refused).

### Decision needed — which waits exist on wasm (Q4)
`nish:async` waits by `sleep`, `readable`, `writable` and their `...Within` forms; a wasm module owns no descriptors. Options:
1. **`sleep` only, through one loader import; `readable`, `writable` and their `...Within` forms stay refused with NL2652 on wasm (Recommended).** One wait has one meaning on every target, and nothing on wasm pretends to poll a descriptor it does not own.
2. `sleep`, `readable` and `writable` all through loader imports, the host deciding what a descriptor is. The same call then means a socket on native and whatever the host says on wasm, a second meaning under one spelling.

If this is skipped, the stage takes option 1.

### Decision needed — whether the loader generates a Worker's `fetch` entry (Q5)
Options:
1. **No generated entry; the Worker's module is ordinary TypeScript that calls an awaited export (Recommended).** The loader stays one loader for a page and a Worker, and the entry is code its author reads.
2. The loader generates `export default { fetch }` for a Worker. That is a second loader output, kept in step with the Worker runtime's API by this repository.

If this is skipped, the stage takes option 1.

## WP54 S3 — a task's memory on wasm, from a fixed pool or a malloc under wasm-host
Size M, with its security record. Spec: [§4](../../docs/wp54-async-wasm.md#4-memory-the-region-each-task-is-given).

### Decision needed — a task's memory on wasm (Q2)
The design note's §4 and §7 recommend both, chosen by a flag; this plan recommends the stricter single answer. Options:
1. **Regions from a fixed pool carved out of fixed memory at instantiation, sized by a cap on tasks in flight that the build names (Recommended).** One runtime on wasm; memory never grows, so WP50's views never go stale, and a Worker, which holds no views, loses nothing by it. `spawn` answers `void` (`runtime/nish.d.ts`, `spawn(task: Promise<void>): void`), so §4's "refused at its `spawn` with an answer the caller reads" cannot be built without a second, fallible `spawn` on wasm only; the stage instead says what a spawn past the cap does with the one `spawn`, and a `tests/link` case reaches it.
2. A `malloc` under `--profile wasm-host` only. Regions work as on native, but `malloc` joins the freestanding runtime's code, memory grows, and every growth stales the page's views, which it must rebuild.
3. Both, by a flag (the note's recommendation). Two runtimes to build, size, test and record, and one program whose memory behaves two ways by a build flag.

If this is skipped, the stage takes option 1.

Whichever is taken, the wasm runtime's code grows: the stage moves its ceiling in `tests/runtime-budgets.js` and its row in `docs/wp7-runtime.md` with the measurement, in the same PR.

## WP54 S4 — a Worker-shaped example under Node and the Worker runtime, its cost per request measured
Size M. Spec: [§5](../../docs/wp54-async-wasm.md#5-a-worker). A module answering requests over an awaited host `fetch` and an awaited database handle, run under Node and the Worker runtime in CI, with its cost per request measured against the same handler in TypeScript. It exists only once a program that must run on a Worker asks (Q1, decided 2026-11-21).
