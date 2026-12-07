---
name: WP63 — io_uring direct descriptors for nish:net, follow-ups
overview: WP63 is landed with no open roadmap boxes. Open issues leave the 90,000-connection p99 control unrun and a few stale doc lines, plus a set of ring-in-place follow-ups from WP47.
spec: docs/wp63-iouring-net.md
priority: 80
issue: 1891
stages:
  - id: ring-p99-control
    title: WP63 S4 — the ring p99 control at 90,000 connections and the stale doc lines
    goal: bench/handler-ring/run.sh has run ring, epoll and epoll1 at 90,000 connections on a host with a hard nofile limit of at least 100,000, the cause of the tail is confirmed or replaced in BENCHMARKS.md, and the stale lines are fixed.
    verification: bash bench/handler-ring/run.sh --conns 90000 --think 4 --warmup 4 --designs "ring epoll epoll1" && node scripts/gen-reference.mjs --check && node docs/check-links.mjs
    status: completed
    issue: 1728
    todos:
      - id: p99-90000
        content: Re-run bench/handler-ring/run.sh at 90,000 connections with the one-epoll-process control on a host whose hard RLIMIT_NOFILE is at least 100,000, or against the owner's SQLite entry — see WP63 S4 p99 control
        status: completed
      - id: p99-cause
        content: Confirm the queue-on-one-core cause or replace it in docs/BENCHMARKS.md and docs/wp63-iouring-net.md S4, and settle the pinned-to-one-core conflict — see WP63 S4 p99 control
        status: completed
      - id: stale-lines
        content: Fix the loadgen window sentence in docs/BENCHMARKS.md against bench/fd-limit/loadgen.c, and check the security README io_uring row against net-uring.md counts — see WP63 S4 p99 control
        status: completed
  - id: ring-inplace-followups
    title: WP63 S6 — ring-in-place follow-ups, peekWait, shared-region lend cost and unpinned copyBytes lowering
    goal: The remaining non-blocking findings of the ring-in-place run are fixed or recorded as declined, and the 10 KB in-place slowdown has its cause measured.
    verification: node tests/run.js ring && node tests/run.js shm && node tests/run.js performance && npm run lint
    status: completed
    issue: 1238
    todos:
      - id: ring-peekwait
        content: Add peekWait to std/sync/ring.ts so a peek consumer on a doorbell ring need not poll, with the guide updated — see WP63 S6 ring-in-place follow-ups
        status: completed
      - id: ring-single-process-pin
        content: Add a single-process test that reserves against a partly full ring and places a marker against a nonzero head offset — see WP63 S6 ring-in-place follow-ups
        status: completed
      - id: shm-lend-walk
        content: Stop giveBack and reuse lends walking the whole window list in std/sync/shm.ts and runtime/runtime-shm.c, or record SHM-6 as accepted — see WP63 S6 ring-in-place follow-ups
        status: completed
      - id: copybytes-memmove-pin
        content: Pin that copyBytes lowers to one memmove through src/kernels.ts with a golden or IR check — see WP63 S6 ring-in-place follow-ups
        status: completed
      - id: readonly-body-partial-send
        content: Exercise a readonly body through sendBody's partial-send remainder copy in tests/link for std/net/http1-server.ts — see WP63 S6 ring-in-place follow-ups
        status: completed
      - id: inplace-10kb-cause
        content: Measure why the in-place path is 18.3 percent slower end to end at 10 KB with a ring sized to fit in cache, and record it in docs/wp47 section 7 — see WP63 S6 ring-in-place follow-ups
        status: completed
  - id: s7-batch-wait-gaps
    title: WP63 S7 — ring-batch-wait, the untested batch bounds and the 64-event cap
    goal: A mixed ring, UDP and signalFd loop proves a datagram and a SIGTERM each end a pollWaitBatch within maxWaitMs, pollWaitBatch runs on a ring listener with EXT_ARG missing and with rings refused, the review leftovers of the ring-batch-wait run are fixed, and the Darwin gap and the 64-event NISH_POLL_CHUNK cap are recorded as accepted.
    issue: 2263
    verification: node tests/run.js ring && node tests/run.js net_handler && node tests/run.js c-symbols && node tests/run.js budget && node tests/run.js link && npm run lint && node docs/check-links.mjs
    todos:
      - id: s7-mixed-loop
        content: Add a tests/link/net_ring_batch case with a ring listener, a UDP socket and signalFd in one loop, checking each wakes the wait within maxWaitMs — see WP63 S7
        status: pending
      - id: s7-fallbacks
        content: Run pollWaitBatch on a ring listener with EXT_ARG missing and with io_uring_setup refused through the existing test hooks, and name the pollWait half in its check — see WP63 S7
        status: pending
      - id: s7-leftovers
        content: Fix base-source.sh's grep -c under pipefail, record HANDLER-18's mutation runs, set net_handler_batch's turn ceilings against its wait, and refresh docs/wp7-runtime.md's budget rows — see WP63 S7
        status: pending
      - id: s7-chunk
        content: Keep NISH_POLL_CHUNK at 64 and record the cap and the Darwin gap as accepted in docs/security/net-uring.md and the pollWaitBatch guide and reference text — see WP63 S7, Decided
        status: pending
  - id: s8-send-coalesce-gaps
    title: WP63 S8 — ring send coalescing, the bench commit and SENDs under load
    goal: docs/BENCHMARKS.md's coalesced-sends section names a commit main can reach, a handler-ring run under load reports SENDs per response from the ring statistics, and every item of issue 2260 is either fixed on main (cited) or fixed here.
    issue: 2260
    after: [s7-batch-wait-gaps]
    verification: node tests/run.js ring && node tests/run.js handler-ring && BENCH_URING_STATS=1 bash bench/handler-ring/run.sh --nodb --conns 18000 --designs "ring ring-copy" && node docs/check-links.mjs && npm run lint
    todos:
      - id: s8-commit
        content: Replace c664c0ed in docs/BENCHMARKS.md with 13e36187, the squash commit main holds — see WP63 S8
        status: pending
      - id: s8-record
        content: Check NURING-12's 256 KiB wording against NURING-44's buffer-memory figure in docs/security/net-uring.md — see WP63 S8
        status: completed
      - id: s8-stats
        content: Have bench/handler-ring print SENDs per response from the uring-stats line under load, run it at 18,000 connections and record the figure with its bench commit — see WP63 S8
        status: pending
      - id: s8-decide
        content: Large-send and shutdown mallocs fixed by #2271 (NURING-51), the PSS rise attributed by #2271 (net-uring.md, "What the send pool costs a ring process") — cite both in the PR body — see WP63 S8, Decided
        status: completed
