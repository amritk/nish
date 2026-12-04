---
name: Read a large ring receive in place
overview: On an io_uring connection a received buffer was copied twice — from the provided buffer into the connection's rbuf, then by netRead into the caller's array. A receive of 1 KB or more on a slot with nothing queued now lends the provided buffer itself as a view, and netRead copies from it straight into the caller's array, so a large message is copied once. The send path keeps its copy, because netWrite returns before the completion and the program may reuse its array at once. No API changes its meaning.
priority: 0
stages:
  - id: inplace-recv
    title: Read a large ring receive in place, one copy rather than two
    goal: netRead on a ring connection copies a receive of NR_VIEW_MIN (1024) bytes or more straight from the kept provided buffer into the caller's array; the generation checks, the one-send-in-flight ordering, the narrow-ring and epoll fallbacks and every API's meaning are unchanged; bench/runtime-copies measures 100 B and 64 KB on ring and epoll, and the listed benches and the cachegrind gate show no rise the change causes
    verification: node tests/run.js uring && node tests/run.js net && node tests/run.js budget && node tests/run.js c-symbols && node tests/run.js wasi && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs && node scripts/security-scope.mjs && node bench/run.mjs --instructions --check
    todos:
      - id: ir-runtime
        content: Lend a kept provided buffer as a view in runtime-net.c (views taken at n >= NR_VIEW_MIN on an empty queue, at most NR_VIEWS per set, spilled before nr_poll_wait, dropped on close) over nish_uring_keep/give in runtime-uring.c — see The view
        status: done
      - id: ir-tests
        content: Pin the view's rules in tests/runtime/uring-test.c and the NURING-61 modes in tests/run.js (keep cap, spill, close drops, queue-then-view order, generation refusal) — see Tests
        status: done
      - id: ir-measure
        content: Add ring-100, ring-65536, epoll-100 and epoll-65536 to bench/runtime-copies; measure instructions and wall time against the base, and run http-server-ring, ring-inplace, jwt-verify, sqlite and the cachegrind gate — see Measurement
        status: done
      - id: ir-records
        content: NURING-61 in docs/security/net-uring.md and its README row; docs/wp63-iouring-net.md; NET_TEXT_BUDGET and the uring budget comment in tests/runtime-budgets.js with their docs/wp7-runtime.md rows — see Records
        status: done
---

# Read a large ring receive in place

Branch: `claude/clever-mendel-yq3owb` (built; commits `5530093f`, `f676c547`).
This run adopts it: no respawn, no new branch.

Owns: `runtime/runtime-uring.c`, `runtime/runtime-net.c`,
`tests/runtime/uring-test.c`, `tests/run.js` (NURING-61 checks),
`tests/runtime-budgets.js`, `bench/runtime-copies/**`,
`docs/security/net-uring.md`, `docs/security/README.md`,
`docs/wp63-iouring-net.md`, `docs/wp7-runtime.md`,
`.claude/plans/ring-inplace-receive.plan.md`.

## The view

A DATA event's provided buffer is lent until the next wait. `nish_uring_keep`
takes it out of that cycle (token `ri<<16|bid`, refused past `buf_count/2`
kept) and `nish_uring_give` recycles it. runtime-net.c keeps a buffer as a
view when the receive is at least `NR_VIEW_MIN` (1024) bytes and the slot's
queue is empty — so a non-empty queue means no views, and bytes are read in
arrival order. netRead copies from the view into the caller's array and gives
the buffer back when it is drained. Views are spilled into rbuf before
`nr_poll_wait` when any are live, and a close drops a slot's views. A small
receive, a narrow ring, the epoll fallback and a refused keep all take the
old copy path.

**The send is unchanged.** netWrite returns before the completion and the
program may reuse its array at once; Nish memory is arena or stack, so a send
that took ownership of the caller's bytes would change what netWrite means.
The send copy stays; the one-send-in-flight ordering is untouched.

## Tests

`tests/runtime/uring-test.c` and the NURING-61 modes in `tests/run.js`: the
keep cap, the spill before a wait, close dropping views, a queued small
receive keeping a later large one off the view path, and the generation
refusal on a stale token. The 24-byte event layout is pinned by static
asserts.

## Measurement

bench/runtime-copies, instructions per iteration (cachegrind, run of 1000
less run of 500, over 500): ring-65536 50,330 → 40,810 (−18.9%), ring-100
3,234 → 3,269 (+1.1%), epoll 688 → 684. Wall time is inside the noise bands
except ring-65536, which drops 4%. http-server-ring and ring-inplace stay
inside their bands. The cachegrind gate's 29 failing rows fail identically
on the base build in this container (within 26 instructions), so they are
the environment's, not the change's.

## Records

NURING-61 in `docs/security/net-uring.md`. runtime-net.c's `.text` grows
13,624 → 15,164 bytes: NET_TEXT_BUDGET 13824 → 15360, with the
`docs/wp7-runtime.md` row. runtime-uring.c is 11,004 bytes against an 11,008
ceiling.

## Acceptance criteria

1. A ring receive of 1 KB or more on a slot with nothing queued reaches the
   caller's array in one copy; smaller receives, narrow rings and epoll keep
   the old path.
2. No API changes its meaning: netRead and netWrite return what they did,
   bytes arrive in order, results are byte-identical.
3. The generation checks and the one-send-in-flight ordering are kept, each
   pinned by a check that fails without it.
4. The send keeps its copy, and the reason is written down.
5. bench/runtime-copies reports ring and epoll at 100 B and 64 KB, before and
   after, with noise bands.
6. No regression the change causes on http-server-ring, ring-inplace,
   jwt-verify, sqlite, the cachegrind gate, large writes or short sends.
7. THREADSAFE=2, wasi and Darwin CI are green (shared code untouched there
   or covered).
8. The security record, the budgets and their wp7 rows move with the code.
