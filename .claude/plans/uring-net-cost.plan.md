---
name: Cut the per-request cost of the nish:net io_uring rings
overview: Measure the user and kernel CPU and the syscalls one keep-alive request costs on the nish:net io_uring path at 10,000+ connections, then cut what the measurement shows in the CQE loop, the send path and the ring's enters and setup, keeping every change only where an interleaved before/after beats the A-vs-A noise band, with byte-identical outputs.
stages:
  - id: ring-cost-bench
    title: Ring per-request cost bench and baseline
    goal: bench/http-server-ring/run.sh reports user µs, sys µs, io_uring_enter calls and all syscalls per request, separately, at 10,000+ connections and a fixed rate, for an x86-64-v3 build, with a before/after mode against a reference compiler, and a baseline with its A-vs-A band and a ranked user-space profile is recorded.
    verification: bash -n bench/http-server-ring/run.sh && npm run build && bash bench/http-server-ring/run.sh --quick --conns 10000 --rates 20000 --designs "ring ring-copy ref" --ref-compiler build/seed/bin/nish --cpu x86-64-v3 && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs
    todos:
      - id: bench-split-cpu
        content: Split the server's CPU per request into user µs and sys µs columns from /proc/<pid>/stat utime and stime in bench/http-server-ring/run.sh — see Ring per-request cost bench and baseline
        status: pending
      - id: bench-syscalls
        content: Add syscalls per request to run.sh, io_uring_enter from the uring-stats enters counter and every syscall from a separate counting pass, plus a --cpu flag that builds server.ts at x86-64-v3 — see Ring per-request cost bench and baseline
        status: pending
      - id: bench-identical
        content: Add a byte-identity check to run.sh that captures each design's responses to a fixed request script and fails when a design's bytes differ from the reference build — see Ring per-request cost bench and baseline
        status: pending
      - id: bench-profile
        content: Rank the user-space ring functions by instructions per request with bench/http-server-ring/callgrind.sh at the 10,000-connection shape — see Ring per-request cost bench and baseline
        status: pending
      - id: bench-baseline
        content: Record the baseline (5+ interleaved rounds, median and spread, ring vs ring-copy A-vs-A) and the profile ranking in docs/BENCHMARKS.md, naming the main commit the bench ran against — see Ring per-request cost bench and baseline
        status: pending
  - id: ring-cqe-path
    title: Per-CQE and send-path work in the ring layer
    goal: The user-space instructions and µs per request spent in ur_service, ur_reap, nr_pump, nr_dispatch, nr_collect_from and nish_net_write fall by more than the A-vs-A band, with byte-identical responses and the same error codes, or the stage records why each candidate did not.
    verification: npm run build && node tests/run.js uring && node tests/run.js net_ring && node tests/run.js net_handler_ring && node tests/run.js net_http_server_ring && node tests/run.js runtime-budget && node tests/run.js c-symbols && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs && bash bench/http-server-ring/run.sh --quick --conns 10000 --rates 20000 --designs "ring ring-copy ref" --ref-compiler build/seed/bin/nish --cpu x86-64-v3
    todos:
      - id: cqe-buf-batch
        content: Publish the provided-buffer ring's tail once per reap or poll in ur_recycle's callers instead of one release store per buffer — see Per-CQE and send-path work
        status: pending
      - id: cqe-loop-hoist
        content: Hoist the per-event branches and loads out of ur_reap and ur_service's CQE loop and check the loop has no bounds or generation checks it can take once per batch — see Per-CQE and send-path work
        status: pending
      - id: cqe-pump-pass
        content: Measure and, where it wins, cut nr_pump's trailing empty nish_uring_poll pass and the copy of events through the 256-entry (NR_EVENTS) array into nr_dispatch — see Per-CQE and send-path work
        status: pending
      - id: send-path
        content: Fold nr_send's nish_uring_queued and nish_uring_send slot lookups into one call, so nish_net_write2 (the http-server façade's netWrite2, head and body) finds the slot once instead of four times, and nr_pump's per-pend queued check reuses it, confirming the response is copied once into the send chunk and never again — see Per-CQE and send-path work
        status: pending
      - id: cqe-record
        content: Record one row per candidate, kept or rejected, with its interleaved numbers in docs/BENCHMARKS.md and docs/wp63-iouring-net.md, and move the .text budgets in tests/runtime-budgets.js and docs/wp7-runtime.md — see Per-CQE and send-path work
        status: pending
  - id: ring-enters-setup
    title: Ring enters and setup flags
    goal: io_uring_enter calls per request fall where empty submits or waits remain, and registered ring descriptors and NO_SQARRAY are each measured and kept with a fallback only where they beat the A-vs-A band, with the sandbox's io_uring_enter filter still confining every enter to the set's rings.
    verification: npm run build && node tests/run.js uring && node tests/run.js net_ring && node tests/run.js net_handler_ring && node tests/run.js net_http_server_ring && node tests/run.js runtime-budget && node tests/run.js c-symbols && node tests/run.js sandbox && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs && node scripts/security-scope.mjs && bash bench/http-server-ring/run.sh --quick --conns 10000 --rates 20000 --designs "ring ring-copy ref" --ref-compiler build/seed/bin/nish --cpu x86-64-v3
    todos:
      - id: enters-count
        content: Count io_uring_enter calls per request by cause (submit only, wait, taskrun re-entry, overflow) under the 10,000-connection load printed on a new uring-enters stderr line, and cut the empty ones, submitting and waiting in one enter — see Ring enters and setup flags
        status: pending
      - id: ring-fds
        content: Register each ring's descriptor with IORING_REGISTER_RING_FDS and enter with IORING_ENTER_REGISTERED_RING, falling back when the kernel refuses, with a tests/run.js check that an enter on a ring outside the set is still killed under --sandbox — see Ring enters and setup flags
        status: pending
      - id: no-sqarray
        content: Set IORING_SETUP_NO_SQARRAY where the kernel accepts it (6.6+) with a retry without it, writing SQEs by tail index — see Ring enters and setup flags
        status: pending
      - id: enters-record
        content: Record one row per flag and per enter cut, kept or rejected, with its interleaved numbers in docs/BENCHMARKS.md, docs/wp63-iouring-net.md and docs/security/net-uring.md, and move the .text budgets — see Ring enters and setup flags
        status: pending
