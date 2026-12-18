---
name: Read ring receives in place, and feed the http1 parser without a scratch copy
overview: A request on a NET_LISTEN_RING connection is copied three times before the http1 parser sees it — ring buffer to the connection's rbuf (receives under NR_VIEW_MIN, 1024 bytes), rbuf to the server's scratch array (netRead), scratch to the parser's input (Http1Connection.feed). This plan makes the server read straight into the parser's input and lets every ring receive be read in place as a view, so the bytes are copied once, ring to parser, with no new language surface and the view lifetime rules of NURING-63 unchanged.
stages:
  - id: read-tests
    title: net read in place S1 — split-request and short-read tests on ring and epoll
    goal: tests/run.js drives the http1 server on a NET_LISTEN_RING listener and on epoll with requests split at every byte offset, pipelined requests split across receives, and a seeded random split, and checks netRead with short len and off above 0 on a ring connection, all passing on main as it is.
    verification: node tests/run.js net_read_split && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs
    todos:
      - id: split-program
        content: Add tests/link/net_read_split/split.ts, a self-spawning parent and child that serves http1 on ring and on epoll and answers every split of three requests — see Stage S1
        status: pending
      - id: split-check
        content: Add the tests/run.js section for net_read_split with a timeout, the rings-refused skip, and the reverted-guard run named in the PR — see Stage S1
        status: pending
      - id: short-read-check
        content: Add a ring netRead case with len 1..7 and off above 0 over a receive of 100 and of 2000 bytes to split.ts — see Stage S1
        status: pending
  - id: h1-read-into-parser
    title: net read in place S2 — Http1Server reads into the parser's input
    goal: Http1Server.readable reads each connection's bytes with netRead straight into the free tail of that connection's Http1Parser input, so the scratch-to-parser copy goes on every transport, with parse results and limits byte for byte as before and no per-connection buffer grown past what the bytes need.
    verification: node tests/run.js http1 && node tests/run.js net_http && node tests/run.js net_websocket && node tests/run.js net_read_split && node tests/run.js net_handler && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs && node scripts/gen-reference.mjs --check && node tests/self/goldens.js checked && node tests/nish-cmp.js --candidate build/self/compile && node tests/nish-cmp.js --candidate build/self/compile --no-sidecars && node examples/break-web/build.mjs --check
    todos:
      - id: parser-window
        content: Add the reserve and commit window to Http1Parser in std/net/http1-codec.ts, committing through the same scan tryFeed runs — see Stage S2
        status: pending
      - id: conn-fill
        content: Add Http1Connection.fillFrom in std/net/http1-server.ts that reads into the window and parses, keeping feed's unpark, limits and pipelining and leaving the WebSocket state on feed — see Stage S2
        status: pending
      - id: readable-loop
        content: Switch Http1Server.readable to fillFrom and keep its short-read stop correct when the window, not the socket, ran out — see Stage S2
        status: pending
      - id: h1-generated
        content: Add a tests/link/net_http1_commit_window case that a commitInput past the reserved room refuses, failing with the guard reverted, and update docs/security/http1-codec.md for the new window — see Stage S2
        status: pending
      - id: h1-regen
        content: Regenerate docs/reference, the checked goldens, nish-cmp DECLARED entries and the pinned std/net line numbers until every --check in the stage verification exits 0 — see Stage S2
        status: pending
      - id: h1-measure
        content: Measure bench/http-server-ring/callgrind.sh at 64 and 10000 connections and an interleaved 5-round wall run with --base; done when the PR body holds both tables with medians, spread and the A-vs-A band — see Measurement
        status: pending
  - id: ring-views-all
    title: net read in place S3 — every ring receive is a view
    goal: runtime-net.c keeps a ring receive of any size in its provided buffer as a view when the caps allow, so nish_net_read copies it once into the caller's array and an rbuf is allocated only for spilled or over-cap bytes, with NURING-63's lifetime, the half-ring keep cap and the ENOBUFS parking unchanged and measured.
    verification: node tests/run.js uring && node tests/run.js net_ring && node tests/run.js net_read_split && node tests/run.js net_http_server_ring && node tests/run.js net_handler && node tests/run.js c-symbols && node tests/run.js budget && node bench/runtime-copies/run.mjs --instructions --base-compiler <main's build/nish> && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs
    todos:
      - id: floor-sweep
        content: Build four compilers with NR_VIEW_MIN edited to 0, 128, 256 and 1024, measure each with bench/runtime-copies and callgrind.sh at 64 and 10000 connections, and record the table and the floor picked — see Stage S3
        status: pending
      - id: view-path
        content: Change nr_view_receive and nr_dispatch in runtime/runtime-net.c so the chosen floor applies and rbuf is not allocated while a connection's bytes are all views — see Stage S3
        status: pending
      - id: view-tests
        content: Rewrite the netviews asserts the floor change flips and add uring-test.c modes for small views, views with ENOBUFS parking, a read after hangup with views held, and views past the NR_VIEWS cap — see Stage S3
        status: pending
      - id: view-records
        content: Update docs/security/net-uring.md NURING-63, docs/wp63-iouring-net.md, bench/runtime-copies/README.md, the NET_TEXT_BUDGET row and docs/BENCHMARKS.md — see Stage S3
        status: pending
