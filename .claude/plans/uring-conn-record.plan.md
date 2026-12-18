---
name: One record per ring connection
overview: A request on a ring listener reads a connection's state from four places — its ur_slot in the ring's per-slot block (24 B at a 24 B stride), runtime-net.c's nr_conn (88 B, so always two lines and sometimes three), its receive queue (rbuf) and the program's own row. This plan first makes callgrind count those misses per request, then gives every ring slot one 64-byte-aligned record that holds the ring's slot state and the net layer's connection together, so the recv completion, the dispatch, the read and the write's queued-bytes check share one aligned pair of lines. Whether the record can shrink to one 64-byte line depends on the receive queue leaving nr_conn (the no-rbuf work), so that step is conditional and decided on the rig's numbers.
priority: 60
stages:
  - id: miss-count
    title: conn record S1 — misses per request in callgrind.sh
    goal: bench/http-server-ring/callgrind.sh prints, per request, the process's and the ring layer's D1 and LL read and write misses and the top functions by LL misses, takes --LL and --D1 to model a cache size, and docs/BENCHMARKS.md records main at 10,000 and 50,000 connections with a byte-identical twin for the band and the misses attributed to the four structures.
    verification: bash bench/http-server-ring/callgrind.sh --conns 10000 --n1 20000 --n2 60000 --LL 1048576,16,64 && bash bench/http-server-ring/callgrind.sh --conns 50000 --n1 20000 --n2 60000 --LL 1048576,16,64 && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs
    status: pending
    todos:
      - id: miss-lines
        content: Add the per-request D1/LL miss lines, the --LL/--D1 pass-through and a by-LL-miss top list to callgrind.sh, and document them in its header and bench/README.md
        status: pending
      - id: miss-attribution
        content: Attribute main's per-request LL misses to ur_slot, nr_conn, the receive queue, the ring buffer and the send record by annotated line, and record the table with its band and the commit main can reach
        status: pending
  - id: slot-record
    title: conn record S2 — the ring's slot record carries the net layer's connection
    goal: Each ring slot is one record, 64-byte aligned and 128 bytes with 128-byte alignment where the table is on huge pages, holding the ring's ur_slot and a fixed per-slot user area that runtime-net.c keeps its nr_conn in, with every field a request reads in the first 64 bytes; S->conns[ri] points into the ring's records, its lazy allocation and its failure branch go, and the S1 harness shows fewer ring-layer LL misses per request than main beyond the twin band.
    verification: node tests/run.js net_ring && node tests/run.js net_handler_ring && node tests/run.js net_http_server_ring && node tests/run.js uring && node tests/run.js c-symbols && node tests/run.js budget && node tests/run.js performance && WASI_SYSROOT=/usr node tests/run.js wasi && bash bench/http-server-ring/callgrind.sh --conns 10000 --n1 20000 --n2 60000 --LL 1048576,16,64 --compiler build/nish (and the same with a main build) && node bench/run.mjs --instructions --check (against the base commit in the same container) && node examples/break-web/build.mjs --check && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs
    status: pending
    todos:
      - id: uring-user
        content: Give runtime-uring.c's per-slot block a record of ur_slot plus NISH_URING_USER_BYTES of user space at a 64-byte-aligned stride, keep parked and mlist in their own array, and answer the ring's user base and stride to runtime-net.c
        status: pending
      - id: net-move
        content: Move nr_conn into the user area, order its fields so a request's reads sit in the record's first line, drop the per-ring nish_huge_alloc and its no-table branch and NET_RING_RESERVE's separate pre-touch
        status: pending
      - id: checks
        content: Static asserts for size and hot-field offsets, a tests/run.js check that fails when the stride or alignment is wrong, and the ring-decode harness moved to the new layout
        status: pending
      - id: docs
        content: Update the per-slot memory figures and layout in docs/wp63-iouring-net.md 5.9, docs/security/net-uring.md (NURING-69 and the generation text) and record S1's miss table for the branch in docs/BENCHMARKS.md
        status: pending
  - id: record-64
    title: conn record S3 — one 64-byte line per connection (conditional)
    goal: Built only if the rig shows S2's second line missing on its own and the no-rbuf change has landed; the record shrinks to 64 bytes and the S1 harness and the rig both show it, or the stage closes with the measurement that says the pair costs one miss.
    verification: S2's verification, plus the owner's rig A/B (prof3.sh, alternated in one session) beyond its A-vs-A band
    status: pending
    labels: [needs-decision]
    todos:
      - id: compact
        content: Compact the record to 64 bytes without lengthening the ready-list walk, or record why it cannot be done
        status: pending
---

# One record per ring connection

## Context

