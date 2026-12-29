---
name: WP34 — the network stack, the open follow-ups
overview: All 24 WP34 stages have landed. What remains is PostgreSQL work - the async pool keeps memory on every connect, the batcher slows on colliding keys, and the bench and guide each miss a piece. RSA certificates on the TLS server moved to tls-rsa-server.plan.md.
spec: docs/wp34-network-stack.md
priority: 80
issue: 1852
stages:
  - id: s25-net-after-n5
    title: WP34 S25 — nish:net after N5, split what is left of the tcpConnect issue
    goal: The leftovers of issue 357 are either shipped or split into their own issues, and the issue is closed once tcpConnect and DNS are confirmed done.
    verification: node tests/run.js net && node tests/run.js wasi && npm run lint
    status: completed
    issue: 357
    todos:
      - id: s25-confirm-done
        content: Confirm tcpConnect and the DNS resolver in std/net/dns.ts, std/net/fetch.ts and std/net/postgres-async.ts cover the issue's client and DNS items, and say so on the issue — see WP34 S25 — nish:net after N5
        status: completed
      - id: s25-batching
        content: Measure the shipped udpSendBatch and udpRecvBatch (sendmmsg and recvmmsg, runtime/runtime-net.c) on the relay's per-tick fan-out against GSO, and either move the relay onto them or record why not; nothing new goes into runtime/ — see WP34 S25 — nish:net after N5
        status: completed
      - id: s25-split
        content: Split edge-triggered mode, timers beyond pollWait and Windows and WASI sockets into their own issues or record them as not planned — see WP34 S25 — nish:net after N5
        status: completed
  - id: s26-tls-rsa-server
    title: WP34 S26 — RSA certificates on the TLS server
    goal: Moved to its own plan, tls-rsa-server.plan.md (stage s1-rsa-server), which now holds issue 481, so it can be placed on the Roadmap beside WP71's HttpArena entry.
    verification: node tests/run.js tls && node tests/run.js ct_asm && node scripts/security-scope.mjs && npm run lint
    status: cancelled
    todos:
      - id: s26-confirm-rest
        content: Confirm P-256 key shares, session tickets and record_size_limit are done in std/net/tls and close those items on the issue — see WP34 S26 — RSA certificates on the TLS server
        status: pending
      - id: s26-rsa-sign
        content: Add RSA-PSS signing with constant-time big-number arithmetic and a Secret private key to std/crypto/rsa.ts, which today only verifies — see WP34 S26 — RSA certificates on the TLS server
        status: pending
      - id: s26-key-parse
        content: Parse an RSA private key and certificate in std/crypto/x509.ts and offer it in the server's signature algorithms in std/net/tls.ts — see WP34 S26 — RSA certificates on the TLS server
        status: pending
      - id: s26-record
        content: Add Wycheproof signing vectors, a ct_asm fixture, and update docs/security/crypto-rsa.md and docs/security/tls.md with their README rows — see WP34 S26 — RSA certificates on the TLS server
        status: pending
  - id: s28-async-reconnect-leak
    title: WP34 S28 — pgAsyncConnect keeps about 10 KB per connect in its caller's memory
    goal: A program that reconnects a PgAsyncPool connection thousands of times from one loop in main holds its resident set flat, whether the connect works, is refused or fails its handshake.
    verification: node tests/run.js std_postgres_async && npm run check && npm run lint && node scripts/security-scope.mjs
    status: completed
    issue: 1325
    todos:
      - id: s28-test
        content: Add a tests/link case that measures the resident set across thousands of connects (refused, and accepted then released with reusable false), and show it fails on main, since Arena.used does not see the growth — see WP34 S28
        status: completed
      - id: s28-fix
        content: Make pgAsyncConnect reuse or free what one connect allocates, with every copy of the password and proof material still wiped — see WP34 S28
        status: completed
      - id: s28-record
        content: Record the finding in docs/security/postgres.md with its before and after figures, update its count in docs/security/README.md and the memory notes in the module header and the guide — see WP34 S28
        status: completed
  - id: s27-batcher-collide
    title: WP34 S27 — PgBatcher per-key cost for colliding int keys stays flat
    goal: From 1,024 to 65,536 colliding int keys the per-key cost stays flat within the noise band with no other workload slower than its band, the guide says so without an exception, and the guide points at the live conduit scenario.
    verification: node tests/run.js std_postgres_batch && node bench/postgres/batch-scale.mjs --validate && node scripts/gen-reference.mjs --check && npm run lint
    status: pending
    issue: 1165
    todos:
      - id: s27-collide
        content: Lower the collider cost in PgBatcher in std/net/postgres.ts, with an interleaved before and after table that shows no workload slower than its band — see WP34 S27
        status: pending
      - id: s27-take-sizing
        content: Size take's table and run arrays from the requests the take binds rather than the backlog, and make the guide and docs/security/postgres.md say the same — see WP34 S27
        status: pending
      - id: s27-guide
        content: Make the Large batches paragraph and the collision note in docs/guide/using-nish/postgres.md true by the fix, and give or link the other lengths of the int4 and int8 array table — see WP34 S27
        status: pending
      - id: s27-tests
        content: Assert that the live colliding case collides, that each batchscale case is one execution with 0 waiting, and make batch-scale.mjs count its own keys and compare the flatness ratio with its band — see WP34 S27
        status: pending
      - id: s27-conduit
        content: Point the guide at the live suite's conduit scenario for the article list through a pool (issue 947, stage s30) — see WP34 S27
        status: pending
  - id: s29-bench-qps
    title: WP34 S29 — queries per second in the PostgreSQL Measured lines
    goal: bench/README.md's PostgreSQL section gives queries per second with median, IQR and band for every workload from one full 12-round run, one Measured line per workload, and says the server sets that figure.
    verification: node docs/check-links.mjs && npm run lint
    status: completed
    issue: 948
    todos:
      - id: s29-run
        content: Run bench/postgres/run.mjs for the full 12 rounds against PostgreSQL 18 and keep its whole output — see WP34 S29
        status: completed
      - id: s29-readme
        content: Replace the figures table and the prose that quotes it with that run's, qps IQR and band included, and add one Measured line per workload — see WP34 S29
        status: completed
  - id: s30-conduit-carrier
    title: WP34 S30 — the guide's carrier runs the Conduit article list
    goal: Built as the s27-conduit todo of S27, because both edit the same guide page; the pull request closes issue 947 too.
    verification: node docs/check-links.mjs
    status: cancelled
    issue: 947