---

## Context

On a connection a `NET_LISTEN_RING` listener accepted, a request reaches the http1 parser through three copies:

| # | Copy | Where |
| --- | --- | --- |
| 1 | ring provided buffer → `nr_conn.rbuf` (receives under `NR_VIEW_MIN` = 1024, or any receive behind queued bytes) | [`runtime/runtime-net.c`](../../runtime/runtime-net.c) `nr_dispatch`, `nr_view_receive` (~1729, ~1918) |
| 2 | `rbuf` (or a view) → the server's scratch array (`config.chunkSize`, 16384) | `nish_net_read` (~3024) via `nr_read` (~2252) / `nr_read_views` |
| 3 | scratch → `Http1Parser` input (`http1Append` → `http1Reserve` + `tryCopyBytes`) | [`std/net/http1-server.ts`](../../std/net/http1-server.ts) `Http1Server.readable` → `Http1Connection.feed`; [`std/net/http1-codec.ts`](../../std/net/http1-codec.ts) `http1Append` (~681) |

Receives of 1024 bytes or more already skip copy 1: they stay in the provided buffer as views (`nish_uring_keep`), read once by `nr_read_views`, and given back on the last byte (`nish_uring_give`). `pollWait` spills every unread view into its connection's rbuf before it waits, so a buffer is never kept past the program's next wait; a close drops its views (NURING-63, [`docs/security/net-uring.md`](../../docs/security/net-uring.md)). The 1024 floor came from the "large ring receive read in place" cut in [`bench/runtime-copies/README.md`](../../bench/runtime-copies/README.md): `ring-100` paid +35 Ir for the size test on a path that still copied, and no small-view cost was measured.

## Measurement

The rig (Xeon 8260, 1 vCPU) cannot be reached from the cloud session that wrote this plan, because no computer is attached. The figures below are callgrind runs in that container: build/nish at 5b20954c, `bench/http-server-ring/callgrind.sh`, plain GET with a short body, per request = (run N2 − run N1) / (N2 − N1). They count instructions and simulated D1/LL misses. They do not measure cycles on the rig, and the rig A/B is an acceptance criterion the user runs.

| Connections | Process Ir/req | runtime self Ir/req | malloc+free Ir/req | all memcpy Ir/req |
| --- | ---: | ---: | ---: | ---: |
| 64 (N1 2000, N2 12000) | 9,397.8 | 868 | ≈0 | 141 |
| 10,000 (N1 20000, N2 60000) | 9,711.5 | 872.1 | 273.5 | — |

The read path's three copies, per request, at either connection count:

