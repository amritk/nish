---
name: Postgres write order and the async TechEmpower entry's failures
overview: The async TechEmpower entry answered non-2xx on /db, /queries and /updates in its first recorded run, with the cause never named, and its /updates sorts ids before an UPDATE ... FROM unnest whose row-lock order is set by the plan, not by the array. Find the cause of the failures, prove or fix the lock order, and record why nish/net/postgres declines a cross-request write batcher.
priority: 90
labels: [ready]
issue: 2054
stages:
  - id: non2xx-cause
    title: PG writes S1 — name the cause of the async entry's non-2xx answers
    goal: Each non-2xx answer the async-db entry gives under bench/techempower/run.sh is attributed to serve's 503 for a full task table, a pgAsyncSeat that answered below 0 (by code), or a Postgres error by SQLSTATE, and the count of each is recorded.
    verification: node tests/run.js tfb_ && bash bench/techempower/run.sh --only db --rounds 5
    status: pending
    issue: 2055
    todos:
      - id: entry-counters
        content: Count the async-db entry's failed answers by cause in bench/techempower/async-db-server.ts — ServeStats.busy, pgAsyncSeat answers below 0 by code, pgAsyncAnswer results that are not ok() by errorCode, and the entry's own causes PG writes S1 lists — replacing the single db.failures counter, and print them at exit — see PG writes S1
        status: pending
      - id: runsh-status
        content: Raise bench/techempower/run.sh's default --rounds from 3 to 5 and carry the entry's exit counters line into its notes; wrk gives no status split, so the counters are the attribution — see PG writes S1
        status: pending
      - id: cause-record
        content: Re-run the db tests and record the cause split in docs/BENCHMARKS.md under the async-entry section, naming the commit — see PG writes S1
        status: pending
  - id: lock-order
    title: PG writes S2 — prove or fix the /updates row-lock order
    goal: The /updates statement is shown to lock world rows in one order for every transaction, by its plan under the TFB schema and by zero 40P01 under a concurrent stress, or the SQL is changed so that it does.
    verification: node tests/run.js tfb_ && bash bench/techempower/lock-stress.sh
    status: pending
    issue: 2056
    todos:
      - id: explain-update
        content: Record EXPLAIN (ANALYZE, BUFFERS) of TFB_UPDATE_SQL from bench/techempower/db-server.ts at 1, 20 and 500 ids against the TFB world table — see PG writes S2
        status: pending
      - id: deadlock-stress
        content: Add bench/techempower/lock-stress.sh, which stresses /updates?queries=20 at 256 connections with overlapping ids against both entries, counts 40P01 from the server log and the entry counters, and exits 1 on any — see PG writes S2
        status: pending
      - id: order-fix
        content: If the stress finds a deadlock, make TFB_UPDATE_SQL one statement whose UPDATE joins a FOR UPDATE CTE taking the rows in id order (a separate SELECT ... FOR UPDATE has its own Sync and releases its locks before the UPDATE), confirm LockRows in its EXPLAIN, and pin it with the stress — see PG writes S2
        status: pending
  - id: write-batcher
    title: PG writes S3 — record the declined cross-request write batcher
    goal: The nish/net/postgres module doc and docs/BENCHMARKS.md say that cross-request write merging is left to the program, and why.
    verification: node scripts/gen-reference.mjs --check && node docs/check-links.mjs
    status: pending
    issue: 2057
    todos:
      - id: batcher-decline
        content: Add the decline paragraph beside PgBatcher's Batching section in std/net/postgres.ts and a line in the async-entry section of docs/BENCHMARKS.md — see PG writes S3
        status: pending
---

## Context