---

# WP63 — io_uring direct descriptors for nish:net, follow-ups

## Context
All six stages (measurement, S1 to S5) have landed and no roadmap boxes are open; see [the design note](../../docs/wp63-iouring-net.md). The design note's [§10](../../docs/wp63-iouring-net.md#10-stages) also asks for `bench/handler-ring/wins.sh` to be rerun on the entry before it adopts `mmap_size` or the shared cache; that is not a box and is not planned here.

## WP63 S4 — the ring p99 control at 90,000 connections and the stale doc lines
Issue #1728 (follow-up of the wp63-ring-gaps run, #1712, #1715 and #1717). Acceptance criterion 6 was partial: the one-epoll-process control ran at 18,000 connections because the container's hard `RLIMIT_NOFILE` is 20,000 (one epoll process holds at most 19,936). At matched load the owner's gap (65 ms ring against 20 ms for five epoll processes) did not reproduce, and the recorded cause, a queue on one core, conflicts with the owner's statement that the server was pinned to one core. Run `bash bench/handler-ring/run.sh --conns 90000 --think 4 --warmup 4 --designs "ring epoll epoll1"` on a host with a hard nofile of at least 100,000, ideally against the owner's SQLite entry.
Stale lines, status on this checkout: the `netShutdown`/`netMss` `-9` line in `docs/LANGUAGE.md` looks already fixed (it now says a slot shuts down through the ring and `netMss` answers `-1`, `docs/LANGUAGE.md:12089-12094`); the loadgen-window sentence in `docs/BENCHMARKS.md` ("closed its window only after `take()`'s sample reads") is still present; the pumped-completion line already says "an inference, not a measurement"; the `docs/security/README.md` io_uring row was not confirmed against net-uring.md's "twenty fixed, two open" and needs a count check. Those may already be done in part.
Likely files: `bench/handler-ring/`, `bench/fd-limit/loadgen.c`, `docs/BENCHMARKS.md`, `docs/security/README.md`.

