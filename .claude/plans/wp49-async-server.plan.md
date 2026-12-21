---
name: WP49 — async/await on the server, and the TechEmpower top
overview: Stage 6's gate is still unmet under the unchanged run.sh, which the owner kept as the judge on 2026-12-20; /plaintext at 1,024 connections is the cell left (#3370). Stage 7, the awaitAll lane costs, landed in #3509. Submitting to TechEmpower is retired, since TechEmpower takes no entries.
spec: docs/wp49-async-server.md
priority: 10
labels: [ready]
issue: 1854
stages:
  - id: s6-gate
    title: WP49 S6 — the async entries within the explicit ones' noise band on plaintext, json and db
    goal: Re-run bench/techempower/run.sh unchanged and the async entry is inside the explicit one's band on every judged plaintext, json and db cell, with figures in docs/BENCHMARKS.md and WP49 stage 6 ticked.
    verification: node tests/run.js net_serve && node tests/run.js tfb && WASI_SYSROOT=/usr node tests/run.js wasi && node tests/run.js performance && node tests/nish-cmp.js && npm run check && npm run lint
    status: pending
    issue: 1637
    related: [1402, 1468, 1509, 1610]
    todos:
      - id: s6-owner-choice
        content: Put the three remaining cuts to the owner with figures (design B borrowed view, spike-a revived with an inlined region switch, Router.match's last ~455 Ir) and record the choice — see WP49 S6, Decision on the cuts
        status: completed
      - id: s6-spike
        content: Measure design B's Ir per request with bench/techempower/profile.sh plus a plain serve and Router app — done in #2104 (316 and 286 fewer Ir a request on plaintext and json), see WP49 S6, Decision on the cuts
        status: completed
      - id: s6-build
        content: Build design B, the borrowed read of the spawner's slot, as a construct under the ARCHITECTURE checklist and the rolling freeze, keeping every answered byte identical — done as lend from nish:async in #2104, see WP49 S6, Decision on the cuts
        status: completed
      - id: s6-plaintext-1024
        content: Bring /plaintext at 1,024 connections inside its band under the unchanged run.sh (#3370), judged with the db cells included — see WP49 S6, Decision on the gate
        status: pending
      - id: s6-queries-cell
        content: Explain or fix the /queries?queries=20 c=64 cell that fell from 31,287 to 28,382 req/s in bench/techempower — see WP49 S6
        status: pending
      - id: s6-regate
        content: Re-gate with the unchanged run.sh before and after in one container, db cells included, write the BENCHMARKS.md section naming commits main can reach, tick stage 6 in docs/wp49-async-server.md section 10 — see WP49 S6, Decision on the gate
        status: pending
  - id: awaitall-lanes
    title: WP49 S7 — awaitAll lanes, a lazy region for members that never wait and a free list for region tails
    goal: An awaitAll member that never waits pays no region, and a loop with no per-pass release no longer keeps the region's unused tail, with ASYNC-16 and ASYNC-17 updated in docs/security/async.md. Done in #3509 (ASYNC-16 fixed, ASYNC-17 found fixed at the merge base, the doubled-chunk tail split out as ASYNC-25 and decided kept).
    verification: node tests/run.js async && node tests/run.js performance && WASI_SYSROOT=/usr node tests/run.js wasi && node scripts/security-scope.mjs && npm run lint
    status: completed
    issue: 1327
    todos:
      - id: lazy-region
        content: Take a member's region only when it first pends and move what it allocated since its mark into the region then, in runtime/runtime-async.c — see WP49 S7 awaitAll lanes
        status: completed
      - id: tail-free-list
        content: Keep the caller's tail and the region's tail through a free list of tails, or copy the answer out, so adoption stops keeping the unused chunk tail — built and measured in #3509, took no tail, not kept (ASYNC-25), see WP49 S7 awaitAll lanes
        status: completed
      - id: measure-ratchet-rss
        content: Measure each fix with the instructions ratchet and an RSS test over 30k and 150k rounds, since Arena.used() cannot show ASYNC-17 — see WP49 S7 awaitAll lanes
        status: completed
      - id: update-record
        content: Move ASYNC-16 and ASYNC-17 from open to fixed in docs/security/async.md with before and after figures — see WP49 S7 awaitAll lanes
        status: completed
---

# WP49 — async/await on the server, and the TechEmpower top

## Context
Stages 1 to 5, design B of stage 6 (#2104) and stage 7 (#3509) have landed; see [the design note](../../docs/wp49-async-server.md). Left is the stage 6 gate; the gate is this repository's own and stands without a submission (D6). Spec: [the design note](../../docs/wp49-async-server.md), section 10 holds the stage table and section 9 the decisions.

## WP49 S6 — the async entries within the explicit ones' noise band on plaintext, json and db
Spec: [design note §6](../../docs/wp49-async-server.md#6-tfb-what-the-top-takes) (the gate) and [§10](../../docs/wp49-async-server.md#10-stages).
The state to start from is the newest `docs/BENCHMARKS.md` gate section ("the gate after serve's depth-first bursts and batched sends", #3518, measured against `3ed94224e`) and the acceptance rerun on `main` @ `529beaed6` quoted on #1637: `/plaintext` 1,024 at −9.7% against a 5.6% band in one run and inside a bimodal 28.1% band in the next, 4,096 and `/json` 16 inside, the db cells not judged (no Postgres). Design B (`lend`, #2104) is built. The history below is the reports before it.
- #1402: the first gate, plaintext −33% to −71%, json −2.5% to −17%, db −74% to −79%.
- #1468: after the profile-led fixes; names task memory, the layered hand-off and the router as the remaining Ir.
- #1509: after task recycling and the one-pass answer; the static-route table #1491 was escalated, and read-in-place is blocked by the checker's region rules.
- #1610: after the hand-off build (#1601, #1596); flags `/queries?queries=20` at c=64 as worse beyond both bands (−9.3%).
- #1637 (opened after the resume build, #1621): 4 of 11 judged cells inside, peak RSS at plaintext c=16384 32.4 to 26.9 MiB; the async entry still ran about 2,054 more instructions a request than the explicit one on plaintext and 2,425 on json (second task about 425, router about 455 and 348, `serveTask`'s request copy about 378).
Owner's rules from #1637, unchanged: only changes that help regular serve and Router users; nothing in `bench/techempower/` or `run.sh`; no kept epoll registrations; every answered byte identical; serve invariants and `net_serve_*` and `tfb_async_*` probes hold; public API source-compatible; no judged or recorded cell worse beyond its band. Workers must get `wrk` working before measuring; a new tests/link probe importing `std/net/*` needs its own nish-cmp DECLARED entry. #1637 carries a ready `/feature` prompt.
Likely files: `std/net/serve.ts`, `std/net/router.ts`, `std/net/handler.ts`, `runtime/runtime-async.c`, `src/features/async/emit.ts`, `docs/BENCHMARKS.md`.

### Decision on the cuts
Settled by the owner on [#1637](https://github.com/amritk/nish/issues/1637) (2026-11-20, via `/decide`): build **design B**, then regate. A task reads its spawner's slot in place through a borrowed non-growable view, removing `serveTask`'s request copy (about −378 Ir per request). It is a new construct, so it follows the full checklist in [`docs/ARCHITECTURE.md`](../../docs/ARCHITECTURE.md) → "How to add a construct" and the rolling freeze: `src/` cannot use it until the next release ships it.
The two cuts not chosen: spike-a (#1620) revived with the region switch inlined, about −132/−112 Ir on a non-suspending handler; and Router.match's remaining about 455 Ir. The unsound upper bound of dropping spawn, region and copy together was about 760 Ir. Design B landed as `lend` from `nish:async` (#2104): 316 and 286 fewer Ir a request on `plaintext` and `json`.

### Decision on the gate
Settled by the owner on [#1637](https://github.com/amritk/nish/issues/1637) (2026-12-20, via `/decide`): **keep the gate as written.** Stage 6 is judged by the unchanged `bench/techempower/run.sh`, db cells included, not by `bench/serve-plain/tfb-ab.sh`'s interleaved rounds, which put every judged cell inside in #3518. The stage stays open; the next run works on `/plaintext` 1,024 (#3370). Todos `s6-plaintext-1024` and `s6-regate` follow this answer.

## WP49 S7 — awaitAll lanes, a lazy region for members that never wait and a free list for region tails
Done: issue #1327 closed by #3509. #1320 gave each `awaitAll` member a region of its own (HF-13); the two costs it left were recorded open in `docs/security/async.md`, and their rows now read:
- ASYNC-16 **Fixed**: a member starts in the awaiting function's arena and takes its region only when its first resume waits (`nish_region_lane`, `runtime/runtime-region.c`); pinned by `bench/await-all-nowait.ts`'s row in `bench/instructions.json`.
- ASYNC-17 **Fixed**, found fixed at the merge base: a region's first chunk is exactly its first allocation; pinned by `tests/run.js`'s peak bound on `tests/link/async_await_all_retain`. The 76 MB and 386 MB figures below did not reproduce there.
- ASYNC-25 **Decided: kept**: the tail of a chunk a member doubled into; the free list of tails was built, took no tail, and was not kept.

The stage as it was written:
- ASYNC-16: a member that never waits pays make, enter, leave, adopt, retire and a lock in threaded builds, about 25 to 29 ns a call against about 4.6 ns before. Fix: take the region only when the member first pends and move what it allocated since its mark into it.
- ASYNC-17: a loop with no per-pass release keeps about 1.3 KB per joined call against about 0.43 KB of answer; 30k rounds peak at 76 MB, 150k at 386 MB, because adoption keeps the region's first chunk with its unused tail.
Measure each fix with the instructions ratchet and an RSS test. Files it touched: `src/features/async/emit.ts`, `runtime/runtime-region.c`, `docs/security/async.md`, `tests/runtime-budgets.js`.

## Out of scope
- **S8, submitting to TechEmpower (D6).** TechEmpower archived TechEmpower/FrameworkBenchmarks on 2026-03-24 and takes no entries; #1905 is closed as not planned, as WP39 E9 (#1859) is. Stage 6's gate is this repository's own and stands; a public number goes through [WP71](https://github.com/amritk/nish/pull/1809)'s HttpArena entry.
- Promises as values and `for await`; `async` on the wasm profile is WP54's.
