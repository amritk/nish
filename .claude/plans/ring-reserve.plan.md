---
name: Reserve a ring listener's rings at startup
overview: A ring set makes each io_uring ring (queues, file table, 2 MiB of receive buffers) when the connections that need it arrive, so a server growing through a burst allocates about 2 to 4 MiB of contiguous memory exactly when memory is tightest. NET_RING_RESERVE lets a listener make the rings for N connections at startup, with their memory touched, defaulting to today's on-demand growth.
priority: 50
stages:
  - id: ring-reserve
    title: NET_RING_RESERVE — a ring listener's rings made and touched at startup
    goal: netSetOption(listener, NET_RING_RESERVE, n) makes ceil(n / slots) rings before the first accept with their buffers and slot records resident, a burst of up to n connections makes no ring past them, the default stays on-demand growth, and the memory cost per ring, startup time, RSS and burst accept time are documented and measured.
    verification: npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs && node scripts/gen-reference.mjs --check && node tests/run.js uring && node tests/run.js net_ring && node tests/run.js net_set_option && node tests/run.js runtime-budget && node tests/run.js c-symbols && node tests/run.js guide && node tests/run.js performance
    status: in_progress
    todos:
      - id: rr-runtime
        content: runtime-uring.c nish_uring_reserve (rings_max precheck answering -ENOSPC with nothing made, MADV_POPULATE_WRITE prefault, waits over the rings in use) and runtime-net.c option 6 with its nr_conn arrays touched
        status: completed
      - id: rr-builtin
        content: NET_RING_RESERVE in src/nish-modules.ts, runtime/nish.mjs and runtime/nish.d.ts with its doc comment and the per-ring memory cost
        status: completed
      - id: rr-tests
        content: uring-test reserve mode, tests/link/net_ring_reserve (descriptor counts before and after a 3,000-connection burst, every answer), net_set_option case, budgets
        status: completed
      - id: rr-docs
        content: docs/LANGUAGE.md row and paragraph, guide networking section, docs/AI.md, NURING-61 in docs/security/net-uring.md and its README footnote, docs/wp7-runtime.md budget rows, regenerated docs/reference
        status: completed
      - id: rr-measure
        content: startup time, RSS and burst accept time with and without a reserve; http-server-ring, ring-inplace, runtime-copies, jwt-verify, sqlite and the instructions gate against the base, in the commit's Measured trailer
        status: completed
---

# Reserve a ring listener's rings at startup

## ring-reserve

Built on `claude/magical-ritchie-73of29` (commit 89d82f816), which is this
stage's branch; the run opens its PR, reviews it and merges it.

Owns: `runtime/runtime-uring.c`, `runtime/runtime-net.c`, `runtime/nish.mjs`,
`runtime/nish.d.ts`, `src/nish-modules.ts`, `tests/runtime/uring-test.c`,
`tests/link/net_ring_reserve/**`, `tests/cases/net_set_option.*`,
`tests/run.js`, `tests/runtime-budgets.js`, `tests/self/goldens/checked/**`,
`docs/LANGUAGE.md`, `docs/AI.md`, `docs/guide/using-nish/networking.md`,
`docs/reference/**`, `docs/security/net-uring.md`, `docs/security/README.md`,
`docs/wp7-runtime.md`, `tests/nish-cmp.js`

Out of scope, by the task's rules: SQLite's amalgamation and private structs,
system tuning, `std/net/handler.ts` (left alone so no corpus IR moves).

## Acceptance criteria

1. On a ring listener, `netSetOption(fd, NET_RING_RESERVE, n)` answers 0 and makes `ceil(n / slots)` rings before the first accept: the process's descriptor count grows by 2 per ring and their buffers and slot records are resident.
2. A burst of up to `n` connections after the reserve is served with no ring made past the reserved ones.
3. Without the call (or with 0) a listener grows its rings on demand exactly as before; the existing `net_ring` and `uring` checks pass unchanged.
4. Answers: `-22` for a negative count, `-28` past the set's capacity with no ring made, `-95` for a plain listener, a connection's slot handle, the epoll fallback and Darwin; a part-way failure keeps the rings made.
5. The memory cost per ring (about 2.3 MiB at 1,024 slots, 4.1 MiB at 16,384) is documented in `runtime/nish.d.ts`, `docs/LANGUAGE.md`, the networking guide page and the generated reference.
6. Startup time, RSS, and the time to accept a burst with and without a reserve are measured and recorded in the change's release notes.
7. No regression: http-server-ring (ring and epoll), ring-inplace, runtime-copies, jwt-verify and sqlite are within noise of the base; `node bench/run.mjs --instructions --check` moves no row against the base compiler; CI's `test`, `runtime-net`, `bootstrap`, `nish-cmp` and `lint` jobs are green (epoll fallback, narrow rings, wasi and Darwin builds where code is shared).
8. No file under `runtime/sqlite/` and no SQLite amalgamation changes; no system setting is touched.