---

## Context

The request: cut the user-space and kernel cost per request of `nish:net`'s io_uring rings ([runtime/runtime-uring.c](../../runtime/runtime-uring.c), the ring layer, and the `nr_*` virtual-source layer in [runtime/runtime-net.c](../../runtime/runtime-net.c)), which a 0.66.0 HTTP + SQLite server ran at ~29,000 requests/s and 300,000 connections on one vCPU. A whole-machine profile put `ur_service` 1.34%, `nr_pump` 1.19%, `nish_net_write` 1.03%, `nr_collect_from` 0.56% and `nish_net_read` 0.35% in user space, and `sock_from_file` 1.08%, `io_issue_sqe` 0.67%, `io_submit_sqes` 0.42% and `io_poll_wake`/`io_poll_check_events` ~0.6% in the kernel.

**Much of the suggested list is already in place**, which the research settled from the code:

| Suggested | State on `main` |
| --- | --- |
| Registered files, accept into `IORING_FILE_INDEX_ALLOC`, `IOSQE_FIXED_FILE` on recv/send/close | Done: connections live only in each ring's sparse file table; recv/send set `UR_SQE_FIXED_FILE` ([runtime-uring.c](../../runtime/runtime-uring.c) header, `ur_arm_recv`, the send path) |
| `SINGLE_ISSUER \| DEFER_TASKRUN \| TASKRUN_FLAG` (`COOP_TASKRUN` fallback) | Done, every ring, plus `SUBMIT_ALL` |
| Provided-buffer ring for multishot recv | Done (`UR_REGISTER_PBUF_RING`); returns are per buffer (`ur_recycle` does one release store of the tail per buffer) |
| Submit and wait in one enter with `EXT_ARG` | Done for the direct wait (`nish_uring_wait_direct`, `UR_ENTER_EXT_ARG`) |
| `IORING_REGISTER_RING_FDS`, `NO_SQARRAY` | **Not done** |

So `sock_from_file` is **not** an `fget` cost here: io_uring's own `io_send`/`io_recv` call `sock_from_file(req->file)` on every issue, fixed file or not. Its 1.08% is most likely the first touch of `struct file` per op; the only lever on it is fewer ops per request. Stage 2's worker confirms this against the 6.x source before relying on it.

The repo already has the interleaved bench this needs: [bench/http-server-ring/run.sh](../../bench/http-server-ring/run.sh) runs `ring` and a byte-identical `ring-copy` (the A-vs-A band) in rotated rounds, reports CPU per request and `enters_req` from `NISH_URING_STATS`, and `--ref-compiler` builds the same server with another compiler for before/after in one run. It lacks user/sys split, all-syscall counts, a byte-identity check and an x86-64-v3 build (`nish --cpu x86-64-v3`, [src/compile.ts](../../src/compile.ts) `CPU_LEVEL`).