---

# WP34 — the network stack, the open follow-ups

**Run:** defaults

## Context
All 24 of 24 roadmap stages have landed (the crypto kernels, TLS 1.3 server and client, HTTP/1.1 to HTTP/3, WebTransport, the relay, the phase-two builtins) — see [the design note](../../docs/wp34-network-stack.md). No roadmap box is open. Design note: [docs/wp34-network-stack.md](../../docs/wp34-network-stack.md). Four issues were open when the plan was refined on 2026-12-25: #1165, #1325, #948 and #947. #357 (S25) is closed.

## Decisions

- **2026-11-25, owner (#1852):** signed off; agents may build this plan.
- **2026-12-21, owner (#1165):** lower the collider cost (a smaller probe bound, a seeded hash or another strategy) and re-measure 1,024 to 65,536 keys, with the in-scope cleanups. The PR carries an interleaved before and after table with no workload slower than its band, and the guide's "flat" line is made true by the fix rather than qualified.
- **2026-12-21, owner (#947):** point the guide at the live `conduit` scenario. The carrier keeps its `pg_sleep` query and gets no new route.
- **2026-12-25, refinement:** S30 is built inside S27, because both edit `docs/guide/using-nish/postgres.md`. S28 merges before S27 starts, because both edit the guide page and the security record, and may both edit `std/net/postgres.ts`. S29 is independent.
- **2026-12-29, refinement (main at b7bcd356):** S28 (#4082) and S29 (#4071) are merged, so S27 is the only stage left and waits for nothing. `tests/shard-costs.json` and `tests/runner-costs.json` leave its `Owns`, because #4422 and #4381 are changing them: the stage does not re-measure costs. It may still add the entry that registers a file it creates. Goal, scope, criteria and the decisions above are unchanged.

**Shared (append-only):** none

**Generated:** `tests/self/goldens/**`, `docs/reference/**`, `scalar.config.json`, `examples/break-web/help.ts`, `docs/site/break/**`, `examples/gfx/demos/manifest.json`

## WP34 S25 — nish:net after N5, split what is left of the tcpConnect issue
#357 lists what N5 scoped out. `tcpConnect` is exported and used by `std/net/dns.ts`, `fetch.ts` and `postgres-async.ts`, and `std/net/dns.ts` exists, so the "Nish client" and "DNS" items look done (the lead should confirm; `docs/security/dns.md` and `fetch.md` exist). Batching has shipped: `udpSendBatch` and `udpRecvBatch` (`runtime/nish.d.ts:2217` and `:2252`, over `sendmmsg` and `recvmmsg` at `runtime/runtime-net.c:3440` and `:3499`), so what is left of it is whether the relay's fan-out uses them, measured against GSO. Still unplaced: edge-triggered mode, timers beyond `pollWait`, Windows and WASI sockets. The issue itself says to split them when one is picked up.

### Decision needed — close #357 or keep it as the umbrella
1. **Close #357 as done for tcpConnect, DNS and batching, and open one issue per remaining item (edge-triggered mode, timers beyond `pollWait`, Windows sockets, WASI sockets), each with its own bound and test (Recommended).** The issue itself says to split them; one issue per item keeps each one's scope, bound and evidence reviewable.
2. Keep #357 open as the umbrella and work the items under it.

Either way the relay's fan-out moves onto `udpSendBatch` only with an interleaved table (5 or more rounds, each side's median and spread, the A-vs-A band, the CPU model) that shows it outside the band against GSO; nothing new goes into `runtime/`.

If this is skipped, the stage takes option 1.

## WP34 S26 — RSA certificates on the TLS server

**Moved** to [`tls-rsa-server.plan.md`](tls-rsa-server.plan.md), which holds #481 now: HttpArena mounts an RSA-2048 pair, so every TLS profile of [WP71](../../docs/wp71-httparena.md) waits on it, and it is placed on the Roadmap after WP71. The text below is the record of what was planned here.

#481 lists four server gaps. On main three look done: secp256r1 key shares (roadmap T1 row, #1449), session tickets (`std/net/tls/ticket.ts`, `docs/security/tls.md` resumption) and `record_size_limit` (WP39 G3). What stays: the server signs only with P-256 ECDSA, and `std/crypto/rsa.ts` says it is verification only. That needs RSA-PSS signing with constant-time big numbers, a new crypto lane with its own vectors and audit. Acceptance from the issue: an RSA-certificate server accepted by `curl` and Chrome, plus Wycheproof vectors and a `docs/security/` record. Client authentication stays out of scope. Reads: `docs/security/crypto-rsa.md`, `docs/security/tls.md`.
Likely files: `std/crypto/rsa.ts`, `std/crypto/x509.ts`, `std/net/tls.ts`.

## WP34 S28 — pgAsyncConnect keeps about 10 KB per connect in its caller's memory
Issue #1325. **Owns:** `std/net/postgres-async.ts`, `std/net/postgres.ts`, `tests/link/std_postgres_async*/**`, `tests/std-panics.json`, `tests/suite/link.js`, `tests/suite/net.js`, `tests/shard-costs.json`, `tests/runner-costs.json`, `tests/nish-cmp/pg-async-connect-memory.js`, `docs/security/postgres.md`, `docs/security/README.md`, `docs/guide/using-nish/postgres.md`, `bench/instructions-exempt.txt`

**Depends on:** nothing.

Probed at c84ac3eb with `build/nish`, 3,000 cycles in one loop in `main`:

| program | peak resident set |
| --- | ---: |
| `spawn(backend(...))`, a bare `tcpConnect`, `netClose` | 13.5 MB |
| `pgAsyncConnect` to a port that refuses | 32.7 MB |
| `pgAsyncConnect`, one query in a task, `pgAsyncRelease(…, false)` | 32.8 MB |

So a connect keeps about 10 KB whether or not it works, and the query and the backend are not the cause. `Arena.used()` read in the same loop moves by under 40 bytes a cycle, so a test on it would pass today. The memory is what `pgAsyncConnect` allocates for each slot: the `PgConnection`, its buffers and the startup's strings.

- **The test comes first** and fails on `main`: a `tests/link` case that reads its own resident set (as an existing link case or check in `tests/suite/` does; reuse that mechanism) after a warm-up and again after thousands of connects, on both the refused path and the accepted one. It allows a stated slack well under one connect's 10 KB times the cycles. A platform with no such reading prints the same line without measuring.
- **The fix** is in `std/`, not in `runtime/` or `src/`. Either the pool keeps one handshake connection and resets it for each slot, or the handshake runs in a region that is freed. Prefer the one that adds no public name. If `PgConnection` needs a reset it is not exported from the guide's surface.
- **Secrets.** Every path that wiped the password copy, the nonce and the SCRAM intermediates still does, before the memory is reused or freed, and a failed startup does too.
- **PG-34 stays as it is**: a query awaited in `main` keeps about 9 KB, and the answer is still to run it in a task.
- `scripts/ci-scope.mjs` names `std/postgres.ts`, which moved to `std/net/`, so `postgres-live` may not run on this pull request. Run `node tests/postgres/live/run.mjs` against PostgreSQL 18 by hand and give its summary line in the PR body. The script itself is outside this stage.

## WP34 S27 — PgBatcher per-key cost for colliding int keys stays flat
Issues #1165 and #947. **Owns:** `std/net/postgres.ts`, `tests/link/std_postgres_batch*/**`, `tests/postgres/live/live.ts`, `tests/postgres/live/run.mjs`, `tests/postgres/live/expected/**`, `bench/postgres/batch-scale.mjs`, `bench/postgres/batch-scale.ts`, `tests/std-panics.json`, `tests/suite/link.js`, `tests/suite/net.js`, `tests/nish-cmp/pg-batcher-collide.js`, `docs/guide/using-nish/postgres.md`, `docs/security/postgres.md`, `docs/security/README.md`

**Depends on:** nothing. S28 merged as #4082 on 2026-12-26.

On main at 61011739, PostgreSQL 18.6, `bench/postgres/batch-scale.mjs` put the per-key wall time from 1,024 to 65,536 keys at 1.13x for spread keys, 1.48x for dense ranges and 2.30x for colliding ones (2,799 to 6,428 ns, band 35 percent). Each request probes at most `PG_BATCH_PROBES` (1024) slots, so the cost is linear, not flat.

- **The fix** is the worker's choice among a smaller probe bound, a seeded hash and another collision strategy, decided by measurement. What holds whichever is taken: a request's work stays bounded whatever the keys; every request is still answered with its own key's rows; and the two dense ranges and the seeded offsets of `link/std_postgres_batch_scale` still bind each key once. A key bound again costs the server a lookup, so a smaller bound is measured with the server in the loop, repeats included.
- **The evidence** is one interleaved before and after table: 5 or more rounds, every mode and size of `batch-scale.mjs`, each side's median and spread, the A-vs-A band and the CPU model. Colliding keys from 1,024 to 65,536 come within the band, and no cell is slower than its band. If no strategy meets both, the stage stops with `Blocked:` and the table: the owner decided the guide is not to be qualified again.
- **Sizing.** `take` calls `grow` with the whole backlog, up to `maxRequests`, before it knows where `maxBytes` stops the take. It sizes its arrays from the requests it binds, and the guide's "memory grows with the largest take so far" and the paragraph in `docs/security/postgres.md` that says the arrays grow to the largest take the `add` calls queued both say what the code then does.
- **Done already**, so not in the diff: the `pgIntHash` comment and the garbled security sentence of the issue were corrected before this refinement. The comments and PG-17 change only where the fix changes what they say.
- **Tests.** The live colliding case asserts that its keys share a hash through something observable (the count of keys bound), not through a comment. Every `batchscale` case checks that one execution answered it and that 0 wait. The bench's `keys` figure comes from the answers counted, not from the arguments, and the run says whether the flatness ratio is inside its band.
- **The guide.** The Large batches paragraph loses its exception, and the note on colliding keys under "Batching keyed reads" agrees with it. "Binary integer array parameters" shows only 1,000 elements: add 10, 100 and 10,000 from a run of `bench/postgres/arrays.mjs`, or link to where the full table lives. Beside the link to `tests/postgres/carrier.ts`, say that the live suite's `conduit` scenario (`tests/postgres/live/live.ts`) runs the article list: SCRAM, one prepared statement, pipelined, rows printed.

## WP34 S29 — queries per second in the PostgreSQL Measured lines
Issue #948. **Owns:** `bench/README.md`, `bench/postgres/run.mjs`

**Depends on:** nothing.

`run.mjs` already prints qps max, median and IQR for each side, and its band. `bench/README.md` has a median-only qps column from an older run and already says the server sets the figure. What is missing is the spread beside it and a `Measured:` line for each workload.

- One full run, `--rounds 12`, after `bash bench/postgres/setup.sh`. `setup.sh` clones a public GitHub repository with `git`, which works in a cloud container although `curl` to the same address is refused.
- The figures table is replaced whole, with that run's machine, versions and commit, so no row mixes two runs. Prose under it that quotes the old run's figures is updated or says which run it quotes. The Callgrind and strace paragraphs keep their own runs' figures.
- `docs/BENCHMARKS.md` is not touched: open pull requests hold it.
- If the machine is too noisy to say anything (a band wider than the differences it reports), the table says so; the run is not repeated until it looks better.

## Acceptance criteria

1. A program that calls `pgAsyncConnect` 3,000 times in one loop in `main`, to a port that refuses, ends with a peak resident set within 3 MB of the same program at 300 calls.
2. The same holds for connects that succeed, each followed by one query and a release that closes the connection.
3. `node bench/postgres/batch-scale.mjs` against PostgreSQL 18 reports the colliding keys' per-key wall time at 65,536 over 1,024 as inside its noise band.
4. A `PgBatcher` with thousands of requests waiting whose `maxBytes` stops each take after a few keeps its memory to the size of those takes, not of the backlog.
5. A reader of the PostgreSQL guide page finds that a take's cost per request stays flat with no exception for colliding keys, finds array timings at more than one length or a link to them, and is pointed at the live `conduit` scenario for the article list.
6. A reader of `bench/README.md` finds queries per second with median, IQR and band for `pk`, `list` and `insert` on each side, one `Measured:` line per workload, and the statement that the server sets that figure.