| Copy | memcpy Ir/req | D1 misses/req |
| --- | ---: | --- |
| 1 ring → rbuf (`nr_pump`, `nr_dispatch` inlined) | 12 | ~1.0 read, ~1.5 write |
| 2 rbuf → scratch (`nish_net_read`) | 12 | ~1.1–1.5 read |
| 3 scratch → parser (`Http1Connection.feed`) | 12 | ~0.9–1.0 write |
| **total** | **36 (≈0.4% of process Ir)** | **≈4.5–5** |

What this says:

- **Copies cost little as instructions.** They are about 36 Ir of about 9,400. On the rig, what they cost is the cache lines they touch: the rbuf and the scratch array are extra lines per request, and at 10,000 connections each connection's rbuf is its own cold line. Removing copies 1 and 3 takes away both, and the rbuf allocation as well. Only the rig can say what that is worth in cycles.
- **The rig's hot lines are not copies.** `ur_service`'s slot `st` check, `nr_dispatch`'s `c->open` and `nish_uring_queued` are loads from per-connection records. This plan does not touch them, and they are a separate plan. See Out of scope.
- **The malloc at 10,000 connections comes from the send path, not the read path.** It is 273.5 Ir/req, about 0.5 malloc and 0.5 free of `UR_CHUNK` (8192) per request: `ur_record` mallocs when `r->pool` is empty, and `ur_pool_cap` is clamped to `UR_SENDPOOL_MAX` 128 against 10,000 live connections (`runtime-uring.c` ~410, ~1340; NURING-41). That is likely a large share of the rig's ~340 memcpy/malloc samples. The read path mallocs once per connection (`nr_rbuf_take_sz`) and zero times per request. See Out of scope.

## Approach

**Answers to the brief's questions:**

1. **Lower NR_VIEW_MIN, or a lend API?** Lower the floor (Stage S3), together with reading into the parser (Stage S2). Together they make the bytes go ring → parser in one copy, with no API change. A lend API (`withReceived(fd, (bytes: readonly u8[]) => …)`) would at most save that last copy of about 12 Ir. The parser needs contiguous bytes that outlive the callback: request spans, and a head split across receives. So in every case but a whole request in one receive, it copies anyway.
   - **ENOBUFS, lowering the floor.** A view is still held only until the program's next wait. `pollWait` spills it, so nothing is held across a pass. Inside one `nr_pump` (up to 64 rounds), more buffers can sit as views than today. That is bounded by `nish_uring_keep`'s half-ring cap and `NR_VIEWS` (512) per set. Past either cap a receive is copied as it is today, and a ring that runs dry parks its receives FIFO (NURING-61). So the change can raise ENOBUFS parking under a burst. Stage S3 measures the parked count at 10,000 connections before and after.
   - **ENOBUFS, a lend API.** It would add a hold the runtime cannot bound: the app holds the buffer for as long as its callback runs. So it is not proposed.
