---
name: WP49 — async/await on the server, and the TechEmpower top
overview: Stage 6's gate is still open. After #3518 (depth-first bursts and batched sends) the async entry's /plaintext 1,024 cell read −9.7% against a 5.6% band in one acceptance run on main and fell inside a bimodal 28.1% band in the next, with 4,096 and /json 16 inside and the db cells never judged. The owner kept the gate as written (#1637, 2026-12-20): this run works on /plaintext 1,024 (#3370) and is judged by the unchanged run.sh, db cells included. Alongside it, the two docs records the last acceptance found missing or tied to unreachable commits (#3520, #3521) are taken on main, and the CLAUDE.md line "A gate is judged by the command it names" (#3522) is proposed.
spec: docs/wp49-async-server.md
priority: 10
labels: [ready]
issue: 1854
stages:
  - id: s6-record
    title: WP49 S6 — re-take the stage 6 gap profile on main, with the 1,024 split
    goal: Every tfb-ab.sh and callgrind figure in the #3518 section of docs/BENCHMARKS.md is re-taken on main at the stage's base commit and names it, the section gives the per-group split at /plaintext 1,024 as well as 4,096, and its run.sh tables, which no reachable commit produced, say so.
    verification: node docs/check-links.mjs && npm run lint
    status: pending
    issue: 3520
    todos:
      - id: rec-tfb-ab
        content: Run bench/serve-plain/tfb-ab.sh --callgrind-rounds 5 on main at the stage's base commit for every tfb-ab.sh cell the section records (/plaintext 1,024 and 4,096, and the /plaintext 256 and /json 16 rows) — see WP49 S6, The records
        status: pending
      - id: rec-rewrite
        content: Replace the figures tied to a8751a4a2, 6f5e45476, 39e14cbb9 and b2766fa87 in the "gate after serve's depth-first bursts and batched sends" section with the main commit's, rewrite the prose that names them, add the 1,024 per-group split, and mark the run.sh tables as taken at an unreachable PR-branch commit (their run on main is s6-regate's) — see WP49 S6, The records
        status: pending
      - id: rec-evidence
        content: Give each table its rounds (5 or more, interleaved), each side's median and spread, the A-vs-A band and the CPU model string; recompute every figure the edit quotes and state in the PR body how many were checked — see WP49 S6, The records
        status: pending
  - id: s6-gate
    title: WP49 S6 — the async entries within the explicit ones' noise band on plaintext, json and db
    goal: A cut inside the owner's rules puts the async /plaintext 1,024 entry inside the explicit one's band on tfb-ab.sh's interleaved run, with no other judged or recorded cell worse beyond its band and the table in the PR body; or, where no cut inside the rules closes the gap, a docs-only PR records the profile and why, with figures, in docs/wp49-async-server.md.
    verification: node tests/run.js net_serve && node tests/run.js net_router && node tests/run.js tfb && node tests/run.js async && node tests/run.js runtime-budget && node tests/run.js c-symbols && WASI_SYSROOT=/usr node tests/run.js wasi && node tests/run.js performance && node tests/nish-cmp.js && git diff --exit-code $(git merge-base HEAD origin/main) -- bench/techempower && NISH=build/nish bash docs/cookbook/regen.sh --check && node examples/break-web/build.mjs --check && node examples/gfx/demos/build.mjs --check && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs
    status: pending
    issue: 1637
    related: [1402, 1468, 1509, 1610, 1620, 2104, 2118, 3317, 3370, 3518]
    todos:
      - id: s6-owner-choice
        content: Put the three remaining cuts to the owner with figures and record the choice — see WP49 S6, Decision on the cuts
        status: completed
      - id: s6-build
        content: Build design B, the borrowed read of the spawner's slot (#2104, #2118) — see WP49 S6, Decision on the cuts
        status: completed
      - id: s6-spike-a
        content: Revive spike-a on main (#3317) — see WP49 S6, The further stage
        status: completed
      - id: s6-router-match
        content: Cut Router.match's per-request instructions (#3317) — see WP49 S6, The further stage
        status: completed
      - id: s6-profile-hc
        content: Profile the async and explicit /plaintext entries at 1,024 and 4,096 connections under wrk (#3518) — see WP49 S6, The profiling spike
        status: completed
      - id: s6-1024-profile
        content: Profile the async and explicit /plaintext entries at 1,024 connections on main, with tfb-ab.sh and callgrind on the loaded server, and name what separates 1,024 from 4,096 (which is now inside) — see WP49 S6, This run
        status: pending
      - id: s6-1024-cut
        content: Build the cut the profile names inside the owner's rules, measured interleaved (5+ rounds, A-vs-A band, CPU) with the table in the PR body, or, where no cut inside the rules closes the gap, open a docs-only PR recording the profile and why in docs/wp49-async-server.md §6 — see WP49 S6, This run
        status: pending
  - id: s6-regate
    title: WP49 S6 — regate with the unchanged run.sh on main, db cells included
    goal: The unchanged bench/techempower/run.sh, run on main after s6-gate merges (against main before it when s6-gate changed code), judges every plaintext, json and db cell, with #3521's cells and profile.sh counts, in a docs/BENCHMARKS.md section that names only commits main can reach; WP49 §10 ticks stage 6 only if every judged cell is inside.
    verification: node docs/check-links.mjs && npm run lint
    status: pending
    issue: 3521
    todos:
      - id: rg-run
        content: Run bench/techempower/run.sh unchanged on both sides in one container (one side when s6-gate's PR was docs-only), one --only <test> per background run under two hours, with PG_BIN set for the db cells — see WP49 S6, This run
        status: pending
      - id: rg-profile
        content: Run bench/techempower/profile.sh on the after side for the async and explicit instructions per request (#3372), and record /plaintext 256, /db 64, /fortunes 64 and peak RSS from the same rounds (#3371) — see WP49 S6, The records
        status: pending
      - id: rg-record
        content: Write the BENCHMARKS section citing both main commits with each table's rounds, medians, spread, A-vs-A band and CPU, point the #3518 section's run.sh tables at it, and update docs/wp49-async-server.md §10 stage 6 with the figures on main (ticked only if the gate is met) — see WP49 S6, This run
        status: pending
  - id: s6-convention
    title: CLAUDE.md — a gate is judged by the command it names
    goal: CLAUDE.md carries the line decided on #3522 under "A perf PR's body carries its own numbers", word for word.
    verification: npm run lint && node docs/check-links.mjs
    status: pending
    issue: 3522
    todos:
      - id: conv-line
        content: Add the decided paragraph to CLAUDE.md — see CLAUDE.md, A gate is judged by the command it names
        status: pending
  - id: awaitall-lanes
    title: WP49 S7 — awaitAll lanes, a lazy region for members that never wait and a free list for region tails
    goal: A awaitAll member that never waits pays no region, and a loop with no per-pass release no longer keeps the region's unused tail, with ASYNC-16 and ASYNC-17 updated in docs/security/async.md.
    verification: node tests/run.js async && node scripts/security-scope.mjs && npm run lint
    status: completed
    issue: 1327
    todos:
      - id: lazy-region
        content: Built and merged in #3509 — see WP49 S7
        status: completed
---

# WP49 — async/await on the server, and the TechEmpower top

## Context
Stages 1 to 5, S7 (`awaitAll` lanes, #3509) and the measured async entries of stage 6 have landed; see [the design note](../../docs/wp49-async-server.md). Left is the stage 6 gate; it is this repository's own and stands without a submission (D6). Spec: [the design note](../../docs/wp49-async-server.md), section 10 holds the stage table and section 9 the decisions.

Shared (append-only): `tests/nish-cmp.js` (`DECLARED` entries).

Merge-order edges: `s6-gate` → `s6-regate` and `s6-record` → `s6-regate`. `s6-record`, `s6-gate` and `s6-convention` develop at the same time (disjoint `Owns`), from the same base commit, so `s6-record` measures `main` before any cut. `s6-regate` starts once `s6-gate` and `s6-record` have merged: it measures `main` after the cut, and it owns `docs/BENCHMARKS.md` and `docs/wp49-async-server.md`, which `s6-record` and `s6-gate` own before it.

The separate stages are the owner's recorded decisions, not a new split of the work: #3520, #3521 and #3522 were each decided as their own PR ("a docs-only PR", "a one-line CLAUDE.md PR"), and #3519 was decided "accept it as is — close this issue".

## WP49 S6 — the async entries within the explicit ones' noise band on plaintext, json and db
Spec: [design note §6](../../docs/wp49-async-server.md#6-tfb-what-the-top-takes) (the gate) and [§10](../../docs/wp49-async-server.md#10-stages).

Owner's rules from #1637, unchanged: only changes that help regular `serve` and `Router` users; nothing in `bench/techempower/` or `run.sh`; no kept epoll registrations; every answered byte identical; serve invariants and `net_serve_*` and `tfb_async_*` probes hold; public API source-compatible; no judged or recorded cell worse beyond its band. Get `wrk` working before measuring (`apt-get install -y wrk`, 4.1.0 is in noble/universe); for the db cells `PG_BIN=/usr/lib/postgresql/16/bin`. A cloud session's background command stops at two hours, so a full `run.sh` is split into one `--only <test>` run per test. A new `tests/link` probe importing `std/net/*` needs its own nish-cmp `DECLARED` entry. Bands are wide in a container: plan re-runs for a bimodal pair.

### This run
Settled by the owner on [#1637](https://github.com/amritk/nish/issues/1637#issuecomment-7892400639) (2026-12-20, via `/decide`): **keep the gate as written**. The stage stays open; this run works on `/plaintext` 1,024 ([#3370](https://github.com/amritk/nish/issues/3370)) and is judged by the unchanged `run.sh`, db cells included.

The state to start from is [docs/BENCHMARKS.md → "TechEmpower: the gate after serve's depth-first bursts and batched sends (WP49 stage 6)"](../../docs/BENCHMARKS.md#techempower-the-gate-after-serves-depth-first-bursts-and-batched-sends-wp49-stage-6) (#3518) and the 2026-12-20 acceptance rerun on `main` at 529beaed6: `/plaintext` 1,024 at −9.7% against a 5.6% band in one run, inside a bimodal 28.1% band in the next; 4,096 and `/json` 16 inside; db cells not judged (no Postgres). At 1,024 the async entry ran 5,687 Ir a request against the explicit one's 3,830: task layer about 1,673 (`serve.ts` 1,445), `Router.match` 443, largest frames `Http1Connection.nextRequest` 2,087 (shared by both entries), `ServeConns.send` 263+90, `serveFinished` 237, `serveOn` resume 214, `driveOn` 157+101, `serveTask` resume 155.

- `s6-gate` profiles 1,024 first, then cuts inside the rules. Where no cut inside them closes the gap (the exit #3370's plan gave the profiling spike), its PR is docs-only and records the profile and the reason with figures in `docs/wp49-async-server.md` §6. Either way its PR says `Refs #1637` and `Refs #3370`, never `Fixes`, and it does not write `docs/BENCHMARKS.md` or tick §10, because the gate is judged on `main` by `s6-regate`.
- `s6-regate` runs the unchanged `run.sh` on `main` at `s6-gate`'s squash commit against the `main` commit before it, both sides in one container, one after the other; when `s6-gate`'s PR was docs-only it runs one side. The last full run took about two hours a side; a test that cannot finish inside a two-hour background run is split no further, and the PR names the cells not run, which leaves the gate unjudged rather than trimmed. Its PR says `Fixes #3521`, and `Fixes #1637` and `Fixes #3370` only if every judged cell is inside the band; otherwise it records the miss and stage 6 stays open. It also brings §10's stage 6 row up to the figures on `main`.

### The records
Settled by the owner on [#3520](https://github.com/amritk/nish/issues/3520) and [#3521](https://github.com/amritk/nish/issues/3521) (2026-12-20):
- #3520, **re-take it on main**: run `bench/serve-plain/tfb-ab.sh --callgrind-rounds 5` at `/plaintext` 1,024 and 4,096 on `main`, replace the branch hashes, and add the 1,024 split. That is `s6-record`, at the run's base commit (after #3518's squash, 529beaed6). The branch commits' code differs from 529beaed6's (`git fetch origin refs/pull/3518/head` holds them), so no figure taken at them can be relabelled: the section's other tfb-ab.sh rows are re-taken too, and its run.sh tables say they were taken at an unreachable commit until `s6-regate` points them at its run on `main`.
- Each docs stage follows CLAUDE.md's measurement rules: every table names a commit `main` reaches and gives its rounds (5 or more, interleaved), each side's median and spread, the A-vs-A band and the CPU model string; the PR recomputes every figure it quotes and states in its body how many it checked.
- #3521, **record both on main**: one `run.sh` round of `/plaintext` 256, `/db` 64, `/fortunes` 64 and peak RSS (#3371), and one `profile.sh` run for the async and explicit instructions a request (#3372), with `PG_BIN` set, citing that commit. `s6-regate` takes these from its own after-side rounds, a commit later than 529beaed6 as the decision allows, rather than a separate PR measuring a `main` the cut is about to change.
- #3519, **accept it as is**: closed by the lead; no stage.

### Decision on the cuts, the further stage, the profiling spike
Settled earlier on #1637 and #3370 and built: design B (#2104, #2118), spike-a and the `Router.match` block scan (#3317), the 1,024 and 4,096 profile with depth-first bursts and batched sends (#3518). The `/queries?queries=20` c=64 cell is settled as drift between sessions.

**Owns (s6-record):** `docs/BENCHMARKS.md`.

**Owns (s6-gate):** `runtime/runtime-async.c`, `runtime/runtime-net.c`, `runtime/runtime-region.c`, `runtime/runtime.c`, `tests/runtime/**`, `runtime/nish.h`, `src/features/async/emit.ts`, `src/codegen/runtime.ts`, `src/capabilities/c-symbols.ts`, `std/net/router.ts`, `std/net/serve.ts`, `std/net/handler.ts`, `tests/cases/async_*`, `tests/link/net_serve*/**`, `tests/link/net_router*/**`, `tests/link/tfb_*/**`, `tests/run.js`, `tests/runtime-budgets.js`, `bench/instructions.json`, `bench/serve-plain/**`, `bench/README.md`, `tests/link/*/expected.err`, `tests/link/*/expected.caps.json`, `tests/link/*/expected.panics`, `tests/wordings/**`, `docs/wp48-layout-survey.txt`, `docs/wp51-function-references.md`, `docs/wp67-error-causes.md`, `docs/wp68-shared-libraries.md` (the `std/net/<file>.ts:LINE` pins a line move in router, serve or handler shifts), `docs/guide/using-nish/async-server.md`, `docs/guide/using-nish/api-server.md`, `docs/guide/language/async.md`, `docs/wp7-runtime.md`, `docs/security/serve.md`, `docs/security/router.md`, `docs/security/handler.md`, `docs/security/async.md`, `docs/security/runtime.md`, `docs/security/README.md`, `docs/wp49-async-server.md` (the no-cut record only; §10 is `s6-regate`'s), and the generated `tests/self/goldens/checked/**`, `tests/differential/goldens/**`, `docs/reference/**`, `scalar.config.json`, `docs/IR_COOKBOOK.md`, `demos/manifest.json`, `examples/break-web/help.ts`, `docs/site/break/**`. Never `bench/techempower/**`.

**Owns (s6-regate):** `docs/BENCHMARKS.md`, `docs/wp49-async-server.md`.

## CLAUDE.md — a gate is judged by the command it names
Settled by the owner on [#3522](https://github.com/amritk/nish/issues/3522) (2026-12-20): **add it**, a one-line CLAUDE.md PR with the text in the issue, under "A perf PR's body carries its own numbers":

> **A gate is judged by the command it names.** When a plan or WP note gates a stage on a named script (`bench/techempower/run.sh`), the stage is met or missed by that script's unchanged output on `main`. A new harness, more rounds or a recounted metric may explain a miss, or propose a new gate for sign-off. It never turns the named gate into a pass.

`CLAUDE.md` is in CODEOWNERS, so the PR is reviewed and then waits for a human merge.

**Owns (s6-convention):** `CLAUDE.md`.
**Model:** sonnet

## WP49 S7 — awaitAll lanes
Built and merged in #3509 (#1327 closed). ASYNC-16 and ASYNC-17 are Fixed in `docs/security/async.md`.

## Out of scope
- **S8, submitting to TechEmpower (D6).** TechEmpower archived TechEmpower/FrameworkBenchmarks on 2026-03-24 and takes no entries; #1905 is closed as not planned. A public number goes through [WP71](https://github.com/amritk/nish/pull/1809)'s HttpArena entry.
- macOS kqueue coverage in CI (`.github/`, the owner's call).
- Promises as values and `for await`; `async` on the wasm profile is WP54's.
- A new gate harness or a recounted metric: the gate is the unchanged `run.sh` (#1637, #3522).
