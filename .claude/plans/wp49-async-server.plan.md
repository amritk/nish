---
name: WP49 — async/await on the server, and the TechEmpower top
overview: Stage 6's gate is still missed on main under the unchanged run.sh (9 of 25 cells outside in both runs of the 2026-12-21 regate). The owner chose a fourth attempt under the same rules on 2026-12-22 (#3581, #1637), judged by the unchanged run.sh, db cells included. This run measures time and cache cost, which run 3 did not, builds the cuts that measurement names, then regates. Stage 7 landed in #3509.
spec: docs/wp49-async-server.md
priority: 10
labels: [ready]
issue: 1854
stages:
  - id: s6-gate
    title: WP49 S6 — the async entries within the explicit ones' noise band on plaintext, json and db
    goal: Every judged plaintext, json and db cell of the unchanged bench/techempower/run.sh has the async entry inside the explicit one's band, with figures in docs/BENCHMARKS.md and WP49 stage 6 ticked; where a cell stays outside, the cuts that helped have landed and the record shows, cell by cell and from a recorded run, what each cut did.
    verification: node tests/run.js net_serve && node tests/run.js net_router && node tests/run.js tfb && node tests/run.js async && node tests/run.js budget && node tests/run.js std-panics && node bench/run.mjs --instructions --check && node tests/run.js c-symbols && WASI_SYSROOT=/usr node tests/run.js wasi && node tests/run.js performance && node tests/nish-cmp.js && git diff --exit-code $(git merge-base HEAD origin/main) -- bench/techempower && NISH=build/nish bash docs/cookbook/regen.sh --check && node examples/break-web/build.mjs --check && node examples/gfx/demos/build.mjs --check && node scripts/gen-reference.mjs --check && node scripts/security-scope.mjs && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs
    status: pending
    issue: 1637
    related: [1402, 1468, 1509, 1610, 3370, 3518, 3563, 3565, 3579, 3581, 3582, 3583]
    todos:
      - id: s6-owner-choice
        content: Put the three remaining cuts to the owner with figures (design B borrowed view, spike-a revived with an inlined region switch, Router.match's last ~455 Ir) and record the choice — see WP49 S6, Decision on the cuts
        status: completed
      - id: s6-spike
        content: Measure design B's Ir per request with bench/techempower/profile.sh plus a plain serve and Router app — done in #2104 (316 and 286 fewer Ir a request on plaintext and json), see WP49 S6, Decision on the cuts
        status: completed
      - id: s6-run3
        content: Profile /plaintext 1,024 by instructions and regate on main (#3565, #3579); gate missed, no cut built — see WP49 S6, Decision on a fourth attempt
        status: completed
      - id: s6-build
        content: Build design B, the borrowed read of the spawner's slot, as a construct under the ARCHITECTURE checklist and the rolling freeze, keeping every answered byte identical — done as lend from nish:async in #2104, see WP49 S6, Decision on the cuts
        status: completed
      - id: s6-ring-ab
        content: Measure #3550 (6e8a7f6c) against its parent with the unchanged run.sh --only db, --rounds 5, plus an interleaved tfb-ab.sh --base run of the async and the explicit db entries on /db 64 and /fortunes 64, and record in docs/BENCHMARKS.md whether each cell moved by more than its A-vs-A band, for #3583 — see WP49 S6, The fourth attempt
        status: pending
      - id: s6-time-profile
        content: Attribute time, not only instructions, for async against explicit on /plaintext 1,024, /json 256 and /fortunes 256 (CPU microseconds a request, user against kernel, and cache misses), with a mode added to bench/serve-plain/tfb-ab.sh and committed, and write the ranked costs into docs/wp49-async-server.md §6 — see WP49 S6, The fourth attempt
        status: pending
      - id: s6-cuts
        content: Build and measure up to three cuts, in the order the profile ranks them, inside the owner's rules; keep a cut only when a 5-round interleaved table shows a gain larger than the A-vs-A band and no judged or recorded cell worse by more than its band, with a test that fails without it for each new branch — see WP49 S6, The fourth attempt
        status: pending
      - id: s6-regate
        content: Regate with the unchanged run.sh (default rounds, then --rounds 5), the merge base and the branch in one container, db cells included, and write the BENCHMARKS.md section; tick stage 6 in docs/wp49-async-server.md section 10 only if every judged cell is inside in the default run — see WP49 S6, The fourth attempt
        status: pending
      - id: s6-old-records
        content: Mark cf52d581 and da6472d as commits main cannot reach in the two older stage 6 sections of docs/BENCHMARKS.md, and point the "the stage 6 regate" link at the regate section, changing no figure, for #3582 — see WP49 S6, The fourth attempt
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
The state to start from is the regate on `main` ("the stage 6 regate on `main`, database cells included", `docs/BENCHMARKS.md`, #3579) and the instruction profile in the design note §6 (#3565). The history below is the reports before them.
- #1402: the first gate, plaintext −33% to −71%, json −2.5% to −17%, db −74% to −79%.
- #1468: after the profile-led fixes; names task memory, the layered hand-off and the router as the remaining Ir.
- #1509: after task recycling and the one-pass answer; the static-route table #1491 was escalated, and read-in-place is blocked by the checker's region rules.
- #1610: after the hand-off build (#1601, #1596); flags `/queries?queries=20` at c=64 as worse beyond both bands (−9.3%).
- #1637 (opened after the resume build, #1621): 4 of 11 judged cells inside, peak RSS at plaintext c=16384 32.4 to 26.9 MiB; the async entry still ran about 2,054 more instructions a request than the explicit one on plaintext and 2,425 on json (second task about 425, router about 455 and 348, `serveTask`'s request copy about 378).
Owner's rules from #1637, unchanged: only changes that help regular serve and Router users; nothing in `bench/techempower/` or `run.sh`; no kept epoll registrations; every answered byte identical; serve invariants and `net_serve_*` and `tfb_async_*` probes hold; public API source-compatible; no judged or recorded cell worse beyond its band. Workers must get `wrk` working before measuring; a new tests/link probe importing `std/net/*` needs its own nish-cmp DECLARED entry. #1637 carries a ready `/feature` prompt.

### Decision on the cuts
Settled by the owner on [#1637](https://github.com/amritk/nish/issues/1637) (2026-11-20, via `/decide`): build **design B**, then regate. A task reads its spawner's slot in place through a borrowed non-growable view, removing `serveTask`'s request copy (about −378 Ir per request). It is a new construct, so it follows the full checklist in [`docs/ARCHITECTURE.md`](../../docs/ARCHITECTURE.md) → "How to add a construct" and the rolling freeze: `src/` cannot use it until the next release ships it.
The two cuts not chosen: spike-a (#1620) revived with the region switch inlined, about −132/−112 Ir on a non-suspending handler; and Router.match's remaining about 455 Ir. The unsound upper bound of dropping spawn, region and copy together was about 760 Ir. Design B landed as `lend` from `nish:async` (#2104): 316 and 286 fewer Ir a request on `plaintext` and `json`.

### Decision on the gate
Settled by the owner on [#1637](https://github.com/amritk/nish/issues/1637) (2026-12-20, via `/decide`): **keep the gate as written.** Stage 6 is judged by the unchanged `bench/techempower/run.sh`, db cells included, not by `bench/serve-plain/tfb-ab.sh`'s interleaved rounds, which put every judged cell inside in #3518. The stage stays open.

### Decision on a fourth attempt
Settled by the owner on [#3581](https://github.com/amritk/nish/issues/3581) and [#1637](https://github.com/amritk/nish/issues/1637) (2026-12-22, via `/decide`): **try again**, a fourth attempt under the same rules, judged by the unchanged `bench/techempower/run.sh`, about two hours of benchmarking a side. Run 3 (#3563) missed the gate: 9 of 25 cells are outside in both the 3-round and the 5-round run.

Settled with it, and built in this stage's PR because they touch its files or its evidence:
- [#3583](https://github.com/amritk/nish/issues/3583): **measure #3550**, five interleaved rounds just before and just after it, to show whether it caused the drop in the db cells. The fourth attempt is judged on those cells too.
- [#3582](https://github.com/amritk/nish/issues/3582): **fix the record**, marking `cf52d581` and `da6472d` as unreachable from `main` and correcting the link. No figure changes.

### The fourth attempt
The cells outside in both runs of the regate are `/plaintext` 256, 1,024 and 16,384, `/json` 256 and 512, `/queries` 256, and `/fortunes` 16, 64 and 256. `/plaintext` 4,096, `/json` 16 and `/db` 64 are outside in one of the two.

**What run 3 left unmeasured.** Its argument that no cut fits counts instructions at `/plaintext` 1,024 only, and says itself that it did not show time follows instructions. On `/plaintext` and `/json` the async entry's peak RSS is about 3 times the explicit one's (10.2 against 3.4 MiB, 7.1 against 2.3), and its cache cost was not measured. `/json` 256 and 512 and `/fortunes`, two of the widest groups of misses, were not profiled at all. So this attempt starts from time and cache misses on three cells, one from each group. `bench/techempower/profile.sh` is fixed to other cells and may not be edited, and `bench/serve-plain/tfb-ab.sh` records neither CPU time nor cache misses, so the stage adds that mode to `tfb-ab.sh` (user and system time from `/proc/<pid>/stat` over the `wrk` window, and cachegrind or `perf` misses divided by requests handled).

**Cuts to test first.** These are hypotheses, not findings; the profile ranks them and may name others:
- Per-slot state touched per request. The slot arrays (`gens`, `slots`, `listed`, `tasks`, `done`, `cancelled`, `busy`) and the exchange records are separate loads; packing what one request touches into fewer cache lines changes misses, not the API.
- The task of a handler that finishes in its first resume. #1637's rule 6 keeps the public API source-compatible, so the `async` handler stays; it does not fix how the runtime carries a handler that never waits. Such a request still pays `nish_async_start`, `nish_region_enter`, `nish_region_leave` and `nish_async_settle` (228 instructions) and `serveFinished` (237). #3509 did the equivalent for `awaitAll` members (ASYNC-16). Its frame, cancellation, deadline and region release must stay as `docs/security/async.md` and `serve.md` state them.
- On the db cells, how many turns and writes a waiting request takes (`strace -c`, as `profile.sh` runs it) against the explicit entry.

**Rules.** The owner's seven rules in the design note §6 ("Why no cut"), unchanged. A cut that needs one of them bent is not built; it is written up with its measured gain.

**Order.** `run.sh` interleaves its contestants, not two compilers, so for #3583 the two `run.sh` runs are the evidence the owner asked for and the interleaved `tfb-ab.sh --base` run is what attributes a move to #3550. `s6-ring-ab` and `s6-time-profile` change no shipped code and come first. Every cut is measured alone before the next one starts, on `bench/serve-plain/tfb-ab.sh` and `bench/serve-plain/run.sh` (a plain `serve` and `Router` app, which must not get slower), 5 or more interleaved rounds. The gate itself is only ever `run.sh`.

**The record.** The after side is named as this PR's squash commit, the before side as its merge base, which `main` reaches. The PR carries `Fixes #1637` and `Fixes #3370` only if every judged cell is inside in the default run of `run.sh`, otherwise `Refs` for both. It carries `Fixes #3582` and `Fixes #3583` either way. If no cut survives, the PR is docs only and says so.

**Environment.** `wrk` is `apt-get install -y wrk`; for the db cells install `postgresql-16` if absent and export `PG_BIN=/usr/lib/postgresql/16/bin`. `perf`, where a kernel build of it runs, comes from `linux-tools`; without hardware counters use cachegrind. A background command stops at two hours, so run `run.sh` one `--only <test>` at a time, with nothing else running.

**Not in this stage.** `std/net/postgres-async.ts` and `std/net/http1-server.ts` are held by WP68 S4 (#1963) while it is open, and `runtime/runtime-region.c`, `runtime/runtime.c`, `runtime/nish.h`, `src/codegen/runtime.ts`, `src/capabilities/c-symbols.ts`, `runtime/runtime-net.c` and `runtime/runtime-uring.c` by open pull requests of WP56 S2, WP99 S8 and S14, the crypto DIT stage and the ring runs (#3707, #3649, #3682, #3663, #3527). #3647 (WP95 S3) edited one loop form in `std/net/serve.ts` and has merged. `std/net/router.ts`, its pins and `docs/security/router.md` are held by WP68 S2 (#3763); all of `Router.match` is 443 instructions a request, so no cut there closes the gap alone. A cut the profile proves needs one of them is a blocker to report, not to work around.

**Owns:** `std/net/serve.ts`, `std/net/handler.ts`, `runtime/runtime-async.c`, `src/features/async/emit.ts`, `tests/run.js`, `tests/runtime-test.c`, `tests/runtime/**`, `tests/runtime-budgets.js`, `tests/std-panics.json`, `tests/cases/async_*`, `tests/link/async_*/**`, `tests/link/net_serve*/**`, `tests/link/net_router*/**`, `tests/link/tfb_*/**`, `tests/link/*/expected.err`, `tests/link/*/expected.json`, `tests/link/*/expected.caps.json`, `tests/link/*/expected.panics`, `tests/wordings/**`, `bench/serve-plain/**`, `bench/README.md`, `bench/instructions.json`, `bench/instructions-exempt.txt`, `docs/BENCHMARKS.md`, `docs/wp49-async-server.md`, `docs/wp7-runtime.md`, `docs/wp42-multicore-server.md`, `docs/wp45-name-resolution.md`, `docs/wp48-layout-survey.txt`, `docs/wp51-function-references.md`, `docs/wp67-error-causes.md`, `docs/wp68-shared-libraries.md`, `docs/h3-multicore.md`, `docs/security/async.md`, `docs/security/serve.md`, `docs/security/handler.md`, `docs/security/runtime.md`, `docs/security/README.md`, `docs/guide/using-nish/async-server.md`, `docs/guide/using-nish/api-server.md`, `docs/guide/language/async.md`. Never `bench/techempower/**`.

**Shared (append-only):** `tests/nish-cmp.js` (`DECLARED` entries).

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