The contest server built on `nish/net/http-server` uses about 9% more CPU a
request than the fastest entry on the grader-like rig (Xeon 8260, 1 vCPU),
and about 70% of the extra CPU is user space. The largest single part, about
4% of CPU, is the ring path in `runtime/runtime-net.c` and
`runtime/runtime-uring.c`. The rig's hottest lines are each a connection
record's first read:

| rig samples / 20 s | line | structure |
| ---: | --- | --- |
| 88 | `ur_complete` (inlined into `ur_service`): `r->sl[slot].st` | `ur_slot`, ring block |
| 68 | `nish_uring_queued` from `nish_net_write` → `nr_send` | `ur_slot` again, on the write |
| 47 | `nr_dispatch`: `if (!c->open)` | `nr_conn` |
| 29 | `nr_collect_from`: the ready-list walk | `nr_conn.v` |
| ~340 | libc `memcpy`/`malloc` | the receive queue, the send copy |

Today a request touches:

- **`ur_slot`**: 24 bytes at a 24-byte stride in the ring's per-slot block
  (`UR_SLOT_BYTES` is 32 with `parked` and `mlist`, which are separate arrays
  in the same allocation). One line, a third of the time two.
- **`nr_conn`**: 88 bytes (`_Static_assert` in `runtime-net.c`), so always
  two lines and sometimes three, in a separate per-ring table.
- **the receive queue** (`rbuf`, 256 bytes from `S->rcache`, then a
  `memcpy` in and a `memcpy` out).
- **the program's own row** (not Nish's; out of scope).

`docs/BENCHMARKS.md` → "The per-completion prefetch candidates at 100,000
and 250,000 connections" already measured prefetching the slot entry and the
connection record over a CQE batch (`prefetch-reap`, `prefetch-all`, kept as
candidate patches in `bench/http-server-ring/candidates/`). On the Ryzen
(64 MiB L3) neither separated from the noise and both cost 4–12% more ring
instructions; the section says they are kept "so it can be measured on a
machine with less cache per connection" — the rig is that machine.

## Approach

**Measure, then merge, then (maybe) shrink.**

1. **S1 makes misses countable in the cloud.** `callgrind.sh` already runs
   with `--cache-sim=yes` but prints only a combined cycle estimate. It gains
   per-request D1 and LL misses (process and ring layer), a by-LL-miss top
   list, and `--LL`/`--D1` so the simulated last level can be sized to the
   rig's per-vCPU share. Simulated misses are deterministic, so a worker can
   gate on them without the rig; callgrind does not model hardware
   prefetchers, so the rig still judges time.
2. **S2 merges `ur_slot` and `nr_conn` into one record owned by the ring.**
   The uring layer gives each slot a fixed per-slot user area next to its
   `ur_slot` (answer to open question 1, below). Each record is 128 bytes,
   64-byte aligned, and 128-byte aligned on a huge-page table, so it is one
   aligned pair of lines: Intel's L2 adjacent-line prefetcher fetches the
   pair's other half with the first, so on the rig the pair should cost about
   one miss. The first 64 bytes hold everything a request reads: `ur_slot`'s
   `st`, `qbytes`, `first`, `last`, and `nr_conn`'s `open`, `lingering`,
   `gen`, `hup`, the ready-list entry and the receive-queue indices.
3. **S3 is conditional.** Once the receive queue has left `nr_conn` (the
   no-rbuf work), the record may fit one 64-byte line. S3 is built only if the
   rig shows S2's second line missing on its own.

### Open questions, answered

**Can `ur_slot` and `nr_conn` share one 64-byte record?** Not today:
24 + 88 = 112 bytes. Without the receive queue's four fields (20 bytes) it is
24 + 66 = 90, still over 64. Getting to 64 also needs the ready-list
pointers, the flags and the two errnos compacted (S3). So S2 builds a
128-byte, pair-aligned record, which holds today's fields as they are.