[`docs/BENCHMARKS.md`](../../docs/BENCHMARKS.md) ("TechEmpower: the async entry against the explicit one") lists non-2xx answers from `async-db` on `/db`, `/queries`, `/updates` and `/fortunes` at 64 and 256 connections, up to 7,528 in a round (`/updates` at c=64, round 2; `/db` at c=256 had 2,006, `/fortunes` at c=256 had 42, 31 and 24). The cause is not stated anywhere. Because they hit read-only routes too, a deadlock cannot be the whole story. Every failure path in the entry (a seat below 0, an answer that is not `ok()`, a cancelled wait) adds to one `db.failures` counter, which nothing prints, and answers 503, the same status as `serve`'s own busy answer, so the status code alone cannot attribute a failure. `serve` answers 503 when its task table is full ([`std/net/serve.ts`](../../std/net/serve.ts), `serveFreeSlot`, counted in `ServeStats.busy`), and that is the first suspect.

`/updates` plans its ids with `tfbPlanUpdate` ([`bench/techempower/db-server.ts`](../../bench/techempower/db-server.ts), line 134): distinct ids, ascending. It writes them in one statement:

```sql
update world set randomnumber = v.r
from (select unnest($1::int8[]) as id, unnest($2::int8[]) as r) as v
where world.id = v.id
```

An UPDATE locks rows in the order its plan visits them. With a nested loop driven by `v`, that is the array's order, so the sort works. With a hash join probing a sequential scan of `world`, it is heap order. Heap order is the same for every transaction only while no concurrent update moves a row's newest version. Whether two `/updates` can deadlock is therefore a property of the plan and has to be measured, not inferred from the sort.

Probed at review (PostgreSQL 16.15, a 10,000-row `world` table, analyzed): `EXPLAIN` of the statement at 1, 20 and 500 ids drives from `v` in every plan seen. The generic and the small custom plans are a nested loop with an index scan on `world_pkey`; the custom plan at 500 ids is a hash join with `v` as the probe side and `Hash (Seq Scan on world)` as the build side. Both emit rows in the array's order. Only a plan with `world` on the outer side gives heap order, and none was seen, so S2's stress is still the evidence: a plan seen on one server is not a plan every server picks.

## Approach

- **Measure before changing anything.** S1 and S2 each start by counting. A fix lands only for a cause the counters show.
- **The entry is the deliverable, not `std/`.** S1 and S2 change `bench/techempower/` and BENCHMARKS.md. `std/net/postgres*` changes only through S3's decision.

## Slicing

S1 and S3 run at the same time. S2 starts once S1 has merged: it reads S1's counters and edits files S1 edits. S3 depends on nothing.

**Shared (append-only):** `docs/BENCHMARKS.md`, `tests/nish-cmp.js`, `tests/run.js`. A stage adds lines to these and never rewrites another's.

Generated, regenerated by whichever stage moves them: `docs/reference/**`, `tests/self/goldens/checked/**`.

## PG writes S1 — name the cause of the async entry's non-2xx answers

**Owns:** `bench/techempower/async-db-server.ts`, `bench/techempower/async-db-main.ts`, `bench/techempower/run.sh`, `bench/techempower/README.md`, `tests/link/tfb_async_db/**`