## WP63 S6 — ring-in-place follow-ups, peekWait, shared-region lend cost and unpinned copyBytes lowering
Issue #1238 belongs to the WP47 ring-in-place run (`std/sync/ring.ts`, `std/sync/shm.ts`, wp47 section 7), not WP63; it was assigned here and is included as a separate stage. Its bench items (deadlines, `mode` and `n` validation, the claim about being paced) look addressed by #1831 (in 0.44.0, "ring-in-place bench validation, its deadline claims, and single-process ring pins"), so check each box before taking it. Open: no `peekWait` (a peek consumer on a doorbell ring polls); `giveBack` and `reuse` lends walk the whole window list (SHM-6); no test pins `copyBytes` lowering to one `memmove` (`src/kernels.ts:273`); a `readonly` body is not exercised through `sendBody`'s partial-send remainder copy. The measured 10 KB in-place slowdown (18.3%, band 8.0%) was being measured in #1230, check its result first.
Likely files: `std/sync/ring.ts`, `std/sync/shm.ts`, `runtime/runtime-shm.c`, `src/kernels.ts`, `bench/ring-inplace/`.

## WP63 S7 — ring-batch-wait, the untested batch bounds and the 64-event cap

Issue #2263, from the `ring-batch-wait` run (#2249: #2256 `pollWaitBatch` and the direct ring wait; #2261 the HttpHandler batch limits). Acceptance at `4d557ecc` came back SHIP, but three criteria were only partly shown.

- **The mixed loop (criterion 3).** In `nr_batch` ([`runtime/runtime-net.c`](../../runtime/runtime-net.c)), the early break runs only `if (direct && watch >= 0 && ...)`. On a loop that also holds an ordinary descriptor, the signal and the descriptor can each arrive up to `maxWaitMs` late. NURING-46 (Decided) states this bound, but no test provokes it. Add a `tests/link/net_ring_batch` case that puts a ring listener, a UDP socket and `signalFd()` in one loop, and checks that a datagram and a SIGTERM each end the wait within `maxWaitMs` and not beyond it. Measure by the exit status of a helper it builds, per `.claude/testing.md`.
- **The fallbacks (criterion 5).**
  - Run `pollWaitBatch` itself on a ring listener twice through the existing test hooks: once with EXT_ARG missing, once with `io_uring_setup` refused.
  - Name the `pollWait` half of `net_ring_batch`'s `noepoll.c` run in its check (criterion 4).
  - Darwin's `#else` branches of `nish_poll_wait_batch` stay unverified while `runtime-net (macos-latest)` is `if: false` in `.github/workflows/ci.yml`; record that, do not claim it.
- **Leftovers.**
  - [`bench/handler-ring/base-source.sh`](../../bench/handler-ring/base-source.sh) runs under `set -euo pipefail`. There `begins=$(grep -c ...)` exits on zero matches, so its "has 0 begin markers" message is unreachable. Use `|| true`.
  - Record HANDLER-18's mutation runs (each guard removed, and what failed) in `docs/security/`. `defer` fails through the same `timeout !== 0` guard as `zero`, so say so.
  - `tests/link/net_handler_batch/batch.ts`'s turn ceilings are 200 ms against a 400 ms wait. Justify them or tighten them.
  - Refresh `docs/wp7-runtime.md`'s budget rows for `NET_TEXT_BUDGET`, `RUNTIME_URING_TEXT_BUDGET` and `RUNTIME_HOST_TEXT_BUDGET`, which #2256 raised.
  - Have `run.sh` print the "widest identical-build spread" column, which `docs/BENCHMARKS.md` currently derives by hand.
- **Kernel profile.** The `io_cqring_wait`, `io_eventfd_signal` and `epoll_wait` shares at 90,000 connections need `perf`, which the bench container lacks. This stage records them as not measured unless a host with `perf` runs them.

### Decided (owner, 2026-12-02, on #2263)

Add the tests, keep the 64 cap. `NISH_POLL_CHUNK` (64, `runtime/runtime-net.c:2156`) stays; record that it caps one pass of `nish_poll_wait_batch`, so a `minEvents` above 64 runs the same path as 64, as accepted, and record the Darwin `#else` branches as never run. Fix the smaller nits above.

Owns: `tests/link/net_ring_batch/**`, `tests/link/net_handler_batch/**`, `tests/run.js`, `tests/runtime/**`, `bench/handler-ring/**`, `runtime/runtime-net.c` (comments and test hooks only), `docs/security/net-uring.md`, `docs/security/handler.md`, `docs/security/README.md`, `docs/wp7-runtime.md`, `docs/BENCHMARKS.md`, `docs/wp63-iouring-net.md`, `docs/guide/using-nish/networking.md`, `runtime/nish.d.ts` (doc comment only), `docs/reference/**` (generated)

Model: default

## WP63 S8 — ring send coalescing, the large-send mallocs, the bench commit and the PSS rise

