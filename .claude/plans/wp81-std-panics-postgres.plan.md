---
name: WP81 — std panic-free for the PostgreSQL client
overview: std/net's PostgreSQL client holds 1127 distinct unproven, non-OOM, non-call, non-unchecked panic sites as of 071ed014 (net/postgres-carrier 153, net/postgres-async 418, net/postgres 556), mostly overflow on message-length arithmetic and index into the wire buffer. This package removes or proves them - a short or malformed server message becomes a Result, not a panic. Its first todo adds instruction-count benches for PostgreSQL message encode and decode, baselined before any site changes; no PR may raise a count. The docs/security record for std/net must be updated when a finding's code moves.
priority: 180
labels: [ready]
issue: 2134
stages:
  - id: s1-carrier-async
    title: WP81 S1 — postgres-carrier and postgres-async
    goal: The carrier and async client sites are removed or proved; the bench programs for message encode and decode land first and are baselined. Waits for WP96 S1 (#2500) for the caller contract sites of `PgAsyncPool.constructor`; WP96 S2 (#2501) for the compile-time config sites of `pgAsyncCheckCaps`.
    verification: node tests/run.js std-panics && node tests/run.js instructions && node tests/run.js performance && node tests/run.js net && node tests/run.js link && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs && node scripts/gen-reference.mjs --check && node tests/nish-cmp.js && node scripts/security-scope.mjs
    issue: 2135
    todos:
      - id: s1-bench
        content: Add instruction-count programs to bench/instructions.json (see bench/README.md, Instruction counts, and bench/run.mjs) that call the functions this package changes - PostgreSQL message encode and decode, a DataRow parse and a Bind/Execute build through postgres.ts and postgres-carrier.ts; baseline them on CI's runner before any site is changed, and take every count from CI's table, never a local run — see WP81 S1
        status: pending
      - id: s1-fix
        content: Remove or prove every site in std/net/postgres-carrier.ts, std/net/postgres-async.ts the way #2103 did (no nish:unsafe, no made-up-value guards, a Result where the failure is real, a proof where unreachable) — see WP81 S1
        status: pending
      - id: s1-security
        content: Update the docs/security std/net record (and its index row) where a fixed finding's file or line moved — see WP81 S1
        status: pending
      - id: s1-pins
        content: Regenerate the pinned std line numbers, the checked goldens and docs/reference, and add the nish-cmp DECLARED and file exit entries the PR's IR moves need — see WP81 S1
        status: pending
      - id: s1-ratchet
        content: Lower tests/std-panics.json to the new exact per-module counts and lower each instruction count that fell to CI's figure, with the before and after table in the PR body — see WP81 S1
        status: pending
  - id: s2-postgres
    title: WP81 S2 — postgres
    goal: The blocking client's sites are removed or proved. Waits for WP96 S1 (#2500) for the caller contract sites of `PgBatchTurns.constructor`; WP96 S2 (#2501) for the compile-time config sites of `pgCheckConfig`, `PgConnection.constructor`, `PgPool.constructor`, `PgBatcher.constructor`, `PgBatchClock.constructor`.
    verification: node tests/run.js std-panics && node tests/run.js instructions && node tests/run.js performance && node tests/run.js net && node tests/run.js link && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs && node scripts/gen-reference.mjs --check && node tests/nish-cmp.js && node scripts/security-scope.mjs
    issue: 2136
    todos:
      - id: s2-fix
        content: Remove or prove every site in std/net/postgres.ts the way #2103 did (no nish:unsafe, no made-up-value guards, a Result where the failure is real, a proof where unreachable) — see WP81 S2
        status: pending
      - id: s2-security
        content: Update the docs/security std/net record where a fixed finding's file or line moved — see WP81 S2
        status: pending
      - id: s2-pins
        content: Regenerate the pinned std line numbers, the checked goldens and docs/reference, and add the nish-cmp DECLARED and file exit entries the PR's IR moves need — see WP81 S2
        status: pending
      - id: s2-ratchet
        content: Lower tests/std-panics.json to the new exact per-module counts and lower each instruction count that fell to CI's figure, with the before and after table in the PR body — see WP81 S2
        status: pending
---

# WP81 — std panic-free for the PostgreSQL client

## Context

std/net's PostgreSQL client holds 1127 distinct unproven, non-OOM, non-call, non-unchecked panic sites as of 071ed014 (net/postgres-carrier 153, net/postgres-async 418, net/postgres 556), mostly overflow on message-length arithmetic and index into the wire buffer. This package removes or proves them: a short or malformed server message becomes a Result, not a panic. Its first todo adds instruction-count benches for PostgreSQL message encode and decode, baselined before any site changes; no PR may raise a count. The docs/security record for std/net must be updated when a finding's code moves.

Examples unblocked: none named; the package keeps the postgres examples buildable under strict panics.

## Rules every stage of this package follows

1. **The panic order is WP80's rule 1** ([wp80-std-panics-examples.plan.md](wp80-std-panics-examples.plan.md)): a compile error where the compiler can know (types, a caller contract, a total call), then a `Result`, and no `misuse` and no `kept` panic. A slice, index, overflow or array-length site is a proof first, and a prover gap stays counted. A wrap is spelled, never cast (`CLAUDE.md`). The compiler work is WP96 (#2499): comparisons against a constant are S1 (#2500), a fault check on a literal config is S2 (#2501).
2. Each PR lowers `tests/std-panics.json` to the new exact counts (`node tests/run.js std-panics` fails on a fall that is not written back).
3. Drop every opt-out the PR makes unneeded: the example's header comment, its `// smoke: args --allow-panics`, the guide markers and their sentences. The stale opt-out check (`node tests/run.js performance`) fails otherwise.
4. Regenerate every pinned `std/<file>.ts:LINE:COL` (`tests/link/*/expected.caps.json`, `tests/wordings/*.err`, `docs/reference/diagnostics/`; grep `std/<file>.ts:[0-9]`), the checked goldens (`node tests/self/goldens.js --update`) and the reference (`node scripts/gen-reference.mjs`).
5. Declare nish-cmp moves: `DECLARED` entries in a file of its own under `tests/nish-cmp/` for every corpus program whose IR moves, and `file: "exit"` entries for a program that flips between refused and compiled or calls a new `std/` export (the seed refuses it). Run nish-cmp locally with `MAX_ROWS` raised in an uncommitted scratch copy to see every row.
6. Performance must improve as the work goes. A PR that removes a panic site may not raise any count in `bench/instructions.json` (`CLAUDE.md`, "Definition of done"); a count that falls is lowered in that PR. Where a proof needs a slower form, teach the prover instead, as #2303 did for `new Array` lengths and slice ranges; only where that cannot be done is the raise recorded in the file's `raises`, with a measured reason (`node bench/run.mjs --instructions --update --raise <row> --why "..."`; `bench/README.md`, "Raising a baseline"). CI's `lint` job compares every row against the merge-base's file and fails on a raise `raises` does not record. Every new or lowered count is taken from the table CI's runner prints (the instructions check in the bench shard), never from a local cachegrind run, and `bench/instructions.json` is never lowered from a local run. Each PR body shows the before and after table.

## The tier each former kept panic takes

Each function below held an explicit panic the old policy kept as a caller's contract. Under WP80's rule 1 it takes one of these tiers, and none stays as `misuse` or `kept`.

- **types**, a type makes the bad value unwritable: `PgConnection.noArrayOpen`, `PgConnection.arrayStart`, `PgConnection.arrayOpen`, `PgConnection.binaryArrayStart`, `PgConnection.binaryArrayOpen`, `PgConnection.arrayEnd`, `PgConnection.bindEnd`, `PgBatcher.addInt`, `PgBatchClock.startsFor`.
- **caller contract (waits for WP96 S1 (#2500))**, the check stays in the callee as a caller contract: `PgAsyncPool.constructor`, `PgBatchTurns.constructor`.
- **compile-time config (waits for WP96 S2 (#2501))**, a fault guard the compiler runs on the literal config: `pgAsyncCheckCaps`, `pgCheckConfig`, `PgConnection.constructor`, `PgPool.constructor`, `PgBatcher.constructor`, `PgBatchClock.constructor`.
- **Result**, an error code, `null`, `false` or a `Result`: `PgAsyncResult.text`, `PgAsyncResult.isNull`, `pgAsyncSlot`, `pgAsyncConnect`, `pgAsyncSeat`, `pgAsyncSeatOf`, `PgCarrier.constructor`, `PgCarrier.attach`, `PgCarrier.request`, `PgCarrier.connection`, `PgCarrier.send`, `PgCarrier.next`, `PgCarrier.attached`, `pgCarrierTrust`, `PgConnection.received`, `PgConnection.sent`, `PgConnection.arrayElement`, `PgPool.connect`, `PgPool.connection`, `PgBatcher.addText`, `PgBatcher.takeDue`, `PgBatcher.run`, `PgBatcher.quietRun`, `PgBatchClock.started`, `PgBatchTurns.finished`, `PgBatchTurns.free`, `pgIntWindow`, `PgConnection.receive`, `PgConnection.paramIntArray`.

The types, total, `Result` and proof work starts now; a stage's caller-contract and compile-time-config sites wait for the WP96 stage named in its section.

## Stages

### S1 — postgres-carrier and postgres-async

The carrier and async client sites are removed or proved; the bench programs for message encode and decode land first and are baselined.

Sites as of 071ed014 (571): net/postgres-carrier 153, net/postgres-async 418. Kinds: index 300, overflow 171, array-length 53, panic 22, slice 20, io-exit 5.

Waits for WP96 S1 (#2500) for the caller contract sites of `PgAsyncPool.constructor`; WP96 S2 (#2501) for the compile-time config sites of `pgAsyncCheckCaps`.

Explicit panics to fix, not kept (their reasons were internal invariants or unreachable guards, not a contract the doc states): `pgAsyncAnswer`, `PgCarrier.batcher`.

### S2 — postgres

The blocking client's sites are removed or proved.

Sites as of 071ed014 (556): net/postgres 556. Kinds: overflow 314, index 139, panic 46, array-length 28, divide 16, slice 13.

Waits for WP96 S1 (#2500) for the caller contract sites of `PgBatchTurns.constructor`; WP96 S2 (#2501) for the compile-time config sites of `pgCheckConfig`, `PgConnection.constructor`, `PgPool.constructor`, `PgBatcher.constructor`, `PgBatchClock.constructor`.

Explicit panics to fix, not kept (their reasons were internal invariants or unreachable guards, not a contract the doc states): `pgFind`, `pgPutDecimal`.