- In [`async-db-server.ts`](../../bench/techempower/async-db-server.ts), replace the single `db.failures` counter (every failure path adds to it and answers 503, and nothing prints it) with counts by cause:
  - `ServeStats.busy` (503, task table full)
  - each `pgAsyncSeat` that answers below 0, keyed by its code (`PG_POOL_NONE`, `PG_CARRIER_FULL`, `PG_ASYNC_CANCELLED`)
  - each `pgAsyncAnswer` result that is not `ok()`, keyed by `errorCode` (`40P01` deadlock, `40001` serialization, `57014` cancel, other)
  - the cache-load waits that fail
  - the causes the entry adds itself: a `sleep` that was cancelled, a rendered page that does not fit, an answer with the wrong row count, and a `/db` request whose batch leader failed. One failed `/db` execution can answer 503 to every request in its batch, so the followers are counted apart from the leader's own cause. A `/db` follower whose batch slot was overwritten by a later generation (`db.batchGens[keep] !== gen`) and an `/updates` read that ended with its connection not reusable (`!r.reusable`) are causes of their own.

  Find them all with `grep -n 'db.failures\|Response(503)'`, not from this list: every line it prints maps to one named count.

  `async-db-main.ts` makes its `ServeStats` inline in the `tfbServeDbUntil` call and exits through `spawn(exitOnSignal(signalFd()))`, so it has to change for the line to be printed on SIGTERM, which is how `run.sh` stops a server. With more than one worker, each prints its own line. `tests/link/tfb_async_db/main.ts` reads `db.failures`; it moves to the new counters and provokes each cause the fake backend can reach. A cause no test reaches is named in the PR body.

  Print one line at exit in the `key=value` style the bench scripts parse. `run.sh` exits 0 when it skips the database tests or a cell has non-2xx answers, so its exit status proves nothing: read `build/tfb/results.md` and the counters line, and put both in the PR body. The `consecutive-loads` counts in `scripts/old-idioms.txt` for this file and `db-server.ts` may not rise. The entry seats its statements with `pgAsyncSeat`; it does not call `pgAsyncClaim` or `pgAsyncQuery`.
- [`bench/techempower/run.sh`](../../bench/techempower/run.sh) has no status split to report for these routes: its `status codes:` line (line 323) is h2load's, and the database tests run under wrk (line 42), which prints one Non-2xx count. Every entry failure is a 503 anyway, so the counters above are the attribution. Raise `run.sh`'s default `rounds=3` (line 92) to 5, the floor CLAUDE.md sets for a measurement table, with the header comment that says "3 rounds". Read the counters line from the server's log after `stop`, before the next `start` empties it.
- wrk's Non-2xx count covers only its timed window. The counters also cover the one-second warm-up and the answers in flight when wrk stops, so their sum is at least the Non-2xx count, not equal to it. A Non-2xx count above the sum is what shows a missed cause.
- Re-run `/db`, `/queries?queries=20`, `/updates?queries=20` and `/fortunes` at 16, 64 and 256 connections, 5 interleaved rounds, with `db-entry` against `db-entry-copy` as the A-vs-A band. Add the split to the async-entry section of BENCHMARKS.md with the band, the `lscpu` model name `run.sh` prints and a commit `main` can reach. If the cause is the 503 for a full task table, that links to the overload plan ([`net-overload-queue.plan.md`](net-overload-queue.plan.md), S4).
- The failures may be gone: the later run in BENCHMARKS.md ("re-measured after the serve and pool fixes") says no database cell had any. Then the record says that this run had none, gives the counters' zeros as the evidence, and names the cause of the first run's only as far as something measured shows it.

## PG writes S2 — prove or fix the /updates row-lock order

**Owns:** `bench/techempower/lock-stress.sh` (new), `bench/techempower/db-server.ts`, `bench/techempower/run.sh`, `bench/techempower/README.md`, `tests/link/tfb_db/**`, `tests/link/tfb_async_db/**`

