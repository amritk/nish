---
name: ring-batch-us — minEvents as min_complete, and a batch window in microseconds
overview: A batched ring wait asks the kernel for the events it still needs in one io_uring_enter (min_complete, capped by the CQ) and takes its bound in microseconds (pollWaitBatchUs in nish:net; HttpServerLimits minEvents and maxWaitUs, off by default). An idle loop is not woken every bound, a signalFd watch is still heard, a set of several rings keeps UR_DIRECT_BUSY_MS, and nothing relies on min_wait_usec (kernel 6.8 lacks it). Measured on bench/http-server-ring at 10k and 100k req/s and at saturation.
priority: 100
stages:
  - id: batch-us
    title: One ring enter per batch step, minEvents as min_complete, pollWaitBatchUs
    goal: nish_uring_wait_direct passes minEvents as min_complete (capped by cq_entries) with a microsecond bound; pollWaitBatchUs and HttpServerLimits minEvents/maxWaitUs ship documented with defaults that leave existing programs unchanged; http-server-ring is measured against pollWait and the old pollWaitBatch.
    verification: npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs && node scripts/gen-reference.mjs --check && node tests/run.js net_ring && node tests/run.js http && node tests/run.js budget && node tests/run.js wasi && node tests/run.js performance && node tests/run.js c-symbols && node tests/nish-cmp.js
    todos:
      - id: runtime
        content: One ring enter per batch step in runtime-uring.c/runtime-net.c, min_complete from minEvents, microsecond bound, the three kept semantics
        status: completed
      - id: builtin
        content: pollWaitBatchUs in src/ and runtime/nish.d.ts, its test case, cookbook entry, LANGUAGE.md rule and guide text
        status: completed
      - id: http-server
        content: HttpServerLimits minEvents (default 1) and maxWaitUs (default 0) in std/net/http-server.ts
        status: completed
      - id: bench
        content: bench/http-server-ring batch designs and req_win; the measurement in docs/BENCHMARKS.md
        status: completed
      - id: pins
        content: NET_TEXT_BUDGET and wp7 row, NURING-61, reference, IR cookbook, goldens, nish-cmp DECLARED
        status: completed
---

## batch-us

Owns: `runtime/runtime-uring.c`, `runtime/runtime-net.c`, `runtime/*.h`, `runtime/nish.d.ts`, `src/**`, `std/net/http-server.ts`, `bench/http-server-ring/**`, `tests/cases/net_poll_batch_us.*`, `tests/link/net_ring_batch/**`, `tests/run.js`, `tests/runtime-budgets.js`, `tests/nish-cmp.js`, `tests/self/goldens/**`, `tests/differential/**`, `docs/**`, `scalar.config.json`

Already built on `claude/stoic-knuth-idpc21` (11 commits from 5187046d). The run reviews, merges and accepts it; it spawns no worker unless review finds something to fix.