2. **How long a view lives, and who returns it.** A view lives from its receive until its last byte is read (`netRead` gives it back), until the program's next wait (spilled into rbuf), or until close (dropped). The app never holds a view. It holds its own array. This is NURING-63 unchanged.
3. **How Nish exposes borrowed bytes.** It doesn't need to, for this plan. `netRead` keeps its signature and meaning. If a lend API is ever wanted, the precedent is `Cursor.withRecord` (`docs/LANGUAGE.md` → "A lent record view stays in its reader", NL2842, `src/shm-window.ts`): a callback-scoped `readonly u8[]` the checker refuses to let escape, emptied after return. A copy-on-demand fallback is what spilling already is. Recorded as a decision under Stage S3, not built.
4. **A request split across two buffers.** The receives become views in order, or bytes queued in rbuf behind a spill. Each `netRead` appends its part at the parser's input end, and the parser answers `HTTP1_NEED_MORE` until the head is complete. A view read only partway keeps its offset. A view behind queued rbuf bytes is read after them (`nr_read`'s order). Stage S1 pins every split offset on both transports, so S2 and S3 have to keep it.
5. **Tests today, and what is missing.**
   - **Today:** `tests/runtime/uring-test.c` modes `netviews` (≥1024 receives, 7-byte reads, behind a short receive, pollWait, close, a listener's close, a 4 MiB stream), `viewcap` (`-DNR_VIEWS=4`), `keep`, `nobufs`, `parked`, `hupheld` and `netwrite`, plus the `tests/link` programs `net_ring_*`, `net_handler_ring`, `net_http_server_ring` (100 connections, one GET each), `net_http1_*_feed_window`, and `net_http_server_steps_split` / `net_handler_steps_split`. The last two are about step fields, not byte splits.
   - **Missing:**
     - a request split at every byte offset through the server, on ring and on epoll;
     - pipelined requests split across receives;
     - a seeded random split;
     - `netRead` with a short `len` or `off` above 0 on a view;
     - small views;
     - views together with ENOBUFS;
     - a read after hangup while views are held;
     - more connections than `NR_VIEWS` in one pump.

     Stages S1 and S3 add these. No byte-boundary fuzz exists in `tests/differential/fuzz.js`. S1's seeded random split is the fuzz case, run with a fixed seed in CI and a `--seed` switch for local runs.

**Why S2 is in std and not in the runtime.** Copy 3 is also on epoll, and on every other `Http1Connection` caller that reads from a socket. Moving the read into the parser's window removes it on every transport, and makes S3's view the one copy left on ring.

**Memory.** S2 must not give each connection a 16 KiB parser input to read into. That would cost 160 MiB at 10,000 connections. It reads into the free tail (`HTTP1_FIRST_INPUT` = 1024 for a fresh parser). It grows by the parser's existing doubling only when the tail is full and the request is not complete. It never grows past `HTTP1_MOST_INPUT`, or past what `inputRoom` allows today.

## Stage S1 — split-request and short-read tests

**Owns:** `tests/link/net_read_split/**`
**Shared (append-only) used:** `tests/run.js`

- `tests/link/net_read_split/split.ts` follows `tests/link/net_http_server_ring/ring.ts`'s shape. The program starts itself as a child, which serves `Http1Server` once on a `NET_LISTEN_RING` listener (`tcpListenFlags` flag 8) and once on a plain listener. The parent connects over loopback (`tcpConnect` holds `TCP_NODELAY`, so each small write goes out on its own) and sends:
  - one `GET` with a 300-byte head, split into two writes at every offset 1..len−1, with a short pause between the writes so they arrive as two receives;
  - two pipelined requests split at every offset;
  - a `POST` with a 3000-byte body split at a seeded random set of offsets. The seed is printed, and `--seed N` reruns it.

  Every response is checked byte for byte against the unsplit run's.
- **The split must really be two receives.** A green run where the kernel coalesced the two writes proves nothing. The child also runs a raw `netRead` loop (no parser) for ten offsets and counts the reads that returned bytes. The check fails by name if any of them is not two. The pause is 20 ms; raise it if that fails on CI, and never make the count a skip.
- **A WebSocket frame split at every offset** after an upgrade, on both listeners, if `Http1Server`'s upgrade path is reachable from the program (`tests/link/net_http_server_ws` shows how). If it is not, the S1 PR says so, and S2 cites `net_websocket*` for that path.
- The same program checks short reads on ring. A client writes 100 bytes and then 2000 bytes. The child reads them with `len` 1..7 and `off` above 0 into a larger array and checks that the bytes and their order match what was written.
- The `tests/run.js` section builds it with `spawnNish`, gives the run `timeout: 180000`, counts exit 2 plus "rings refused" as a skip, and asserts on exit status and fixed stdout lines (`CLAUDE.md`: never on a tool's message text).
- **Proving the case has teeth (definition of done):** with a one-line local edit to `http1Append` that drops the last byte of each feed, the split check must fail. Name the edit in the PR body, and do not commit it. S2 replaces that path, so S2 repeats the proof against its own `commitInput` (drop the last committed byte) and names it in its PR body.

## Stage S2 — Http1Server reads into the parser's input

**Owns:** `std/net/http1-codec.ts`, `std/net/http1-server.ts`, `docs/reference/net/http1-codec.md`, `docs/reference/net/http1-server.md`, `docs/reference/index.md`, `tests/self/goldens/checked/**`, `tests/link/net_http1_*/**`, `docs/guide/using-nish/standard-library.md`, `docs/wp48-layout-survey.txt`, `docs/wp68-shared-libraries.md` (both pin `std/net/http1-server.ts` lines), `docs/security/http1-codec.md`, `docs/security/http-server.md`
**Shared (append-only) used:** `tests/run.js`, `tests/nish-cmp.js`, `docs/BENCHMARKS.md`; by row: `docs/security/README.md`, `bench/instructions.json`

Sketch (the worker settles names against the module's conventions):

```ts
// std/net/http1-codec.ts, on Http1Parser
/** Makes room for at least `want` more input bytes, within the parser's input cap; returns the room now free at `inputEnd()`, or 0 when the cap is reached. */
reserveInput(want: i32): i32
/** The input array; the bytes at `inputEnd()` and after are free to write. Valid until the next call on the parser. */
inputBytes(): u8[]
/** Where the next byte goes. */
inputEnd(): i32
/** Takes `n` bytes already written at `inputEnd()` as fed: the same scan, limits and verdicts `tryFeed` gives the same bytes. */
commitInput(n: i32): Result<i32, i32>   // match tryFeed's result type

// std/net/http1-server.ts, on Http1Connection
/** Reads up to the connection's input room from `fd` straight into the parser and parses it; returns netRead's count (0 hangup, -11 empty, <0 error). */
fillFrom(fd: i32): i32
```

- `commitInput` shares one code path with `tryFeed`'s scan after the copy, so the two cannot drift. `tryFeed` becomes reserve, copy, commit.
- `fillFrom` keeps `feed`'s checks in the same order: `inputRoom`, `unpark()` before the parse, the pipelining hold, timers, and what happens when the connection is lent a buffer between requests (the constructor comment at http1-codec.ts ~429).
- **WebSocket state.** `feed` hands bytes to `ws.feed` when `state === H1_S_WEBSOCKET` (`std/net/http1-server.ts` ~1470), and `inputRoom` measures the decoder there. `fillFrom` only reads into the parser. In WebSocket state `readable` keeps today's path: `netRead` into scratch, then `feed`. `net_http_server_ws` and `net_websocket*` must still pass.
- **The new failing path.** A `commitInput` count past the reserved room, or below 0, answers the parser's invalid-window error and takes no bytes. A new `tests/link/net_http1_commit_window` case reaches it and fails with the guard removed. `docs/security/http1-codec.md` gets the window as a row citing that case. If the record's counts change, update its `docs/security/README.md` row (shared, that row only).
- **`bench/instructions.json`'s `std-http1` row** may fall; lock a fall in with `--update` (shared, that row only). A rise is a stop: report it, do not record a raise.
- `Http1Server.readable` stops on a short read only when the read was short of the free tail and the tail was the socket's limit. A read that filled a small tail loops, as `n === want` does today. Check that an epoll pipelined burst does not add a `read` syscall answering -11 per request. Put the strace count before and after in the PR body.
- Who reads it: `git grep` every caller of `feed` and `chunkSize` (the TLS server and `std/net/serve.ts` included). Leave a caller on `feed` where it reads decrypted bytes from somewhere other than a socket, and say so in the PR.
- The public methods each get a doc comment, `@param` and `@returns`, and are run through `node scripts/gen-reference.mjs`. Check `docs/guide/using-nish/standard-library.md`'s http1 text against them.
- After `std/` moves, also regenerate:
  - `node tests/self/goldens.js --update`;
  - nish-cmp `DECLARED` entries for each corpus program whose IR moves, with the PR's release-note words; read its skip line (it needs `NISH_BOOTSTRAP`, which the session start sets), and rerun with `--no-sidecars` before concluding a wasm32 program did not move;
  - any `std/net/http1-*.ts:LINE:COL` pin (`git grep` across `tests/` and `docs/`; today only `docs/wp48-layout-survey.txt` and `docs/wp68-shared-libraries.md` cite these files);
  - `node examples/break-web/build.mjs --check`.

## Stage S3 — every ring receive is a view

**Owns:** `runtime/runtime-net.c`, `tests/runtime/uring-test.c`, `tests/runtime-budgets.js`, `docs/wp7-runtime.md`, `docs/security/net-uring.md`, `docs/wp63-iouring-net.md`, `bench/runtime-copies/**`, `docs/security/runtime.md`, `docs/h3-multicore.md`, `docs/wp42-multicore-server.md`, `docs/wp45-name-resolution.md` (they pin `runtime/runtime-net.c` lines, the highest at 1042; S3's edits start at the `NR_VIEW_MIN` define at 1508, so these move only if S3 edits above it)
**Shared (append-only) used:** `tests/run.js`, `docs/BENCHMARKS.md`; by row: `docs/security/README.md`, `bench/instructions.json`; the `netviews` claim line in `tests/run.js`

- **Floor sweep first.** `scripts/build.sh` passes no `-D` to `runtime-net.c`, and neither bench takes a define. So build four compilers, each from a scratch worktree of the branch base with the `#define NR_VIEW_MIN` line (`runtime/runtime-net.c:1508`) edited to `0`, `128`, `256` and `1024`, and none of the edits committed. The `uring-test.c` modes can take `-DNR_VIEW_MIN=…` directly, as `viewcap` takes `-DNR_VIEWS=4`. For each compiler, measure:
  - `bench/runtime-copies/run.mjs --instructions --base-compiler <main>`, cases `ring-100` and `ring-65536`;
  - `bench/http-server-ring/callgrind.sh` at 64 and 10,000 connections, reading Ir/req, D1/LL misses and malloc+free per request;
  - the ring's parked-receive (ENOBUFS) figures, `parked_peak` and `nobufs_s`, from `bench/http-server-ring/run.sh --uring-stats` at 10,000 connections. That needs its load generator and a host where rings are allowed. If the container cannot run it, the PR says the figure was not measured, and it goes to the owner's rig A/B. It is never estimated.

  Pick the lowest floor at which no row rises past the A-vs-A band. If 1024 wins, the stage still lands its tests and records the result, with the README row as the answer.
- **The change.** `nr_view_receive` takes a receive at or above the chosen floor whenever the keep and `NR_VIEWS` caps allow. `nr_dispatch` stops growing rbuf for a receive it views. `nr_rbuf_take_sz` runs only when bytes have to be queued: on a spill, past a cap, or for a receive behind queued rbuf bytes. Byte order stays as `nr_read` gives it today.
- **`netviews` changes with the floor.** Two of its asserts check that a small receive is copied, not kept: `uring-test.c:3034` ("a short receive behind a view was read in place") and `:3043` ("a 100-byte receive was read in place"). Its `tests/run.js` claim ("receives of 1,024 bytes or more", line ~25322) and NURING-63's row quote the same floor. With a lower floor, S3 rewrites those asserts to the new rule and edits that one `tests/run.js` line. That is the one non-append edit S3 makes to the shared file.
- **New `uring-test.c` modes,** each added to the `tests/run.js` mode list with a one-line claim:
  - `smallviews`: 1-, 7- and 100-byte receives read in place, in order, across short reads;
  - `viewsnobufs`: views held while the ring runs dry, then parked receives delivered in order with no buffer leaked;
  - `viewshup`: a read after hangup returns the held views' bytes, then 0;
  - `viewsover`: in the `-DNR_VIEWS=4` build `viewcap` already uses, six connections receive in one pump, and the two past the cap are copied, not lost or reordered. It extends `viewcap` if that mode already asserts this.

  Each mode states the guard it fails without. Run it once with the guard reverted before citing it.
- **Records.**
  - NURING-63's row states the new floor, and each "never" and "only" in it cites a mode.
  - `docs/wp63-iouring-net.md`'s receive-path text.
  - `bench/runtime-copies/README.md`: the floor sweep table, plus a new "cut" section with the interleaved wall table, ≥5 rounds, the A-vs-A band, the CPU model and the commit `main` can reach.
  - `NET_TEXT_BUDGET` and its `docs/wp7-runtime.md` row, if `.text` grows. Run `node tests/run.js c-symbols`; no new libc call is expected.
  - The `docs/security/README.md` row, if the record's counts change (shared, that row only).
  - `bench/instructions.json` rows the change moves (shared, those rows only): a fall locked in with `--update`, a rise a stop.

### Decision (recorded, not built): a lend API

A `withReceived`-style callback API that lends the app a ring buffer in place is deferred. Revisit it only if the rig A/B after S2 and S3 shows copy 2 (view → parser) as a measurable share. It would need a non-escape rule like NL2842 for the `readonly u8[]`, a cap on the hold, and an answer for a callback that waits. That last one is the ENOBUFS risk the brief asks about.

## Out of scope

- **Send-path malloc at high connection counts** (`ur_record` mallocs `UR_CHUNK` when the send pool, capped at 128, is empty: 273.5 Ir/req at 10,000 connections). This is a separate plan: per-ring pool sizing, or smaller chunks for short responses, against NURING-41's memory bound.
- **Per-connection record cache misses** (`ur_service` slot `st`, `nr_dispatch` `c->open`, `nish_uring_queued`, `nr_collect_from`). This is a separate plan: record layout and packing.
- **The send copy in `nish_net_write`.** `netWrite` returns before the send completes, so the copy is part of what it means (bench/runtime-copies README).
- **Anything contest-specific.** Every change here is general: it applies to any Nish program on a ring or epoll listener.

## Tests

- **S1:** `tests/link/net_read_split/split.ts` and its `tests/run.js` section, mirroring `net_http_server_ring`.
- **S2:** the existing `http1`, `net_http*`, `net_handler*` and `net_http1_*_feed_window` checks, plus S1's split check, which must still pass.
- **S3:** the `uring-test.c` modes `smallviews`, `viewsnobufs`, `viewshup` and `viewsover`; `netviews` with its two small-receive asserts rewritten to the chosen floor; and `viewcap`, `nobufs`, `parked` and `hupheld`, which are unchanged and must pass.

## Verification

Each stage runs its `verification` line above, plus the definition of done in `CLAUDE.md`. The full suite is CI's nine shards, green on the head, with skip counts read. Stage S3's `<main's build/nish>` is a `build/nish` built at the merge-base, in a second worktree.

**Shared (append-only):** `tests/run.js`, `tests/nish-cmp.js`, `docs/BENCHMARKS.md`. Shared by row: `docs/security/README.md` (each stage edits only its own record's row) and `bench/instructions.json` (each stage edits only the rows its change moves). The one non-append edit is S3's rewrite of the `netviews` claim line in `tests/run.js`.

**Other plans.** `.claude/plans/wp63-iouring-net.plan.md` lists S6 to S8 as pending in `runtime-net.c`, `http1-server.ts` and `docs/wp63-iouring-net.md`. Their issues (#1238, #2263, #2260, #1728) are all closed, and no open PR touches these files, so they do not collide.

**Merge order:** S1 (`read-tests`) merges first. S2 and S3 can be built at the same time as S1 and as each other, but each merges after S1, so S1's split check runs against it. S2 and S3 have disjoint `Owns`, and neither depends on the other.
