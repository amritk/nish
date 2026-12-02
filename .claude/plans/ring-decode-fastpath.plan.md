---
name: Halve the ring runtime's user-space cost per request
overview: Every netRead, netWrite and pollModify on an io_uring ring connection decodes its handle in nr_decode with two integer divisions by S->slots plus a modulo by S->gens, and every wait pumps each ring and calls epoll_wait even when its completion queue is empty. Measured on a real server, the runtime spends about 1.1K user-space instructions a GET /feed (nr_decode ~430, ur_service ~226, nr_pump ~135, nish_uring_queued ~82, nr_collect_from ~61) against 0.1-0.2K for a hand-written io_uring loop. This plan makes the slot/generation split a power of two so decode and encode are shifts and masks, caches the last decoded handle with its generation re-checked, and skips a ring's service, and the zero-timeout epoll_wait, when its CQ is empty and nothing is queued or flagged — halving that cost with no change to what any handle answers.
priority: 0
stages:
  - id: ring-fastpath
    title: "perf(runtime): decode ring handles by shift and mask, and skip an empty CQ"
    goal: On a ring set, nr_decode and nr_encode use no division or modulo by a runtime value; the last decoded handle is cached with its generation, open and lingering state re-checked on every hit; a wait whose rings have an empty CQ, no SQ flags and nothing queued returns without servicing a ring or calling epoll_wait; and the process's user-space instructions per request on the in-repo ring benchmark (the runtime's own functions plus the libc calls it makes, malloc and free included) are at most half of the base's runtime-attributable share, measured before and after in interleaved runs on this container with a noise band, with a cycle figure beside it
    verification: node tests/run.js uring && node tests/run.js net_ring && node tests/run.js c-symbols && node tests/run.js budget && WASI_SYSROOT=/usr node tests/run.js wasi && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs && node scripts/security-scope.mjs && node bench/run.mjs --instructions --check
    todos:
      - id: rf-baseline
        content: Before any runtime edit, build a base compiler, build the per-request instruction measurement (callgrind on the ring server, subtracting two request counts), and record the base's figures on it and on bench/http-server-ring (ring and epoll, 10k and 100k req/s), the cachegrind gate, bench/ring-inplace, bench/runtime-copies, bench/sqlite, bench/json-writer and bench/jwt-verify — see Measure first
        status: pending
      - id: rf-pow2
        content: Make the slot field a power of two wide (sbits, smask, gmask on struct nr_set), decode and encode by shift and mask, keep the generation check and add the slot < slots check the rounding needs; keep G >= 64 and handles below 2^31 — see The handle layout
        status: pending
      - id: rf-cache
        content: Cache the last decoded handle -> (set, ring, slot, conn) and re-check dead, open, lingering and generation on a hit; clear it wherever a set or its conns arrays are freed; add a net_ring check that a closed and reused slot's old handle is refused right after it was cached — see The decode cache
        status: pending
      - id: rf-cq-empty
        content: Skip a ring's ur_service when its CQ tail equals its head, ur_flagged is clear and it holds no queued SQE or marked send, and skip nish_uring_wait's zero-timeout epoll_wait when no ring had work; trim nr_pump's pend walk and nish_uring_queued on the same path — see The empty CQ
        status: pending
      - id: rf-reqpath
        content: "Widened at the owner's sign-off on 2026-12-02 after PR #2663 measured no change: reshape the per-request path inside runtime-net.c and runtime-uring.c — reuse send records from a per-set free list instead of malloc/free per send, and cut ur_service, nr_pump, nr_send and nish_net_read to what a request needs — with no new public API, no change to any handle's answer, and every owner rule kept; measure total user-space Ir per request (runtime plus the libc it calls) and a cycle figure (perf stat or callgrind --collect-systime/--cache-sim cycles estimate, stated) — see The request path"
        status: pending
      - id: rf-records
        content: Update the handle-layout comment in runtime-net.c, NURING-54 in docs/security/net-uring.md and its docs/security/README.md row, tests/runtime-budgets.js and docs/wp7-runtime.md .text rows with the measurement, and record the before/after figures (callgrind sums and every bench in Measure first, with bands) in bench/README.md, the PR body and the commit's Measured trailer, with the PR body justifying each change for ordinary ring programs and stating the SQLite/contest-legality rules hold — see Records
        status: pending
---

# Halve the ring runtime's user-space cost per request

## The owner's rules for this change