**Shared struct, or per-slot user space from the uring layer?** Per-slot user
space. `runtime-net.c` is the only caller of `nish_uring_*`
(`grep -l nish_uring_ runtime/ src/ std/`), but the two files are separate
translation units with their own declarations, and the ring owns the slot's
lifetime (it frees its block only in `ur_free_ring`, on a failed make or the
set's destroy). So the ring allocates `NISH_URING_USER_BYTES` of opaque,
zeroed space per slot at a fixed stride and answers its base and stride;
`runtime-net.c` `_Static_assert`s that `nr_conn` fits. The size is a
compile-time constant, not an option, because `--sandbox`'s premade rings
(`ur_pool`) are made before the program can ask. `nish_uring_queued` stays a
call (LTO inlines it), and now reads the line the caller already holds.

**Prefetching over a CQE batch first?** It is already built and measured
(above), so the cheapest first step costs no code: run the two existing
candidate patches on the rig (owner step R1). If `prefetch-reap` saves time
beyond the band there, re-measure it on top of S2: the dispatch half becomes
redundant once the completion has already pulled the record in, and only the
`ur_reap` half (prefetch the record 8 CQEs ahead) is still worth anything.
A pre-touch (a load) is not the same test: a prefetch issued 8 completions
ahead lets the misses overlap, a load stalls on each.

**Generations, stale completions and the huge-page tables.**
- *Generations.* Both stay: the ring's 24-bit generation in `st` moves on
  when the ring closes the slot (`nish_uring_close`), and `nr_conn.gen` moves
  on when the program closes the handle (`nr_close`), earlier when a close
  lingers on queued bytes. They now share a line. NURING-4 and NURING-29
  stay true as written; the docs only gain the layout.
- *Stale completions.* `ur_complete`'s check (slot below `slots`, `ST_OPEN`,
  generation match) is unchanged and reads the same word, now in the merged
  record. A stale completion still only recycles its buffer. The record never
  moves or is freed while the set lives, so a pointer into it (the ready list,
  a view's `conn`) cannot dangle; S2 checks the destroy order (the net
  layer's teardown walk before the ring's free).
- *Huge pages.* A wide ring (65,536 slots) today has a 2 MiB per-slot block
  and a 5.5 MiB connection table. Merged at 128 bytes it is one 8 MiB table
  (four 2 MiB pages) plus `parked` and `mlist` (8 bytes a slot, 512 KiB, in
  their own allocation): no more memory. A narrow ring (16,384 slots) grows
  from 512 KiB + 1.4 MiB of `calloc` to one 2 MiB huge-page table. The
  `calloc` fallback (THP off) must still give 64-byte alignment without a new
  libc symbol (over-allocate and align by hand), or `src/c-symbols.ts` and
  `node tests/run.js c-symbols` are in scope.

**Does this depend on the no-rbuf work, and in what order?** S2 does not:
the 128-byte record holds the receive-queue fields as they are. S3 does. Both
the no-rbuf change and S2 rewrite `nr_conn` and `nr_dispatch`, so they cannot
run at the same time. Order: **S1 → no-rbuf → S2 → (S3)**. S1 is independent
and gives both of the others their gate. The no-rbuf change goes before S2
because it saves a `memcpy` and a line on its own, and S2 then lays the
record out once, without fields that would be deleted later. If no-rbuf
stalls, S2 can go first; no-rbuf then removes four fields from S2's record.

## conn record S1 — misses per request in callgrind.sh

`Owns: bench/http-server-ring/callgrind.sh, bench/README.md, docs/BENCHMARKS.md`

- Per request, `(misses at N2 − misses at N1) / (N2 − N1)`, as Ir is today:
  `D1mr`, `D1mw`, `DLmr`, `DLmw` for the process and for the ring layer's
  functions (the same set as the `runtime` line).
- `--LL size,assoc,line` and `--D1 ...` passed to valgrind. Default: the
  host's. The rig's per-vCPU share is the owner's figure.
- A `top-miss` list: the functions with the most LL misses, self cost.
- `docs/BENCHMARKS.md`: a section with main at 10,000 and 50,000
  connections, a byte-identical twin for the band, and the misses attributed
  by annotated line to `ur_slot`, `nr_conn`, the receive queue, the ring
  buffer and the send record (`callgrind_annotate --auto=yes` on the -g
  build). It names the commit `main` can reach.

## conn record S2 — the ring's slot record carries the net layer's connection

`Owns: runtime/runtime-uring.c, runtime/runtime-net.c, tests/run.js, tests/runtime/uring-test.c, bench/http-server-ring/candidates/*.patch, bench/instructions.json, tests/runtime-budgets.js, docs/wp7-runtime.md, docs/wp63-iouring-net.md, docs/security/net-uring.md, docs/security/README.md, docs/BENCHMARKS.md`

- `runtime-uring.c`: `struct ur_slot` becomes the head of a record of
  `UR_REC_BYTES` (128) with `NISH_URING_USER_BYTES` (104) of user space, in
  one `nish_huge_alloc` of `slots` records; `parked` and `mlist` move to their
  own allocation. A new `nish_uring_users(set, ring, &stride)` answers the
  ring's first user area. Every `r->sl[slot]` site (45) indexes the record.
