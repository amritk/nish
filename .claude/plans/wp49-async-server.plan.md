---
name: WP49 — async/await on the server, and the TechEmpower top
overview: Stage 6's gate is still unmet after #3317 (the in-place start and the router's block scan): the async entry is −11.6% at /plaintext 1,024 and −20.3% at 4,096 against the explicit one. The owner's next step is a profiling spike at those connection counts, then a regate (#3370). The awaitAll lane costs recorded open in the security record are left too; submitting to TechEmpower is retired, since TechEmpower takes no entries.
spec: docs/wp49-async-server.md
priority: 10
labels: [ready]
issue: 1854
stages:
  - id: s6-gate
    title: WP49 S6 — the async entries within the explicit ones' noise band on plaintext, json and db
    goal: Re-run bench/techempower/run.sh unchanged and the async entry is inside the explicit one's band on every judged plaintext, json and db cell, with figures in docs/BENCHMARKS.md and WP49 stage 6 ticked.
    verification: node tests/run.js net_serve && node tests/run.js net_router && node tests/run.js tfb && node tests/run.js async && node tests/run.js runtime-budget && node tests/run.js c-symbols && WASI_SYSROOT=/usr node tests/run.js wasi && node tests/run.js performance && node tests/nish-cmp.js && node examples/break-web/build.mjs --check && node examples/gfx/demos/build.mjs --check && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs
    status: pending
    issue: 1637
    related: [1402, 1468, 1509, 1610, 1620, 2104, 2118]
    todos:
      - id: s6-owner-choice
        content: Put the three remaining cuts to the owner with figures (design B borrowed view, spike-a revived with an inlined region switch, Router.match's last ~455 Ir) and record the choice — see WP49 S6, Decision on the cuts
        status: completed
      - id: s6-spike
        content: Measure design B's Ir per request with bench/techempower/profile.sh plus a plain serve and Router app — see WP49 S6, Decision on the cuts
        status: completed
      - id: s6-build
        content: Build design B, the borrowed read of the spawner's slot, as a construct under the ARCHITECTURE checklist and the rolling freeze, keeping every answered byte identical — see WP49 S6, Decision on the cuts
        status: completed
      - id: s6-queries-cell
        content: Explain or fix the /queries?queries=20 c=64 cell that fell from 31,287 to 28,382 req/s in bench/techempower — see WP49 S6
        status: completed
      - id: s6-spike-a
        content: Revive spike-a (#1620, branch feature/wp49-s6-resume/spike-a, on origin only, `git fetch origin feature/wp49-s6-resume/spike-a`) on main — a serve-spawned task starts inline, detaches at its first suspend, with the region switch inlined — measure it with profile.sh and a plain serve and Router app on a handler that never suspends and one that suspends once, and raise RUNTIME_ASYNC_TEXT_BUDGET with its measured docs/wp7-runtime.md row — see WP49 S6, The further stage
        status: completed
      - id: s6-router-match
        content: Cut Router.match's per-request instructions (about 455 on plaintext, 348 on json) in std/net/router.ts, every answered byte identical and the public API source-compatible — see WP49 S6, The further stage
        status: completed
      - id: s6-deadline-pin
        content: Pin the default 30 s ServeLimits.deadline cancelling one request's work with a check that fails when the default is removed or changed (a new `tests/link/net_serve_deadline_default` case), and cite it from its docs/security/serve.md row — see WP49 S6, Carried from the last acceptance
        status: completed
      - id: s6-plain-serve
        content: Measure a plain serve and Router app (new, in `bench/serve-plain/`, described in `bench/README.md`) for peak RSS and req/s as well as Ir, before and after, and record it beside the gate — see WP49 S6, Carried from the last acceptance
        status: completed
      - id: s6-profile-hc
        content: Profile the async and explicit /plaintext entries at 1,024 and 4,096 connections under wrk (perf or callgrind on the loaded server, plus per-connection memory, since peak RSS is 40.1 MiB against 3.4), and name where the gap that per-request Ir does not explain comes from, with figures — see WP49 S6, The profiling spike
        status: pending
      - id: s6-hc-cut
        content: Build the cut the profile names inside the owner's rules, measured interleaved with its A-vs-A band, or record with figures why no cut inside the rules closes it — see WP49 S6, The profiling spike
        status: pending
      - id: s6-deadline-window
        content: Narrow tests/link/net_serve_deadline_default's upper bound so a ServeLimits.deadline default of 35 s fails it, show that mutant failing, and update the SERVE-8 row in docs/security/serve.md (#3373) — see WP49 S6, Folded follow-ups
        status: pending
      - id: s6-regate
        content: Re-gate with the unchanged run.sh before and after in one container, judging every judged plaintext, json and db cell, re-running /plaintext 256, /db 64, /fortunes 64 and peak RSS (#3371) and recording bench/techempower/profile.sh's async and explicit instructions per request (#3372), write the BENCHMARKS.md section naming commits main can reach, update docs/wp49-async-server.md section 10 — see WP49 S6
        status: pending
  - id: awaitall-lanes
    title: WP49 S7 — awaitAll lanes, a lazy region for members that never wait and a free list for region tails
    goal: A awaitAll member that never waits pays no region, and a loop with no per-pass release no longer keeps the region's unused tail, with ASYNC-16 and ASYNC-17 updated in docs/security/async.md.
    verification: node tests/run.js async && node tests/run.js runtime-budget && node tests/run.js c-symbols && node tests/run.js performance && WASI_SYSROOT=/usr node tests/run.js wasi && node tests/nish-cmp.js && node examples/break-web/build.mjs --check && node examples/gfx/demos/build.mjs --check && node scripts/security-scope.mjs && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs
    status: pending
    issue: 1327
    todos:
      - id: lazy-region
        content: Take a member's region only when it first pends and move what it allocated since its mark into the region then — see WP49 S7 awaitAll lanes
        status: pending
      - id: tail-free-list
        content: Keep the caller's tail and the region's tail through a free list of tails, or copy the answer out, so adoption stops keeping the unused chunk tail — see WP49 S7 awaitAll lanes
        status: pending
      - id: measure-ratchet-rss
        content: Measure each fix with the instructions ratchet and an RSS test over 30k and 150k rounds, since Arena.used() cannot show ASYNC-17 — see WP49 S7 awaitAll lanes
        status: pending
      - id: update-record
        content: Move ASYNC-16 and ASYNC-17 from open to fixed in docs/security/async.md with before and after figures, each citing the check that fails without its fix — see WP49 S7 awaitAll lanes
        status: pending
---

# WP49 — async/await on the server, and the TechEmpower top

## Context
Stages 1 to 5 and the measured async entries of stage 6 have landed; see [the design note](../../docs/wp49-async-server.md). Left are the stage 6 gate and two recorded-open costs of `awaitAll`; the gate is this repository's own and stands without a submission (D6). Spec: [the design note](../../docs/wp49-async-server.md), section 10 holds the stage table and section 9 the decisions.

Shared (append-only): `tests/nish-cmp.js` (`DECLARED` entries).

The two stages run one after the other: both may change `runtime/runtime-async.c`, `src/emit-async.ts`, the `tests/cases/async_*.ll` goldens and `RUNTIME_ASYNC_TEXT_BUDGET`. S7 (`awaitall-lanes`) goes first and S6 (`s6-gate`) starts once it has merged (a merge-order edge, and no concurrent development), so S6's profile and regate measure the runtime as it will ship.

## WP49 S6 — the async entries within the explicit ones' noise band on plaintext, json and db
Spec: [design note §6](../../docs/wp49-async-server.md#6-tfb-what-the-top-takes) (the gate) and [§10](../../docs/wp49-async-server.md#10-stages).

The state to start from is the newest regate, [docs/BENCHMARKS.md → "TechEmpower: the gate after the in-place request read (WP49 stage 6)"](../../docs/BENCHMARKS.md#techempower-the-gate-after-the-in-place-request-read-wp49-stage-6) (2026-11-21, after design B, #2104 and #2118): 7 of 11 judged cells inside. Outside: `/plaintext` at 1,024 (−19.6% on a 3.4% band, re-run −18.6% on 4.4%), `/plaintext` at 4,096 (−24.9% on 0.6%, re-run −28.9%) and `/json` at 16 (−4.7% on 3.3%); `/json` at 512 is not judgeable (bimodal twice). The async entry still runs about 1,807 more instructions a request than the explicit one on plaintext and 2,148 on json (`profile.sh`, callgrind self instructions).

Earlier reports, one gap each a regate after a different build: #1402 (first gate), #1468 (profile-led fixes), #1509 (task recycling, one-pass answer), #1610 (hand-off build), #1637 (resume build; second task about 425 Ir, router about 455 and 348, `serveTask`'s request copy about 378, which design B removed).

The `/queries?queries=20` c=64 cell (#1608, 31,287 → 28,382 req/s) is settled: BENCHMARKS.md records it as unexplained drift between sessions, since `db-entry` does not import `nish/net/serve` and fell further, and later runs read the async-db above 31,287.

Owner's rules from #1637, unchanged: only changes that help regular `serve` and `Router` users; nothing in `bench/techempower/` or `run.sh`; no kept epoll registrations; every answered byte identical; serve invariants and `net_serve_*` and `tfb_async_*` probes hold; public API source-compatible; no judged or recorded cell worse beyond its band. Get `wrk` working before measuring (`apt-get install -y wrk`, 4.1.0 is in noble/universe); a new `tests/link` probe importing `std/net/*` needs its own nish-cmp `DECLARED` entry. Bands are wide in a container: plan re-runs for a bimodal pair, as the last section did.

### Decision on the cuts
Settled by the owner on [#1637](https://github.com/amritk/nish/issues/1637) (2026-11-20, via `/decide`): build **design B**, then regate. Built and measured: `lend` from `nish:async` (#2118) lets `serveTask` hand the handler the connection's parsed request in place (#2104), −316 Ir a request on plaintext and −286 on json.

### The further stage
Settled by the owner on [#1637](https://github.com/amritk/nish/issues/1637) (2026-11-21, via `/decide`): open a further stage on the structural gap. **Revive spike-a** (#1620: inline start, detach at first suspend, inlined region switch; about −132 and −112 instructions per request, and a `RUNTIME_ASYNC_TEXT_BUDGET` raise), **then cut `Router.match`** (about 455 and 348 instructions per request), **then regate** plaintext 1,024 and 4,096 and json 16 against the explicit entry's band.

- spike-a's head is `2bcdd509` on `feature/wp49-s6-resume/spike-a` (closed unmerged, based on `2763199c`). It changed `runtime/nish.h`, `runtime/runtime-async.c` (+95/−11), `src/emit-async.ts`, `src/runtime.ts`, two lines of `tests/run.js` and seven `tests/cases/async_*.ll` goldens. Since then `runtime/runtime-async.c` moved under #3181 (Windows sockets and async) and #3184, so it is rebuilt on `main`, not merged. Its own figures: plaintext c=256 6,374 → 6,242, json c=64 8,104 → 7,992; a plain `serve` and `Router` app −198 on `/hello` (never suspends) and +81 on `/wait` (suspends once). The `/wait` rise is a cost to regular users the PR states with its figure.
- `RUNTIME_ASYNC_TEXT_BUDGET` is 4,096 (`tests/runtime-budgets.js`) against 3,983 bytes measured (docs/wp7-runtime.md), 113 bytes of headroom: the raise moves both with the measurement, as ASYNC-20's did.
- `Router.match` is `std/net/router.ts` (`match`, `tryMatch`, `matchTree`), flat-array based and allocation free; a cut keeps it allocation free and keeps `docs/security/router.md` true.
- `src/` may not use a construct the seed lacks (rolling freeze).

### The profiling spike
Settled by the owner on [#3370](https://github.com/amritk/nish/issues/3370) (2026-12-17): #3317 built spike-a (the in-place start) and the `Router.match` block scan, and the gate is still not met, so the next work is a profiling spike on the async `/plaintext` path at 1,024 and 4,096 connections, then the regate, judged unchanged. The state to start from is [docs/BENCHMARKS.md → "TechEmpower: the gate after the in-place start and the router's block scan (WP49 stage 6)"](../../docs/BENCHMARKS.md#techempower-the-gate-after-the-in-place-start-and-the-routers-block-scan-wp49-stage-6): `/plaintext` 1,024 −11.6% (band 4.1%), 4,096 −20.3% (band 1.7%), `/json` 16 inside. The gap grows with connections while per-request Ir shrank, and the async entry's peak RSS is 40.1 MiB against the explicit one's 3.4, so per-connection memory, cache footprint and the executor's wake and queue work under load are the first suspects; the spike measures before it cuts. The owner's rules above bind any cut.

### Folded follow-ups
Three `ready` follow-ups of the last run touch this stage's files and are built in it, so no other run edits the same gate section: [#3371](https://github.com/amritk/nish/issues/3371) (one interleaved `run.sh` round on `main` for `/plaintext` 256, `/db` 64, `/fortunes` 64 and peak RSS, recorded), [#3372](https://github.com/amritk/nish/issues/3372) (`profile.sh` figures, with the commit, in the gate section) and [#3373](https://github.com/amritk/nish/issues/3373) (narrow `net_serve_deadline_default`'s upper bound, a 35 s mutant shown failing). The PR carries `Fixes` for each; `Fixes #1637` and `Fixes #3370` only if the gate is met, `Refs` otherwise.

### Carried from the last acceptance
#3317 settled the 2026-12-06 acceptance's PARTIALs: `tests/link/net_serve_deadline_default` pins the 30 s default (its window is narrowed by #3373 above), and `bench/serve-plain` records Ir, peak RSS and req/s. macOS kqueue coverage stays out of scope.

Owns: `runtime/runtime-async.c`, `runtime/runtime-net.c`, `runtime/runtime-region.c`, `runtime/runtime.c`, `tests/runtime/**`, `runtime/nish.h`, `src/emit-async.ts`, `src/runtime.ts`, `src/c-symbols.ts`, `std/net/router.ts`, `std/net/serve.ts`, `std/net/handler.ts`, `tests/cases/async_*`, `tests/link/net_serve*/**`, `tests/link/net_router*/**`, `tests/link/tfb_*/**`, `tests/run.js`, `tests/runtime-budgets.js`, `bench/instructions.json`, `bench/serve-plain/**` (new, the plain app), `bench/README.md`, `tests/link/*/expected.err`, `tests/link/*/expected.caps.json`, `tests/link/*/expected.panics`, `tests/wordings/**` (the `std/net/<file>.ts:LINE` pins a line move in router, serve or handler shifts), `docs/guide/using-nish/async-server.md`, `docs/guide/using-nish/api-server.md`, `docs/guide/language/async.md`, `docs/BENCHMARKS.md`, `docs/wp49-async-server.md`, `docs/wp7-runtime.md`, `docs/security/serve.md`, `docs/security/router.md`, `docs/security/handler.md`, `docs/security/async.md`, `docs/security/runtime.md`, `docs/security/README.md`, and the generated `tests/self/goldens/checked/**`, `tests/differential/goldens/**`, `docs/reference/**`, `scalar.config.json`, `docs/IR_COOKBOOK.md`, `demos/manifest.json`, `examples/break-web/help.ts`, `docs/site/break/**`. Never `bench/techempower/**`.

## WP49 S7 — awaitAll lanes, a lazy region for members that never wait and a free list for region tails
Issue #1327. #1320 gave each `awaitAll` member a region of its own (HF-13); two costs are recorded open in `docs/security/async.md`.
- ASYNC-16: a member that never waits pays make, enter, leave, adopt, retire and a lock in threaded builds, about 25 to 29 ns a call against about 4.6 ns before (about 179 more instructions a call over 1M rounds). Fix: take the region only when the member first pends and move what it allocated since its mark into it (`src/emit-async.ts` `emitAsyncCall`, `runtime/runtime-region.c`).
- ASYNC-17: a loop with no per-pass release keeps about 1.3 KB per joined call against about 0.43 KB of answer; 30k rounds peak at 76 MB, 150k at 386 MB, because adoption keeps the region's first chunk with its unused tail (`runtime/runtime-region.c`, the carved chunk in `runtime/runtime.c`).

Baseline first: the instructions ratchet and an RSS run at 30k and 150k rounds on the merge base, in the same container, then each fix. `tests/link/async_await_all_retain` bounds peak at 6 MB over 2,000 rounds today; the RSS check the fix cites fails when the fix is reverted.

Owns: `runtime/runtime-region.c`, `runtime/runtime.c`, `runtime/runtime-async.c`, `runtime/nish.h`, `src/emit-async.ts`, `src/runtime.ts`, `src/c-symbols.ts`, `tests/cases/async_*`, `tests/link/async_*/**`, `tests/runtime/region-test.c`, `tests/run.js`, `tests/runtime-budgets.js` (`RUNTIME_ASYNC_TEXT_BUDGET` and `RUNTIME_REGION_TEXT_BUDGET` with its threads and range variants, each with its `docs/wp7-runtime.md` row), `docs/guide/language/async.md`, `bench/instructions.json`, `docs/wp49-async-server.md`, `docs/wp7-runtime.md`, `docs/security/async.md`, `docs/security/runtime.md`, `docs/security/README.md`, and the generated `tests/self/goldens/checked/**`, `tests/differential/goldens/**`, `docs/reference/**`, `scalar.config.json`, `docs/IR_COOKBOOK.md`, `demos/manifest.json`, `examples/break-web/help.ts`, `docs/site/break/**`.

## Out of scope
- **S8, submitting to TechEmpower (D6).** TechEmpower archived TechEmpower/FrameworkBenchmarks on 2026-03-24 and takes no entries; #1905 is closed as not planned, as WP39 E9 (#1859) is. Stage 6's gate is this repository's own and stands; a public number goes through [WP71](https://github.com/amritk/nish/pull/1809)'s HttpArena entry.
- macOS kqueue coverage in CI (`.github/`, the owner's call).
- Promises as values and `for await`; `async` on the wasm profile is WP54's.
