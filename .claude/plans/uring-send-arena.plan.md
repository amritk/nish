---
name: Send ring writes from a per-ring arena instead of 8 KiB pool chunks
overview: nish_net_write on a ring slot copies each response into an 8 KiB ur_send pool chunk (runtime-uring.c, nish_uring_send), and past the ring's pool cap of 128 each chunk is a malloc and a free. On the grader-like rig, libc memcpy/malloc/free cost about 340 samples per 20 s. This plan measures how much of that the send path owns on the rig first. If it is material, the stage bump-allocates exact-size send records in per-ring pages that are recycled when their last record completes. The netWrite contract does not change, and NURING-40/51, qbytes and every bound in docs/security/net-uring.md stay true or are restated with a check.
priority: 70
labels: [ready]
stages:
  - id: rig-measure
    title: uring send arena S0 — attribute the send path's copy, ur_record and libc cost on the rig (owner)
    goal: The owner's rig run (Xeon 8260, 1 vCPU, steady 250K) gives, for the n71g -g build, the share of CPU in nish_uring_send's memcpy, in ur_record/ur_release's malloc and free, and in every other caller of memcpy/malloc/free. It also gives the sends to pool_new ratio from NISH_URING_STATS and the peak RSS at 300K connections, split into the send pool and the std server's per-connection output buffers. The result is the go/no-go for send-arena.
    verification: on the rig, prof3.sh n71g 300000 base NISH_URING_STATS=1, then perf report --no-children --call-graph=caller -S memcpy,malloc,free,_int_free,_int_malloc on its perf.data, and the uring-stats line's sends and pool_new over the window
    status: pending
    todos:
      - id: perf-callers
        content: Split memcpy, malloc and free samples by caller (nish_uring_send, ur_record, ur_release, nr_read/netRead, nr_rbuf_take_sz, std render, other)
        status: pending
      - id: pool-rate
        content: Read sends and pool_new over the steady window; pool_new rising with sends means ur_record mallocs per response
        status: pending
      - id: rss-split
        content: Record peak RSS at 300K, the send pool's share (pool_held × 8 KiB) and the http1-server output pool's held bytes
        status: pending
  - id: send-arena
    title: uring send arena S1 — exact-size send records in recycled per-ring pages
    goal: A write to a ring slot with an empty send queue, of at most UR_ARENA_REC_MAX bytes, is copied into an exact-size record bump-allocated in its ring's current arena page. The page is recycled when its last record is released, and the bump point resets while the page is still current. No malloc or free happens per response at steady state, and pool_new stays flat. Larger writes and writes queued behind a head keep today's 8 KiB chunks. A per-ring cap on pinned pages bounds RSS against peers that never read, and docs/security/net-uring.md restates NURING-40/41/42/44/51/58 with a check for each new bound.
    verification: node tests/run.js uring && node tests/run.js net_ring && node tests/run.js net_handler_ring && node tests/run.js c-symbols && node tests/run.js budget && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs && node scripts/security-scope.mjs
    status: pending
    todos:
      - id: arena
        content: Add the per-ring arena (current page, bump tip, page refcount, a capped free-page list) and arena records next to pool records in runtime-uring.c; ur_release dispatches on the record's kind
        status: pending
      - id: coalesce
        content: Keep NURING-40 by extending the slot's last arena record in place when it ends at the page tip and is not in flight, else by relocating its unsent bytes and the new bytes into one new record. Past UR_ARENA_REC_MAX, move the queue to pool chunks. One SEND per slot per pass either way
        status: pending
      - id: pin-cap
        content: Bound the pages a ring's in-flight arena records pin (UR_ARENA_PINNED_MAX). At the cap, new writes take today's pool path, so a peer that never reads (a SEND is MSG_NOSIGNAL only and waits in the kernel) pins at most one page per ring beyond the cap, never one per slot
        status: pending
      - id: partial
        content: On a partial completion or a requeue (-EINTR, -EAGAIN, -ENOBUFS), move the unsent remainder of an arena record into a pool chunk and release the arena record, so only a record's first SEND ever pins a page
        status: pending
      - id: tests
        content: Add tests/runtime/uring-test.c modes and tests/run.js checks for the extend, relocate, overflow-to-chunks, partial-evacuate, pin-cap fallback and page-recycle paths, each failing with its branch reverted; rerun coalesce, inflight, netwrite, pool, shutpool, bigsend and closesend unchanged
        status: pending
      - id: records
        content: Restate NURING-40/41/42/44/51/58 for arena records, add a row for the pin cap and the per-ring RSS bound with its failing check, update docs/wp63-iouring-net.md's send-queue section, and move RUNTIME_URING_TEXT_BUDGET (12,507 of 12,544 used) with its docs/wp7-runtime.md row
        status: pending
      - id: bench
        content: Record in docs/BENCHMARKS.md a bench/http-server-ring run (5+ rounds, ring vs ref, A-vs-A band, uring-stats pool_new) at 10,000 and 100,000 connections, and the callgrind share of nish_uring_send at a 102 B and 4 KiB response, against main
        status: pending