- **A real Nish improvement, not a benchmark trick.** The contest server is
  where the gap was found, not the target. Every change is justified for an
  ordinary ring program (any `nish:net` server on io_uring, any JSON API
  behind one) in the PR body. A new API, if one is needed at all, is general,
  documented, and has a sane default; this plan expects none.
- **Measured first on Nish's own benches**, before and after, interleaved,
  with a noise band: `bench/http-server-ring` (ring against epoll at 10k and
  100k req/s), the cachegrind gate (`node bench/run.mjs --instructions
  --check`, which includes `std-ring`; `npm test` fails past +0.1% on any of
  its programs), `bench/ring-inplace`, `bench/runtime-copies`, and, as
  no-regression checks, `bench/sqlite` (main.ts against twin.c),
  `bench/json-writer` and `bench/jwt-verify`. The contest server's `route.sh`
  figure is reported only as a second data point, by the owner.
- **No regression on shapes unlike the contest:** the epoll fallback (a
  listener on descriptors), narrow (non-`WIDE`) rings, wide rings, slot
  limits that are not a power of two, long strings and large records through
  the ring server, wide scans, `--threads` (THREADSAFE=2) builds, and the
  Darwin and wasi builds wherever they share this code.
- **Contest legality holds for any program built on it:** never modify
  SQLite's amalgamation, never write SQLite's private structs or fields
  (reading them and calling SQLite's own functions is fine; only public
  plugin APIs such as `SQLITE_CONFIG_PCACHE2`), nothing keeps rows, records,
  query results or cursor positions from one transaction for use by another
  (cursor objects, prepared statements and plans may be reused), and results
  stay byte-identical. This plan touches no SQLite code; the PR body says so.
- **The handle encoding keeps stale-handle detection** (the generation check)
  and works for every ring width the runtime supports; where `slots` is not
  a power of two, the rounding below is the correct fallback, not a
  different code path that skips a check.

## The cost today

`nr_decode` (`runtime/runtime-net.c`) turns a handle at or above `NR_BASE`
into a connection: set by `x >> 26`, ring by `y >> S->rbits`, then
`field % S->slots` and `field / S->slots` (two divisions by a runtime value)
and `c->gen % S->gens` (a third), then four checks. `nr_encode` multiplies
and takes the same modulo. Every `netRead`, `netWrite`, `pollModify` and
`nr_vent_for` call decodes.

Each `nr_pump` runs `nish_uring_wait(S->u, 0, …)`, which services every ring
(`ur_service`: `ur_send_marked`, reap, flush, flags) and, when it collected
nothing, calls `epoll_wait` with timeout 0, then walks `S->pend` calling
`nish_uring_queued` per entry. `nr_poll_wait` pumps before and after its
direct wait, so a request pays for several pumps of an often empty CQ.

## Measure first