- Record `EXPLAIN (ANALYZE, BUFFERS)` of the statement at 1, 20 and 500 ids against the TFB `world` table (10,000 rows, as loaded by the bench), in the async-entry section of BENCHMARKS.md.
- Stress, as a committed script, `bench/techempower/lock-stress.sh`, that prints both counts for each entry and exits 1 when either is above 0 or when a run answered no 2xx: `/updates?queries=20` at 256 connections for 60 s against `db-entry` and `async-db`, with `log_lock_waits = on` and `deadlock_timeout` at its default. Count `40P01` from both the server log and S1's counters (`db-entry` has no counters, so its count is the log's). The script starts its own Postgres cluster with `run.sh`'s settings and stops it on exit: `run.sh` makes its cluster inline and its EXIT trap stops it, so it cannot be reused. The log shows the SQLSTATE only with `%e` in `log_line_prefix`, which the script sets. CI's shellcheck step does not read `bench/`, so run `shellcheck` on it before pushing. Check the count can see a deadlock by provoking one with two `psql` sessions first. Random ids over 10,000 rows at 20 a request overlap often enough to show a deadlock if the order is not total.
- If any deadlock shows, take the locks in id order inside the UPDATE itself. A separate `select ... for update` does not work: the async pipeline gives each statement its own Sync ([`std/net/postgres-async.ts`](../../std/net/postgres-async.ts), line 77), so the SELECT is its own implicit transaction and its locks are gone before the UPDATE runs. A CTE the UPDATE does not reference is not run at all (no `LockRows` in its plan, probed on PostgreSQL 16.15). The form that locks is one statement whose UPDATE joins the CTE:

  ```sql
  with locked as (select id from world where id = any($1::int8[]) order by id for update)
  update world set randomnumber = v.r
  from (select unnest($1::int8[]) as id, unnest($2::int8[]) as r) as v, locked
  where world.id = v.id and locked.id = v.id
  ```

  Its plan runs `CTE locked -> LockRows -> Index Scan using world_pkey` before the update: one statement, one Sync, no added round trip. Record its `EXPLAIN` showing `LockRows`, re-run the stress to 0, and record the before and after req/s as 5 interleaved rounds with each side's median and spread, the A-vs-A band and the CPU model, both sides at commits `main` can reach. The lock scan is an extra index probe per id, so the cost is measured, not assumed. `TFB_UPDATE_SQL` is quoted in `bench/techempower/README.md` and matched in `tests/link/tfb_db/` and `tests/link/tfb_async_db/backend.ts`; they move with it.
- If none shows, record the plan and the zero count as the evidence. The sort in `tfbPlanUpdate` stays, since it also de-duplicates.

## PG writes S3 — record the declined cross-request write batcher

**Owns:** `std/net/postgres.ts`

`PgBatcher` merges many requests' keyed *reads* into one execution. Its write counterpart would queue keyed updates from many requests while a connection is busy, merge them into one `update ... from unnest(...)` sorted by key, and route the one result back to each request. The catch is failure isolation: one bad row or one conflict fails every request in the batch, so it needs a fallback that re-runs each request alone. It mainly pays where many small writes to one table arrive at once, which is the TechEmpower `/updates` shape more than a typical application's.

**Decided: declined.** The owner declined `PgWriteBatcher` on 2026-11-20. One failure would fail every request in the batch, and the gain is mainly in the TechEmpower `/updates` shape. This stage only records that:

- In [`std/net/postgres.ts`](../../std/net/postgres.ts), after the **Batching** paragraph, add a short paragraph. It says that `PgBatcher` is for reads only, that merging different requests' writes into one statement is left to the program, and why: failure isolation. It is doc-only: `docs/reference/` moves with it (`node scripts/gen-reference.mjs`), and `tests/self/goldens/checked/` may (`node tests/self/goldens.js --update`). No line of `std/net/postgres.ts` is pinned in `tests/` today; grep again before pushing, as CLAUDE.md's "`std/` line moves" says. The line numbers in `docs/wp68-shared-libraries.md` (anchored at `0eefa5e9`) and `docs/wp48-layout-survey.txt` are dated records and stay.
- Add one line in the async-entry section of BENCHMARKS.md. The stage's verification command does not see either text, so the PR body quotes both.

## Out of scope

- Changing `PgBatcher`, `PgBatchClock` or the read path.
- Group commit on the server side (`commit_delay`). It is a Postgres setting, not nish code.
- The 503 policy itself. That belongs to [`net-overload-queue.plan.md`](net-overload-queue.plan.md).

## Tests

- S1's counters are read by the re-run itself: a cause no counter catches shows as a Non-2xx count above the counters' sum, and the record says so.
- S2's fix, if any, is pinned by its `EXPLAIN` showing `LockRows`, the stress's zero-deadlock count recorded in BENCHMARKS.md, and `node tests/run.js tfb_` still passing.

## Verification

```bash
npm run check
npm run lint
node tests/run.js tfb_
node tests/run.js postgres
node docs/check-links.mjs
```