The container this runs in: 4 vCPU Xeon with AVX2/BMI2/FMA/MOVBE (x86-64-v3), kernel 6.18, `io_uring_disabled` 0, `strace` and `valgrind` installed, no `perf`.

## Approach

- **Measure first, then cut, one candidate at a time.** Every kept change carries an interleaved before/after (5+ rounds, median and spread) against the base build (`--ref-compiler`) with `ring` vs `ring-copy` as the noise band; a change inside the band is reverted and recorded as rejected. This is the `perf` skill's discipline; workers follow it.
- **No behaviour change.** Same bytes on the wire (stage 1's identity check), same negative errno answers, same `NURING-*` invariants in [docs/security/net-uring.md](../../docs/security/net-uring.md). `netWrite` keeps copying into the send chunk: the caller may reuse its buffer the moment the call returns, so removing that copy would change the API.
- **Three stages in a chain.** Stages 2 and 3 both edit `runtime/runtime-uring.c` and the same budget rows, so they cannot run concurrently; stage 1 is worth merging on its own (the harness) and both later stages measure with it.
- **Syscall counts without `perf`.** This container has no `perf`, so the brief's `perf stat -e syscalls:sys_enter_io_uring_enter` is replaced, and the PR body says so: `io_uring_enter` comes from the set's own `enters` counter (every `io_uring_enter` the layer makes goes through `ur_enter` or the direct wait, both counted; no overhead), cross-checked once against strace's count; all syscalls come from a separate, untimed `strace -c -f` pass, never from a timed window, since strace perturbs the timing.
- **Before is the stage's base commit.** The PR body's before/after builds the same `server.ts` with `build/nish` from a `git worktree` of the stage's base commit (`npm run build` there) as `--ref-compiler`, so the `ref` design is exactly the code before the change; the seed (`build/seed/bin/nish`, 0.66.0) is used only in the `verification` smoke run, because its runtime is older than `main`'s.
- **No API change, so no migration note**: every stage keeps `nish:net`'s signatures and answers; each PR body states that.
- **Shared (append-only):** `tests/run.js`, `docs/BENCHMARKS.md`. Any stage may append a check or a table; none rewrites existing lines.
- **Load shape.** 10,000 connections at a fixed 20,000 req/s (below saturation on one server CPU, so CPU per request is not skewed by queueing), server pinned with `--server-cpus`, loadgen on the other CPUs. A worker may add a second rate if the first saturates.

## Ring per-request cost bench and baseline

**Owns:** `bench/http-server-ring/**`, `bench/README.md`

- `run.sh`: replace the single CPU-per-request column with `user_us_req` and `sys_us_req` (utime and stime from `/proc/<pid>/stat` at both window edges, over the window's answers); keep the old total column too so older BENCHMARKS tables stay comparable.
- `syscalls_req` from an extra counting pass per design (`strace -c -f -p <pid>` over a short window after the timed rounds), `enters_req` stays from the stats counter.
- `--cpu LEVEL` passes `--cpu` to every server build (`ring`, copies and `ref`).
- Byte identity: one fixed request script (GET and the `--body` POST) through each design and the ref build, responses captured and compared after stripping the `Date` header value; a mismatch fails the run.
- Profile: run [callgrind.sh](../../bench/http-server-ring/callgrind.sh) at the 10,000-connection shape and rank the ring functions by Ir per request.
- Record the baseline in [docs/BENCHMARKS.md](../../docs/BENCHMARKS.md) under the existing "io_uring under the http-server façade" section, naming the commit that produced it.

## Per-CQE and send-path work

**Owns:** `runtime/runtime-net.c`, `runtime/runtime-uring.c`, `tests/runtime/uring-test.c`, `tests/runtime-budgets.js`, `docs/wp7-runtime.md`, `docs/wp63-iouring-net.md`, `docs/security/net-uring.md`, `docs/security/runtime.md`, `docs/h3-multicore.md`, `docs/wp42-multicore-server.md`, `docs/wp45-name-resolution.md`, `tests/link/net_ring_*/**`, `tests/link/net_handler_ring/**`, `tests/link/net_http_server_ring/**`
**Depends on:** ring-cost-bench (merge and start).

Candidates, each measured on its own and kept only past the band:

- **Batched buffer returns.** `ur_recycle` writes the buffer entry and publishes `br_tail` with a release store every call; callers (the lent-buffer catch-up in `nish_uring_poll`, stale-completion returns in reap) can write the entries and publish once.
- **CQE loop.** `ur_reap`'s per-CQE decode (user_data → kind, slot, generation), the `ur_service` re-check of `cq_tail` and flags; hoist what is per-batch.
- **`nr_pump`.** It calls `nish_uring_poll` until a pass answers 0 (the last pass exists to give back lent buffers) and then walks `S->pend`; events go through a 256-entry (`NR_EVENTS`) array into `nr_dispatch`. Check whether the empty pass can be folded into the previous one and whether dispatch can read the events in place.
- **`nr_collect_from`.** Walks the ready list, unlinks and re-appends each source; check the re-append and the `seen` epoch cost.
- **`nish_net_write` / `nish_net_write2` → `nr_send`.** The http-server façade answers with `netWrite2` ([std/net/http1-server.ts](../../std/net/http1-server.ts)), which runs `nr_send` twice (head, body): four slot lookups per response today; `nr_pump` also calls `nish_uring_queued` per `pend` entry. `nr_decode`, then `nish_uring_queued` and `nish_uring_send` each re-find the slot across the translation-unit boundary (`ur_open_slot`); one call that answers both is the candidate. Confirm the response is copied once (into the chunk) and not again on submit.
- A `tests/run.js` or `tests/link` check for any changed invariant (buffer accounting, generation checks), which fails with the change reverted.

## Ring enters and setup flags

**Owns:** `runtime/runtime-net.c`, `runtime/runtime-uring.c`, `runtime/runtime-sandbox.c`, `docs/security/sandbox.md`, `tests/runtime/uring-test.c`, `tests/runtime-budgets.js`, `docs/wp7-runtime.md`, `docs/wp63-iouring-net.md`, `docs/security/net-uring.md`, `docs/security/runtime.md`, `docs/h3-multicore.md`, `docs/wp42-multicore-server.md`, `docs/wp45-name-resolution.md`, `tests/link/net_ring_*/**`, `tests/link/net_handler_ring/**`, `tests/link/net_http_server_ring/**`, `tests/link/net_unix_sandbox/**`
**Depends on:** ring-cqe-path (merge and start).

**Security-sensitive (human merge recommended, asked at sign-off):** this stage edits the seccomp filter's `io_uring_enter` rows ([runtime-sandbox.c](../../runtime/runtime-sandbox.c), which admits `io_uring_enter` only on the premade rings' descriptors). With `IORING_ENTER_REGISTERED_RING` the first argument is a registered index, not a descriptor, so the filter's comparison changes meaning. It ends as a reviewed PR awaiting a human merge.

- **Enter census.** Add per-cause counters (submit-only, wait, taskrun re-entry, overflow drain) printed on a **new** `uring-enters` stderr line beside `uring-stats`. The `uring-stats` line keeps its exact fields: `tests/run.js` pins it with anchored regexes (the `net_ring` checks), and `tests/run.js` is shared append-only; under load, find enters that submit nothing and reap nothing, and cut them; submit and wait in one `EXT_ARG` enter wherever a submit is followed by a wait.
- **Registered ring fd.** `IORING_REGISTER_RING_FDS` after setup (before `R_DISABLED` rings are enabled, or as a restriction-allowed register op), enter with `IORING_ENTER_REGISTERED_RING`; a kernel that refuses falls back to the descriptor. The sandbox must still kill an enter on any ring not the set's: a registered index (0, 1, …) collides with descriptor numbers such as stdin, so the default is that `--sandbox` rings keep entering by descriptor and only unsandboxed rings use the registered index; anything else needs a filter change proved by a new negative check. Record the choice in [docs/security/sandbox.md](../../docs/security/sandbox.md).
- **`NO_SQARRAY`.** Set it at setup, retry without on `-EINVAL`; the SQ write path indexes SQEs by tail directly when it is set.
- Each is measured on its own against the stage-2 head; rejected ones are recorded with their numbers.

## Out of scope

- Zero-copy send (`SEND_ZC`), recv bundles, and removing the send copy: each changes buffer lifetime or the API.
- The epoll path, the SQLite side, HTTP parsing and the façade above `netRead`/`netWrite`.
- Multi-core or `SO_REUSEPORT` layouts; the 300,000-connection production shape (the bench runs 10,000+ here).

## Tests

Existing: `node tests/run.js uring`, `node tests/run.js net`, `node tests/run.js sandbox` (the `--sandbox` ring rows), the `tests/link` net and uring cases, `node tests/run.js budget` ([tests/runtime-budgets.js](../../tests/runtime-budgets.js)). Any new invariant gets a check that fails with its change reverted.

## Verification

Each stage's `verification` line, plus the definition of done in [CLAUDE.md](../../CLAUDE.md): `npm run check`, `npm run lint`, `npm run lint:dead`, `node docs/check-links.mjs`, `node tests/run.js c-symbols` for a runtime change, and the benchmark run whose numbers go in the PR body.