- `runtime-net.c`: `S->conns[ri]` is set from `nish_uring_users` at the ring's
  first event and indexes by stride; `nr_dispatch` loses its
  `nish_huge_alloc` and the no-table close; `nr_reserve` loses its pre-touch
  (the ring's own `now` table is committed). Fields ordered hot-first, with
  `_Static_assert`s on size and offsets.
- The three candidate patches that touch `r->sl[` or `nr_conn`
  (`prefetch-reap`, `prefetch-all`, `files-plain`) are rebased onto the
  new layout so `candidate.sh` still applies them, and
  `tests/runtime/uring-test.c` (which includes `runtime-net.c`) moves with it.
- Checks: `tests/run.js`'s ring-decode harness (`static struct nr_conn
  wide[1024]`) moves to the new layout, and a new check fails when the stride
  is not a multiple of 64 or a hot field is past byte 64; run it once with
  each guard reverted.
- Gate: S1's harness shows ring-layer LL misses per request below main's by
  more than the twin band at 10,000 and 50,000 connections; no row of
  `bench/instructions.json` rises against the base commit run in the same
  container; responses are byte-identical (`run.sh`'s identity script).
- Docs: `docs/wp63-iouring-net.md` 5.9's sizes, `docs/security/net-uring.md`
  (NURING-69's tables, the generation paragraph), and S1's table rerun on
  the branch in `docs/BENCHMARKS.md`. `.text` growth moves
  `tests/runtime-budgets.js` and `docs/wp7-runtime.md`.

## conn record S3 — one 64-byte line per connection (conditional)

`Owns: runtime/runtime-net.c, runtime/runtime-uring.c, tests/run.js, tests/runtime/uring-test.c, bench/http-server-ring/candidates/*.patch, bench/instructions.json, tests/runtime-budgets.js, docs/wp7-runtime.md, docs/wp63-iouring-net.md, docs/security/net-uring.md, docs/BENCHMARKS.md`

Decided by the owner after R2. Candidates for the 26 bytes: the flags as
bits, `hup_res`/`werr` as `int16_t`, `events` as `uint16_t`, `listed` and
`is_listener` folded into the flags, `seen` narrowed. The ready list's two
pointers are the hard part; a change that lengthens `nr_collect_from`'s walk
is not kept.

## Owner steps on the rig (no PR; the cloud cannot reach it)

- **R1, before S2 starts:** `prefetch-reap` and `prefetch-all` against main
  with `prof3.sh`, alternated in one session, five rounds each, with an
  A-vs-A twin. Answers whether prefetching is worth a PR.
- **R2, before S2 merges:** S2's branch against its base with `prof3.sh` at
  steady 250K, alternated, five rounds, A-vs-A band; `perf stat -e
  cache-misses,LLC-load-misses` if the VM exposes them, otherwise sample
  attribution on the five hot lines above.

## Order and ownership

S1 → (no-rbuf, outside this plan) → S2 → S3; each a merge-order edge, so no
two stages run at once and the shared files (`docs/BENCHMARKS.md`,
`tests/run.js`) are never edited concurrently. S2 and S3 touch attacker-facing
runtime C and `docs/security/net-uring.md` (sensitive paths): they end as
reviewed PRs for the owner to merge. `docs/security/net-uring.md`'s NURING
numbers are a shared numbered registry: a new row takes the next free number
at the stage's base.

## Out of scope

- The program's own per-connection row (`submissions/...`): an application
  layout, not Nish's.
- The receive queue itself: the no-rbuf work.
- The send copy into `ur_send` chunks: measured at 0.23% of instructions at
  the bench's response (`docs/BENCHMARKS.md`, `send-no-copy`).

## Tests

S2: `net_ring`, `net_handler_ring`, `uring` sections (stale completions,
generations, parking, lingering closes, views), the ring-decode harness, a
new layout check, `c-symbols`, `budget`, `performance`, `wasi`.

## Verification

Each stage's `verification` line, then the owner's rig step for it.

## Acceptance criteria

1. One command in `bench/http-server-ring/` prints, per request, the D1 and LL
   misses of the whole process and of the ring layer, and takes a cache size,
   so a cloud session can compare two compilers' misses without the rig.
2. On a ring listener, the ring's slot state and the net layer's connection
   state for one connection are one record: its hot fields sit in one
   64-byte line, and the record is aligned so the pair of lines shares an
   adjacent-line prefetch.
3. The ring layer's LL misses per request, counted by (1) at 10,000 and
   50,000 connections, are lower than `main`'s by more than an A-vs-A twin
   band, and `docs/BENCHMARKS.md` records both tables with commits `main` can
   reach.
4. A stale completion (a closed or reused slot) still only gives back its
   buffer, and a handle from before a close is still refused: the existing
   `net_ring*` and `uring` checks pass, and a new check fails when the
   record's stride or alignment is wrong.
5. Per-connection memory for a wide ring is no larger than today's 7.5 MiB,
   and `docs/wp63-iouring-net.md` and `docs/security/net-uring.md` state the
   new layout and sizes, with no statement in them left untrue.
6. Responses are byte-identical to `main`'s, no row of
   `bench/instructions.json` rises without a recorded reason, and no new libc
   symbol is used.
7. The prefetch question has an answer on record: the rig numbers for
   `prefetch-reap` and `prefetch-all` (owner step R1), or the record that they
   were not run.