---

# Send ring writes from a per-ring arena (uring send arena)

## Why

The contest server scores 290K at 24 µs/req, and the FicshScript entry scores
310K at 22 µs/req. On the grader-like VM rig (Xeon 8260, 1 vCPU), about 70% of
our extra CPU is user space, and Nish's network layer is about 4% of CPU.
libc memcpy, malloc and free together take about 340 samples per 20 s on the
rig. FicshScript bump-allocates responses in 1 MiB arenas and sends from them.

`nish_net_write` → `nr_send` → `nish_uring_send` (`runtime/runtime-uring.c`)
copies each response into a `struct ur_send` chunk of `UR_CHUNK` 8 KiB
(8,144 data bytes after a 48-byte header). Chunks come from a per-ring free
list capped by `ur_pool_cap`, which is live connections clamped to [32, 128].
Past the cap, `ur_record` mallocs and `ur_release` frees. A 200-byte response
therefore touches a cold 8 KiB chunk, which may also be a fresh malloc.

What we know already: #3230 (`docs/BENCHMARKS.md`, the `send-no-copy`
candidate) put the copy at 0.23% of instructions at a 102 B response, inside
the noise at 10,000 local connections. That run measured the copy, not the
malloc past the cap or the cold chunk's cache misses, and it ran on a Ryzen,
not on the rig. Stage `rig-measure` settles which of the three costs is real
before any code is written.

## Go / no-go after `rig-measure`

- **Build `send-arena`** if the send path's share (memcpy under
  `nish_uring_send` plus malloc/free under `ur_record`/`ur_release`) is at
  least 1.0% of CPU, or `pool_new` rises with `sends` at steady state.
- **Do not build it** if the share is under 1.0% and `pool_new` is flat. The
  run then ends with the data as its result, and the libc samples go to
  whichever caller the split names (a follow-up issue each).
- If `pool_new` rises but the copy itself is cheap, `send-arena` still fixes
  it. The fallback design, size-class pool records (e.g. 1 KiB) with the cap
  sized to in-flight rather than to live connections, is recorded in the PR
  as the rejected alternative, with the reason.

## The open questions, answered