`route.sh` (the owner's real-server measurement, health and feed) is not in
this repository, so the stage measures with an in-repo stand-in and the owner
reruns `route.sh` at acceptance.

**Owns (whole stage):** `runtime/runtime-net.c`, `runtime/runtime-uring.c`,
`tests/run.js` (the `uring` and `net_ring` sections only),
`tests/runtime-budgets.js`, `docs/wp7-runtime.md`,
`docs/security/net-uring.md`, `docs/security/README.md`,
`bench/http-server-ring/**`, `bench/handler-ring/**`, `bench/README.md`

- Add one script (`bench/http-server-ring/callgrind.sh`, or beside it) that
  builds `bench/http-server-ring/server.ts` on the ring listener, runs it
  under `valgrind --tool=callgrind`, drives N1 then N2 keep-alive requests
  of `GET /baseline11?a=1&b=2` over a fixed connection count with
  `loadgen.c`, and prints per-request instructions as
  `(Ir at N2 − Ir at N1) / (N2 − N1)` (bench/README.md's callgrind method),
  for the whole process and for each function defined in
  `runtime-net.c` and `runtime-uring.c` (inclusive of nothing: self cost),
  plus their sum — the "runtime cost per request" this plan halves.
- Run it on the base before editing, three times, and keep the spread as the
  noise band. Valgrind and io_uring both work in this container.
- After the change, run base and head interleaved (base, head, base, head,
  base, head) with the same N1, N2 and connection count.
- Build a base compiler first (`npm run build`, then copy `build/nish` to
  `build/nish-base`), so the base side reads the same `std/` and only
  `runtime/` differs.
- Also before and after, with the base compiler beside the head:
  `bash bench/http-server-ring/run.sh` (designs ring and epoll, rates 10000
  and 100000, `--rounds 3` at least: CPU per request and p50/p99 for each,
  each design against its `-copy` as the band), `node bench/run.mjs
  --instructions --check` (every row, `std-ring` named), `node
  bench/ring-inplace/run.mjs --quick` (or full if the quick band is wider
  than the change), `node bench/runtime-copies/run.mjs --base-compiler
  build/nish-base`, and the `bench/sqlite`, `bench/json-writer` and
  `bench/jwt-verify` runs their READMEs or headers give. Those last ones do not
  reach `runtime-net.c`; a figure outside their band is a finding to explain,
  not to ignore.
- If the box cannot reach 100k req/s, record what it reached (the run's
  starved count) rather than leaving the row out.

## The handle layout

Today `field = slot + slots·(gen mod G)` with `G = 2^B / slots` and B the
least value ≥ 20 leaving G ≥ 64. Change it to:

- `sbits = ceil(log2(slots))` (0 for one slot), `smask = 2^sbits − 1`;
- `B = max(20, sbits + 6)`, so `G = 2^(B − sbits) ≥ 64`, `gmask = G − 1`;
- `field = slot | (gen & gmask) << sbits`.

Decode: `sl = field & smask`, `gm = field >> sbits`; refuse `sl >= slots`
(the rounding leaves slot values past `slots` in the field) and keep the
generation check as `(c->gen & gmask) != gm`. `gm < G` holds by the field's
width, so its check goes. Encode is one or, one shift, one mask. Replace every
other `% S->gens` with `& gmask`; store `sbits` and `gmask` on `struct nr_set`
(`gens` may stay for the stats or go).

What moves: at a 16,384 or 65,536 slot limit nothing (powers of two already).
At 20,000 slots B stays 21 and G goes from 104 to 64; at 1,000 it goes from
1,048 to 1,024. G is still never fewer than 64 and `rings_max = 2^(26 − B)`
is unchanged for every limit, so NR_SETS and the 2^31 bound hold. Re-pin
the `net_ring` checks that print G or rbits (the NURING-54 wide-ring check
under a 20,000 limit) from the new output, and add one at a non-power-of-two
limit asserting a handle of the last slot round-trips and a handle whose slot
bits name a slot at or past `slots` is refused.

## The decode cache

One static entry: the last handle decoded and its `(set, ring, slot, conn,
set index)`. On a hit, return the cached values after re-checking
`!S->dead && c->open && !c->lingering && (c->gen & S->gmask) == gm` — the
generation check is kept, so a closed and reused slot's old handle misses.
Clear the entry where a set is freed or its `conns` arrays are freed or
replaced (so the cached pointer never dangles), and on `nr_close` of the
cached connection. A miss decodes as above and fills it.

`net_ring` check: decode a handle (so it is cached), close it, let the slot be
reused, then pass the old handle to `netRead`/`pollModify`; it must be refused
as today. Delete the generation re-check on a hit and confirm the check fails;
say so in the PR body.

The shift-and-mask decode may already be cheap enough that the cache does not
pay. Measure both with the script; keep the cache only if it lowers the
per-request runtime sum beyond the noise band, and give the figures either
way in the PR body.

## The empty CQ

- In `nish_uring_wait` (and its direct variant, where it applies), service a
  ring only when it has work: CQ tail (one acquire load) differs from head,
  `ur_flagged(r)` (TASKRUN or CQ_OVERFLOW; the TASKRUN bit matters under
  DEFER_TASKRUN, where completions are posted only on an enter), or it holds
  queued SQEs or marked sends. The test at line ~1523 already has this shape.
- When no ring had work and the timeout is 0, return 0 without the
  `epoll_wait`.
- In `nr_pump`, skip the `pend` walk when it is empty and stop the 64-round
  loop as soon as a wait returns fewer than `NR_EVENTS`. Make the
  `nish_uring_queued` lookup on that path one bounds check and one load where
  it can be.
- Behaviour must not change: the `uring` and `net_ring` sections, including
  the DEFER_TASKRUN, overflow and send-backpressure checks, pass unchanged.
- The epoll fallback and any non-Linux build of these files keep their
  current path; if `runtime-net.c` or `runtime-uring.c` code is shared with
  the Darwin or wasi builds (check the `#if` guards), the change stays inside
  the Linux ring code or is proved on those targets (`node tests/run.js
  wasi` with `WASI_SYSROOT=/usr`, and the Darwin cross-compile check the
  suite has, if any).

## Records

- The handle-layout comment block near the top of `runtime-net.c`.
- `docs/security/net-uring.md`: the layout text (~line 103) and NURING-54's
  row (~line 211) state the new G formula and figures; each "never"/"only"
  keeps its cited check. Update its `docs/security/README.md` row if a count
  changes.
- `.text` changes: `node tests/run.js budget`; move a ceiling in
  `tests/runtime-budgets.js` and the row in `docs/wp7-runtime.md` with the
  measured size, or record the fall.
- `node tests/run.js c-symbols` (no new libc call is expected).
- The before/after table (per-function and summed, base and head, noise band,
  N1/N2/connections, this container's CPU) goes in `bench/README.md` beside the
  script's usage, and the summary in the commit's `Measured:` trailer. No
  `docs/BENCHMARKS.md` table: its rule wants a commit `main` can reach.

## Acceptance criteria

1. On the merged default branch, `nr_decode` and `nr_encode` contain no `/`
   or `%` by a runtime value; every other `% S->gens` is a mask.
2. G is at least 64 and every handle stays below 2^31 for every slot limit
   from 1 to 65,536; a `net_ring` check at a non-power-of-two limit
   round-trips the last slot and refuses a slot value at or past `slots`.
3. A closed and reused slot's old handle is refused right after it was
   decoded (cached); a `net_ring` check pins it and fails when the cache's
   generation re-check is removed.
4. A wait whose rings have an empty CQ, no SQ flags and nothing queued
   services no ring and makes no `epoll_wait` call.
5. The `uring`, `net_ring`, `c-symbols` and `budget` sections pass, and CI's
   nine test shards are green.
6. On the in-repo callgrind measurement, the summed per-request user-space
   instructions of `runtime-net.c` and `runtime-uring.c` functions on head are
   at most half the base's, outside the noise band, recorded in
   `bench/README.md` with N1, N2, the connection count and the band.
7. `route.sh` health and feed, before and after: the owner's measurement,
   run outside this repository (health 3.4K instructions a request today,
   kensac 1.9K), reported as a second data point only.
8. On Nish's own benches, before and after with a noise band, recorded in
   the PR body: `bench/http-server-ring` ring CPU per request at 10k and
   100k req/s does not rise and epoll does not regress; `node bench/run.mjs
   --instructions --check` passes with no row raised (no `raises` entry);
   `bench/ring-inplace`, `bench/runtime-copies`, `bench/sqlite`,
   `bench/json-writer` and `bench/jwt-verify` show no regression outside
   their bands.
9. Narrow and wide rings, a non-power-of-two slot limit and the epoll
   fallback each pass a test; the wasi build of the touched files (if any of
   their code is shared with it) passes `node tests/run.js wasi`.
10. The diff touches no SQLite source or private struct, keeps nothing
   between transactions, and changes no program's output (the test sections
   pass byte for byte); the PR body states each.

## The request path

Added when the owner widened the stage, after PR #2663's first head showed
the decode and the idle-ring skip move no instruction count on one ring:
callgrind counts a `div` as one instruction, so removing the divisions saves
cycles only, and the runtime's ~950 Ir a request are spread over `ur_service`
(~260), `nr_pump` (~155), `nr_send` (~150) and `nish_net_read` (~140), with
another ~200 in libc `malloc`/`free` for a send record allocated per send.

- **Send records.** Keep freed send records on a per-set free list (bounded,
  so an idle set returns memory) and reuse them; a send never allocates once
  the list is warm. Under `--threads` the list is per set and a set is used by
  one thread, so no lock is added; say so in the PR body with the code that
  shows it.
- **The service, pump, send and read path.** Profile with callgrind per
  function, then remove work the request does not need (repeated loads,
  re-checks the caller already made, walks of empty queues). Every removed
  check names why it cannot fire.
- **What is counted.** The stage's figure is total user-space Ir per request
  of the process attributable to the runtime: its own functions plus the libc
  calls it makes. Report the runtime-only line and the whole-process line too,
  and a cycle figure, so the removed divisions show.
- **Halving is the target, not a promise.** If it is still out of reach after
  this work, the PR says how far it got, with the per-function table, and the
  run escalates the remainder; it does not stop at the first head.