Issue #2260 (and tracker #2270), from the `uring-send-coalesce` run (#2247: #2252 runtime, #2251 bench and docs). Two of five criteria were partly met, and two results were left unexplained.

- **The bench commit.** [`docs/BENCHMARKS.md`](../../docs/BENCHMARKS.md) (~4207) names `c664c0ed`, #2251's branch commit, which the squash dropped. Name `13e36187`, the squash commit `main` holds. The bench code is the same.
- **NURING-12.** Its "up to 256 KiB of its queued sends" holds for bytes. Buffer memory can reach NURING-44's figure. Check the row in [`docs/security/net-uring.md`](../../docs/security/net-uring.md) states both. NURING-44's location already cites `nish_uring_send`.
- **SENDs under load.** The 2.00 → 1.00 SENDs per response come only from `uring-test`'s `coalesce` and `netwrite` modes. Have `bench/handler-ring` read `nish_uring_stats` and print SENDs per response under real load.

### Already on main

#2271 (merged 2026-11-24, "Part of #2270") landed after this issue was filed:

- **Large-send and shutdown mallocs: fixed.** A write fills the slot's last pool buffer and chains more; a shutdown's record is a pool buffer (NURING-51, with `uring-test bigsend` failing on any allocation after warm-up).
- **The PSS rise: attributed.** `docs/security/net-uring.md`, "What the send pool costs a ring process (issue #2260)", splits it at 18,000 and 96,000 connections into heap, other anonymous (the `mlist`), files and stacks, reconciled with `pool_cached`.
- **NURING-12 and NURING-44's location: fixed.** NURING-12 states the 23 buffers, 368 KiB; NURING-44 cites `nish_uring_send`.

### Decided (owner, 2026-12-02, on #2260)

Fix the gaps. What is left on `main` is the bench commit (`docs/BENCHMARKS.md` ~4388 still names `c664c0ed`; `13e36187` is reachable from `main`) and a SENDs-per-response figure under real load: the stats line has a `sends` counter, but no record divides it by the responses of a bench run. The PR body cites #2271 for the rest, with each item's record, and carries `Fixes #2260`. A 96,000-connection run needs a hard nofile limit above this container's 20,000: run 18,000, and name 96,000 as not run.

Owns: `bench/handler-ring/**`, `docs/BENCHMARKS.md`, `docs/security/net-uring.md`, `tests/run.js` (handler-ring checks only)

Model: default

### The decision as asked (superseded)

- **Large-send mallocs.** A write above `UR_CHUNK_DATA` (16 KiB less the header), and a pool record a body overflows, take one exact `malloc` in `ur_record`. Each `nish_uring_shutdown` `calloc`s a record. Options: (a) record them as accepted under NURING-44, with a measured response over 16 KiB (recommended); (b) pool large records too.
- **The PSS rise.** PSS rose 1.6–1.9 MiB at 96k and 0.4 MiB at 18k, with every round after the change above every round before it. The pool's cap is 0.5 MiB a ring. Options: (a) measure where it goes (pool records vs ring memory) and record it (recommended); (b) lower the pool cap; (c) accept it as is.

## Acceptance criteria (this run: s7, s8)

1. A `tests/link/net_ring_batch` case holds a ring listener, a UDP socket and `signalFd()` in one loop and fails when a datagram or a SIGTERM does not end a `pollWaitBatch` within `maxWaitMs` (NURING-46 cites it).
2. `pollWaitBatch` runs on a ring listener with EXT_ARG missing and with `io_uring_setup` refused, each a named check that fails when its fallback is removed, and the `pollWait` half of the `noepoll.c` run has a check of its own name.
3. `docs/security/net-uring.md` records the 64-event `NISH_POLL_CHUNK` cap and the never-run Darwin branches as accepted, and the `pollWaitBatch` doc text a user reads says `minEvents` above 64 is capped.
4. `base-source.sh`'s zero-marker message is reachable under `pipefail`; HANDLER-18 records its mutation runs; `net_handler_batch`'s turn ceilings are justified or tightened; `docs/wp7-runtime.md`'s three budget rows match `tests/runtime-budgets.js`; `run.sh` prints the widest identical-build spread.
5. `docs/BENCHMARKS.md` names no commit `main` cannot reach in the coalesced-sends section, and a handler-ring run under load records SENDs per response from the ring statistics, with its bench commit.
6. #2263 and #2260 are closed by merged PRs, and #2260's closing PR cites #2271 for the mallocs, the PSS rise and NURING-12.