**Arena-backed records or the caller's own buffer?** The arena fits Nish's
memory model. The handoff does not. A Nish `u8[]` has no ownership or move
tracking, and an arena release recycles its memory while the kernel could
still be reading it. A handoff would let a later response, or another
connection's data, go out on this socket: a cross-connection disclosure the
language cannot rule out without a new linear-move construct. It also changes
the `netWrite` contract ("the program may reuse its array as soon as netWrite
returns"), which every `std/net` caller relies on. `IORING_OP_SEND_ZC` was
also considered and rejected for small responses: it adds a second
(notification) completion per send and pins pages, which costs more than a
200-byte copy.

**Partial sends and resubmits with the app's buffer as source?** The app's
array would have to stay pinned until the record's final completion, across
`-EAGAIN`/`-EINTR`/`-ENOBUFS` requeues and partial advances of `q->off`. That
needs a "send done" event back to Nish code to release it. That event exists
nowhere today, and a program that never handles it leaks. With the arena, a
partial or requeued arena record moves its unsent remainder into a pool chunk
(todo `partial`), so retries run on today's tested chunk path, and only a
record's first SEND pins an arena page.

**A "write into the send buffer directly" API?** It is simpler than zero-copy
and safe in Nish as a [handle class that owns a
cptr](../../docs/LANGUAGE.md#a-handle-class-a-class-that-owns-a-cptr): reserve
runtime memory, render into it, commit with `using`, and no use after commit,
proved with no runtime check. It saves the second copy (the std server's
`output` array → the record) and the per-connection `output` buffer. But it
is a new `nish:net` API, and `std/net/http1-server.ts` would have to render
through it, with a guide page, a security row and goldens. It is a follow-up
gated on `send-arena`'s rig A/B. Build it only if the `nr_send` memcpy is
still at least 1.0% of rig CPU once the arena lands, or if `rss-split` shows
the output pool is a material share of peak RSS.

**NURING-40/51 and qbytes?** qbytes is unchanged: it counts unsent bytes per
slot, whatever kind of record holds them, so `nish_uring_queued`, `NR_AREA`
(NURING-2) and the -11 answer behave as before. NURING-40 holds: a write
between submits joins the slot's last record. For an arena record that means
extending it in place at the page tip, or relocating it into one new record.
Either way the slot keeps one SEND per pass. NURING-51 holds unchanged for
writes the arena does not take (over `UR_ARENA_REC_MAX`, or queued behind a
head). The arena path takes its page before it copies anything, so a
memory-short write still queues nothing and answers -ENOMEM.

**RSS at 300K connections?**
- **Today:** at most 128 cached chunks per ring (1 MiB). Across the 5 to 19
  rings 300K connections need (`NR_SLOTS_WIDE` 65,536 or `NR_SLOTS_MAX`
  16,384 slots a ring), that is 5 to 19 MiB, plus 8 KiB per queued record.
  NURING-44's worst case is 312 KiB per slot.
- **Arena:** one hot page per ring at steady state (the tip resets while the
  page is current), plus at most `UR_ARENA_PINNED_MAX` pinned pages per ring.
  With 64 KiB pages and a cap of 8, that is at most 576 KiB a ring. Pool
  chunks are made only for overflow and retries, so the chunk cache shrinks
  too. Expected net: neutral or lower, and the PR measures it.
- **Handoff:** no runtime memory, but each in-flight response pins its
  caller's array until completion. That costs as much as today's output
  pool, and it is unsafe (see above).
- **Render-into-runtime API:** removes the per-connection `output` buffer.
  This is the only option that could move the 875 MB peak noticeably, which
  is why `rss-split` measures that buffer.

None of the send-side options closes the 875 MB vs 654 MB gap by itself. The
gap's large items are per connection, and `rss-split` names them.

## Stage notes

### rig-measure (owner, on the rig)

**Owns:** nothing in the repo. Its results go to `send-arena`'s worker
through the tracking issue, and that worker records them in
`docs/BENCHMARKS.md`.

The rig (104.204.68.151, `prof3.sh`, `deploy.sh`, the n71g -g build) is
reachable only from the owner's machine, so a cloud worker cannot run this
stage. The run spawns nothing until its numbers are in the tracking issue.

### send-arena

**Owns:** `runtime/runtime-uring.c`, `runtime/runtime-net.c` (the
`uring-stats` line, if a counter is added), `tests/runtime/uring-test.c`,
`tests/runtime-budgets.js`, `docs/wp7-runtime.md`, `src/c-symbols.ts` (only if
a new libc call is reserved), `docs/security/net-uring.md`,
`docs/security/README.md` (its net-uring row's counts),
`docs/wp63-iouring-net.md`, `bench/http-server-ring/**`

**Shared (append-only):** `tests/run.js`, `docs/BENCHMARKS.md`

The rig A/B is the keep-or-reject evidence (`CLAUDE.md`, "A perf PR's body
carries its own numbers"): the PR goes up with the local bench and callgrind
tables, and the owner adds the rig table (5+ alternated rounds, A-vs-A band,
CPU model) before they merge. A rig A/B inside the band is a reject, and the
PR then closes with its data recorded.

Design notes for the worker:
- **Page size.** 64 KiB pages (fewer, larger allocations), from a capped
  free-page list per ring.
- **Record layout.** An arena record carries the same header as `ur_send`,
  plus its kind and its page. Round each record to 16 bytes.
- **Page lifetime.** A page's refcount counts its unreleased records. At
  zero, a retired page goes back to the free list (or is freed past the
  cap), and the current page resets its tip.
- **Threading.** Rings are single-threaded per set (NURING-30), so the arena
  needs no atomics.
- **`UR_ARENA_REC_MAX`.** Measure and justify it (around 4 KiB). Above it, a
  write takes today's chunks.
- **Shutdown records.** `nish_uring_shutdown` records (NURING-43) stay pool
  records.

## Follow-ups (not in this run)

- **Render into runtime send memory.** The reserve/commit handle class and
  `http1-server` adoption, gated as described above.
- **Slot cache misses.** These are the rig's other hot lines, and copy
  removal does not touch them: `ur_service`'s slot `st` check (88 samples),
  `nish_uring_queued` from `nr_send` (68), `nr_dispatch`'s `c->open` (47) and
  `nr_collect_from` (29). Candidates:
  - keep qbytes in `nr_conn`, so `nr_send` does not touch the slot line
  - prefetch the slot entry at dispatch (the `prefetch-reap`/`prefetch-all`
    candidates in `bench/http-server-ring/candidates/` measured locally;
    rerun them on the rig)
- **RSS per connection.** The items `rss-split` names beyond the send path.

## Out of scope

- Any contest-specific behaviour. The arena applies to every `nish:net`
  ring writer.
- Changing `netWrite`'s contract or adding a `nish:net` API in this run.
- `SEND_ZC`, and send from the caller's buffer.
